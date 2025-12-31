require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { connectDB } = require('./config/database');
const memberRoutes = require('./routes/members');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/members', memberRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Patient EMPI',
    database: 'connected'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Patient EMPI API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      members: {
        create: 'POST /api/members',
        forceCreate: 'POST /api/members/force',
        search: 'GET /api/members/search',
        getAll: 'GET /api/members',
        getById: 'GET /api/members/:id',
        update: 'PUT /api/members/:id',
        delete: 'DELETE /api/members/:id'
      }
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
if (require.main === module) {
  // Connect to database first
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Patient EMPI server running on port ${PORT}`);
      console.log(`📍 API: http://localhost:${PORT}`);
      console.log(`💚 Health: http://localhost:${PORT}/health`);
    });
  });
}

module.exports = app;
