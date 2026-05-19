const db = require("../database/database");

function createUser(name, email, passwordHash) {
  return new Promise((resolve, reject) => {
    const query = "INSERT INTO users (name, email, passwordHash) VALUES (?, ?, ?)";
    db.run(query, [name, email, passwordHash], function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, name, email });
    });
  });
}

function findUserByEmail(email) {
  return new Promise((resolve, reject) => {
    const query = "SELECT id, name, email, passwordHash FROM users WHERE email = ?";
    db.get(query, [email], (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function findUserById(id) {
  return new Promise((resolve, reject) => {
    const query = "SELECT id, name, email FROM users WHERE id = ?";
    db.get(query, [id], (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
};
