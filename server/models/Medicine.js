const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: String,
  batchNumber: String,
  category: String,
  expiryDate: Date,
  quantity: Number,
  price: Number,
  supplier: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Medicine', medicineSchema);