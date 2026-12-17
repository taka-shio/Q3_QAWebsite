var { createHash } = require('node:crypto');
var createError = require('http-errors');
var prisma = require('./prisma');

var sessionCookie = 'qa_session';
var sessionDuration = 24 * 60 * 60 * 1000;
var cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/'
};

function hashSessionToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function readSessionKey(req) {
  var token = req.cookies[sessionCookie];
  if (typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) {
    return null;
  }
  return hashSessionToken(token);
}

async function loadSession(req, res, next) {
  var tokenHash = readSessionKey(req);
  if (!tokenHash) {
    return next();
  }

  try {
    var session = await prisma.session.findUnique({
      where: { tokenHash, expiresAt: { gt: new Date() } },
      select: { user: { select: { id: true, username: true } } }
    });
    if (session) {
      res.locals.currentUser = session.user;
    }
    next();
  } catch (err) {
    next(err);
  }
}

function checkFormOrigin(req, res, next) {
  var origin = req.get('origin');
  var host = req.get('host');
  if (req.method === 'POST' && (
    req.get('sec-fetch-site') === 'cross-site' ||
    (origin && origin !== 'https://' + host && origin !== 'http://' + host)
  )) {
    return next(createError(403, 'このフォームの送信元を確認できません。'));
  }
  next();
}

module.exports = {
  sessionCookie, sessionDuration, cookieOptions,
  hashSessionToken, readSessionKey, loadSession, checkFormOrigin
};
