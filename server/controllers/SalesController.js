const Sale = require("../models/Sale");
const Medicine = require("../models/Medicine");

class SalesController {
  static async recordSale(req, res) {
    try {
      const { medicineId, quantitySold, saleDate } = req.body;

      const med = await Medicine.findById(medicineId);
      if (!med) return res.status(404).send("Medicine not found");

      if (med.quantity < quantitySold)
        return res.status(400).send("Insufficient stock");

      med.quantity -= quantitySold;
      await med.save();

      const sale = new Sale({ medicineId, quantitySold, saleDate });
      await sale.save();

      res.status(201).json(sale);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getSalesHistory(req, res) {
    try {
      const sales = await Sale.find().populate("medicineId", "name");
      res.json(sales);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
}

module.exports = SalesController;
