var express = require('express');
var createError = require('http-errors');
var prisma = require('../lib/prisma');
var { readId } = require('../lib/inputs');
var router = express.Router();

router.get('/:id', async function(req, res, next) {
  var id = readId(req.params.id);
  if (id === null) {
    return next(createError(400, '質問IDが不正です。'));
  }

  var currentUser = res.locals.currentUser;
  var answers = { orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] };
  if (currentUser) {
    answers.include = { likes: { where: { userId: currentUser.id }, select: { userId: true } } };
  }

  try {
    var question = await prisma.question.findUnique({
      where: { id },
      include: { answers }
    });

    if (!question) {
      return next(createError(404, '質問が見つかりません。'));
    }

    res.render('detail', { title: question.title, question });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
