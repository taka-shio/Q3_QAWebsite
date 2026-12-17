var express = require('express');
var createError = require('http-errors');
var prisma = require('../lib/prisma');
var { categories, readText, readId } = require('../lib/inputs');
var router = express.Router();

router.get('/:id', async function(req, res, next) {
  var id = readId(req.params.id);
  if (id === null) {
    return next(createError(400, '質問IDが不正です。'));
  }

  try {
    var question = await prisma.question.findUnique({ where: { id } });
    if (!question) {
      return next(createError(404, '質問が見つかりません。'));
    }

    res.render('update', { title: '質問を編集', question, categories });
  } catch (err) {
    next(err);
  }
});

router.post('/:id', async function(req, res, next) {
  var id = readId(req.params.id);
  if (id === null) {
    return next(createError(400, '質問IDが不正です。'));
  }

  var form = req.body || {};
  var title = readText(form.title);
  var content = readText(form.content);
  var category = form.category;
  if (!title || !content || !categories.includes(category)) {
    return next(createError(400, 'タイトルと質問内容を入力し、カテゴリを選択してください。'));
  }

  try {
    await prisma.question.update({
      where: { id },
      data: { title, content, category }
    });
    res.redirect('/detail/' + id);
  } catch (err) {
    if (err.code === 'P2025') {
      return next(createError(404, '質問が見つかりません。'));
    }
    next(err);
  }
});

module.exports = router;
