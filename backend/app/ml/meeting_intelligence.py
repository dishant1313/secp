import os
import json
from google import genai
from google.genai import types
from typing import Dict, Any

class MeetingIntelligenceEngine:
    @staticmethod
    def extract_intelligence(transcript_text: str) -> Dict[str, Any]:
        prompt = f"""
        You are an AI meeting assistant. Analyze the following meeting transcript/notes and extract structured intelligence.
        Extract the title, summary, participants, key topics, decisions, and action items.

        Transcript:
        \"\"\"
        {transcript_text}
        \"\"\"

        Return a valid JSON object matching the following schema:
        {{
            "title": "Meeting Title",
            "summary": "Brief summary",
            "participants": ["Person A", "Person B"],
            "topics": ["Topic 1", "Topic 2"],
            "decisions": ["Decision 1", "Decision 2"],
            "action_items": [
                {{
                    "description": "Task to do",
                    "owner": "Person A",
                    "due_date": "Next Friday",
                    "priority": "High"
                }}
            ]
        }}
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
            # Return mocked fallback data if no API key or API fails
            return {
                "title": "Weekly Sync - Mocked Fallback",
                "summary": "This is a fallback summary because the Gemini API call failed or the key is missing.",
                "participants": ["Alice", "Bob", "Charlie"],
                "topics": ["Sprint Planning", "Bug Triage"],
                "decisions": ["We will delay the release by one week to fix critical bugs."],
                "action_items": [
                    {
                        "description": "Fix login crash",
                        "owner": "Alice",
                        "due_date": "EOD",
                        "priority": "High"
                    },
                    {
                        "description": "Update documentation",
                        "owner": "Charlie",
                        "due_date": "Friday",
                        "priority": "Low"
                    }
                ]
            }
