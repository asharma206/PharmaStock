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
  static async getMonthlySummary(req, res) {
    const startOfMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1,
    );

    const summary = await Sale.aggregate([
      {
        $match: {
          saleDate: { $gte: startOfMonth },
        },
      },
      {
        $group: {
          _id: "$medicineId",
          totalSold: { $sum: "$quantitySold" },
        },
      },
      {
        $sort: { totalSold: -1 },
      },
      {
        $lookup: {
          from: "medicines",
          localField: "_id",
          foreignField: "_id",
          as: "medicine",
        },
      },
      {
        $unwind: "$medicine",
      },
      {
        $group: {
          _id: null,
          totalUnitsSold: { $sum: "$totalSold" },
          mostSelling: { $first: "$medicine.name" },
        },
      },
      {
        $project: {
          _id: 0,
          totalUnitsSold: 1,
          mostSelling: 1,
        },
      },
    ]);

    res.json(summary[0] || { totalUnitsSold: 0, mostSelling: null });
  }

  static async getLast3MonthsSummary(req, res){
      const now = new Date();
  
      const start = new Date(now.getFullYear(), now.getMonth() - 3, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 1);
  
      const summary = await Sale.aggregate([
        {
          $match: {
            saleDate: {
              $gte: start,
              $lt: end
            }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: "$saleDate" },
              month: { $month: "$saleDate" }
            },
            totalQuantitySold: { $sum: "$quantitySold" }
          }
        },
        {
          $project: {
            _id: 0,
            name: {
              $concat: [
                { $toString: "$_id.year" },
                "-",
                {
                  $cond: [
                    { $lt: ["$_id.month", 10] },
                    { $concat: ["0", { $toString: "$_id.month" }] },
                    { $toString: "$_id.month" }
                  ]
                }
              ]
            },
            pv: "$totalQuantitySold"
          }
        },
        { $sort: { name: 1 } }
      ]);
  
      res.json(summary);
    
  }
}

module.exports = SalesController;
