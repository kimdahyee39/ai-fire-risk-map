import requests

url = "http://localhost:8080/api/ai/predict"
data = {
    "temperature": 31.5,
    "humidity": 44.0,
    "wind_speed": 4.2
}

response = requests.post(url, json=data)
print(response.text)
