# app.py
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import requests
import joblib

app = FastAPI(
    title="🔥 AI 기반 화재 예측 API",
    description="기상 데이터 기반 화재 위험도 예측을 제공하는 API 서버",
    version="1.0.0"
)

#  CORS 설정 (React / Spring 통신 허용)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#  환경설정
OPENWEATHER_KEY = "MY_KEY"  
MODEL_PATH = "fire_model.pkl"

#  AI 모델 로드
try:
    model = joblib.load(MODEL_PATH)
    print("🔥 model loaded:", MODEL_PATH)
except Exception as e:
    print("❌ model load failed:", e)
    model = None


#  루트 경로 테스트용
@app.get("/")
def root():
    return {"message": "🔥 Fire Prediction AI Server is Running"}


#  예측 엔드포인트
@app.post("/predict")
async def predict(request: Request):
    data = await request.json()
    city = data.get("city", "Seoul")

    #  OpenWeather API 요청
    url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={OPENWEATHER_KEY}&units=metric"
    res = requests.get(url)

    if res.status_code != 200:
        return {"error": f"Failed to fetch weather data for {city}. (HTTP {res.status_code})"}

    weather = res.json()

    #  안정적인 데이터 추출
    temp = weather.get("main", {}).get("temp", 0.0)
    humidity = weather.get("main", {}).get("humidity", 0.0)
    wind = weather.get("wind", {}).get("speed", 0.0)

    #  AI 예측
    if model:
        try:
            pred = model.predict([[temp, humidity, wind]])[0]
        except Exception as e:
            print(⚠️ 예측 오류:", e)
            pred = "unknown"
    else:
        pred = "unknown"

    return {
        "city": city,
        "temperature": round(temp, 2),
        "humidity": round(humidity, 2),
        "wind_speed": round(wind, 2),
        "predicted_risk": pred
    }
