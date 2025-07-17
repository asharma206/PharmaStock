const Medicine = require("../models/Medicine");
const Alert = require("../models/Alert");
const { generateAlerts } = require("../services/alertService");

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
    try {
      const newAlerts = await generateAlerts();
      res.status(201).json({ newAlerts });
    } catch (err) {
      res.status(500).json({ error: "Alert generation failed" });
    }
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
