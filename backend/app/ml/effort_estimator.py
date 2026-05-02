import random

def predict_effort(features_count: int, complexity: int, team_size: int, hourly_rate: float) -> dict:
    """
    Simulates ML and algorithmic estimations for project effort and cost.
    Complexity is 1-10.
    """
    
    # 1. COCOMO II (Simulated Algorithmic Baseline)
    # Effort = A * (Size)^B * Cost Multipliers
    # We will simulate Size = features_count * complexity
    base_size = features_count * (complexity * 1.5)
    
    # A = 2.94, B = 1.1 (standard COCOMO nominal constants)
    cocomo_hours = 2.94 * (base_size ** 1.1) 
    # adjust slightly based on team size (diminishing returns)
    if team_size > 5:
        cocomo_hours *= 1.2 # communication overhead
    elif team_size == 0:
        team_size = 1
    
    cocomo_hours = round(cocomo_hours, 1)
    cocomo_cost = round(cocomo_hours * hourly_rate, 2)

    # 2. Use Case Points (UCP)
    # Simulating UCP: UCP = UUCP * TCF * ECF
    # UUCP (Unadjusted) = features_count * weight
    uucp = features_count * (complexity * 2.0)
    # Environmental/Technical factor usually between 0.7 and 1.3
    tcf = 0.9 + (complexity * 0.05)
    ucp_hours = uucp * tcf * 15  # Assume 15 hours per UCP
    ucp_hours = round(ucp_hours, 1)
    ucp_cost = round(ucp_hours * hourly_rate, 2)

    # 3. Random Forest Regression (Simulated ML)
    # A trained model would likely find a non-linear but highly correlated value.
    # We simulate this by taking a blend of the algorithms with some gaussian noise
    avg_algo = (cocomo_hours + ucp_hours) / 2
    
    # Add random noise +/- 15% to simulate a data-driven model learning specific historical patterns
    rf_jitter = random.uniform(0.85, 1.15)
    rf_hours = round(avg_algo * rf_jitter, 1)
    rf_cost = round(rf_hours * hourly_rate, 2)

    # 4. Ensemble Estimate (Weighted average)
    # E.g., 20% COCOMO, 20% UCP, 60% Random Forest
    ensemble_hours = (cocomo_hours * 0.2) + (ucp_hours * 0.2) + (rf_hours * 0.6)
    ensemble_hours = round(ensemble_hours, 1)
    ensemble_cost = round(ensemble_hours * hourly_rate, 2)

    return {
        "cocomo": {
            "hours": cocomo_hours,
            "cost": cocomo_cost
        },
        "ucp": {
            "hours": ucp_hours,
            "cost": ucp_cost
        },
        "random_forest": {
            "hours": rf_hours,
            "cost": rf_cost
        },
        "ensemble": {
            "hours": ensemble_hours,
            "cost": ensemble_cost
        }
    }
