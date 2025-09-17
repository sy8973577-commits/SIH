
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http'); // Required for Socket.IO
const { Server } = require('socket.io'); // Required for Socket.IO
const cron = require('node-cron');
const { fetchNews } = require('./services/newsAlerts');

require('./models/ActivityLog'); // Ensure ActivityLog model is loaded

const app = express();
const PORT = process.env.PORT || 5000;

// Keep track of recently emitted alerts to avoid duplicates
const emittedAlertUrls = new Set();
const MAX_EMITTED_ALERTS_CACHE = 200;

// Create HTTP server
const httpServer = http.createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:8080", // Allow your frontend origin
    methods: ["GET", "POST"]
  }
});

// Pass io instance to logActivity (will modify activityLogger.js next)
const logActivity = require('./middleware/activityLogger');
logActivity.setIo(io); // Assuming logActivity will have a setIo method

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/logbook', require('./routes/logbook')(io));
app.use('/api/alerts', require('./routes/alerts')(io));
app.use('/api/knowledge', require('./routes/knowledge'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/vaccinations', require('./routes/vaccination')(io));
app.use('/api/activities', require('./routes/activities')); // New activities route
app.use('/api/analytics', require('./routes/analytics')); // New analytics route
app.use('/api/animals', require('./routes/animals')); // New animals route
app.use('/api/healthrecords', require('./routes/healthRecords')); // New health records route
app.use('/api/ai', require('./routes/ai')); // New AI route

app.get('/', (req, res) => {
  res.send('BioSecure Farm Backend is running!');
});

// --- News Alert Cron Job ---


cron.schedule('*/10 * * * * *', async () => {
  console.log('Fetching news alerts...');
  const articles = await fetchNews();
  if (articles && articles.length > 0) {
    console.log(`Found ${articles.length} new articles. Broadcasting...`);
      articles.forEach(article => {
        // Normalize to the same shape the REST API returns
        const normalized = {
          title: article.title,
          link: article.url,
          source: article?.source?.name || 'Unknown',
          publishedAt: article.publishedAt || new Date().toISOString(),
          description: article.description || ''
        };

        // De-duplicate by URL
        const key = normalized.link || normalized.title;
        if (!key || emittedAlertUrls.has(key)) return;

        io.emit('new-alert', normalized);
        emittedAlertUrls.add(key);
        // Trim cache to avoid unbounded growth
        if (emittedAlertUrls.size > MAX_EMITTED_ALERTS_CACHE) {
          const firstKey = emittedAlertUrls.values().next().value;
          emittedAlertUrls.delete(firstKey);
        }
      });
  }
});


// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('A user connected to Socket.IO');
  socket.on('disconnect', () => {
    console.log('User disconnected from Socket.IO');
  });
});

// Connect to MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    httpServer.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Could not connect to MongoDB', err);
  });
