const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ActivityLog = require('../models/ActivityLog');
const Animal = require('../models/Animal');
const HealthRecord = require('../models/HealthRecord'); // Import HealthRecord
const RiskAssessment = require('../models/RiskAssessment'); // Import RiskAssessment
const moment = require('moment'); // For date manipulation

// @route   GET /api/analytics/kpis
// @desc    Get Key Performance Indicators
// @access  Private
router.get('/kpis', auth, async (req, res) => {
  try {
    const totalAnimals = await Animal.countDocuments({ user: req.user.id });
    const liveAnimals = await Animal.countDocuments({ user: req.user.id, status: 'alive' });
    const deadAnimals = await Animal.countDocuments({ user: req.user.id, status: 'dead' });

    res.json({ totalAnimals, liveAnimals, deadAnimals });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/analytics/mortality-trends
// @desc    Get mortality trends over time
// @access  Private
router.get('/mortality-trends', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const sixMonthsAgo = moment().subtract(6, 'months').startOf('month').toDate();

    const mortalityData = await HealthRecord.aggregate([
      { $match: { user: userId, status: 'dead', date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          deaths: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          month: {
            $dateToString: { format: '%b', date: { $toDate: { $concat: [ { $toString: '$_id.year' }, '-', { $toString: '$_id.month' }, '-01' ] } } }
          },
          deaths: 1
        }
      }
    ]);

    res.json(mortalityData);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/analytics/biosecurity-history
// @desc    Get biosecurity score history
// @access  Private
router.get('/biosecurity-history', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const sixMonthsAgo = moment().subtract(6, 'months').startOf('month').toDate();

    const biosecurityData = await RiskAssessment.aggregate([
      { $match: { user: userId, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          avgScore: { $avg: '$score' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          month: {
            $dateToString: { format: '%b', date: { $toDate: { $concat: [ { $toString: '$_id.year' }, '-', { $toString: '$_id.month' }, '-01' ] } } }
          },
          score: { $round: ['$avgScore', 0] } // Round to nearest integer
        }
      }
    ]);

    res.json(biosecurityData);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/analytics
// @desc    Get all analytics data (a comprehensive endpoint)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    // This endpoint could combine data from the above, or provide a summary
    const totalAnimals = await Animal.countDocuments({ user: req.user.id });
    const liveAnimals = await Animal.countDocuments({ user: req.user.id, status: 'alive' });
    const deadAnimals = await Animal.countDocuments({ user: req.user.id, status: 'dead' });

    const animalsByType = await Animal.aggregate([
      { $match: { user: req.user.id } }, // Filter by user
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $project: { _id: 0, type: '$_id', count: 1 } }
    ]);

    const animalsByTypeMap = animalsByType.reduce((acc, item) => {
      acc[item.type] = item.count;
      return acc;
    }, {});

    // Fetch real data for mortality trends and biosecurity history for the comprehensive endpoint
    const sixMonthsAgo = moment().subtract(6, 'months').startOf('month').toDate();

    const mortalityData = await HealthRecord.aggregate([
      { $match: { user: req.user.id, status: 'dead', date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          deaths: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          month: {
            $dateToString: { format: '%b', date: { $toDate: { $concat: [ { $toString: '$_id.year' }, '-', { $toString: '$_id.month' }, '-01' ] } } }
          },
          deaths: 1
        }
      }
    ]);

    const biosecurityData = await RiskAssessment.aggregate([
      { $match: { user: req.user.id, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          avgScore: { $avg: '$score' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          month: {
            $dateToString: { format: '%b', date: { $toDate: { $concat: [ { $toString: '$_id.year' }, '-', { $toString: '$_id.month' }, '-01' ] } } }
          },
          score: { $round: ['$avgScore', 0] } // Round to nearest integer
        }
      }
    ]);

    res.json({
      kpis: { totalAnimals, liveAnimals, deadAnimals },
      mortalityTrends: mortalityData,
      biosecurityHistory: biosecurityData,
      animalsByType: animalsByTypeMap,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;