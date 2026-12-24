const path = require("path");
const sqlite3 = require("sqlite3");

// the tests set DB_FILE so they never touch the real vault
const file = process.env.DB_FILE || path.join(__dirname, "passwords.db");

const db = new sqlite3.Database(file, (err) => {
  if (err) {
    console.error("Failed to open SQLite database:", err);
    process.exit(1);
  }
});

// serialize makes sure both tables exist before any other query runs
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS passwords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    siteName TEXT NOT NULL,
    siteUrl TEXT,
    login TEXT,
    passwordEncrypted TEXT NOT NULL,
    notes TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id)
  )`);
});

// sqlite3 uses callbacks, so these three helpers wrap it in promises for async/await.
// values always go in through ? placeholders, which is what prevents sql injection

// for insert and delete: gives back the new row id and how many rows changed
function run(sql, params) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

// one row, or undefined
function get(sql, params) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)));
  });
}

// every matching row
function all(sql, params) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });
}

module.exports = { run, get, all };
