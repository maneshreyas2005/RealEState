const express = require('express');
const cors = require('cors');
const path = require('path');
const enquiriesRoute = require('./routes/enquiries');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use('/api/enquiries', enquiriesRoute);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ABC Developers API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
