var express = require('express');
var prisma = require('../lib/prisma');
var { sessionCookie, cookieOptions, readSessionKey, checkFormOrigin } = require('../lib/session');
var router = express.Router();

router.post('/', checkFormOrigin, async function(req, res, next) {
  try {
    var tokenHash = readSessionKey(req);
    if (tokenHash) {
      await prisma.session.deleteMany({ where: { tokenHash } });
    }
    res.clearCookie(sessionCookie, cookieOptions);
    res.redirect('/');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
