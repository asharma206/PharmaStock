
import requests
import pandas as pd
from prophet import Prophet
import json
import argparse
from datetime import datetime
from pymongo import MongoClient, UpdateOne
from bson import ObjectId

parser = argparse.ArgumentParser()
parser.add_argument("--days", type=int, default=365, help="Number of days to forecast")
args = parser.parse_args()

SALES_API_URL = "http://localhost:5050/sales/export"
MONGODB_URI = "mongodb+srv://pharmastock:VP50aZlbxy61UlvW@pharmastock.bsitdxz.mongodb.net/pharmastock?retryWrites=true&w=majority&appName=pharmastock"
DB_NAME = "pharmastock"
COLLECTION_NAME = "forecasts"
EXPORT_FILE = "forecast_results.json"

HEADERS = {
    # "Authorization": "Bearer <YOUR_TOKEN>"
}

print("Fetching sales data...")
response = requests.get(SALES_API_URL, headers=HEADERS)
response.raise_for_status()
sales_data = response.json()

df = pd.DataFrame(sales_data)
df["saleDate"] = pd.to_datetime(df["saleDate"]).dt.tz_localize(None)

cutoff = pd.to_datetime("today") - pd.Timedelta(days=180)
df = df[df["saleDate"] >= cutoff]

forecast_results = []

for medicine_id, group in df.groupby("medicineId"):
    daily = group.groupby("saleDate").agg({"quantitySold": "sum"}).reset_index()
    daily = daily.rename(columns={"saleDate": "ds", "quantitySold": "y"})

    if len(daily) < 4 or daily["y"].sum() < 5:
        continue

    daily["y"] = daily["y"].clip(upper=daily["y"].quantile(0.95))

    model = Prophet(
        yearly_seasonality=True,
        weekly_seasonality=True,
        daily_seasonality=False
    )
    model.fit(daily)

    future = model.make_future_dataframe(periods=args.days)
    forecast = model.predict(future)
    forecast = forecast[forecast["ds"] > daily["ds"].max()]

    for _, row in forecast.iterrows():
        forecast_results.append({
            "medicineId": ObjectId(medicine_id),
            "date": row["ds"].date().isoformat(),
            "predictedQty": max(0, round(row["yhat"])),
            "generatedAt": datetime.today().isoformat()
        })

with open(EXPORT_FILE, "w") as f:
    json.dump([
        {
            "medicineId": str(f["medicineId"]),
            "date": f["date"],
            "predictedQty": f["predictedQty"],
            "generatedAt": f["generatedAt"]
        } for f in forecast_results
    ], f, indent=2)

print(f"Forecast complete: {len(forecast_results)} predictions saved to {EXPORT_FILE}")

print("Inserting into MongoDB...")

client = MongoClient(MONGODB_URI)
db = client[DB_NAME]
collection = db[COLLECTION_NAME]

operations = [
    UpdateOne(
        {"medicineId": forecast["medicineId"], "date": forecast["date"]},
        {"$set": forecast},
        upsert=True
    )
    for forecast in forecast_results
]

result = collection.bulk_write(operations)
print(f"Forecasts saved to DB: {result.upserted_count} upserted, {result.modified_count} modified")
