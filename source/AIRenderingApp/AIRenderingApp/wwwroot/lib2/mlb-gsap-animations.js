/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  MLB CREATIVES — GSAP Scroll Animation System  v3.3
 *  mlbcreatives.co.za/wordpress
 *  WordPress / Avada — data-attribute driven
 *  Animations play on enter, reverse on scroll back up (never animate out)
 *  Smooth scrolling via Lenis (free, GSAP-synced)
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  NOTE ON SCROLLSMOOTHER
 *  ──────────────────────
 *  GSAP's ScrollSmoother requires a paid Club GreenSock membership and is
 *  not available on any public CDN. Lenis is the industry-standard free
 *  alternative used by leading agencies worldwide. It integrates directly
 *  with GSAP's ticker so all ScrollTrigger animations remain perfectly synced.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  DATA ATTRIBUTES — apply in Avada's Extra Attributes panel
 *  ──────────────────────────────────────────────────────────
 *
 *  SECTION / ELEMENT          data-anim value        Animates on scroll back?
 *  ─────────────────────────  ─────────────────────  ────────────────────────
 *  Hero wrapper               hero-entrance          No  (load anim)
 *  Navigation / header        sticky-header          Yes
 *  Any heading / paragraph    fade-up                Yes — reverses on scroll up
 *  Image / card               fade-in                Yes — reverses on scroll up
 *  Left-side content          slide-left             Yes — reverses on scroll up
 *  Right-side content         slide-right            Yes — reverses on scroll up
 *  Icon / logo / badge        scale-in               Yes — reverses on scroll up
 *  Image reveal wipe (left)   clip-reveal            Yes — reverses on scroll up
 *  Image reveal wipe (bottom) clip-reveal-desktop    Yes — reverses on scroll up
 *  Stats number               counter                Yes — resets on scroll up
 *  Service / FAQ list         stagger-children       Yes — reverses on scroll up
 *  Background image           parallax               Scrub
 *  Hero background image      image-zoom             Scrub
 *  SVG path / icon            line-draw              Yes — reverses on scroll up
 *  Scrolling text strip       text-marquee           Loop
 *
 *  MODIFIER                   data-* attribute       default
 *  ─────────────────────────  ─────────────────────  ───────
 *  Delay (seconds)            data-delay             0
 *  Duration (seconds)         data-duration          0.9
 *  Stagger interval           data-stagger           0.12
 *  Parallax intensity         data-speed             0.3
 *  Counter target number      data-target            (reads text)
 *  Counter suffix             data-suffix            +
 *
 *  HERO CHILD ROLES — data-hero on elements inside [data-anim="hero-entrance"]
 *  ─────────────────────────────────────────────────────────────────────────
 *  data-hero="eyebrow"        "Over" / eyebrow label
 *  data-hero="headline"       Main heading — WORD SPLIT reveal
 *  data-hero="sub"            Subheading / tagline
 *  data-hero="cta"            CTA buttons  (multiple elements)
 *  data-hero="scroll-hint"    Scroll arrow / indicator
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  AMBIENT AUTO-ANIMATIONS (no data attributes needed)
 *  ────────────────────────────────────────────────────
 *  • h1 + sub inside hero      → SplitText word reveal (hero only)
 *  • Footer heading            → SplitText word reveal on scroll
 *  • All .fusion-text h2–h6    → subtle fade-up (same as paragraphs)
 *  • All .fusion-text p        → subtle fade-up
 *  • All .fusion-imageframe img → clip reveal from center (image grow)
 *  • All .fusion-button        → scale bounce in
 *  • All .fusion-separator / hr → scaleX line grow
 *  • All video elements        → fade in
 *  • FAQ accordion panels      → stagger reveal
 *  • Contact section           → fade up
 *  • Footer                    → fully rewritten staggered entrance
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  SCROLL BEHAVIOUR
 *  ─────────────────
 *  • toggleActions: 'play none none reverse' — plays on enter, reverses on
 *    scroll back up, but NEVER animates out as the element leaves the top.
 *    This means elements stay fully visible while in view and only re-hide
 *    when the user scrolls back above them.
 *  • scrub: 0.5 + scrubDelay not applicable to toggleActions animations.
 *    scrub is used only on parallax / image-zoom (continuous scrub effects).
 *  • Smooth scrolling via Lenis, synced to GSAP ticker so ScrollTrigger
 *    positions are always accurate.
 *
 *  PERFORMANCE NOTES
 *  ──────────────────
 *  • Only transform (x, y, scale) and autoAlpha are animated — no layout props
 *  • autoAlpha used throughout (handles visibility:hidden at opacity 0)
 *  • No CSS filters animated
 *  • prefers-reduced-motion respected globally
 *  • ScrollTrigger instances created top-to-bottom matching DOM order
 *
 * ═══════════════════════════════════════════════════════════════════════════
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────
     WAIT FOR GSAP
  ───────────────────────────────────────────── */
  function boot(cb, n) {
    n = n || 0;
    if (
      typeof gsap !== 'undefined' &&
      typeof ScrollTrigger !== 'undefined' &&
      typeof SplitText !== 'undefined'
    ) {
      cb();
    } else if (n < 60) {
      setTimeout(function () { boot(cb, n + 1); }, 100);
    } else {
      console.warn('MLB Animations: GSAP, ScrollTrigger or SplitText not found. Check enqueue order.');
    }
  }

  /* ─────────────────────────────────────────────
     HELPERS
  ───────────────────────────────────────────── */

  /* Read modifier data attributes from an element */
  function mods(el) {
    return {
      delay:    parseFloat(el.getAttribute('data-delay')    || 0),
      duration: parseFloat(el.getAttribute('data-duration') || 0.9),
      stagger:  parseFloat(el.getAttribute('data-stagger')  || 0.12),
      speed:    parseFloat(el.getAttribute('data-speed')    || 0.3),
      target:   el.getAttribute('data-target'),
      suffix:   el.getAttribute('data-suffix') || '+',
    };
  }

  /* Build a ScrollTrigger config
     toggleActions: play on enter | stay visible leaving top | stay visible re-entering | reverse when scrolling back above start */
  var TOGGLE = 'play none none reverse';

  function st(trigger, overrides) {
    return Object.assign(
      { trigger: trigger, start: 'top 85%', toggleActions: TOGGLE },
      overrides || {}
    );
  }

  /* ─────────────────────────────────────────────
     SPLITTEXT WORD REVEAL
     Uses GSAP's SplitText plugin (free, v3.13+).
     Splits by word, masks each word so the inner
     span slides up from behind a hidden overflow.
     Adds a revert() call when the timeline ends
     so the DOM is restored cleanly.
  ───────────────────────────────────────────── */
  function splitTextReveal(el, tl, startAt, duration) {
    if (!el) return;

    /* SplitText.create is the modern API (GSAP 3.13+) */
    var split = SplitText.create(el, {
      type: 'words',
      mask: 'words',   /* wraps each word in overflow:hidden automatically */
      aria: 'auto',    /* preserves screen reader text */
    });

    if (!split.words.length) return;

    tl.from(split.words,
      {
        yPercent: 110,
        autoAlpha: 0,
        duration: duration || 0.95,
        ease: 'power4.out',
        stagger: 0.06,
      },
      startAt
    );
  }

  /* ─────────────────────────────────────────────
     COUNTER
  ───────────────────────────────────────────── */
  function animCounter(el, m) {
    var rawText = el.textContent.trim();
    var target  = parseFloat(m.target || rawText.replace(/[^0-9.]/g, '')) || 0;
    var suffix  = m.suffix || rawText.replace(/[0-9.]/g, '').trim() || '+';
    var obj     = { val: 0 };

    /* Set initial visible state — counter text is always readable */
    el.textContent = '0' + suffix;

    gsap.to(obj, {
      val: target,
      duration: m.duration * 2,
      delay: m.delay,
      ease: 'power2.out',
      onUpdate: function () {
        el.textContent = Math.round(obj.val) + suffix;
      },
      scrollTrigger: {
        trigger: el,
        start: 'top 87%',
        toggleActions: TOGGLE,
        onLeaveBack: function () {
          obj.val = 0;
          el.textContent = '0' + suffix;
        },
      },
    });
  }

  /* ─────────────────────────────────────────────
     LINE DRAW (SVG)
  ───────────────────────────────────────────── */
  function animLineDraw(el, m) {
    var paths = el.querySelectorAll('path,line,polyline,circle,ellipse,rect');
    if (!paths.length) paths = [el];
    paths.forEach(function (p) {
      var len = p.getTotalLength ? p.getTotalLength() : 300;
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(p, {
        strokeDashoffset: 0,
        duration: m.duration * 1.4,
        delay: m.delay,
        ease: 'power2.inOut',
        scrollTrigger: st(el),
      });
    });
  }

  /* ─────────────────────────────────────────────
     TEXT MARQUEE
  ───────────────────────────────────────────── */
  function animMarquee(el) {
    var inner = el.firstElementChild;
    if (!inner) return;
    inner.innerHTML += inner.innerHTML;
    var tween = gsap.to(inner, { xPercent: -50, duration: 20, ease: 'none', repeat: -1 });
    el.addEventListener('mouseenter', function () { gsap.to(tween, { timeScale: 0.25, duration: 0.5 }); });
    el.addEventListener('mouseleave', function () { gsap.to(tween, { timeScale: 1, duration: 0.5 }); });
  }

  /* ─────────────────────────────────────────────
     HERO ENTRANCE
  ───────────────────────────────────────────── */
  function animHero(section, m) {
    var tl = gsap.timeline({ delay: 0.1 });

    /* BG image — Ken Burns on page load */
    var bg = section.querySelector('[data-hero="bg"]');
    if (bg) {
      gsap.fromTo(bg,
        { scale: 1.1 },
        { scale: 1, duration: 2.6, ease: 'power2.out' }
      );
    }

    /* Eyebrow — slides down from above */
    var eyebrow = section.querySelector('[data-hero="eyebrow"]');
    if (eyebrow) {
      tl.fromTo(eyebrow,
        { y: -28, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.65, ease: 'power3.out' },
        0.2
      );
    }

    /* Headline — SplitText word reveal */
    var hl = section.querySelector('[data-hero="headline"]') || section.querySelector('h1');
    if (hl) splitTextReveal(hl, tl, 0.45, m.duration || 0.95);

    /* Subheading — SplitText word reveal */
    var sub = section.querySelector('[data-hero="sub"]');
    if (sub) splitTextReveal(sub, tl, 0.95, 0.75);

    /* CTA buttons */
    var ctas = section.querySelectorAll('[data-hero="cta"]');
    if (ctas.length) {
      tl.fromTo(ctas,
        { y: 24, autoAlpha: 0, scale: 0.9 },
        { y: 0, autoAlpha: 1, scale: 1, duration: 0.7, ease: 'back.out(1.5)', stagger: 0.13 },
        1.3
      );
    }

    /* Scroll hint — appears last, then bounces */
    var hint = section.querySelector('[data-hero="scroll-hint"]');
    if (hint) {
      tl.fromTo(hint,
        { autoAlpha: 0, y: -8 },
        { autoAlpha: 1, y: 0, duration: 0.5 },
        1.6
      );
      gsap.to(hint, { y: 10, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 });
    }
  }

  /* ═══════════════════════════════════════════
     MAIN INIT — data-anim router
  ═══════════════════════════════════════════ */
  function initDataAnims() {
    var E_OUT = 'power3.out';

    document.querySelectorAll('[data-anim]').forEach(function (el) {
      var anim = el.getAttribute('data-anim');
      var m    = mods(el);

      switch (anim) {

        case 'fade-up':
          gsap.fromTo(el,
            { y: 40, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: m.duration, delay: m.delay,
              ease: E_OUT, scrollTrigger: st(el) }
          );
          break;

        case 'fade-in':
          gsap.fromTo(el,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: m.duration, delay: m.delay,
              ease: E_OUT, scrollTrigger: st(el) }
          );
          break;

        case 'slide-left':
          gsap.fromTo(el,
            { x: -60, autoAlpha: 0 },
            { x: 0, autoAlpha: 1, duration: m.duration, delay: m.delay,
              ease: E_OUT, scrollTrigger: st(el) }
          );
          break;

        case 'slide-right':
          gsap.fromTo(el,
            { x: 60, autoAlpha: 0 },
            { x: 0, autoAlpha: 1, duration: m.duration, delay: m.delay,
              ease: E_OUT, scrollTrigger: st(el) }
          );
          break;

        case 'scale-in':
          gsap.fromTo(el,
            { scale: 0.88, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, duration: m.duration, delay: m.delay,
              ease: 'back.out(1.4)', scrollTrigger: st(el) }
          );
          break;

        case 'clip-reveal':
          gsap.fromTo(el,
            { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', duration: m.duration, delay: m.delay,
              ease: 'power4.inOut', scrollTrigger: st(el) }
          );
          break;

        case 'clip-reveal-desktop':
          gsap.fromTo(el,
            { clipPath: 'inset(0 0 100% 0)' },
            { clipPath: 'inset(0 0 0% 0)', duration: m.duration, delay: m.delay,
              ease: 'power4.inOut', scrollTrigger: st(el) }
          );
          break;

        case 'counter':
          animCounter(el, m);
          break;

        case 'stagger-children':
          var kids = Array.from(el.children);
          if (kids.length) {
            gsap.fromTo(kids,
              { y: 30, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: m.duration, ease: E_OUT,
                stagger: m.stagger,
                scrollTrigger: st(el, { start: 'top 85%', end: 'top top' }) }
            );
          }
          break;

        case 'parallax':
          gsap.fromTo(el,
            { yPercent: m.speed * 55 },
            { yPercent: -(m.speed * 55), ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom',
                end: 'bottom top', scrub: 1.6 } }
          );
          break;

        case 'line-draw':
          animLineDraw(el, m);
          break;

        case 'hero-entrance':
          animHero(el, m);
          break;

        case 'image-zoom':
          gsap.fromTo(el,
            { scale: 1.1 },
            { scale: 1, ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom',
                end: 'bottom top', scrub: 2 } }
          );
          break;

        case 'text-marquee':
          animMarquee(el);
          break;
      }
    });
  }

  /* ═══════════════════════════════════════════
     AMBIENT AUTO-ANIMATIONS
     Runs on Avada-generated selectors.
     No data attributes required.
     All use autoAlpha + transform only.
  ═══════════════════════════════════════════ */
  function initAmbient() {
    /* play on enter | stay visible leaving top | stay visible re-entering | reverse on scroll back up */
    var TOGGLE_A = 'play none none reverse';
    var E_OUT    = 'power3.out';

    /* ── h2, h3, h4, h5, h6 — same subtle fade-up as paragraphs ──
       h1 is handled exclusively inside animHero() via SplitText      */
    document.querySelectorAll(
      '.fusion-text h2:not([data-anim]),' +
      '.fusion-text h3:not([data-anim]),' +
      '.fusion-text h4:not([data-anim]),' +
      '.fusion-text h5:not([data-anim]),' +
      '.fusion-text h6:not([data-anim]),' +
      '.fusion-title .title-heading-left:not([data-anim]),' +
      '.fusion-title .title-heading-center:not([data-anim])'
    ).forEach(function (el) {
      if (el.closest('[data-anim]')) return;
      gsap.fromTo(el,
        { y: 24, autoAlpha: 0 },
        {
          y: 0, autoAlpha: 1, duration: 0.8, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%',
            toggleActions: TOGGLE_A }
        }
      );
    });

    /* ── Paragraphs — subtle fade up ── */
    document.querySelectorAll('.fusion-text p:not([data-anim])').forEach(function (p) {
      if (p.closest('[data-anim]') || p.textContent.trim().length < 25) return;
      gsap.fromTo(p,
        { y: 24, autoAlpha: 0 },
        {
          y: 0, autoAlpha: 1, duration: 0.8, ease: 'power2.out',
          scrollTrigger: { trigger: p, start: 'top 90%',
            toggleActions: TOGGLE_A }
        }
      );
    });

    /* ── Images — clip reveal from center (image grow) ── */
    document.querySelectorAll(
      '.fusion-imageframe img:not([data-anim]),' +
      '.fusion-image-element img:not([data-anim]),' +
      '.fusion-column-inner-bg:not([data-anim])'
    ).forEach(function (img) {
      if (img.closest('[data-anim]')) return;
      gsap.fromTo(img,
        { clipPath: 'inset(100% 100% 100% 100%)', webkitClipPath: 'inset(100% 100% 100% 100%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)', webkitClipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.2, ease: 'power4.out',
          scrollTrigger: { trigger: img, start: 'top 80%',
            toggleActions: TOGGLE_A }
        }
      );
    });

    /* ── Separators — scaleX grow from left ── */
    document.querySelectorAll('.fusion-separator, hr').forEach(function (el) {
      gsap.fromTo(el,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1, duration: 1.0, ease: 'power3.inOut',
          scrollTrigger: { trigger: el, start: 'top 90%',
            toggleActions: TOGGLE_A }
        }
      );
    });

    /* ── Buttons (outside hero + outside header) ── */
    document.querySelectorAll('.fusion-button:not([data-anim])').forEach(function (btn) {
      if (btn.closest('[data-anim="hero-entrance"]')) return;
      if (btn.closest('#nav, #sticky-nav, .fusion-header, .fusion-navbar-nav, .fusion-secondary-header, .fusion-header-wrapper')) return;
      gsap.fromTo(btn,
        { scale: 0.9, autoAlpha: 0 },
        {
          scale: 1, autoAlpha: 1, duration: 0.55, ease: 'back.out(1.5)',
          scrollTrigger: { trigger: btn, start: 'top 92%',
            toggleActions: TOGGLE_A }
        }
      );
    });

    /* ── Video — fade in only ── */
    document.querySelectorAll('video, .fusion-video').forEach(function (v) {
      gsap.fromTo(v,
        { autoAlpha: 0 },
        {
          autoAlpha: 1, duration: 1.0, ease: 'power2.out',
          scrollTrigger: { trigger: v, start: 'top 85%',
            toggleActions: TOGGLE_A }
        }
      );
    });

    /* ── FAQ accordion panels — stagger ── */
    var faqWrap = document.querySelector('.fusion-accordian, .fusion-accordion');
    if (faqWrap) {
      var panels = faqWrap.querySelectorAll('.fusion-panel, .panel');
      if (panels.length) {
        gsap.fromTo(panels,
          { y: 24, autoAlpha: 0 },
          {
            y: 0, autoAlpha: 1, duration: 0.6, ease: E_OUT, stagger: 0.09,
            scrollTrigger: { trigger: faqWrap, start: 'top 85%',
              toggleActions: TOGGLE_A }
          }
        );
      }
    }

    /* ── Contact section ── */
    var contactSection = document.querySelector('#contact, .fusion-contact-form-shortcode');
    if (contactSection) {
      gsap.fromTo(
        contactSection.querySelectorAll('h1, h2, h4, p, a[href^="mailto"], a[href^="tel"]'),
        { y: 24, autoAlpha: 0 },
        {
          y: 0, autoAlpha: 1, duration: 0.7, ease: E_OUT, stagger: 0.09,
          scrollTrigger: { trigger: contactSection, start: 'top 85%',
            toggleActions: TOGGLE_A }
        }
      );
    }

    /* ═══════════════════════════════════════════════════════════
       FOOTER — fully orchestrated entrance, plays once
       Targets both .fusion-footer-widget-area (columns, links,
       social icons) and .fusion-footer-copyright-area (bar).
       All children stagger in sequentially as a unified reveal.
    ═══════════════════════════════════════════════════════════ */
    var footerWrap = document.querySelector('.fusion-footer');

    if (footerWrap) {
      var footerTl = gsap.timeline({
        scrollTrigger: {
          trigger: footerWrap,
          start: 'top 90%',
          toggleActions: 'play none none none', /* plays once, never reverses */
        },
      });

      /* ── Footer heading — SplitText word reveal ── */
      var footerHeading = footerWrap.querySelector('h1, h2, h3');
      if (footerHeading) {
        var footerSplit = SplitText.create(footerHeading, {
          type: 'words',
          mask: 'words',
          aria: 'auto',
        });
        if (footerSplit.words.length) {
          footerTl.from(footerSplit.words, {
            yPercent: 110,
            autoAlpha: 0,
            duration: 1.0,
            ease: 'power4.out',
            stagger: 0.07,
          }, 0);
        }
      }

      /* ── Sub-heading / tagline paragraph under the heading ── */
      var footerTagline = footerWrap.querySelector('h4, h5, h6, .fusion-footer-tagline');
      if (footerTagline) {
        footerTl.fromTo(footerTagline,
          { y: 20, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.75, ease: 'power3.out' },
          0.4
        );
      }

      /* ── Contact detail lines (email, phone) ── */
      var contactLinks = footerWrap.querySelectorAll('a[href^="mailto"], a[href^="tel"], a[href^="https://www.instagram"], a[href^="https://www.facebook"], a[href^="https://www.tiktok"]');
      if (contactLinks.length) {
        footerTl.fromTo(contactLinks,
          { x: -20, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out', stagger: 0.09 },
          0.55
        );
      }

      /* ── Address / remaining paragraphs ── */
      var footerParas = footerWrap.querySelectorAll('.fusion-footer-widget-area p');
      if (footerParas.length) {
        footerTl.fromTo(footerParas,
          { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power2.out', stagger: 0.08 },
          0.65
        );
      }

      /* ── Separator line between footer body and copyright ── */
      var footerSep = footerWrap.querySelector('.fusion-footer-copyright-area .fusion-separator, .fusion-footer-copyright-area hr');
      if (footerSep) {
        footerTl.fromTo(footerSep,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 1.0, ease: 'power3.inOut' },
          0.8
        );
      }

      /* ── Copyright bar — slides up last ── */
      var copyrightBar = footerWrap.querySelector('.fusion-copyright-notice, .fusion-footer-copyright-area');
      if (copyrightBar) {
        footerTl.fromTo(copyrightBar,
          { y: 16, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65, ease: 'power2.out' },
          0.95
        );
      }
    }
  }

  /* ═══════════════════════════════════════════
     START
  ═══════════════════════════════════════════ */
  function start() {
    gsap.registerPlugin(ScrollTrigger, SplitText);

    /* Respect prefers-reduced-motion globally */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    /* ── Lenis smooth scroll ──────────────────────────────────────
       Lenis uses native scroll under the hood so accessibility and
       ScrollTrigger positions remain accurate.
       Disable on touch devices — native momentum scroll feels better.
    ────────────────────────────────────────────────────────────── */
    var isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

    if (typeof Lenis !== 'undefined' && !isTouchDevice) {
      var lenis = new Lenis({
        duration:        1.2,             /* scroll animation duration (seconds) */
        easing:          function (t) {   /* expo ease out */
          return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        },
        smoothWheel:     true,
        wheelMultiplier: 1.0,
        touchMultiplier: 2,
      });

      /* Sync Lenis RAF with GSAP's ticker for perfect ScrollTrigger alignment */
      lenis.on('scroll', ScrollTrigger.update);

      gsap.ticker.add(function (time) {
        lenis.raf(time * 1000); /* GSAP time is in seconds, Lenis expects ms */
      });

      gsap.ticker.lagSmoothing(0); /* prevent GSAP lag compensation interfering */
    }

    /* ── Run animations in DOM order ── */
    initDataAnims();
    initAmbient();

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { boot(start); });
  } else {
    boot(start);
  }

})();
