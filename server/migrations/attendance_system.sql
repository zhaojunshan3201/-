-- 考勤系统数据库表
-- 执行: mysql -u root -p liaohe_oilfield < server/migrations/attendance_system.sql

-- 考勤成员表
CREATE TABLE IF NOT EXISTS attendance_members (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  position VARCHAR(50),
  annual_leave_entitlement INT DEFAULT 5,
  is_well_duty_required TINYINT(1) DEFAULT 0,
  is_duty_required TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 班前会签到记录表
CREATE TABLE IF NOT EXISTS attendance_records (
  id VARCHAR(50) PRIMARY KEY,
  member_id VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  status VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_member_date (member_id, date),
  FOREIGN KEY (member_id) REFERENCES attendance_members(id) ON DELETE CASCADE
);

-- 请假记录表
CREATE TABLE IF NOT EXISTS attendance_leaves (
  id VARCHAR(50) PRIMARY KEY,
  member_id VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  type VARCHAR(20) NOT NULL,
  duration DECIMAL(3,1) NOT NULL,
  reason VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (member_id) REFERENCES attendance_members(id) ON DELETE CASCADE
);

-- 上井考核记录表
CREATE TABLE IF NOT EXISTS attendance_well_duties (
  id VARCHAR(50) PRIMARY KEY,
  member_id VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  well_name VARCHAR(50) NOT NULL,
  description TEXT,
  photo VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (member_id) REFERENCES attendance_members(id) ON DELETE CASCADE
);

-- 值班记录表（支持一天多人值班）
CREATE TABLE IF NOT EXISTS attendance_duties (
  id VARCHAR(50) PRIMARY KEY,
  member_id VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  type VARCHAR(20) NOT NULL,
  note VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_date_member (date, member_id),
  FOREIGN KEY (member_id) REFERENCES attendance_members(id) ON DELETE CASCADE
);

-- 法定假日表
CREATE TABLE IF NOT EXISTS attendance_holidays (
  id VARCHAR(50) PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  name VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 调休补班表
CREATE TABLE IF NOT EXISTS attendance_workday_shifts (
  id VARCHAR(50) PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  name VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 值班轮换顺序表
CREATE TABLE IF NOT EXISTS attendance_rotation_order (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id VARCHAR(50) NOT NULL,
  sort_order INT NOT NULL,
  UNIQUE KEY unique_member (member_id),
  FOREIGN KEY (member_id) REFERENCES attendance_members(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX idx_attendance_records_date ON attendance_records(date);
CREATE INDEX idx_attendance_leaves_date ON attendance_leaves(date);
CREATE INDEX idx_attendance_well_duties_date ON attendance_well_duties(date);
CREATE INDEX idx_attendance_duties_date ON attendance_duties(date);
