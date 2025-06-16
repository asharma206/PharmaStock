const Medicine = require('../models/Medicine');

class MedicineController {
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
    const med = await Medicine.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(med);
  }

  static async delete(req, res) {
    await Medicine.findByIdAndDelete(req.params.id);
    res.send('Medicine deleted');
  }
}

module.exports = MedicineController;