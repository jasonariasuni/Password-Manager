const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lower = "abcdefghijklmnopqrstuvwxyz";
const numbers = "0123456789";
const symbols = "!@#$%^&*()-_=+[]{}|;:,.<>?";
const allChars = upper + lower + numbers + symbols;

function generatePassword(length = 16) {
  const size = Math.max(8, Number(length) || 16);
  const passwordCharacters = [];

  passwordCharacters.push(upper[Math.floor(Math.random() * upper.length)]);
  passwordCharacters.push(lower[Math.floor(Math.random() * lower.length)]);
  passwordCharacters.push(numbers[Math.floor(Math.random() * numbers.length)]);
  passwordCharacters.push(symbols[Math.floor(Math.random() * symbols.length)]);

  for (let i = passwordCharacters.length; i < size; i += 1) {
    const char = allChars[Math.floor(Math.random() * allChars.length)];
    passwordCharacters.push(char);
  }

  for (let i = passwordCharacters.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [passwordCharacters[i], passwordCharacters[j]] = [passwordCharacters[j], passwordCharacters[i]];
  }

  return passwordCharacters.join("");
}

module.exports = {
  generatePassword,
};
