const axios = require('axios');

const fetchNews = async () => {
    try {
        const response = await axios.get(`https://newsapi.org/v2/top-headlines`, {
            params: {
                apiKey: process.env.NEWS_API_KEY,
                country: 'in',
                q: '"animal disease" OR "livestock outbreak" OR "cattle disease" OR "poultry disease"',
                pageSize: 10 // Limit to 10 articles per fetch
            }
        });
        return response.data.articles;
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
    }
};

module.exports = { fetchNews };
