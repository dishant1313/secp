import os
import json
from google import genai
from google.genai import types
from typing import Dict, Any

class RetroGeneratorEngine:
    @staticmethod
    def generate_retro(metrics: Dict[str, Any]) -> Dict[str, Any]:
        prompt = f"""
        You are an agile coach AI. Given the following sprint metrics, generate a data-driven Sprint Retrospective narrative.
        Metrics:
        {json.dumps(metrics, indent=2)}

        Provide a structured JSON output with the following keys:
        - "summary": A brief 2-sentence executive summary of the sprint.
        - "what_went_well": A paragraph detailing the positives based on the data.
        - "what_didnt_go_well": A paragraph detailing the negatives based on the data.
        - "root_causes": An analysis of why the negatives occurred.
        - "action_items": A list of objects {{"description": "Action item", "owner": "Role/Person"}} to improve the next sprint.
        """

        try:
            client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(response_mime_type="application/json")
            )
            data = json.loads(response.text)
            return data
        except Exception as e:
            print(f"Gemini API error: {e}")
            # Mock fallback
            return {
                "summary": "This sprint completed most of the planned work, but quality issues slowed down the final delivery.",
                "what_went_well": "The team successfully completed 35 out of 40 planned story points. Collaboration was high, and cross-team dependencies were resolved quickly.",
                "what_didnt_go_well": "We saw a spike in bugs introduced during this sprint (12 new bugs). Additionally, PR review times increased significantly, causing a bottleneck.",
                "root_causes": "The high number of bugs suggests that developers were rushed to finish tasks without adequate local testing. The PR review bottleneck was likely due to only two senior engineers being assigned to reviews.",
                "action_items": [
                    {
                        "description": "Implement a mandatory self-review checklist before opening a PR.",
                        "owner": "All Developers"
                    },
                    {
                        "description": "Rotate PR review responsibilities to include mid-level engineers.",
                        "owner": "Engineering Manager"
                    }
                ]
            }
