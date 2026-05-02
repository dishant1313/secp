import sys
import os

# Ensure app can be imported
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.ml.sdlc_classifier import sdlc_classifier
import json

tests = [
    {
        "name": "Brand new project",
        "features": {
            "completion_rate": 5.0,
            "bug_count": 0,
            "dev_time_days": 2,
            "estimation_variance": 0.0,
            "code_quality_score": 100.0
        }
    },
    {
        "name": "Mid-development with bad estimates",
        "features": {
            "completion_rate": 45.0,
            "bug_count": 2,
            "dev_time_days": 20,
            "estimation_variance": 40.0,
            "code_quality_score": 85.0
        }
    },
    {
        "name": "Late stages with many bugs (Testing)",
        "features": {
            "completion_rate": 88.0,
            "bug_count": 15,
            "dev_time_days": 40,
            "estimation_variance": 10.0,
            "code_quality_score": 65.0
        }
    },
    {
        "name": "Ready for deploy",
        "features": {
            "completion_rate": 98.0,
            "bug_count": 1,
            "dev_time_days": 60,
            "estimation_variance": 5.0,
            "code_quality_score": 95.0
        }
    }
]

print("Running SDLC Engine Tests...\n")
for t in tests:
    phase, conf = sdlc_classifier.predict(t["features"])
    print(f"Scenario: {t['name']}")
    print(f"-> Predicted Phase: {phase}")
    print(f"-> Confidence     : {conf}%")
    print("-" * 40)
