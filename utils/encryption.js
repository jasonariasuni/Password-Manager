const crypto = require("crypto");

// aes-256-gcm hides the password and also detects if the stored value was changed
const algorithm = "aes-256-gcm";

// sha-256 turns the secret from .env into the exact 32 bytes that aes-256 needs
const key = crypto.createHash("sha256").update(process.env.ENCRYPTION_KEY).digest();

// saved as iv:tag:encrypted, all in hex
function encryptPassword(password) {
  // a new random iv each time, so saving the same password twice looks different
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  const encrypted = Buffer.concat([cipher.update(password, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("hex")).join(":");
}

// returns null if the value can't be decrypted (wrong key or edited data),
// so one bad entry doesn't stop the rest of the vault from loading
function decryptPassword(stored) {
  try {
    const [iv, tag, encrypted] = stored.split(":").map((part) => Buffer.from(part, "hex"));
    const decipher = crypto.createDecipheriv(algorithm, key, iv, { authTagLength: 16 });
    decipher.setAuthTag(tag);
    return decipher.update(encrypted, null, "utf8") + decipher.final("utf8");
  } catch {
    return null;
  }
}

module.exports = { encryptPassword, decryptPassword };
