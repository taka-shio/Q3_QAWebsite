var { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
var { promisify } = require('node:util');

var deriveKey = promisify(scrypt);
var options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

async function hashPassword(password) {
  var salt = randomBytes(16).toString('hex');
  var key = await deriveKey(password, salt, 64, options);
  return salt + ':' + key.toString('hex');
}

async function checkPassword(password, passwordHash) {
  var [salt, hash] = passwordHash.split(':');
  var key = await deriveKey(password, salt, 64, options);
  return timingSafeEqual(key, Buffer.from(hash, 'hex'));
}

module.exports = { hashPassword, checkPassword };
