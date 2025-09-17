
const express = require('express');
const router = express.Router();
const KnowledgeArticle = require('../models/KnowledgeArticle');
const multer = require('multer');
const path = require('path');
const logActivity = require('../middleware/activityLogger'); // Import logActivity
const auth = require('../middleware/auth');

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'SIH/BIOSECURE/backend/uploads'); // Destination folder for uploads
  },
  filename: (req, file, cb) => {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage: storage });

// @route   GET /api/knowledge
// @desc    Get all knowledge articles
// @access  Private
router.get('/', async (req, res) => {
  try {
    const articles = await KnowledgeArticle.find().sort({ createdAt: -1 });
    // No specific user activity to log for getting all articles
    res.json(articles);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/knowledge/:id
// @desc    Get a single knowledge article
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const article = await KnowledgeArticle.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ msg: 'Article not found' });
    }

    // Log activity: Article viewed
    const userId = req.user.id; // Get user ID from auth middleware
    await logActivity(userId, 'article_viewed', `Viewed knowledge article: ${article.title}`, article._id, 'KnowledgeArticle');

    res.json(article);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Article not found' });
    }
    res.status(500).send('Server Error');
  }
});


// @route   POST /api/knowledge
// @desc    Create a knowledge article with optional file upload
// @access  Private (you might want to add admin middleware here)
router.post('/', upload.single('pdfFile'), async (req, res) => {
  const { type, title, description, author, authorType, duration, readTime, views, rating, category, featured, thumbnail, content } = req.body;
  const fileUrl = req.file ? `/uploads/${req.file.filename}` : null; // Store the path to the uploaded file

  try {
    const newArticle = new KnowledgeArticle({
      type,
      title,
      description,
      author,
      authorType,
      duration,
      readTime,
      views,
      rating,
      category,
      featured,
      thumbnail,
      content,
      fileUrl
    });

    const article = await newArticle.save();

    // Log activity: Knowledge article created
    // Assuming req.user is available from an auth middleware for userId
    const userId = req.user ? req.user.id : null; // Replace with actual user ID from auth
    await logActivity(userId, 'knowledge_article_created', `Created new knowledge article: ${article.title}`, article._id, 'KnowledgeArticle');

    res.json(article);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;

