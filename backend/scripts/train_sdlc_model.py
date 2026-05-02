import os
import joblib
import random
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

# Ensure models directory exists
MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "app", "ml", "models")
os.makedirs(MODELS_DIR, exist_ok=True)
MODEL_PATH = os.path.join(MODELS_DIR, "sdlc_rf_model.joblib")

def generate_synthetic_data(num_samples=1000):
    """
    Generates synthetic project metrics data mapped to SDLC phases.
    Features: completion_rate, bug_count, dev_time_days, estimation_variance, code_quality_score
    Classes: Requirements, Design, Development, Testing, Deployment
    """
    X = []
    y = []
    
    for _ in range(num_samples):
        # We will heavily bias the random generation towards logical phase buckets
        # to ensure the model learns something similar to our heuristic rules,
        # but with natural variance.
        
        phase = random.choice(["Requirements", "Design", "Development", "Testing", "Deployment"])
        
        if phase == "Requirements":
            completion = random.uniform(0.0, 15.0)
            bugs = random.randint(0, 2)
            dev_time = random.uniform(1.0, 14.0)
            variance = random.uniform(0.0, 5.0)
            quality = random.uniform(80.0, 100.0)
            
        elif phase == "Design":
            completion = random.uniform(10.0, 35.0)
            bugs = random.randint(0, 3)
            dev_time = random.uniform(5.0, 20.0)
            variance = random.uniform(5.0, 15.0)
            quality = random.uniform(85.0, 100.0)
            
        elif phase == "Development":
            completion = random.uniform(30.0, 85.0)
            bugs = random.randint(1, 20)
            dev_time = random.uniform(15.0, 60.0)
            variance = random.uniform(10.0, 40.0)
            quality = random.uniform(60.0, 95.0)
            
        elif phase == "Testing":
            completion = random.uniform(80.0, 98.0)
            bugs = random.randint(5, 50)
            dev_time = random.uniform(40.0, 90.0)
            variance = random.uniform(5.0, 20.0)
            quality = random.uniform(50.0, 85.0)
            
        elif phase == "Deployment":
            completion = random.uniform(95.0, 100.0)
            bugs = random.randint(0, 5)
            dev_time = random.uniform(50.0, 100.0)
            variance = random.uniform(0.0, 10.0)
            quality = random.uniform(85.0, 100.0)
            
        # Add some random noise/outliers (5% chance)
        if random.random() < 0.05:
            completion = random.uniform(0.0, 100.0)
            bugs = random.randint(0, 50)
            dev_time = random.uniform(1.0, 100.0)
            variance = random.uniform(0.0, 50.0)
            quality = random.uniform(50.0, 100.0)
            
        X.append([completion, bugs, dev_time, variance, quality])
        y.append(phase)
        
    return np.array(X), np.array(y)

def train_and_save_model():
    print("Generating synthetic dataset...")
    X, y = generate_synthetic_data(num_samples=2000)
    
    print(f"Dataset shape: X={X.shape}, y={y.shape}")
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training RandomForestClassifier...")
    clf = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
    clf.fit(X_train, y_train)
    
    print("Evaluating model...")
    y_pred = clf.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"Model Accuracy: {accuracy:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    print(f"Saving model to {MODEL_PATH}...")
    joblib.dump(clf, MODEL_PATH)
    print("Model saved successfully. The SDLC Phase Classifier will now use this trained model.")

if __name__ == "__main__":
    train_and_save_model()
