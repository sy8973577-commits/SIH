const mongoose = require('mongoose');

const HealthRecordSchema = new mongoose.Schema({
  animal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Animal',
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  observationType: {
    type: String,
    required: true, // e.g., "General Check", "Symptom", "Treatment", "Medication", "Weight", "Temperature"
  },
  description: {
    type: String,
  },
  symptoms: {
    type: [String], // Array of strings
  },
  diagnosis: {
    type: String,
  },
  treatment: {
    type: String,
  },
  medication: {
    type: Object, // { name: string, dosage: string, frequency: string }
  },
  parameters: {
    type: Object, // { weight: number, temperature: number, ... }
  },
  recordedBy: {
    type: String, // e.g., "Farmer", "Vet"
  },
  status: { type: String, enum: ['alive', 'dead', 'recovered'], default: 'alive' }, // Added status field
}, { timestamps: true });

module.exports = mongoose.model('HealthRecord', HealthRecordSchema);