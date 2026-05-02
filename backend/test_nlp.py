import sys
import os

# Ensure app can be imported
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.nlp.requirements_extractor import nlp_engine
import json

sample_document = """
The system shall load the dashboard extremely fast. 
It must be written in Python. 
Users will use email and password for login, assuming standard flows. 
It should be highly secure.
"""

results = nlp_engine.process_text(sample_document)
print(json.dumps(results, indent=2))
