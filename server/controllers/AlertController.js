const Medicine = require("../models/Medicine");
const Alert = require("../models/Alert");

class AlertController {
  static async lowStock(req, res) {
    const meds = await Medicine.find({ quantity: { $lt: 10 } });
    res.json(meds);
  }

  static async nearExpiry(req, res) {
    const today = new Date();
    const threshold = new Date();
    threshold.setDate(today.getDate() + 30);
    const meds = await Medicine.find({ expiryDate: { $lte: threshold } });
    res.json(meds);
  }
  // GET /api/alerts
  static async getAll(req, res) {
    const alerts = await Alert.find().populate("medicineId");
    res.json(alerts);
  }

  // GET /api/alerts/:id
  static async getOne(req, res) {
    const alert = await Alert.findById(req.params.id).populate("medicineId");
    if (!alert) return res.status(404).send("Alert not found");
    res.json(alert);
  }

  // POST /api/alerts/generate
  static async generateAlerts(req, res) {
    const now = new Date();
    const threshold = new Date();
    threshold.setDate(now.getDate() + 30);

    const lowStockMeds = await Medicine.find({ quantity: { $lt: 10 } });
    const nearExpiryMeds = await Medicine.find({
      expiryDate: { $lte: threshold },
    });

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
          message:
            type === "low_stock"
              ? `${med.name} is low in stock. Qty: ${med.quantity}`
              : `${med.name} is nearing expiry on ${med.expiryDate.toDateString()}`,
        });

        newAlerts.push(alert);
      }
    }

    res.status(201).json({ newAlerts });
  }

  // PUT /api/alerts/:id
  static async acknowledge(req, res) {
    const alert = await Alert.findById(req.params.id);
    if (!alert) return res.status(404).send("Alert not found");

    alert.status = "acknowledged";
    alert.acknowledgedAt = new Date();
    await alert.save();

    res.json(alert);
  }

  // DELETE /api/alerts/:id
  static async delete(req, res) {
    await Alert.findByIdAndDelete(req.params.id);
    res.send("Alert deleted");
  }
}

module.exports = AlertController;
