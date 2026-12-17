var express = require('express');
var createError = require('http-errors');
var prisma = require('../lib/prisma');
var { categories, readText } = require('../lib/inputs');
var router = express.Router();

router.get('/', function(req, res) {
  res.render('create', { title: '質問を投稿', categories });
});

router.post('/', async function(req, res, next) {
  var form = req.body || {};
  var currentUser = res.locals.currentUser;
  var title = readText(form.title);
  var content = readText(form.content);
  var author = currentUser ? currentUser.username : readText(form.author);
  var authorId = currentUser ? currentUser.id : null;
  var category = form.category;

  if (!title || !content || !author || !categories.includes(category)) {
    return next(createError(400, 'タイトル、質問内容、投稿者名を入力し、カテゴリを選択してください。'));
  }

  try {
    await prisma.question.create({
      data: { title, content, author, category, authorId }
    });
    res.redirect('/');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
