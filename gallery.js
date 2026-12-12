(function () {
  var gallery = document.querySelector('.works-gallery');
  var box = document.getElementById('lightbox');
  var big = document.getElementById('lightbox-img');
  if (!gallery) return;

  var imgs = Array.prototype.slice.call(gallery.querySelectorAll('img'));

  // Masonry that keeps the HTML order reading left-to-right, row by row:
  // image 1 -> column 1, image 2 -> column 2, ... then back to column 1.
  function columnCount() {
    var w = window.innerWidth;
    return w <= 700 ? 2 : w <= 1000 ? 3 : 4;
  }
  var current = 0;
  function layout() {
    var n = columnCount();
    if (n === current) return;
    current = n;
    var cols = [];
    gallery.innerHTML = '';
    for (var i = 0; i < n; i++) {
      var c = document.createElement('div');
      c.className = 'wg-col';
      gallery.appendChild(c);
      cols.push(c);
    }
    imgs.forEach(function (img, i) { cols[i % n].appendChild(img); });
  }
  layout();
  window.addEventListener('resize', layout);

  // Lightbox
  if (!box || !big) return;
  imgs.forEach(function (img) {
    img.addEventListener('click', function () {
      big.src = img.dataset.full || img.src;
      big.alt = img.alt;
      box.classList.add('open');
      box.setAttribute('aria-hidden', 'false');
    });
  });
  function close() {
    box.classList.remove('open');
    box.setAttribute('aria-hidden', 'true');
  }
  box.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
})();
