const mongoose = require('mongoose');

const RiskAssessmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true }, // Assuming a direct score is stored
  // You might have other fields like answers to questions, date, etc.
}, { timestamps: true });

module.exports = mongoose.model('RiskAssessment', RiskAssessmentSchema);
