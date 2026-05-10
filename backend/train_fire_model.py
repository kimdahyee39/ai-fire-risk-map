import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib

#  1. 실제 학습용 데이터 로드
# CSV 파일에 다음 컬럼이 있다고 가정
# temperature, humidity, wind_speed, risk (low / medium / high)
data = pd.read_csv("fire_training_data.csv")

X = data[["temperature", "humidity", "wind_speed"]]
y = data["risk"]

#  2. 데이터 분리 및 모델 학습
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestClassifier(n_estimators=300, max_depth=10, random_state=42)
model.fit(X_train, y_train)

#  3. 모델 평가 및 저장
score = model.score(X_test, y_test)
print(f"🔥 모델 학습 완료 (정확도: {score*100:.2f}%)")

joblib.dump(model, "fire_model.pkl")
print(" 모델이 fire_model.pkl 로 저장되었습니다.")
