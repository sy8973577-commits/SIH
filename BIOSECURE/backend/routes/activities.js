const express = require('express');
const router = express.Router();
const ActivityLog = require('../models/ActivityLog'); // Assuming ActivityLog model is loaded

// @route   GET /api/activities/recent
// @desc    Get recent activities
// @access  Private (add auth middleware if needed)
router.get('/recent', async (req, res) => {
  try {
    // Fetch the most recent activities, e.g., last 20
    const activities = await ActivityLog.find()
      .sort({ timestamp: -1 }) // Sort by most recent first
      .limit(20) // Limit to 20 activities
      .populate('userId', 'name email') // Populate user details if userId is present
      .populate('relatedEntityId'); // Populate related entity details if present

    res.json(activities);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;