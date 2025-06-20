const Medicine = require("../models/Medicine");

class MedicineController {
  static async getOne(req, res) {
    try {
      const medicine = await Medicine.findById(req.params.id);
      if (!medicine) {
        return res.status(404).json({ message: "Medicine not found" });
      }
      res.json(medicine);
    } catch (error) {
      res
        .status(500)
        .json({ message: "Error retrieving medicine", error: error.message });
    }
  }

  static async getAll(req, res) {
    const meds = await Medicine.find();
    res.json(meds);
  }

  static async create(req, res) {
    const med = new Medicine(req.body);
    await med.save();
    res.status(201).json(med);
  }

  static async update(req, res) {
    const med = await Medicine.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(med);
  }

  static async delete(req, res) {
    await Medicine.findByIdAndDelete(req.params.id);
    res.send("Medicine deleted");
  }
}

module.exports = MedicineController;
