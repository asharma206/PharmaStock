const mongoose = require("mongoose");

const forecastSchema = new mongoose.Schema({
  medicineId: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine", required: true },
  date: { type: Date, required: true },
  predictedQty: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

forecastSchema.index({ medicineId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Forecast", forecastSchema);
