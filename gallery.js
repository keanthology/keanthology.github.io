(function () {
  var box = document.getElementById('lightbox');
  var big = document.getElementById('lightbox-img');
  if (!box || !big) return;

  document.querySelectorAll('.works-gallery img').forEach(function (img) {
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
