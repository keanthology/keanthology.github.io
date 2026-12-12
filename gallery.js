(function () {
  var gallery = document.querySelector('.works-gallery');
  var box = document.getElementById('lightbox');
  var big = document.getElementById('lightbox-img');
  if (!gallery) return;

  var imgs = Array.prototype.slice.call(gallery.querySelectorAll('img'));

  /* ---------- Masonry that reads left-to-right, row by row ---------- */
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

  /* ---------- Lightbox with close button + click-to-zoom ---------- */
  if (!box || !big) return;

  var MAX = 5, CLICK_ZOOM = 2.5;
  var s = 1, tx = 0, ty = 0;

  // Close button (created here so the HTML doesn't need to change)
  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'lb-close';
  closeBtn.setAttribute('aria-label', 'Close');
  closeBtn.innerHTML = '&times;';
  box.appendChild(closeBtn);

  big.draggable = false;
  big.addEventListener('dragstart', function (e) { e.preventDefault(); });

  function apply(animate) {
    big.style.transition = animate ? '' : 'none';
    big.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
    big.classList.toggle('zoomed', s > 1);
  }

  // keep the zoomed image from being dragged out of reach
  function clampPan() {
    var w = big.offsetWidth, h = big.offsetHeight;
    var mx = Math.max(0, (w * s - w) / 2);
    var my = Math.max(0, (h * s - h) / 2);
    tx = Math.min(mx, Math.max(-mx, tx));
    ty = Math.min(my, Math.max(-my, ty));
  }

  // zoom to scale ns, keeping the point (px, py) under the cursor
  function zoomAt(ns, px, py) {
    ns = Math.min(MAX, Math.max(1, ns));
    var r = big.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    tx = tx + (1 - ns / s) * (px - cx);
    ty = ty + (1 - ns / s) * (py - cy);
    s = ns;
    if (s <= 1.001) { s = 1; tx = 0; ty = 0; } else { clampPan(); }
    apply(true);
  }

  function open(img) {
    s = 1; tx = 0; ty = 0;
    apply(false);
    big.src = img.dataset.full || img.src;
    big.alt = img.alt;
    box.classList.add('open');
    box.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    box.classList.remove('open');
    box.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  imgs.forEach(function (img) {
    img.addEventListener('click', function () { open(img); });
  });

  // Click the dark background or the X to close
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  closeBtn.addEventListener('click', function (e) { e.stopPropagation(); close(); });

  // Click the photo = zoom in / zoom out. Drag the photo = move it while zoomed.
  var down = false, moved = false, sx = 0, sy = 0, stx = 0, sty = 0;
  big.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    down = true; moved = false;
    sx = e.clientX; sy = e.clientY; stx = tx; sty = ty;
    big.setPointerCapture(e.pointerId);
  });
  big.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    if (moved && s > 1) {
      tx = stx + dx; ty = sty + dy;
      clampPan();
      apply(false);
    }
  });
  big.addEventListener('pointerup', function (e) {
    if (!down) return;
    down = false;
    try { big.releasePointerCapture(e.pointerId); } catch (err) {}
    if (!moved) zoomAt(s > 1 ? 1 : CLICK_ZOOM, e.clientX, e.clientY);
  });
  big.addEventListener('pointercancel', function () { down = false; });

  // Mouse wheel / trackpad scroll zooms too
  box.addEventListener('wheel', function (e) {
    if (!box.classList.contains('open')) return;
    e.preventDefault();
    zoomAt(s * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
  }, { passive: false });

  // Keyboard: Esc closes, + / - zoom
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('open')) return;
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    if (e.key === 'Escape') close();
    else if (e.key === '+' || e.key === '=') zoomAt(s * 1.4, cx, cy);
    else if (e.key === '-' || e.key === '_') zoomAt(s / 1.4, cx, cy);
  });
})();
