const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const databasePath = path.resolve(__dirname, "passwords.db");
const db = new sqlite3.Database(databasePath, (err) => {
  if (err) {
    console.error("Failed to open SQLite database:", err);
    process.exit(1);
  }
});

db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    )`
  );

  db.run(
    `CREATE TABLE IF NOT EXISTS passwords (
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
    )`
  );
});

module.exports = db;
