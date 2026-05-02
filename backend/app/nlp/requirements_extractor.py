import os
import json
import re
import time
from typing import List, Dict, Any
from google import genai

class NLPEngine:
    """
    NLP engine for extracting and classifying software requirements using Gemini AI.
    Features:
    - Few-shot prompt engineering for high-quality structured output
    - Document chunking for large files
    - Dependency detection between requirements
    - Risk level assessment per requirement
    - Sequential ID numbering (FR-001, NFR-002, etc.)
    - Rate-limit resilience with exponential backoff (free-tier safe)
    - Heuristic fallback if API is unavailable
    """
    
    # Counters for sequential IDs across chunks
    _id_counters = {"FR": 0, "NFR": 0, "CON": 0, "ASM": 0}
    
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if self.api_key and self.api_key != "your_gemini_api_key_here":
            self.client = genai.Client(api_key=self.api_key)
        else:
            self.client = None

    def process_text(self, text: str) -> List[Dict[str, Any]]:
        """
        Main pipeline execution. Chunks large documents, extracts requirements
        via Gemini AI, assigns sequential IDs, and deduplicates.
        """
        if not text or not text.strip():
            return []

        if not self.client:
            return self._heuristic_fallback(text)
        
        # Reset ID counters for each new extraction
        NLPEngine._id_counters = {"FR": 0, "NFR": 0, "CON": 0, "ASM": 0}
        
        # Chunk large documents to avoid token overflow
        chunks = self._chunk_text(text, max_chars=15000)
        
        all_requirements = []
        for i, chunk in enumerate(chunks):
            print(f"[NLP] Processing chunk {i+1}/{len(chunks)} ({len(chunk)} chars)...")
            reqs = self._extract_from_chunk(chunk, chunk_index=i, total_chunks=len(chunks))
            all_requirements.extend(reqs)
        
        # Deduplicate similar requirements
        all_requirements = self._deduplicate(all_requirements)
        
        # Assign sequential IDs
        for req in all_requirements:
            req_type = req.get("type", "Functional")
            prefix = self._get_prefix(req_type)
            NLPEngine._id_counters[prefix] += 1
            req["proposed_id"] = f"{prefix}-{NLPEngine._id_counters[prefix]:03d}"
        
        return all_requirements

    def _extract_from_chunk(self, text: str, chunk_index: int = 0, total_chunks: int = 1) -> List[Dict[str, Any]]:
        """Extracts requirements from a single text chunk using Gemini AI."""
        
        chunk_context = ""
        if total_chunks > 1:
            chunk_context = f"\nNote: This is chunk {chunk_index+1} of {total_chunks} from a larger document. Extract only the requirements present in THIS chunk.\n"
        
        prompt = f"""You are a senior Requirements Engineer with 15+ years of experience in IEEE 830 and INCOSE standards.

TASK: Extract ALL individual software requirements from the text below.{chunk_context}

TEXT:
{text}

For each requirement, output a JSON object with these fields:
- "title": Short summary (max 60 chars). Be specific, not generic.
- "description": Full requirement text, verbatim from the document where possible.
- "type": One of ["Functional", "Non-Functional", "Constraint", "Assumption"].
  - Functional = what the system SHALL do (features, behaviors, interactions)
  - Non-Functional = quality attributes (performance, security, usability, scalability)
  - Constraint = design/technology limitations (platform, language, compliance)
  - Assumption = conditions assumed to be true (external dependencies, environment)
- "priority": One of ["Must Have", "Should Have", "Nice to Have"].
  - Must Have = uses "shall", "must", "required", critical business need
  - Should Have = uses "should", "expected", important but not blocking
  - Nice to Have = uses "may", "could", "optional", desirable enhancement
- "confidence_score": Float 0-100. Deduct points for:
  - Vague language (-15 per vague term)
  - Missing acceptance criteria (-10)
  - No measurable metric (-10)
  - Contradicts another requirement (-20)
- "ambiguous_terms": Array of vague words found (e.g., "fast", "user-friendly", "seamless", "scalable", "intuitive", "efficient", "adequate", "reasonable")
- "is_ambiguous": boolean, true if ambiguous_terms is not empty
- "risk_level": One of ["Low", "Medium", "High"]. High = complex integration, security-critical, or unclear scope. Medium = moderate complexity. Low = straightforward.
- "dependencies": Array of strings listing other requirement titles this one depends on (e.g., ["User Authentication"] if login is needed first). Empty array if none.
- "source_hint": Brief note of where in the document this was found (e.g., "Section 3.2", "User story #5", "paragraph about payments"). Use "General" if unclear.

EXAMPLE OUTPUT (follow this structure exactly):
[
  {{
    "title": "User Login with Email and Password",
    "description": "The system shall allow users to log in using their registered email address and password.",
    "type": "Functional",
    "priority": "Must Have",
    "confidence_score": 92.0,
    "ambiguous_terms": [],
    "is_ambiguous": false,
    "risk_level": "Low",
    "dependencies": [],
    "source_hint": "Section 3.1 - Authentication"
  }},
  {{
    "title": "Response Time Under 2 Seconds",
    "description": "The system should respond to user queries within 2 seconds under normal load.",
    "type": "Non-Functional",
    "priority": "Should Have",
    "confidence_score": 78.0,
    "ambiguous_terms": ["normal load"],
    "is_ambiguous": true,
    "risk_level": "Medium",
    "dependencies": [],
    "source_hint": "Section 5 - Performance"
  }}
]

RULES:
1. Extract EVERY requirement, even implicit ones. Err on the side of including more.
2. Do NOT merge multiple requirements into one. Each atomic requirement gets its own object.
3. If a sentence contains multiple "shall" clauses, split them into separate requirements.
4. Return ONLY a raw valid JSON array. No markdown, no commentary, no ```json blocks.
"""
        
        max_retries = 4
        retry_delay = 5
        
        for attempt in range(max_retries):
            try:
                response = self.client.models.generate_content(
                    model='gemini-2.5-flash',
                    contents=prompt
                )
                response_text = response.text.strip()
                
                # Clean markdown formatting
                response_text = self._clean_json_response(response_text)
                    
                extracted_reqs = json.loads(response_text)
                
                if not isinstance(extracted_reqs, list):
                    extracted_reqs = [extracted_reqs]
                
                # Validate and fill missing fields
                validated = []
                for req in extracted_reqs:
                    req.setdefault("title", "Untitled Requirement")
                    req.setdefault("description", "")
                    req.setdefault("type", "Functional")
                    req.setdefault("priority", "Should Have")
                    req.setdefault("confidence_score", 50.0)
                    req.setdefault("ambiguous_terms", [])
                    req.setdefault("is_ambiguous", len(req.get("ambiguous_terms", [])) > 0)
                    req.setdefault("risk_level", "Medium")
                    req.setdefault("dependencies", [])
                    req.setdefault("source_hint", "General")
                    
                    # Ensure confidence_score is a valid number
                    try:
                        req["confidence_score"] = float(req["confidence_score"])
                    except (ValueError, TypeError):
                        req["confidence_score"] = 50.0
                    
                    validated.append(req)
                    
                return validated
                
            except Exception as e:
                error_str = str(e).lower()
                if "429" in error_str or "quota" in error_str or "exhausted" in error_str or "rate limit" in error_str:
                    if attempt < max_retries - 1:
                        print(f"[NLP] Rate limit hit (Free Tier). Retrying in {retry_delay}s... (Attempt {attempt + 1}/{max_retries})")
                        time.sleep(retry_delay)
                        retry_delay *= 2
                        continue
                
                print(f"[NLP] Gemini extraction failed: {e}")
                return self._heuristic_fallback(text)
                
        return self._heuristic_fallback(text)

    def _chunk_text(self, text: str, max_chars: int = 15000) -> List[str]:
        """
        Splits text into chunks at paragraph boundaries.
        Ensures each chunk is self-contained and doesn't split mid-sentence.
        """
        if len(text) <= max_chars:
            return [text]
        
        # Split by double newlines (paragraphs) first
        paragraphs = re.split(r'\n\s*\n', text)
        
        chunks = []
        current_chunk = ""
        
        for para in paragraphs:
            if len(current_chunk) + len(para) + 2 > max_chars and current_chunk:
                chunks.append(current_chunk.strip())
                current_chunk = para
            else:
                current_chunk += "\n\n" + para if current_chunk else para
        
        if current_chunk.strip():
            chunks.append(current_chunk.strip())
        
        return chunks if chunks else [text[:max_chars]]

    def _clean_json_response(self, text: str) -> str:
        """Aggressively cleans LLM output to extract valid JSON."""
        # Remove markdown code blocks
        if "```json" in text:
            text = text.split("```json", 1)[1]
        if "```" in text:
            text = text.split("```")[0]
        
        text = text.strip()
        
        # Try to find JSON array boundaries
        if not text.startswith("["):
            match = re.search(r'\[', text)
            if match:
                text = text[match.start():]
        
        if not text.endswith("]"):
            match = re.search(r'\](?!.*\])', text)
            if match:
                text = text[:match.end()]
        
        return text.strip()

    def _deduplicate(self, requirements: List[Dict]) -> List[Dict]:
        """Removes duplicate requirements based on title similarity."""
        seen_titles = set()
        unique = []
        
        for req in requirements:
            title_key = req.get("title", "").lower().strip()
            # Normalize: remove punctuation and extra spaces
            title_key = re.sub(r'[^\w\s]', '', title_key)
            title_key = re.sub(r'\s+', ' ', title_key)
            
            if title_key not in seen_titles and title_key:
                seen_titles.add(title_key)
                unique.append(req)
        
        return unique

    @staticmethod
    def _get_prefix(req_type: str) -> str:
        """Maps requirement type to ID prefix."""
        mapping = {
            "Functional": "FR",
            "Non-Functional": "NFR",
            "Constraint": "CON",
            "Assumption": "ASM"
        }
        return mapping.get(req_type, "FR")

    def _heuristic_fallback(self, text: str) -> List[Dict[str, Any]]:
        """
        Improved fallback logic if AI is unavailable.
        Uses keyword detection for type classification and priority inference.
        """
        text_clean = text.replace('\n', ' ')
        sentences = re.split(r'(?<=[.!?])\s+', text_clean)
        sentences = [s.strip() for s in sentences if len(s.strip()) > 15]
        
        nfr_keywords = ["performance", "security", "scalability", "availability", "reliability",
                        "usability", "maintainability", "response time", "throughput", "uptime",
                        "latency", "load", "concurrent", "backup", "recovery", "encrypt"]
        constraint_keywords = ["must use", "limited to", "constraint", "restricted", "comply",
                              "compatible with", "platform", "technology stack", "regulation"]
        assumption_keywords = ["assume", "assumption", "expected to", "given that", "presume"]
        ambiguous_words = ["fast", "user-friendly", "seamless", "scalable", "intuitive",
                          "efficient", "adequate", "reasonable", "flexible", "robust",
                          "easy", "simple", "powerful", "smart", "modern"]
        
        results = []
        fr_count = nfr_count = con_count = asm_count = 0
        
        for s in sentences:
            s_lower = s.lower()
            
            # Classify type
            if any(kw in s_lower for kw in assumption_keywords):
                req_type = "Assumption"
                asm_count += 1
                prefix_id = f"ASM-{asm_count:03d}"
            elif any(kw in s_lower for kw in constraint_keywords):
                req_type = "Constraint"
                con_count += 1
                prefix_id = f"CON-{con_count:03d}"
            elif any(kw in s_lower for kw in nfr_keywords):
                req_type = "Non-Functional"
                nfr_count += 1
                prefix_id = f"NFR-{nfr_count:03d}"
            else:
                req_type = "Functional"
                fr_count += 1
                prefix_id = f"FR-{fr_count:03d}"
            
            # Classify priority
            if "shall" in s_lower or "must" in s_lower or "required" in s_lower:
                priority = "Must Have"
            elif "should" in s_lower or "expected" in s_lower:
                priority = "Should Have"
            else:
                priority = "Nice to Have"
            
            # Detect ambiguity
            found_ambiguous = [w for w in ambiguous_words if w in s_lower]
            confidence = 70.0 - (len(found_ambiguous) * 15)
            confidence = max(10.0, min(95.0, confidence))
            
            results.append({
                "proposed_id": prefix_id,
                "title": s[:60] + "..." if len(s) > 60 else s,
                "description": s,
                "type": req_type,
                "priority": priority,
                "confidence_score": confidence,
                "ambiguous_terms": found_ambiguous,
                "is_ambiguous": len(found_ambiguous) > 0,
                "risk_level": "Medium" if found_ambiguous else "Low",
                "dependencies": [],
                "source_hint": "General"
            })
        return results

nlp_engine = NLPEngine()
