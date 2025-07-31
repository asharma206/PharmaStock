const Sale = require("../models/Sale");
const Medicine = require("../models/Medicine");
const Forecast = require("../models/Forecast");

class ForecastController {
  static async predictRestocking(req, res) {
    try {
      const medicines = await Medicine.find();
      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

      const predictions = await Promise.all(
        medicines.map(async (med) => {
          const sales = await Sale.find({
            medicineId: med._id,
            saleDate: { $gte: lastMonth, $lte: now },
          });

          const totalSold = sales.reduce((sum, s) => sum + s.quantitySold, 0);

          // === AI-BASED FORECASTING START ===
          // Simulating a simple linear prediction: future demand = average daily sales * 30 + buffer
          const days = Math.max((now - lastMonth) / (1000 * 60 * 60 * 24), 1);
          const avgDailySales = totalSold / days;
          const predictedMonthlyNeed = Math.ceil(avgDailySales * 30);
          const buffer = 10; // buffer stock
          const recommendedRestock =
            predictedMonthlyNeed + buffer - med.quantity;
          // === AI-BASED FORECASTING END ===

          return {
            medicine: med.name,
            currentStock: med.quantity,
            predictedMonthlyNeed,
            recommendedRestock: recommendedRestock > 0 ? recommendedRestock : 0,
            isRestockNeeded: recommendedRestock > 0,
          };
        }),
      );

      res.json(predictions);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  static async generateAlertSummary(req, res) {
    try {
      const today = new Date();
      const nearExpiryThreshold = new Date();
      nearExpiryThreshold.setDate(today.getDate() + 30);

      const lowStock = await Medicine.find({ quantity: { $lt: 10 } });
      const nearExpiry = await Medicine.find({
        expiryDate: { $lte: nearExpiryThreshold },
      });

      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const restockPredictions = await Promise.all(
        (await Medicine.find()).map(async (med) => {
          const sales = await Sale.find({
            medicineId: med._id,
            saleDate: { $gte: lastMonth, $lte: now },
          });
          const totalSold = sales.reduce((sum, s) => sum + s.quantitySold, 0);
          const avgDailySales =
            totalSold / Math.max((now - lastMonth) / (1000 * 60 * 60 * 24), 1);
          const predictedMonthlyNeed = Math.ceil(avgDailySales * 30);
          const buffer = 10;
          const recommendedRestock =
            predictedMonthlyNeed + buffer - med.quantity;

          return recommendedRestock > 0
            ? {
                medicine: med.name,
                currentStock: med.quantity,
                recommendedRestock,
              }
            : null;
        }),
      );

      res.json({
        lowStock: lowStock.map((m) => ({ name: m.name, quantity: m.quantity })),
        nearExpiry: nearExpiry.map((m) => ({
          name: m.name,
          expiryDate: m.expiryDate,
        })),
        restockNeeded: restockPredictions.filter((p) => p !== null),
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  static async bulkInsert(req, res) {
    const data = req.body;

    if (!Array.isArray(data)) return res.status(400).send("Invalid data format");

    const operations = data.map((entry) => ({
      updateOne: {
        filter: { medicineId: entry.medicineId, date: new Date(entry.date) },
        update: { $set: { predictedQty: entry.predictedQty } },
        upsert: true,
      },
    }));

    await Forecast.bulkWrite(operations);
    res.status(200).json({ message: "Forecasts updated" });
  }

  static async getForecastByMedicine(req, res) {
    const { medicineId } = req.params;
    const forecasts = await Forecast.find({ medicineId }).sort("date");
    res.json(forecasts);
  }

  static async getSummary(req, res) {
    try {
      const forecasts = await Forecast.aggregate([
        {
          $group: {
            _id: "$medicineId",
            next30dAvg: { $avg: "$predictedQty" },
            maxDay: { $max: "$predictedQty" },
            minDay: { $min: "$predictedQty" },
            trend: {
              $push: {
                date: "$date",
                qty: "$predictedQty",
              },
            },
          },
        },
        {
          $lookup: {
            from: "medicines",
            localField: "_id",
            foreignField: "_id",
            as: "medicine",
          },
        },
        { $unwind: "$medicine" },
        {
          $project: {
            medicineId: "$_id",
            name: "$medicine.name",
            category: "$medicine.category",
            next30dAvg: 1,
            maxDay: 1,
            minDay: 1,
            trend: { $slice: ["$trend", -30] },
            stock: "$medicine.quantity",
            recommendedRestock: {
              $cond: [{ $lt: ["$medicine.quantity", "$next30dAvg"] }, true, false],
            },
          },
        },
      ]);

      res.json(forecasts);
    } catch (error) {
      console.error("Forecast summary error:", error);
      res.status(500).json({ error: "Failed to summarize forecasts" });
    }
  }
}

module.exports = ForecastController;
