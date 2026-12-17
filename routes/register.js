var express = require('express');
var createError = require('http-errors');
var prisma = require('../lib/prisma');
var { readText } = require('../lib/inputs');
var { hashPassword } = require('../lib/password');
var { checkFormOrigin } = require('../lib/session');
var router = express.Router();

router.get('/', function(req, res) {
  res.render('register', { title: 'ユーザー登録' });
});

router.post('/', checkFormOrigin, async function(req, res, next) {
  if (res.locals.currentUser) {
    return res.redirect('/');
  }

  var form = req.body || {};
  var username = readText(form.username).toLowerCase();
  var password = form.password;
  if (!/^[a-z0-9_]{3,30}$/.test(username)) {
    return next(createError(400, 'ユーザー名は半角英数字とアンダースコアで3〜30文字にしてください。'));
  }
  if (typeof password !== 'string' || password.length < 15 || password.length > 128 || !password.trim()) {
    return next(createError(400, 'パスワードは15〜128文字で入力してください。'));
  }

  try {
    var passwordHash = await hashPassword(password);
    await prisma.user.create({ data: { username, passwordHash } });
    res.redirect('/login');
  } catch (err) {
    if (err.code === 'P2002') {
      return next(createError(409, 'そのユーザー名はすでに使われています。'));
    }
    next(err);
  }
});

module.exports = router;
