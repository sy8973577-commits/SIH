const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Animal = require('../models/Animal');
const axios = require('axios'); // Import axios for making HTTP requests
require('dotenv').config();

// In-memory cache
let cachedData = null;
let lastFetch = 0;
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

// @route   GET /api/alerts
// @desc    Get animal disease outbreak alerts for the user's animal types in India
// @access  Private
router.get('/', auth, async (req, res) => {
  const now = Date.now();

  // Serve from cache if not expired
  if (cachedData && (now - lastFetch < CACHE_DURATION)) {
    return res.json(cachedData);
  }

  try {
    // Get user's animal types
    const animals = await Animal.find({ user: req.user.id });
    const animalTypes = [...new Set(animals.map(animal => animal.type))];

    if (animalTypes.length === 0) {
      return res.json({ data: [] });
    }

    const NEWS_API_KEY = process.env.NEWS_API_KEY;
    if (!NEWS_API_KEY) {
      console.error('NEWS_API_KEY is not set in .env file');
      return res.status(500).send('Server Error: News API key not configured.');
    }

    const queryKeywords = ['animal disease', 'livestock outbreak', 'avian flu', 'foot and mouth disease', 'lumpy skin disease'];
    const animalTypeKeywords = animalTypes.map(type => type.toLowerCase()).join(' OR ');
    const searchQuery = `(${queryKeywords.join(' OR ')})`;

    const newsApiUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(searchQuery)}&language=en&sortBy=publishedAt&apiKey=${NEWS_API_KEY}&domains=indiatimes.com,thehindu.com,ndtv.com,indianexpress.com`;

    const response = await axios.get(newsApiUrl);

    const articles = response.data.articles.map(article => ({
      title: article.title,
      link: article.url,
      source: article.source.name,
      publishedAt: article.publishedAt,
      description: article.description,
    }));

    // Update cache
    cachedData = { data: articles };
    lastFetch = now;

    console.log("Sending to frontend (News API):", cachedData);
    res.json(cachedData);
  } catch (err) {
    console.error('Error fetching alerts from News API:', err.message);
    if (err.response) {
      console.error('News API Response Error:', err.response.data);
      res.status(err.response.status).send(err.response.data.message || 'Error fetching news from external API');
    } else {
      res.status(500).send('Server Error');
    }
  }
});

module.exports = (io) => {
  // @route   GET /api/alerts
  // @desc    Get animal disease outbreak alerts for the user's animal types in India
  // @access  Private
  router.get('/', auth, async (req, res) => {
    const now = Date.now();

    // Serve from cache if not expired
    if (cachedData && (now - lastFetch < CACHE_DURATION)) {
      return res.json(cachedData);
    }

    try {
      // Get user's animal types
      const animals = await Animal.find({ user: req.user.id });
      const animalTypes = [...new Set(animals.map(animal => animal.type))];

      if (animalTypes.length === 0) {
        return res.json({ data: [] });
      }

      const NEWS_API_KEY = process.env.NEWS_API_KEY;
      if (!NEWS_API_KEY) {
        console.error('NEWS_API_KEY is not set in .env file');
        return res.status(500).send('Server Error: News API key not configured.');
      }

      const queryKeywords = ['animal disease', 'livestock outbreak', 'avian flu', 'foot and mouth disease', 'lumpy skin disease'];
      const animalTypeKeywords = animalTypes.map(type => type.toLowerCase()).join(' OR ');
      const searchQuery = `(${queryKeywords.join(' OR ')})`;

      const newsApiUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(searchQuery)}&language=en&sortBy=publishedAt&apiKey=${NEWS_API_KEY}&domains=indiatimes.com,thehindu.com,ndtv.com,indianexpress.com`;

      const response = await axios.get(newsApiUrl);

      const articles = response.data.articles.map(article => ({
        title: article.title,
        link: article.url,
        source: article.source.name,
        publishedAt: article.publishedAt,
        description: article.description,
      }));

      // Update cache
      cachedData = { data: articles };
      lastFetch = now;

      console.log("Sending to frontend (News API):", cachedData);
      res.json(cachedData);
    } catch (err) {
      console.error('Error fetching alerts from News API:', err.message);
      if (err.response) {
        console.error('News API Response Error:', err.response.data);
        res.status(err.response.status).send(err.response.data.message || 'Error fetching news from external API');
      } else {
        res.status(500).send('Server Error');
      }
    }
  });

  // @route   PUT /api/alerts/:id
  // @desc    Update an alert (e.g., mark as read)
  // @access  Private
  router.put('/:id', auth, async (req, res) => {
    const { isRead } = req.body;

    try {
      let alert = await Alert.findById(req.params.id);

      if (!alert) {
        return res.status(404).json({ msg: 'Alert not found' });
      }

      alert.isRead = isRead !== undefined ? isRead : alert.isRead;

      await alert.save();
      io.emit('logbook_updated'); // Emit event after alert status update
      res.json(alert);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });

  return router;
};