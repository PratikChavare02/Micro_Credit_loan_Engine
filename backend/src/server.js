require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mysql = require('mysql2/promise');
const { sequelize } = require('./models');
const errorHandler = require('./middlewares/errorMiddleware');
const responseWrapper = require('./utils/responseWrapper');

// Routes
const authRoutes = require('./routes/authRoutes');
const loanRoutes = require('./routes/loanRoutes');
// const ruleRoutes = require('./routes/ruleRoutes');

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/loan', loanRoutes);
// app.use('/api/rules', ruleRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json(responseWrapper.success('System is up and running'));
});

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 8080;

// Connect to DB and Start Server
const startServer = async () => {
  try {
    // Ensure DB exists
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'micro_credit_engine'}\`;`);
    await connection.end();

    await sequelize.authenticate();
    console.log('Database connected successfully.');
    
    // Sync models (creates tables if they don't exist)
    await sequelize.sync({ alter: true });
    console.log('Database synchronized.');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

startServer();
