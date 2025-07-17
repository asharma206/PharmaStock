// services/alertService.js
const Medicine = require("../models/Medicine");
const Alert = require("../models/Alert");

async function generateAlerts() {
  const now = new Date();
  const threshold = new Date();
  threshold.setDate(now.getDate() + 30);

  const lowStockMeds = await Medicine.find({ quantity: { $lt: 10 } });
  const nearExpiryMeds = await Medicine.find({ expiryDate: { $lte: threshold } });

  const newAlerts = [];

  for (const med of [...lowStockMeds, ...nearExpiryMeds]) {
    const type = med.quantity < 10 ? "low_stock" : "near_expiry";

    const existing = await Alert.findOne({
      medicineId: med._id,
      type,
      status: "active",
    });

    if (!existing) {
      const alert = await Alert.create({
        medicineId: med._id,
        type,
        triggeredAt: now,
        message:
          type === "low_stock"
            ? `${med.name} is low in stock. Qty: ${med.quantity}`
            : `${med.name} is nearing expiry on ${med.expiryDate.toDateString()}`,
      });

      newAlerts.push(alert);
    }
  }

  return newAlerts;
}

module.exports = { generateAlerts };
