import os
import json
from google import genai
from google.genai import types
from typing import List, Dict

class UMLGenerator:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if self.api_key and self.api_key != "your_gemini_api_key_here":
            self.client = genai.Client(api_key=self.api_key)
        else:
            self.client = None

    def generate_reactflow_graph(self, requirements: List[Dict]) -> Dict:
        """
        Takes parsed requirements and asks Gemini to output a strict JSON structural graph
        mapped specifically for React Flow (nodes and edges).
        """
        if not self.client:
            return {"error": "Gemini API key not configured. Please set GEMINI_API_KEY in .env."}
            
        req_text = ""
        for i, req in enumerate(requirements):
            req_text += f"{i+1}. [{req['type']}] {req['description']}\n"
            
        prompt = f"""
        You are an expert Software Architect. 
        I have the following structured software requirements:
        {req_text}
        
        Generate a logical software architecture graph based on these requirements. 
        Your output MUST be a valid JSON object containing exactly two keys: "nodes" and "edges", perfectly formatted for React Flow.
        
        Rules:
        1. "nodes" is an array of objects. Each object MUST have:
           - "id" (string, e.g. "auth_service")
           - "position" (object with integer "x" and "y", space them out logically so they don't overlap)
           - "data" (object with "label" key containing the readable name, e.g. "Authentication Service")
           - "type" (optional string, e.g. "default", "input", "output")
        2. "edges" is an array of objects. Each object MUST have:
           - "id" (string, e.g. "e1-2")
           - "source" (string, matching a node id)
           - "target" (string, matching a node id)
           - "animated" (optional boolean, set true for dynamic flows)
           - "label" (optional string describing the connection)

        Return ONLY raw valid JSON. Do not return markdown blocks like ```json.
        """
        
        try:
            response = self.client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt
            )
            text = response.text.strip()
            
            # Clean up markdown formatting if the LLM injects it
            if text.startswith("```json"):
                text = text.replace("```json", "", 1)
            if text.startswith("```"):
                text = text.replace("```", "", 1)
            if text.endswith("```"):
                text = text.rsplit("```", 1)[0]
                
            graph_data = json.loads(text.strip())
            return {
                "nodes": graph_data.get("nodes", []),
                "edges": graph_data.get("edges", [])
            }
        except json.JSONDecodeError as je:
            return {"error": f"LLM returned invalid JSON logic: {str(je)}"}
        except Exception as e:
            return {"error": f"LLM generation failed: {str(e)}"}
