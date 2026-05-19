const db = require("../database/database");

function addPassword(userId, siteName, siteUrl, login, passwordEncrypted, notes) {
  return new Promise((resolve, reject) => {
    const query = `INSERT INTO passwords (userId, siteName, siteUrl, login, passwordEncrypted, notes)
      VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(query, [userId, siteName, siteUrl, login, passwordEncrypted, notes], function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, userId, siteName, siteUrl, login, passwordEncrypted, notes });
    });
  });
}

function getPasswordsByUser(userId) {
  return new Promise((resolve, reject) => {
    const query = `SELECT id, siteName, siteUrl, login, passwordEncrypted, notes, createdAt, updatedAt
      FROM passwords WHERE userId = ? ORDER BY createdAt DESC`;
    db.all(query, [userId], (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function deletePassword(userId, passwordId) {
  return new Promise((resolve, reject) => {
    const query = "DELETE FROM passwords WHERE id = ? AND userId = ?";
    db.run(query, [passwordId, userId], function (err) {
      if (err) return reject(err);
      resolve(this.changes);
    });
  });
}

module.exports = {
  addPassword,
  getPasswordsByUser,
  deletePassword,
};
