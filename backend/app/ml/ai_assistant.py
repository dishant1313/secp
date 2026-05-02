import os
import json
from google import genai
from google.genai import types
from typing import Dict, Any, List
from sqlalchemy.orm import Session

from app.models.sprint import Sprint
from app.models.risk import Risk
from app.models.team_metrics import DeveloperMetric
from app.models.project import Project

class DevLensAIEngine:
    
    @staticmethod
    def _gather_project_context(db: Session, project_id: int) -> str:
        """
        Simulates the retrieval (R) part of RAG by querying the local database
        for the current state of the project to inject into the LLM context.
        """
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            return "Project not found."

        # Get active sprint
        sprint = db.query(Sprint).filter(Sprint.project_id == project_id).order_by(Sprint.end_date.desc()).first()
        sprint_info = f"Current Sprint: {sprint.name}. Goal: {sprint.goal}. Status: {sprint.status}." if sprint else "No active sprint."

        # Get top 3 risks
        risks = db.query(Risk).filter(Risk.project_id == project_id).order_by(Risk.severity.desc()).limit(3).all()
        risk_info = "Top Risks: " + ", ".join([f"{r.title} ({r.severity})" for r in risks]) if risks else "No major risks tracked."

        # Get top burnout risk developer
        devs = db.query(DeveloperMetric).filter(DeveloperMetric.project_id == project_id).order_by(DeveloperMetric.burnout_risk_score.desc()).limit(1).all()
        dev_info = f"Highest Burnout Risk: {devs[0].developer_name} (Score: {devs[0].burnout_risk_score}/100, Level: {devs[0].burnout_risk_level})" if devs else "No developer metrics available."

        context = f"""
        PROJECT CONTEXT FOR DevLens AI:
        Project Name: {project.name}
        Description: {project.description}
        {sprint_info}
        {risk_info}
        {dev_info}
        """
        return context

    @staticmethod
    def generate_response(db: Session, project_id: int, user_message: str, chat_history: List[Dict[str, str]] = None) -> Dict[str, Any]:
        """
        Generates an AI response using the gathered project context and conversation history.
        """
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            return {
                "answer": "SIMULATED RAG RESPONSE: Ensure GEMINI_API_KEY is set in your environment. \n\nI would have answered your question using the project's current risk and sprint metrics.",
                "confidence": "Medium",
                "suggested_action": None
            }

        client = genai.Client(api_key=api_key)
        
        # We use a structured JSON schema for the response
        generation_config = types.GenerateContentConfig(
            temperature=0.2,
            response_mime_type="application/json",
            response_schema={
                "type": "OBJECT",
                "properties": {
                    "answer": {"type": "STRING", "description": "The conversational reply to the user's question, grounded strictly in the provided context."},
                    "confidence": {"type": "STRING", "description": "High, Medium, or Low based on how confident you are that the context contains the answer."},
                    "suggested_action": {"type": "STRING", "description": "An optional action keyword like 'generate_report', 'create_ticket', or null if no action is needed."}
                },
                "required": ["answer", "confidence"]
            }
        )

        context = DevLensAIEngine._gather_project_context(db, project_id)
        
        # Build prompt
        prompt = f"""
        You are the DevLens AI Assistant, an expert technical project manager and data analyst.
        Answer the user's question accurately using ONLY the project context provided below.
        If the context does not contain the answer, politely state that you do not have enough data.
        
        {context}
        
        Recent Conversation History:
        {chat_history or 'No history.'}
        
        User's Question:
        {user_message}
        """

        try:
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt,
                config=generation_config
            )
            return json.loads(response.text)
        except Exception as e:
            print(f"Gemini API Error: {e}")
            return {
                "answer": "I'm sorry, I encountered an error while processing your request.",
                "confidence": "Low",
                "suggested_action": None
            }
