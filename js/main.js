/* =========================================================
   PREMIUM GARAGE EQUIPMENT — main.js
   Compiled output of ts/main.ts (target: ES2017, DOM)
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Helpers ---------- */
  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };

  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  var prefersReducedMotion = function () {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /* ---------- 1. Header scroll shadow ---------- */
  var initHeader = function () {
    var header = $('#siteHeader');
    if (!header) return;

    var ticking = false;

    var update = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
      ticking = false;
    };

    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
  };

  /* ---------- 2. Mobile navigation ---------- */
  var initMobileNav = function () {
    var toggle = $('#navToggle');
    var panel = $('#mobileNav');
    var backdrop = $('#navBackdrop');
    var closeBtn = $('#navClose');

    if (!toggle || !panel || !backdrop) return;

    var isOpen = false;
    var lastFocused = null;

    var open = function () {
      if (isOpen) return;
      isOpen = true;
      lastFocused = document.activeElement;

      backdrop.hidden = false;
      void backdrop.offsetWidth;

      backdrop.classList.add('is-visible');
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close navigation menu');
      document.body.classList.add('nav-open');

      window.setTimeout(function () {
        if (closeBtn) closeBtn.focus();
      }, 120);
    };

    var close = function (restoreFocus) {
      if (restoreFocus === undefined) restoreFocus = true;
      if (!isOpen) return;
      isOpen = false;

      backdrop.classList.remove('is-visible');
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      document.body.classList.remove('nav-open');

      window.setTimeout(function () {
        if (!isOpen) backdrop.hidden = true;
      }, 320);

      if (restoreFocus && lastFocused) lastFocused.focus();
    };

    toggle.addEventListener('click', function () {
      if (isOpen) close();
      else open();
    });

    if (closeBtn) closeBtn.addEventListener('click', function () { close(); });
    backdrop.addEventListener('click', function () { close(); });

    $$('a[href^="#"]', panel).forEach(function (link) {
      link.addEventListener('click', function () { close(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen) close();
    });

    var desktopQuery = window.matchMedia('(min-width: 992px)');
    var onDesktop = function (event) {
      if (event.matches) close(false);
    };

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', onDesktop);
    }
  };

  /* ---------- 3. Scroll reveal ---------- */
  var initReveal = function () {
    var items = $$('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    items.forEach(function (el) {
      var delay = el.dataset.delay;
      if (delay) el.style.setProperty('--reveal-delay', delay + 'ms');
    });

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    items.forEach(function (el) { observer.observe(el); });
  };

  /* ---------- 4. Active nav link ---------- */
  var initActiveNav = function () {
    var links = $$('.desktop-nav .nav-link');
    if (!links.length || !('IntersectionObserver' in window)) return;

    var sections = [];
    links.forEach(function (link) {
      var id = link.getAttribute('href');
      if (!id || id.indexOf('#') !== 0) return;
      var section = document.getElementById(id.slice(1));
      if (section) sections.push(section);
    });

    if (!sections.length) return;

    var setActive = function (id) {
      links.forEach(function (link) {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    };

    var observer = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (e) { return e.isIntersecting; })
          .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 1] }
    );

    sections.forEach(function (section) { observer.observe(section); });
  };

  /* ---------- 5. Lightbox ---------- */
  var initLightbox = function () {
    var triggers = $$('[data-lightbox]');
    var box = $('#lightbox');
    var img = $('#lightboxImg');
    var caption = $('#lightboxCaption');
    var closeBtn = $('#lightboxClose');
    var prevBtn = $('#lightboxPrev');
    var nextBtn = $('#lightboxNext');

    if (!triggers.length || !box || !img || !caption) return;

    var index = 0;
    var lastFocused = null;

    var render = function () {
      var trigger = triggers[index];
      var src = trigger.dataset.src || '';
      var text = trigger.dataset.caption || '';
      var thumb = trigger.querySelector('img');

      img.src = src;
      img.alt = (thumb && thumb.alt) || text;
      caption.textContent = text;
    };

    var open = function (i) {
      index = i;
      lastFocused = document.activeElement;
      render();

      box.hidden = false;
      void box.offsetWidth;
      box.classList.add('is-open');
      document.body.classList.add('nav-open');
      if (closeBtn) closeBtn.focus();
    };

    var close = function () {
      box.classList.remove('is-open');
      document.body.classList.remove('nav-open');
      window.setTimeout(function () {
        box.hidden = true;
        img.removeAttribute('src');
      }, 280);
      if (lastFocused) lastFocused.focus();
    };

    var step = function (delta) {
      index = (index + delta + triggers.length) % triggers.length;
      render();
    };

    triggers.forEach(function (trigger, i) {
      trigger.addEventListener('click', function () { open(i); });
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

    box.addEventListener('click', function (event) {
      if (event.target === box) close();
    });

    document.addEventListener('keydown', function (event) {
      if (box.hidden) return;
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    });

    var touchStartX = 0;
    box.addEventListener('touchstart', function (event) {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    box.addEventListener('touchend', function (event) {
      var delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 55) step(delta > 0 ? -1 : 1);
    }, { passive: true });
  };

  /* ---------- 6. Enquiry form ---------- */
  var initForm = function () {
    var form = $('#enquiryForm');
    if (!form) return;

    var success = $('#formSuccess');
    var successText = $('#formSuccessText');

    var emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    var namePattern = /^[a-zA-Z\u00C0-\u024F.'\-\s]{2,60}$/;

    var rules = [
      {
        id: 'fullName',
        validate: function (value) {
          if (!value.trim()) return 'Please enter your full name.';
          if (!namePattern.test(value.trim())) return 'Enter a valid name (letters only, 2–60 characters).';
          return null;
        }
      },
      {
        id: 'mobile',
        validate: function (value) {
          var digits = value.replace(/[\s\-()]/g, '');
          if (digits.charAt(0) === '+') digits = digits.slice(1);
          if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
          if (!digits) return 'Please enter your mobile number.';
          if (!/^[6-9]\d{9}$/.test(digits)) return 'Enter a valid 10-digit mobile number.';
          return null;
        }
      },
      {
        id: 'email',
        validate: function (value) {
          if (!value.trim()) return 'Please enter your email address.';
          if (!emailPattern.test(value.trim())) return 'Enter a valid email address.';
          return null;
        }
      },
      {
        id: 'company',
        validate: function (value) {
          return value.length > 80 ? 'Company name is too long.' : null;
        }
      },
      {
        id: 'product',
        validate: function (value) {
          return value ? null : 'Please select the product you are interested in.';
        }
      },
      {
        id: 'message',
        validate: function (value) {
          if (!value.trim()) return 'Please tell us about your requirement.';
          if (value.trim().length < 10) return 'Please add a little more detail (at least 10 characters).';
          return null;
        }
      }
    ];

    var setError = function (id, message) {
      var input = document.getElementById(id);
      var errorBox = $('[data-error-for="' + id + '"]', form);
      if (!input) return message === null;

      if (message) {
        input.classList.add('is-invalid');
        input.classList.remove('is-valid');
        input.setAttribute('aria-invalid', 'true');
        if (errorBox) errorBox.textContent = message;
        return false;
      }

      input.classList.remove('is-invalid');
      input.setAttribute('aria-invalid', 'false');
      if (input.value.trim()) input.classList.add('is-valid');
      if (errorBox) errorBox.textContent = '';
      return true;
    };

    var validateField = function (rule) {
      var input = document.getElementById(rule.id);
      if (!input) return true;
      return setError(rule.id, rule.validate(input.value));
    };

    rules.forEach(function (rule) {
      var input = document.getElementById(rule.id);
      if (!input) return;

      var handler = function () {
        if (input.classList.contains('is-invalid')) validateField(rule);
      };

      input.addEventListener('blur', function () { validateField(rule); });
      input.addEventListener('input', handler);
      input.addEventListener('change', handler);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var firstInvalid = null;

      rules.forEach(function (rule) {
        var valid = validateField(rule);
        if (!valid && !firstInvalid) firstInvalid = document.getElementById(rule.id);
      });

      if (firstInvalid) {
        firstInvalid.focus();
        if (success) success.setAttribute('hidden', '');
        return;
      }

      var data = new FormData(form);
      var lines = [
        'New enquiry — Premium Garage Equipment',
        'Name: ' + String(data.get('fullName') || ''),
        'Mobile: ' + String(data.get('mobile') || ''),
        'Email: ' + String(data.get('email') || ''),
        'Company: ' + (String(data.get('company') || '') || '—'),
        'Product: ' + String(data.get('product') || ''),
        'Message: ' + String(data.get('message') || '')
      ];

      var waUrl = 'https://wa.me/919360375021?text=' + encodeURIComponent(lines.join('\n'));

      if (success && successText) {
        var firstName = String(data.get('fullName') || '').split(' ')[0];
        successText.textContent = 'Thank you, ' + firstName + '. Your enquiry is ready — ';

        var waLink = document.createElement('a');
        waLink.href = waUrl;
        waLink.target = '_blank';
        waLink.rel = 'noopener';
        waLink.textContent = 'send it to us on WhatsApp';

        successText.appendChild(waLink);
        successText.appendChild(document.createTextNode(' for the fastest reply.'));

        success.removeAttribute('hidden');
        success.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'center'
        });
      }

      form.reset();
      $$('.form-control, .form-select', form).forEach(function (el) {
        el.classList.remove('is-valid', 'is-invalid');
        el.removeAttribute('aria-invalid');
      });
    });
  };

  /* ---------- 7. Footer year ---------- */
  var initYear = function () {
    var year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  };

  /* ---------- 8. Image fallback ---------- */
  var initImageFallback = function () {
    var placeholder =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">' +
          '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#12305A"/><stop offset="100%" stop-color="#071C38"/>' +
          '</linearGradient></defs>' +
          '<rect width="800" height="600" fill="url(#g)"/>' +
          '<text x="400" y="300" text-anchor="middle" font-family="Poppins,Arial,sans-serif" ' +
          'font-size="26" fill="#4F6B8C">Premium Garage Equipment</text>' +
          '</svg>'
      );

    $$('img').forEach(function (img) {
      img.addEventListener('error', function () {
        if (img.dataset.fallbackApplied === 'true') return;
        img.dataset.fallbackApplied = 'true';
        img.src = placeholder;
      });
    });
  };

  /* ---------- Boot ---------- */
  var boot = function () {
    initHeader();
    initMobileNav();
    initReveal();
    initActiveNav();
    initLightbox();
    initForm();
    initYear();
    initImageFallback();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
