var express = require('express');
var createError = require('http-errors');
var { randomBytes } = require('node:crypto');
var prisma = require('../lib/prisma');
var { readText } = require('../lib/inputs');
var { checkPassword } = require('../lib/password');
var { sessionCookie, sessionDuration, cookieOptions, hashSessionToken, checkFormOrigin } = require('../lib/session');
var router = express.Router();

router.get('/', function(req, res) {
  res.render('login', { title: 'ログイン' });
});

router.post('/', checkFormOrigin, async function(req, res, next) {
  if (res.locals.currentUser) {
    return res.redirect('/');
  }

  var form = req.body || {};
  var username = readText(form.username).toLowerCase();
  var password = form.password;
  if (!username || username.length > 30 || typeof password !== 'string' || !password || password.length > 128) {
    return next(createError(400, 'ユーザー名とパスワードを入力してください。'));
  }

  try {
    var user = await prisma.user.findUnique({ where: { username } });
    if (!user || !(await checkPassword(password, user.passwordHash))) {
      return next(createError(401, 'ユーザー名またはパスワードが違います。'));
    }

    var token = randomBytes(32).toString('hex');
    var expiresAt = new Date(Date.now() + sessionDuration);
    await prisma.session.create({
      data: { tokenHash: hashSessionToken(token), userId: user.id, expiresAt }
    });
    res.cookie(sessionCookie, token, { ...cookieOptions, maxAge: sessionDuration });
    res.redirect('/');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
