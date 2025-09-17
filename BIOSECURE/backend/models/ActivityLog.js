const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Assuming you have a User model
    required: false // Activity might not always be tied to a specific user (e.g., sensor event)
  },
  activityType: {
    type: String,
    required: true,
    enum: [
      'article_viewed',
      'logbook_entry_created',
      'logbook_entry_updated',
      'logbook_entry_deleted',
      'farm_event_recorded', // For farm-specific events
      'vaccination_recorded',
      'alert_triggered',
      'profile_updated',
      'knowledge_article_created', // For when an admin creates an article
      // Add more types as needed
    ]
  },
  description: {
    type: String,
    required: true
  },
  relatedEntityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false // Not all activities will have a related entity
  },
  relatedEntityType: {
    type: String,
    required: false,
    enum: ['KnowledgeArticle', 'LogEntry', 'Vaccination', 'Alert', 'User', 'FarmEvent'] // Match your model names
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);