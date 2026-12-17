var express = require('express');
var createError = require('http-errors');
var prisma = require('../lib/prisma');
var { readId } = require('../lib/inputs');
var router = express.Router();

router.post('/:id', async function(req, res, next) {
  var id = readId(req.params.id);
  if (id === null) {
    return next(createError(400, '質問IDが不正です。'));
  }

  try {
    await prisma.question.delete({ where: { id } });
    res.redirect('/');
  } catch (err) {
    if (err.code === 'P2025') {
      return next(createError(404, '質問が見つかりません。'));
    }
    next(err);
  }
});

module.exports = router;
