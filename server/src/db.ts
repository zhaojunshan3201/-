import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'liaohe_oilfield',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 60000,
});

export async function ensureConnection() {
  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
  
  // 自动创建值班相关表
  await pool.query(`
    CREATE TABLE IF NOT EXISTS duty_roster (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(50) NOT NULL,
      position VARCHAR(50),
      phone VARCHAR(30),
      sort_order INT DEFAULT 0,
      is_active TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  
  await pool.query(`
    CREATE TABLE IF NOT EXISTS duty_overrides (
      id INT AUTO_INCREMENT PRIMARY KEY,
      duty_date DATE NOT NULL UNIQUE,
      name VARCHAR(50) NOT NULL,
      position VARCHAR(50),
      reason VARCHAR(200),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // 创建措施井跟踪数据表
  await pool.query(`
    CREATE TABLE IF NOT EXISTS measure_tracking_data (
      id INT AUTO_INCREMENT PRIMARY KEY,
      well_name VARCHAR(50) NOT NULL,
      date DATE NOT NULL,
      liquid DECIMAL(10,2),
      oil DECIMAL(10,2),
      mix_oil DECIMAL(10,2),
      water_content DECIMAL(10,2),
      gas DECIMAL(10,2),
      station VARCHAR(50),
      block VARCHAR(50),
      note TEXT,
      effectiveness VARCHAR(10),
      pump_date DATE,
      sight_date DATE,
      measure_type_current VARCHAR(50),
      measure_type_prev VARCHAR(50),
      steam_injection DECIMAL(10,2),
      drainage_period DECIMAL(10,2),
      oil_current DECIMAL(10,2),
      oil_prev DECIMAL(10,2),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_date (date),
      INDEX idx_well (well_name)
    )
  `);
  
  // 创建注汽井数据表
  await pool.query(`
    CREATE TABLE IF NOT EXISTS steam_injection_data (
      id INT AUTO_INCREMENT PRIMARY KEY,
      file_name VARCHAR(255) NOT NULL,
      data_json LONGTEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  console.log('数据库表检查完成');
}

