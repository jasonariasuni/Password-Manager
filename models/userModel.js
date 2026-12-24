const db = require("../database/database");

async function createUser(name, email, passwordHash) {
  const { id } = await db.run(
    "INSERT INTO users (name, email, passwordHash) VALUES (?, ?, ?)",
    [name, email, passwordHash]
  );
  return { id, name, email };
}

// includes the hash, because login needs it to check the password
function findUserByEmail(email) {
  return db.get("SELECT id, name, email, passwordHash FROM users WHERE email = ?", [email]);
}

// leaves the hash out, because this result is attached to every request
function findUserById(id) {
  return db.get("SELECT id, name, email FROM users WHERE id = ?", [id]);
}

module.exports = { createUser, findUserByEmail, findUserById };
