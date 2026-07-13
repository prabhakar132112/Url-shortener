// db.js
// Sets up the SQLite database and schema for the URL shortener.
// Uses better-sqlite3 (synchronous, fast, zero-config file-based DB).

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'urlshortener.db');
const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read/write performance
db.pragma('journal_mode = WAL');

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------
// urls table:
//   id            - internal auto-increment primary key
//   code          - the short code used in the shortened URL (unique)
//   original_url  - the full destination URL
//   created_at    - timestamp of creation
//   clicks        - number of times the short link has been visited
//   last_clicked  - timestamp of the most recent click (nullable)
db.exec(`
  CREATE TABLE IF NOT EXISTS urls (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    code          TEXT UNIQUE NOT NULL,
    original_url  TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    clicks        INTEGER NOT NULL DEFAULT 0,
    last_clicked  TEXT
  );
`);

// Index for fast lookups by code (also enforced by UNIQUE, but explicit is fine)
db.exec(`CREATE INDEX IF NOT EXISTS idx_urls_code ON urls(code);`);

module.exports = db;
