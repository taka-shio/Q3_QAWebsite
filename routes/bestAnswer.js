var express = require('express');
var createError = require('http-errors');
var prisma = require('../lib/prisma');
var { readId } = require('../lib/inputs');
var { checkFormOrigin } = require('../lib/session');
var router = express.Router();

router.post('/:id', checkFormOrigin, async function(req, res, next) {
  var currentUser = res.locals.currentUser;
  if (!currentUser) {
    return next(createError(401, 'ベストアンサーを選ぶにはログインしてください。'));
  }

  var questionId = readId(req.params.id);
  var answerId = readId((req.body || {}).answerId);
  if (questionId === null || answerId === null) {
    return next(createError(400, '質問IDまたは回答IDが不正です。'));
  }

  try {
    var question = await prisma.question.findUnique({
      where: { id: questionId },
      select: { authorId: true }
    });
    if (!question) {
      return next(createError(404, '質問が見つかりません。'));
    }
    if (question.authorId !== currentUser.id) {
      return next(createError(403, 'ベストアンサーを選べるのは質問者だけです。'));
    }

    var answer = await prisma.answer.findUnique({
      where: { id: answerId, questionId },
      select: { id: true }
    });
    if (!answer) {
      return next(createError(404, 'この質問に該当する回答が見つかりません。'));
    }

    await prisma.question.update({
      where: { id: questionId, authorId: currentUser.id },
      data: { bestAnswerId: answer.id }
    });
    res.redirect('/detail/' + questionId);
  } catch (err) {
    if (err.code === 'P2025' || err.code === 'P2003') {
      return next(createError(404, '質問または回答が見つかりません。'));
    }
    next(err);
  }
});

module.exports = router;
