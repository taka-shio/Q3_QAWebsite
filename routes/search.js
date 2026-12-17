var express = require('express');
var createError = require('http-errors');
var prisma = require('../lib/prisma');
var { categories, readText } = require('../lib/inputs');
var router = express.Router();

router.get('/', async function(req, res, next) {
  var keyword = readText(req.query.keyword);
  var category = req.query.category === undefined ? '' : req.query.category;
  if (category !== '' && !categories.includes(category)) {
    return next(createError(400, '検索カテゴリが不正です。'));
  }

  var where = {};
  if (keyword) {
    // LIKEの特殊文字を文字どおりに検索する。
    var searchText = keyword.replace(/[\\%_]/g, '\\$&');
    where.OR = [
      { title: { contains: searchText } },
      { content: { contains: searchText } }
    ];
  }
  if (category) {
    where.category = category;
  }

  try {
    var questions = await prisma.question.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }]
    });

    res.render('search', {
      title: '質問の検索結果',
      questions,
      categories,
      keyword,
      category
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
