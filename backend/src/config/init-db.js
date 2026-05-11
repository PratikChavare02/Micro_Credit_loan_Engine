require('dotenv').config();
const mysql = require('mysql2/promise');

async function initDB() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
    });

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'micro_credit_engine'}\`;`);
    console.log('Database ensured.');
    await connection.end();
  } catch (error) {
    console.error('Error ensuring database:', error);
    process.exit(1);
  }
}

initDB();
