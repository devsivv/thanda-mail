const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16;  // 128 bits (AES block size)

function getEncryptionKey() {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error('[CRYPTO] ENCRYPTION_KEY is not set in .env. Generate one using: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
  }
  // Key must be 32 bytes (64 hex chars)
  const keyBuffer = Buffer.from(key, 'hex');
  if (keyBuffer.length !== KEY_LENGTH) {
    throw new Error(`[CRYPTO] ENCRYPTION_KEY must be exactly ${KEY_LENGTH * 2} hex characters (32 bytes).`);
  }
  return keyBuffer;
}

/**
 * Encrypts a plaintext string using AES-256-CBC.
 * @param {string} text - Plaintext to encrypt
 * @returns {string} - "iv:ciphertext" in hex format
 */
function encrypt(text) {
  if (!text) return '';
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypts an AES-256-CBC encrypted string.
 * @param {string} encryptedText - "iv:ciphertext" in hex format
 * @returns {string} - Original plaintext
 */
function decrypt(encryptedText) {
  if (!encryptedText) return '';
  const [ivHex, encryptedHex] = encryptedText.split(':');
  if (!ivHex || !encryptedHex) {
    throw new Error('[CRYPTO] Invalid encrypted text format.');
  }
  const key = getEncryptionKey();
  const iv = Buffer.from(ivHex, 'hex');
  const encrypted = Buffer.from(encryptedHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString('utf8');
}

module.exports = { encrypt, decrypt };
