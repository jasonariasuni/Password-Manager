const db = require("../database/database");

// every query filters by userId, so one user can never read or delete another user's entries

function addPassword(userId, { siteName, siteUrl, login, passwordEncrypted, notes }) {
  return db.run(
    `INSERT INTO passwords (userId, siteName, siteUrl, login, passwordEncrypted, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, siteName, siteUrl, login, passwordEncrypted, notes]
  );
}

// newest first. id breaks the tie when two entries were saved in the same second
function getPasswordsByUser(userId) {
  return db.all(
    `SELECT id, siteName, siteUrl, login, passwordEncrypted, notes, createdAt, updatedAt
     FROM passwords WHERE userId = ? ORDER BY createdAt DESC, id DESC`,
    [userId]
  );
}

// returns how many rows were deleted: 0 means the entry isn't there or isn't theirs
async function deletePassword(userId, id) {
  const { changes } = await db.run("DELETE FROM passwords WHERE id = ? AND userId = ?", [id, userId]);
  return changes;
}

module.exports = { addPassword, getPasswordsByUser, deletePassword };
