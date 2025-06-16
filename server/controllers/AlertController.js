const Medicine = require('../models/Medicine');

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
}

module.exports = AlertController;