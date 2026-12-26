const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pinbuy',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
});

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    conn.release();
    console.log('MySQL connected successfully.');
    return true;
  } catch (err) {
    console.warn('MySQL connection warning:', err.message);
    console.warn(
      'Auth and persistent wishlist endpoints require a running MySQL server with database.sql imported.'
    );
    return false;
  }
}

module.exports = { pool, testConnection };
