
const mongoose = require('mongoose');

const LogEntrySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  type: {
    type: String,
  },
  animalId: {
    type: String,
  },
}, { timestamps: true });

module.exports = mongoose.model('LogEntry', LogEntrySchema);
