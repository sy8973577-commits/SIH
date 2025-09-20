const axios = require('axios');
const moment = require('moment'); // Import moment for date manipulation

const fetchNews = async () => {
    try {
        const sevenDaysAgo = moment().subtract(7, 'days').format('YYYY-MM-DD'); // Fetch articles from the last 7 days
        const response = await axios.get(`https://newsapi.org/v2/top-headlines`, {
            params: {
                apiKey: process.env.NEWS_API_KEY,
                country: 'in',
                q: '"animal disease" OR "livestock outbreak" OR "cattle disease" OR "poultry disease"',
                pageSize: 10, // Limit to 10 articles per fetch
                from: sevenDaysAgo // ADD THIS LINE to get fresher articles
            }
        });
        return response.data.articles;
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
    }
};

module.exports = { fetchNews };
