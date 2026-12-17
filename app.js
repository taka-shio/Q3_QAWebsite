var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./routes/index');
var createRouter = require('./routes/create');
var detailRouter = require('./routes/detail');
var updateRouter = require('./routes/update');
var deleteRouter = require('./routes/delete');
var answerRouter = require('./routes/answer');
var answerDeleteRouter = require('./routes/answerDelete');
var searchRouter = require('./routes/search');
var usersRouter = require('./routes/users');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/create', createRouter);
app.use('/detail', detailRouter);
app.use('/update', updateRouter);
app.use('/delete', deleteRouter);
app.use('/answer/delete', answerDeleteRouter);
app.use('/answer', answerRouter);
app.use('/search', searchRouter);
app.use('/users', usersRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404, 'ページが見つかりません。'));
});

// error handler
app.use(function(err, req, res, next) {
  var status = err.status || 500;
  var message = err.message;
  if (status >= 500) {
    console.error(err);
    message = 'サーバーでエラーが発生しました。';
  }
  res.status(status).render('error', { title: 'エラー', status, message });
});

module.exports = app;
