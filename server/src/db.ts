import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const DB_FILE = path.join(__dirname, "..", process.env.DB_FILE || "production.db");

let dbInstance: any = null;

export async function getDb() {
  if (dbInstance) return dbInstance;

  dbInstance = await open({
    filename: DB_FILE,
    driver: sqlite3.Database,
  });

  await dbInstance.exec("PRAGMA journal_mode = WAL");
  await dbInstance.exec("PRAGMA foreign_keys = ON");

  return dbInstance;
}

export async function initDb() {
  const db = await getDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      phone TEXT,
      group_name TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS forum_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT DEFAULT '技术攻关',
      author_id INTEGER NOT NULL,
      views INTEGER DEFAULT 0,
      replies INTEGER DEFAULT 0,
      summary TEXT,
      images TEXT,
      is_pinned INTEGER DEFAULT 0,
      status TEXT DEFAULT 'published',
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (author_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS forum_replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      author_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      images TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (post_id) REFERENCES forum_posts(id),
      FOREIGN KEY (author_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS key_situations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      publisher TEXT,
      status TEXT,
      details TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS problem_wells (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      well_no TEXT NOT NULL,
      block TEXT,
      date TEXT,
      reason TEXT,
      liquid REAL,
      oil REAL,
      advice TEXT,
      predicted_gain REAL,
      normal_dynagraph_url TEXT,
      current_dynagraph_url TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS daily_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      month TEXT,
      file_url TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS production_indicators (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      metric_date TEXT NOT NULL,
      name TEXT NOT NULL,
      value REAL NOT NULL,
      extra TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS site_config (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      config_key TEXT NOT NULL UNIQUE,
      config_value TEXT,
      config_type TEXT DEFAULT 'text',
      description TEXT,
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS team_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      gender TEXT,
      age INTEGER,
      contact TEXT,
      role TEXT,
      avatar TEXT,
      status TEXT DEFAULT '在岗',
      sort_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS news_headlines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      summary TEXT,
      content TEXT,
      image_url TEXT,
      link_url TEXT,
      publish_date TEXT,
      is_active INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      like_count INTEGER DEFAULT 0,
      comment_count INTEGER DEFAULT 0,
      author TEXT,
      view_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS indicator_charts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chart_key TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      image_url TEXT,
      sort_order INTEGER DEFAULT 0,
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS team_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image_url TEXT NOT NULL,
      title TEXT,
      sort_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS tracking_charts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chart_key TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      image_url TEXT,
      category TEXT DEFAULT 'measure',
      sort_order INTEGER DEFAULT 0,
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS monthly_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year INTEGER NOT NULL,
      month INTEGER NOT NULL,
      title TEXT,
      file_url TEXT NOT NULL,
      category TEXT DEFAULT 'occupied',
      created_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(year, month, category)
    );

    CREATE TABLE IF NOT EXISTS duty_roster (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      position TEXT,
      phone TEXT,
      sort_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS duty_overrides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      duty_date TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      position TEXT,
      reason TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS measure_tracking_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      well_name TEXT NOT NULL,
      date TEXT NOT NULL,
      liquid REAL,
      oil REAL,
      mix_oil REAL,
      water_content REAL,
      gas REAL,
      station TEXT,
      block TEXT,
      note TEXT,
      effectiveness TEXT,
      pump_date TEXT,
      sight_date TEXT,
      measure_type_current TEXT,
      measure_type_prev TEXT,
      steam_injection REAL,
      drainage_period REAL,
      oil_current REAL,
      oil_prev REAL,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );
    CREATE INDEX IF NOT EXISTS idx_measure_date ON measure_tracking_data(date);
    CREATE INDEX IF NOT EXISTS idx_measure_well ON measure_tracking_data(well_name);

    CREATE TABLE IF NOT EXISTS steam_injection_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      file_name TEXT NOT NULL,
      data_json TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS comparison_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      file_name TEXT NOT NULL,
      data_json TEXT NOT NULL,
      uploaded_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS zhuchuan_wells (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      well_no TEXT NOT NULL,
      block TEXT,
      status TEXT DEFAULT 'active',
      start_date TEXT,
      water_content REAL,
      oil_production REAL,
      liquid_production REAL,
      severity TEXT DEFAULT 'medium',
      notes TEXT,
      last_update TEXT DEFAULT (datetime('now','localtime')),
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS news_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      news_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      like_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (news_id) REFERENCES news_headlines(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_news_comments_news_id ON news_comments(news_id);
    CREATE INDEX IF NOT EXISTS idx_news_comments_user_id ON news_comments(user_id);

    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      target_type TEXT NOT NULL,
      target_id INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(user_id, target_type, target_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_likes_target ON likes(target_type, target_id);
    CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes(user_id);

    CREATE TABLE IF NOT EXISTS media_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      file_type TEXT NOT NULL,
      uploaded_by INTEGER,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_media_file_type ON media_files(file_type);
    CREATE INDEX IF NOT EXISTS idx_media_uploaded_by ON media_files(uploaded_by);

    CREATE TABLE IF NOT EXISTS attendance_members (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      position TEXT,
      annual_leave_entitlement INTEGER DEFAULT 5,
      is_well_duty_required INTEGER DEFAULT 0,
      is_duty_required INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS attendance_records (
      id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(member_id, date),
      FOREIGN KEY (member_id) REFERENCES attendance_members(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS attendance_leaves (
      id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      duration REAL NOT NULL,
      reason TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (member_id) REFERENCES attendance_members(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS attendance_well_duties (
      id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL,
      date TEXT NOT NULL,
      well_name TEXT NOT NULL,
      description TEXT,
      photo TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (member_id) REFERENCES attendance_members(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS attendance_duties (
      id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      note TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(date, member_id),
      FOREIGN KEY (member_id) REFERENCES attendance_members(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS attendance_holidays (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS attendance_workday_shifts (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS attendance_rotation_order (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      UNIQUE(member_id),
      FOREIGN KEY (member_id) REFERENCES attendance_members(id) ON DELETE CASCADE
    );
  `);

  // Create additional indexes
  await db.exec(`
    CREATE INDEX IF NOT EXISTS idx_attendance_records_date ON attendance_records(date);
    CREATE INDEX IF NOT EXISTS idx_attendance_leaves_date ON attendance_leaves(date);
    CREATE INDEX IF NOT EXISTS idx_attendance_well_duties_date ON attendance_well_duties(date);
    CREATE INDEX IF NOT EXISTS idx_attendance_duties_date ON attendance_duties(date);
    CREATE INDEX IF NOT EXISTS idx_news_comments_created ON news_comments(created_at);
    CREATE INDEX IF NOT EXISTS idx_media_created ON media_files(created_at);
  `);

  // Migrations: check and add columns that might have been added via ALTER in MySQL
  await ensureColumn("news_headlines", "content", "TEXT");
  await ensureColumn("news_headlines", "like_count", "INTEGER DEFAULT 0");
  await ensureColumn("news_headlines", "comment_count", "INTEGER DEFAULT 0");
  await ensureColumn("news_headlines", "author", "TEXT");
  await ensureColumn("news_headlines", "view_count", "INTEGER DEFAULT 0");
  await ensureColumn("forum_replies", "images", "TEXT");

  console.log("SQLite DB initialized with all tables.");
}

async function ensureColumn(table: string, column: string, definition: string) {
  const db = await getDb();
  const cols = await db.all(`PRAGMA table_info(${table})`);
  const exists = (cols || []).some((c: any) => c.name === column);
  if (!exists) {
    await db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    console.log(`Added column ${table}.${column}`);
  }
}

export async function closeDb() {
  if (dbInstance) {
    await dbInstance.close();
    dbInstance = null;
  }
}
