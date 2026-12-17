var express = require('express');
var createError = require('http-errors');
var prisma = require('../lib/prisma');
var { readId, readText } = require('../lib/inputs');
var router = express.Router();

router.post('/:id', async function(req, res, next) {
  var questionId = readId(req.params.id);
  if (questionId === null) {
    return next(createError(400, '質問IDが不正です。'));
  }

  var form = req.body || {};
  var author = readText(form.author);
  var content = readText(form.content);
  if (!author || !content) {
    return next(createError(400, '回答者名と回答内容を入力してください。'));
  }

  try {
    await prisma.answer.create({
      data: { author, content, questionId }
    });
    res.redirect('/detail/' + questionId);
  } catch (err) {
    if (err.code === 'P2003') {
      return next(createError(404, '質問が見つかりません。'));
    }
    next(err);
  }
});

module.exports = router;
