var categories = ['授業', '課外活動', 'その他'];

function readText(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
}

function readId(value) {
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value)) {
    return null;
  }

  var id = Number(value);
  if (id > 2147483647) {
    return null;
  }
  return id;
}

module.exports = { categories, readText, readId };
