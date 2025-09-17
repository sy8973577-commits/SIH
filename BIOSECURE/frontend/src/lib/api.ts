import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const registerUser = (email, password) => apiClient.post('/auth/register', { email, password });
export const loginUser = (email, password) => apiClient.post('/auth/login', { email, password });

export const getDashboardHeader = () => apiClient.get('/dashboard/header');
export const getDashboardBiosecurity = () => apiClient.get('/dashboard/biosecurity');
export const getDashboardRecentActivities = () => apiClient.get('/dashboard/recent-activities');
export const getDashboardAchievements = () => apiClient.get('/dashboard/achievements');
export const getDashboardFarmStats = () => apiClient.get('/dashboard/farm-stats');

export const getLogbookEntries = () => apiClient.get('/logbook');
export const createLogbookEntry = (data) => apiClient.post('/logbook', data);
export const updateLogbookEntry = (id, data) => apiClient.put(`/logbook/${id}`, data);
export const deleteLogbookEntry = (id) => apiClient.delete(`/logbook/${id}`);

export const getAlerts = () => apiClient.get('/alerts');

export const getKnowledgeArticles = () => apiClient.get('/knowledge');

export const getKnowledgeArticleById = (id) => apiClient.get(`/knowledge/${id}`);
export const getAnimalById = (id) => apiClient.get(`/animals/${id}`);
export const getHealthRecordsByAnimalId = (animalId) => apiClient.get(`/healthrecords/${animalId}`);
export const addHealthRecord = (data) => apiClient.post('/healthrecords', data);
export const updateHealthRecord = (animalId, recordId, data) => apiClient.put(`/healthrecords/${animalId}/${recordId}`, data);
export const deleteHealthRecord = (animalId, recordId) => apiClient.delete(`/healthrecords/${animalId}/${recordId}`);
export const getAIPrescription = (data) => apiClient.post('/ai/prescribe', data);
export const getVaccinations = () => apiClient.get('/vaccinations');
export const addVaccination = (data) => apiClient.post('/vaccinations', data);
export const updateProfile = (data) => apiClient.put('/profile', data);

export const getRecentActivities = () => apiClient.get('/activities/recent');

export const getAnalyticsKpis = () => apiClient.get('/analytics/kpis');
export const getAnalyticsMortalityTrends = () => apiClient.get('/analytics/mortality-trends');
export const getAnalyticsBiosecurityHistory = () => apiClient.get('/analytics/biosecurity-history');
export const getAnalyticsData = () => apiClient.get('/analytics');

