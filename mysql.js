import { createPool } from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config(); 

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'myuser',
  password: process.env.DB_PASSWORD || 'mypassword',
  database: process.env.DB_NAME || 'mydb',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = createPool(dbConfig);

const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    console.log('✅ Database connection established');
    connection.release();
  } catch (error) {
    console.error('❌ Error connecting to the database:', error.message);
  }
};

export { pool, testConnection };
