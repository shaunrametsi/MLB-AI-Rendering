(function () {
  'use strict';

  /* ── Elements ── */
  const dot   = document.getElementById('cursor-dot');
  const ring  = document.getElementById('cursor-ring');
  const label = document.getElementById('cursor-label');

  if (!dot || !ring) return; /* bail if elements missing */

  /* ── State ── */
  let mouseX = 0, mouseY = 0;   /* true mouse position   */
  let ringX  = 0, ringY  = 0;   /* lagged ring position  */
  let rafId  = null;

  /* ── Selectors that trigger hover state ── */
  const HOVER_TARGETS = 'a, button, [role="button"], .wp-block-button, input[type="submit"], input[type="button"], [data-cursor], .elementor-button';
  const TEXT_TARGETS  = 'input[type="text"], input[type="email"], input[type="search"], input[type="password"], input[type="tel"], textarea, [contenteditable="true"]';

  /* ── Move dot instantly, ring with lerp ── */
  function lerp(a, b, t) { return a + (b - a) * t; }

  function animateRing() {
    ringX = lerp(ringX, mouseX, 0.12);  /* 0.08–0.15 = smoothing amount */
    ringY = lerp(ringY, mouseY, 0.12);

    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';

    rafId = requestAnimationFrame(animateRing);
  }

  /* ── Mouse move ── */
  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;

    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';

    if (label.classList.contains('visible')) {
      label.style.left = mouseX + 'px';
      label.style.top  = mouseY + 'px';
    }
  });

  /* ── Show / hide when entering / leaving window ── */
  document.addEventListener('mouseenter', function () {
    dot.classList.remove('is-hidden');
    ring.classList.remove('is-hidden');
  });

  document.addEventListener('mouseleave', function () {
    dot.classList.add('is-hidden');
    ring.classList.add('is-hidden');
    label.classList.remove('visible');
  });

  /* ── Click feedback ── */
  document.addEventListener('mousedown', function () {
    dot.classList.add('is-clicking');
    ring.classList.add('is-clicking');
  });

  document.addEventListener('mouseup', function () {
    dot.classList.remove('is-clicking');
    ring.classList.remove('is-clicking');
  });

  /* ── Hover state (event delegation — works with dynamic content) ── */
  document.addEventListener('mouseover', function (e) {
    const target = e.target.closest(HOVER_TARGETS);
    const textTarget = e.target.closest(TEXT_TARGETS);

    /* text / input */
    if (textTarget) {
      dot.classList.add('is-text');
      ring.classList.add('is-text');
      dot.classList.remove('is-hovering');
      ring.classList.remove('is-hovering');
      label.classList.remove('visible');
      return;
    }

    dot.classList.remove('is-text');
    ring.classList.remove('is-text');

    /* interactive hover */
    if (target) {
      dot.classList.add('is-hovering');
      ring.classList.add('is-hovering');

      /* optional label */
      const lbl = target.closest('[data-cursor-label]');
      if (lbl) {
        label.textContent = lbl.dataset.cursorLabel;
        label.style.left = mouseX + 'px';
        label.style.top  = mouseY + 'px';
        label.classList.add('visible');
      }
    }
  });

  document.addEventListener('mouseout', function (e) {
    const leaving = e.target.closest(HOVER_TARGETS + ', ' + TEXT_TARGETS);
    const to = e.relatedTarget ? e.relatedTarget.closest(HOVER_TARGETS + ', ' + TEXT_TARGETS) : null;

    if (leaving && !to) {
      dot.classList.remove('is-hovering', 'is-text');
      ring.classList.remove('is-hovering', 'is-text');
      label.classList.remove('visible');
    }
  });

  /* ── Start ring animation loop ── */
  animateRing();

  /* ── Pause RAF when tab is hidden, resume on return ── */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      animateRing();
    }
  });

})();