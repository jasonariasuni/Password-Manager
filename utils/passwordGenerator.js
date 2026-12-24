const { randomInt } = require("crypto");

const groups = [
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "abcdefghijklmnopqrstuvwxyz",
  "0123456789",
  "!@#$%^&*()-_=+[]{}|;:,.<>?",
];
const allChars = groups.join("");

// randomInt is cryptographically secure. math.random is not, so it should never make passwords
const pick = (chars) => chars[randomInt(chars.length)];

function generatePassword(length) {
  // default to 16, and keep the size between 8 and 64
  const size = Math.min(64, Math.max(8, parseInt(length, 10) || 16));

  // start with one from each group so every type is included, then fill the rest
  const result = groups.map(pick);
  while (result.length < size) result.push(pick(allChars));

  // shuffle (fisher-yates) so the first four aren't always in the same group order
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result.join("");
}

module.exports = { generatePassword };
