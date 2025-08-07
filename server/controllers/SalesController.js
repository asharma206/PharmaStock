const Sale = require("../models/Sale");
const Medicine = require("../models/Medicine");

class SalesController {
  static async getOne(req, res) {
    try {
      const sale = await Sale.findById(req.params.id).populate(
        "medicineId",
        "name",
      );
      if (!sale) return res.status(404).send("Sale not found");
      res.json(sale);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  static async update(req, res) {
    try {
      const { medicineId, quantitySold, saleDate } = req.body;
      const sale = await Sale.findByIdAndUpdate(
        req.params.id,
        { medicineId, quantitySold, saleDate },
        { new: true },
      );
      if (!sale) return res.status(404).send("Sale not found");
      res.json(sale);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  static async delete(req, res) {
    try {
      await Sale.findByIdAndDelete(req.params.id);
      res.send("Sale deleted");
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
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

  static async getLast3MonthsSummary(req, res) {
    const now = new Date();

    const start = new Date(now.getFullYear(), now.getMonth() - 3, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 1);

    const summary = await Sale.aggregate([
      {
        $match: {
          saleDate: {
            $gte: start,
            $lt: end,
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$saleDate" },
            month: { $month: "$saleDate" },
          },
          totalQuantitySold: { $sum: "$quantitySold" },
        },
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
                  { $toString: "$_id.month" },
                ],
              },
            ],
          },
          pv: "$totalQuantitySold",
        },
      },
      { $sort: { name: 1 } },
    ]);

    res.json(summary);
  }

  static async exportSales(req, res) {
    const { from, to } = req.query;

    const filter = {};

    if (from || to) {
      filter.saleDate = {};
      if (from) filter.saleDate.$gte = new Date(from);
      if (to) filter.saleDate.$lte = new Date(to);
    }

    const sales = await Sale.find(filter, {
      medicineId: 1,
      quantitySold: 1,
      saleDate: 1,
      _id: 0,
    });

    res.json(sales);
  }

  static async getTotalQuantitySold(req, res) {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res
        .status(400)
        .json({ message: "Start and end dates are required" });
    }

    const start = new Date(startDate);
    const end = new Date(
      new Date(endDate).setDate(new Date(endDate).getDate() + 1),
    ); // make end inclusive

    const result = await Sale.aggregate([
      {
        $match: {
          saleDate: { $gte: start, $lt: end },
        },
      },
      {
        $group: {
          _id: null,
          totalQuantity: { $sum: "$quantitySold" },
        },
      },
    ]);

    const totalQuantity = result.length > 0 ? result[0].totalQuantity : 0;
    res.json({ totalQuantity });
  }

  static async getTopSellingMedicines(req, res) {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res
        .status(400)
        .json({ message: "Start and end dates are required" });
    }

    const start = new Date(startDate);
    const end = new Date(
      new Date(endDate).setDate(new Date(endDate).getDate() + 1),
    ); // make end inclusive

    const result = await Sale.aggregate([
      {
        $match: {
          saleDate: { $gte: start, $lt: end },
        },
      },
      {
        $lookup: {
          from: "medicines",
          localField: "medicineId",
          foreignField: "_id",
          as: "medicine",
        },
      },
      { $unwind: "$medicine" },
      {
        $group: {
          _id: "$medicine.name",
          totalQuantitySold: { $sum: "$quantitySold" },
        },
      },
      { $sort: { totalQuantitySold: -1 } },
      { $limit: 10 },
    ]);
    res.json(result);
  }

  static async getDailySalesTrend(req, res) {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res
        .status(400)
        .json({ message: "Start and end dates are required" });
    }

    const start = new Date(startDate);
    const end = new Date(
      new Date(endDate).setDate(new Date(endDate).getDate() + 1),
    ); // make end inclusive

    const result = await Sale.aggregate([
      {
        $match: {
          saleDate: { $gte: start, $lt: end },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$saleDate" },
          },
          totalQuantitySold: { $sum: "$quantitySold" },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    res.json(result);
  }
}

module.exports = SalesController;
