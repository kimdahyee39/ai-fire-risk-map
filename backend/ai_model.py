import numpy as np
import joblib
import pandas as pd

# 간단한 예측 로직 (AI 모델이 아직 없으므로 예시로)
def predict_fire_risk(temp, humidity, wind):
    score = (temp * 0.6) - (humidity * 0.3) + (wind * 0.2)

    if score > 25:
        return "high"
    elif score > 15:
        return "medium"
    else:
        return "low"
