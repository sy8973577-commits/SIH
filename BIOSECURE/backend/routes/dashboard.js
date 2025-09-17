
const express = require('express');
const router = express.Router();

// Hardcoded data (for now)
const headerData = {
  username: "John",
  tasksPending: 3,
  biosecurityScore: 78,
  scoreChange: "+5%",
  status: "All Clear",
  activeAlerts: "No active alerts"
};

const biosecurityData = {
  score: 78,
  trend: "up",
  lastUpdated: "2 hours ago"
};

const recentActivitiesData = [
  {
    id: 1,
    type: "visitor",
    title: "Veterinarian Visit Logged",
    description: "Dr. Sarah Chen completed routine inspection",
    time: "2 hours ago",
    status: "success"
  },
  {
    id: 2,
    type: "health",
    title: "Health Check Completed",
    description: "Building A - All 250 birds healthy",
    time: "4 hours ago",
    status: "success"
  },
  {
    id: 3,
    type: "alert",
    title: "Regional Alert Received",
    description: "Avian flu detected 15km northeast",
    time: "6 hours ago",
    status: "warning"
  }
];

const achievementsData = [
  {
    title: "Biosecurity Champion",
    description: "Maintained 80+ score for 30 days",
    badge: "gold",
    unlocked: true
  },
  {
    title: "Perfect Week",
    description: "Complete all daily logs for 7 days",
    badge: "silver", 
    unlocked: true
  },
  {
    title: "Risk Assessor",
    description: "Complete 10 risk assessments",
    badge: "bronze",
    unlocked: false
  }
];

const farmStatsData = {
  visitorsToday: 12,
  daysSinceLastRisk: 5,
  activeAlerts: 2,
  healthRate: "98%"
};

// @route   GET /api/dashboard/header
// @desc    Get header data
// @access  Private
router.get('/header', (req, res) => {
  res.json(headerData);
});

// @route   GET /api/dashboard/biosecurity
// @desc    Get biosecurity score
// @access  Private
router.get('/biosecurity', (req, res) => {
  res.json(biosecurityData);
});

// @route   GET /api/dashboard/recent-activities
// @desc    Get recent activities
// @access  Private
router.get('/recent-activities', (req, res) => {
  res.json(recentActivitiesData);
});

// @route   GET /api/dashboard/achievements
// @desc    Get achievements
// @access  Private
router.get('/achievements', (req, res) => {
  res.json(achievementsData);
});

// @route   GET /api/dashboard/farm-stats
// @desc    Get farm stats
// @access  Private
router.get('/farm-stats', (req, res) => {
  res.json(farmStatsData);
});

module.exports = router;
