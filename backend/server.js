// server.js
// Express server for the URL Shortener project.
// Endpoints:
//   POST   /api/shorten        -> create a new short URL
//   GET    /api/urls           -> list all shortened URLs (most recent first)
//   GET    /api/stats/:code    -> get click stats for one short code
//   DELETE /api/urls/:code     -> delete a shortened URL
//   GET    /:code              -> redirect to the original URL (the actual "short link")

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const validUrl = require('valid-url');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

app.use(cors());
app.use(express.json());

// Serve the frontend as static files (so the whole app runs from one server)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---------------------------------------------------------------------------
// Prepared statements (better-sqlite3 best practice: prepare once, reuse)
// ---------------------------------------------------------------------------
const insertUrlStmt = db.prepare(
  `INSERT INTO urls (code, original_url) VALUES (?, ?)`
);
const findByCodeStmt = db.prepare(`SELECT * FROM urls WHERE code = ?`);
const listUrlsStmt = db.prepare(`SELECT * FROM urls ORDER BY created_at DESC`);
const incrementClickStmt = db.prepare(
  `UPDATE urls SET clicks = clicks + 1, last_clicked = datetime('now') WHERE code = ?`
);
const deleteUrlStmt = db.prepare(`DELETE FROM urls WHERE code = ?`);

// ---------------------------------------------------------------------------
// POST /api/shorten
// Body: { url: string, customCode?: string }
// ---------------------------------------------------------------------------
app.post('/api/shorten', (req, res) => {
  const { url, customCode } = req.body;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'A valid "url" field is required.' });
  }

  if (!validUrl.isWebUri(url)) {
    return res.status(400).json({ error: 'Please provide a valid http(s) URL.' });
  }

  // If the user requested a custom short code, validate & check availability
  let code;
  if (customCode) {
    if (!/^[a-zA-Z0-9_-]{3,20}$/.test(customCode)) {
      return res.status(400).json({
        error: 'Custom code must be 3-20 characters (letters, numbers, - or _).',
      });
    }
    const existing = findByCodeStmt.get(customCode);
    if (existing) {
      return res.status(409).json({ error: 'That custom code is already taken.' });
    }
    code = customCode;
  } else {
    // Generate a unique short code, retrying on the rare collision
    do {
      code = nanoid(7);
    } while (findByCodeStmt.get(code));
  }

  insertUrlStmt.run(code, url);
  const row = findByCodeStmt.get(code);

  res.status(201).json({
    code: row.code,
    originalUrl: row.original_url,
    shortUrl: `${BASE_URL}/${row.code}`,
    createdAt: row.created_at,
    clicks: row.clicks,
  });
});

// ---------------------------------------------------------------------------
// GET /api/urls  - list everything, most recent first
// ---------------------------------------------------------------------------
app.get('/api/urls', (req, res) => {
  const rows = listUrlsStmt.all();
  const results = rows.map((row) => ({
    code: row.code,
    originalUrl: row.original_url,
    shortUrl: `${BASE_URL}/${row.code}`,
    createdAt: row.created_at,
    clicks: row.clicks,
    lastClicked: row.last_clicked,
  }));
  res.json(results);
});

// ---------------------------------------------------------------------------
// GET /api/stats/:code - stats for a single short code
// ---------------------------------------------------------------------------
app.get('/api/stats/:code', (req, res) => {
  const row = findByCodeStmt.get(req.params.code);
  if (!row) {
    return res.status(404).json({ error: 'Short code not found.' });
  }
  res.json({
    code: row.code,
    originalUrl: row.original_url,
    shortUrl: `${BASE_URL}/${row.code}`,
    createdAt: row.created_at,
    clicks: row.clicks,
    lastClicked: row.last_clicked,
  });
});

// ---------------------------------------------------------------------------
// DELETE /api/urls/:code
// ---------------------------------------------------------------------------
app.delete('/api/urls/:code', (req, res) => {
  const row = findByCodeStmt.get(req.params.code);
  if (!row) {
    return res.status(404).json({ error: 'Short code not found.' });
  }
  deleteUrlStmt.run(req.params.code);
  res.json({ message: 'Deleted successfully.' });
});

// ---------------------------------------------------------------------------
// GET /:code - the actual redirect (this is what makes it a "short link")
// Placed after API + static routes so it doesn't shadow them.
// ---------------------------------------------------------------------------
app.get('/:code', (req, res) => {
  const row = findByCodeStmt.get(req.params.code);
  if (!row) {
    return res.status(404).send('Short link not found.');
  }
  incrementClickStmt.run(req.params.code);
  res.redirect(row.original_url);
});

app.listen(PORT, () => {
  console.log(`✅ URL Shortener server running at ${BASE_URL}`);
});
