const crypto = require('crypto');
const config = require('../config');

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function hashCode(code) {
  return crypto.createHash('sha256').update(code).digest('hex');
}

function isCodeExpired(expiresAt) {
  if (!expiresAt) {
    return true;
  }
  return Date.now() > expiresAt.getTime();
}

function getExpiration() {
  return new Date(Date.now() + config.verification.codeTTL);
}

module.exports = {
  generateCode,
  hashCode,
  isCodeExpired,
  getExpiration
};
