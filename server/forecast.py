import requests
import pandas as pd
from prophet import Prophet
import json

# CONFIGURATION
SALES_API_URL = "http://localhost:5050/api/sales/export"
EXPORT_FILE = "forecast_results.json"

# Optional: Add headers for auth if needed
HEADERS = {
    # "Authorization": "Bearer YOUR_FIREBASE_TOKEN"
}

# Step 1: Fetch sales data from your API
print("🔄 Fetching sales data...")
response = requests.get(SALES_API_URL, headers=HEADERS)
response.raise_for_status()
sales_data = response.json()

# Step 2: Load into DataFrame
df = pd.DataFrame(sales_data)
df["saleDate"] = pd.to_datetime(df["saleDate"])

forecast_results = []

# Step 3: Group by medicineId and forecast for each
for medicine_id, group in df.groupby("medicineId"):
    daily = group.groupby("saleDate").agg({"quantitySold": "sum"}).reset_index()
    daily = daily.rename(columns={"saleDate": "ds", "quantitySold": "y"})

    if len(daily) < 2:
        continue  # Skip if not enough data to train

    model = Prophet(daily_seasonality=False, weekly_seasonality=True)
    model.fit(daily)

    future = model.make_future_dataframe(periods=30)
    forecast = model.predict(future)

    forecast = forecast[forecast["ds"] > daily["ds"].max()]  # only future

    for _, row in forecast.iterrows():
        forecast_results.append({
            "medicineId": medicine_id,
            "date": row["ds"].date().isoformat(),
            "predictedQty": max(0, round(row["yhat"]))
        })

# Step 4: Save results to JSON
with open(EXPORT_FILE, "w") as f:
    json.dump(forecast_results, f, indent=2)

print(f"✅ Forecast complete. Saved to {EXPORT_FILE}")
