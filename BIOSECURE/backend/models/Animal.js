const mongoose = require('mongoose');

const AnimalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  animalId: {
    type: String,
    required: true,
    unique: true, // Ensure unique animal IDs per user
  },
  type: {
    type: String,
    required: true, // e.g., 'Cattle', 'Poultry', 'Sheep', 'Pig'
  },
  status: {
    type: String,
    enum: ['Alive', 'Sold'], // Removed 'Dead'
    default: 'Alive',
  },
  dateOfBirth: {
    type: Date,
  },
  dateOfPurchase: { // New field
    type: Date,
  },
  gender: {
    type: String,
  },
  breed: {
    type: String,
  },
}, { timestamps: true });

module.exports = mongoose.model('Animal', AnimalSchema);
