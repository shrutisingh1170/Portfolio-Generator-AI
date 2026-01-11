import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import portfolioRoutes from './routes/portfolioRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import exportRoutes from './routes/exportRoutes.js';
import authRoutes from './routes/authRoutes.js';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Serve files at /api/uploads to match frontend proxy
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));
// Also serve at /uploads for backward compatibility
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/portfolios', portfolioRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Start server first, then connect to MongoDB
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  
  // MongoDB connection - Just use MONGODB_URI if provided, otherwise use local
  let mongoURI;
  
  if (process.env.MONGODB_URI) {
    // Use the full connection string directly
    mongoURI = process.env.MONGODB_URI.trim();
    
    // Make sure it has database name and options
    if (mongoURI.endsWith('/')) {
      const dbName = process.env.MONGODB_DB_NAME || 'portfolio_generator';
      // Check if options already exist
      if (mongoURI.includes('?')) {
        mongoURI = `${mongoURI}${dbName}`;
      } else {
        mongoURI = `${mongoURI}${dbName}?retryWrites=true&w=majority`;
      }
    } else if (!mongoURI.includes('/') || (!mongoURI.includes('?') && !mongoURI.match(/\/[^\/]+$/))) {
      // If no database name in path, add it
      const dbName = process.env.MONGODB_DB_NAME || 'portfolio_generator';
      if (mongoURI.endsWith('/')) {
        mongoURI = `${mongoURI}${dbName}?retryWrites=true&w=majority`;
      } else {
        mongoURI = `${mongoURI}/${dbName}?retryWrites=true&w=majority`;
      }
    }
    
    console.log(`📡 Using MongoDB connection from MONGODB_URI`);
    // Don't log full URI for security, just confirm it's being used
  } else {
    // Default to local MongoDB
    mongoURI = 'mongodb://localhost:27017/portfolio_generator';
    console.log(`📡 Using local MongoDB connection`);
  }
  
  console.log(`📡 Attempting to connect to MongoDB...`);
  
  mongoose.connect(mongoURI)
    .then(() => {
      console.log('✅ Connected to MongoDB');
    })
    .catch((error) => {
      console.error('❌ MongoDB connection error:', error.message);
      console.error('💡 Tip: Make sure MongoDB is running or use MongoDB Atlas');
      console.error('   For local MongoDB: Install and start MongoDB service');
      console.error('   For MongoDB Atlas: Set MONGODB_USERNAME and MONGODB_PASSWORD in .env file');
    });
});

export default app;

