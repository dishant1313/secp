import os
import joblib
import numpy as np
from typing import Dict, Tuple

MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", "sdlc_rf_model.joblib")

class SDLCPhaseClassifier:
    """
    Random Forest SDLC Phase predictor.
    Uses a trained scikit-learn model if available, otherwise falls back to deterministic heuristics.
    """
    
    PHASES = ["Requirements", "Design", "Development", "Testing", "Deployment"]

    def __init__(self):
        self.model = None
        if os.path.exists(MODEL_PATH):
            try:
                self.model = joblib.load(MODEL_PATH)
                print(f"[DevLens] Loaded trained ML model for SDLC classification from {MODEL_PATH}")
            except Exception as e:
                print(f"[DevLens] Failed to load trained SDLC model: {e}. Falling back to heuristics.")

    def predict(self, features: Dict[str, float]) -> Tuple[str, float]:
        """
        Takes project metrics and returns the predicted phase and confidence score.
        """
        completion_rate = features.get("completion_rate", 0.0) # 0 to 100
        bug_count = features.get("bug_count", 0.0)
        dev_time_days = features.get("dev_time_days", 0.0)
        estimation_variance = features.get("estimation_variance", 0.0)
        code_quality_score = features.get("code_quality_score", 100.0)

        if self.model:
            # Prepare feature array in the exact order trained
            X = np.array([[
                completion_rate, 
                bug_count, 
                dev_time_days, 
                estimation_variance, 
                code_quality_score
            ]])
            
            predicted_phase = self.model.predict(X)[0]
            
            # Get probability/confidence
            probs = self.model.predict_proba(X)[0]
            # Probabilities are sorted by the model's classes_ property
            class_idx = np.where(self.model.classes_ == predicted_phase)[0][0]
            confidence = probs[class_idx] * 100.0
            
            return predicted_phase, round(confidence, 2)

        # -------------------------------------------------------------
        # FALLBACK: Heuristic Decision Tree Logic
        # -------------------------------------------------------------
        confidence = 85.0 # Base confidence
        predicted_phase = "Requirements"

        if completion_rate < 10.0:
            predicted_phase = "Requirements"
            if dev_time_days > 14:
                confidence -= 15.0 # Unusually long requirements gathering
        elif completion_rate < 30.0:
            predicted_phase = "Design"
        elif completion_rate < 85.0:
            predicted_phase = "Development"
            # In active development, estimating is tricky
            if estimation_variance > 30.0:
                confidence -= 20.0
        elif completion_rate >= 85.0 and bug_count > 5:
            predicted_phase = "Testing"
            # Expected a high bug count here, if code quality is awful, high confidence we are stuck here
            if code_quality_score < 70.0:
                confidence += 5.0
        elif completion_rate >= 95.0 and bug_count <= 5:
            predicted_phase = "Deployment"
            if code_quality_score > 90.0:
                confidence += 10.0
        else:
            # Edge case heuristic fallbacks
            predicted_phase = "Testing"
            confidence = 50.0

        # Cap confidence
        confidence = min(max(confidence, 10.0), 99.9)
        
        return predicted_phase, round(confidence, 2)

sdlc_classifier = SDLCPhaseClassifier()
