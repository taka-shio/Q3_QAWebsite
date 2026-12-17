var express = require('express');
var prisma = require('../lib/prisma');
var { categories } = require('../lib/inputs');
var router = express.Router();

router.get('/', async function(req, res, next) {
  try {
    var questions = await prisma.question.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }]
    });

    res.render('index', {
      title: '質問一覧',
      questions,
      categories,
      keyword: '',
      category: ''
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
