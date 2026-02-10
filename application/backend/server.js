const express = require('express');
const bodyParser = require('body-parser');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Routes
const sshRoutes = require('./routes/sshRoutes');
const podRoutes = require('./routes/podRoutes');
const imageRoutes = require('./routes/imageRoutes');

app.use('/api/ssh', sshRoutes);
app.use('/api/pods', podRoutes);
app.use('/api/images', imageRoutes);

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../frontend/build')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});