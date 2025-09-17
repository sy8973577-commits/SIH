const mongoose = require('mongoose');

const VaccinationSchema = new mongoose.Schema({
  animalId: {
    type: String,
    required: true,
  },
  vaccineType: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  notes: {
    type: String,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  status: {
    type: String, // e.g., 'scheduled', 'administered'
    default: 'scheduled',
  },
});

module.exports = mongoose.model('Vaccination', VaccinationSchema);
