import express from 'express';
import cors from 'cors';
import { initDatabase } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import { authenticateToken } from './middleware/auth.js';
import { trainAllModels } from './ml/predictor.js';

import authRoutes from './routes/auth.routes.js';
import profileRoutes from './routes/profile.routes.js';
import dsaRoutes from './routes/dsa.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import applicationsRoutes from './routes/applications.routes.js';
import interviewsRoutes from './routes/interviews.routes.js';
import mlRoutes from './routes/ml.routes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging & SEO Security Headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Dynamic SEO Routes: robots.txt and sitemap.xml
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send("User-agent: *\nAllow: /\n\nSitemap: http://localhost:5000/sitemap.xml\n");
});

app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>http://localhost:5000/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>http://localhost:5000/#dsa</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>http://localhost:5000/#applications</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>http://localhost:5000/#interviews</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>http://localhost:5000/#ml</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
</urlset>`);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    system: 'Placement Preparation Tracker API',
    institution: 'BIT Mesra Deoghar Campus',
    version: '1.0.0'
  });
});

// Mount Public Routes
app.use('/api/auth', authRoutes);

// Mount Protected Routes (with authenticateToken middleware)
app.use('/api/profile', authenticateToken, profileRoutes);
app.use('/api/dsa', authenticateToken, dsaRoutes);
app.use('/api/analytics', authenticateToken, analyticsRoutes);
app.use('/api/applications', authenticateToken, applicationsRoutes);
app.use('/api/interviews', authenticateToken, interviewsRoutes);
app.use('/api/ml', authenticateToken, mlRoutes);

// Serve built frontend assets if present
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../../client/dist');

app.use(express.static(clientDistPath));
app.get('*', (req, res, next) => {
  if (req.url.startsWith('/api')) return next();
  res.sendFile(path.join(clientDistPath, 'index.html'), (err) => {
    if (err) next();
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
});

// Initialize database and start server
try {
  initDatabase();
  seedDatabase();
  console.log('Training candidate machine learning models...');
  trainAllModels();
  console.log('ML models initialized successfully.');

  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`Placement Preparation Tracker Server running on port ${PORT}`);
    console.log(`API URL: http://localhost:${PORT}/api`);
    console.log(`=======================================================`);
  });
} catch (err) {
  console.error('Fatal initialization error:', err);
  process.exit(1);
}
