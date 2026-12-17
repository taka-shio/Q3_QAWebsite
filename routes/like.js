var express = require('express');
var createError = require('http-errors');
var prisma = require('../lib/prisma');
var { readId } = require('../lib/inputs');
var { checkFormOrigin } = require('../lib/session');
var router = express.Router();

router.post('/:id', checkFormOrigin, async function(req, res, next) {
  var currentUser = res.locals.currentUser;
  if (!currentUser) {
    return next(createError(401, 'いいねの操作にはログインしてください。'));
  }

  var answerId = readId(req.params.id);
  var action = (req.body || {}).action;
  if (answerId === null || (action !== 'add' && action !== 'remove')) {
    return next(createError(400, '回答IDまたは操作が不正です。'));
  }

  try {
    var questionId = await prisma.$transaction(async function(tx) {
      var answer = await tx.answer.findUnique({
        where: { id: answerId },
        select: { questionId: true }
      });
      if (!answer) {
        throw createError(404, '回答が見つかりません。');
      }

      // 実際に追加・削除された件数だけカウントを変更する。
      var like = { answerId, userId: currentUser.id };
      var change;
      if (action === 'add') {
        change = await tx.answerLike.createMany({ data: like, skipDuplicates: true });
      } else {
        change = await tx.answerLike.deleteMany({ where: like });
      }

      if (change.count) {
        await tx.answer.update({
          where: { id: answerId },
          data: { likeCount: { increment: action === 'add' ? change.count : -change.count } }
        });
      }
      return answer.questionId;
    });

    res.redirect('/detail/' + questionId);
  } catch (err) {
    if (err.code === 'P2003' || err.code === 'P2025') {
      return next(createError(404, '回答が見つかりません。'));
    }
    next(err);
  }
});

module.exports = router;
