const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const LogEntry = require('../models/LogEntry');
const Alert = require('../models/Alert');
const Vaccination = require('../models/Vaccination');
const Animal = require('../models/Animal');
const mongoose = require('mongoose');
const moment = require('moment');

// @route   GET /api/analytics
// @desc    Get analytics data for the logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. KPI Cards
    const newAlertsCount = await Alert.countDocuments({ user: new mongoose.Types.ObjectId(userId), isRead: false });

    // Biosecurity Score Calculation
    // 1. Logbook Consistency (30 points max)
    const thirtyDaysAgo = moment().subtract(30, 'days').toDate();
    const uniqueLogDays = await LogEntry.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } } } },
      { $count: "count" }
    ]);
    const uniqueDaysWithEntries = uniqueLogDays.length > 0 ? uniqueLogDays[0].count : 0;
    const logbookScore = (uniqueDaysWithEntries / 30) * 30;

    // 2. Vaccination Compliance (25 points max)
    const administeredVaccinations = await Vaccination.countDocuments({ user: new mongoose.Types.ObjectId(userId), status: 'administered' });
    const scheduledVaccinations = await Vaccination.countDocuments({ user: new mongoose.Types.ObjectId(userId), status: 'scheduled' });
    const vaccinationScore = (administeredVaccinations + scheduledVaccinations) > 0 ? (administeredVaccinations / (administeredVaccinations + scheduledVaccinations)) * 25 : 25;

    // 3. Alert Management (20 points max)
    const readAlerts = await Alert.countDocuments({ user: new mongoose.Types.ObjectId(userId), isRead: true });
    const totalAlerts = await Alert.countDocuments({ user: new mongoose.Types.ObjectId(userId) });
    const alertScore = totalAlerts > 0 ? (readAlerts / totalAlerts) * 20 : 20;

    // 4. Disease Outbreak Status (25 points max, penalty-based)
    let diseaseScore = 25;
    const sevenDaysAgo = moment().subtract(7, 'days').toDate();
    const criticalAlerts = await Alert.countDocuments({
      user: new mongoose.Types.ObjectId(userId),
      isRead: false,
      publishedAt: { $gte: sevenDaysAgo },
      $or: [
        { title: { $regex: /outbreak|disease/i } },
        { description: { $regex: /outbreak|disease/i } }
      ]
    });
    diseaseScore -= (criticalAlerts * 5);
    diseaseScore = Math.max(0, diseaseScore);

    let biosecurityScore = logbookScore + vaccinationScore + alertScore + diseaseScore;
    biosecurityScore = Math.min(100, biosecurityScore);

    const totalAnimalsCount = await Animal.countDocuments({ user: new mongoose.Types.ObjectId(userId) });
    const liveAnimalsCount = await Animal.countDocuments({ user: new mongoose.Types.ObjectId(userId), status: 'Alive' });
    const animalsByType = await Animal.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), status: 'Alive' } },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    const complianceRate = (administeredVaccinations + scheduledVaccinations) > 0 ? (administeredVaccinations / (administeredVaccinations + scheduledVaccinations)) * 100 : 100;

    // 3. Biosecurity Score History (placeholder)
    const biosecurityHistory = [
      { date: 'Week 1', score: 82 },
      { date: 'Week 2', score: 85 },
      { date: 'Week 3', score: 83 },
      { date: 'Week 4', score: 88 },
    ];

    // 4. Risk Factor Analysis (placeholder)
    const riskFactorAnalysis = {
      highRisk: [
        { name: 'Visitor Protocols', compliance: 45 },
      ],
      strongAreas: [
        { name: 'Hand Hygiene', compliance: 92 },
      ]
    };

    // 5. Recommended Actions (placeholder)
    const recommendedActions = [
      { id: 1, title: 'Strengthen visitor protocols', description: 'Implement mandatory PPE and disinfection procedures.', priority: 'high' },
    ];

    res.json({
      kpi: {
        biosecurityScore: { value: biosecurityScore.toFixed(0), change: '+2.5%', trend: 'up' },
        newAlerts: { value: newAlertsCount, change: '+1', trend: 'down' },
        complianceRate: { value: complianceRate.toFixed(2) + '%', change: '+1.2%', trend: 'up' },
      },
      biosecurityHistory,
      riskFactorAnalysis,
      recommendedActions,
      animalStats: {
        totalAnimals: totalAnimalsCount,
        // deadAnimals: deadAnimalsCount, // Removed
        liveAnimals: liveAnimalsCount,
        animalsByType,
      }
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
