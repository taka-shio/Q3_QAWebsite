var express = require('express');
var createError = require('http-errors');
var prisma = require('../lib/prisma');
var { readId } = require('../lib/inputs');
var router = express.Router();

router.post('/:id', async function(req, res, next) {
  var id = readId(req.params.id);
  if (id === null) {
    return next(createError(400, '回答IDが不正です。'));
  }

  try {
    var answer = await prisma.answer.delete({ where: { id } });
    res.redirect('/detail/' + answer.questionId);
  } catch (err) {
    if (err.code === 'P2025') {
      return next(createError(404, '回答が見つかりません。'));
    }
    next(err);
  }
});

module.exports = router;
