
const mongoose = require('mongoose');

const KnowledgeArticleSchema = new mongoose.Schema({
  type: { type: String, required: true, enum: ['video', 'article', 'infographic', 'guideline'] },
  title: { type: String, required: true },
  description: { type: String, required: true },
  author: { type: String, required: true },
  authorType: { type: String, enum: ['Verified Vet', 'Official', 'Expert', 'BioSecure Team'] },
  duration: { type: String }, // For videos
  readTime: { type: String }, // For articles
  views: { type: String },
  rating: { type: Number },
  category: { type: String, required: true },
  featured: { type: Boolean, default: false },
  thumbnail: { type: String },
  content: { type: String }, // Full content in Markdown
  fileUrl: { type: String }, // For PDFs, infographics, etc.
}, { timestamps: true });

module.exports = mongoose.model('KnowledgeArticle', KnowledgeArticleSchema);
