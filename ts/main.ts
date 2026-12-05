/* =========================================================
   PREMIUM GARAGE EQUIPMENT — main.ts
   Vanilla TypeScript. No frameworks.
   ========================================================= */

(() => {
  'use strict';

  /* -------------------------------------------------------
     Helpers
     ------------------------------------------------------- */
  const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T | null =>
    root.querySelector<T>(sel);

  const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] =>
    Array.from(root.querySelectorAll<T>(sel));

  const prefersReducedMotion = (): boolean =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------
     1. Header scroll shadow
     ------------------------------------------------------- */
  const initHeader = (): void => {
    const header = $<HTMLElement>('#siteHeader');
    if (!header) return;

    let ticking = false;

    const update = (): void => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
      ticking = false;
    };

    const onScroll = (): void => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
  };

  /* -------------------------------------------------------
     2. Mobile navigation
     ------------------------------------------------------- */
  const initMobileNav = (): void => {
    const toggle = $<HTMLButtonElement>('#navToggle');
    const panel = $<HTMLElement>('#mobileNav');
    const backdrop = $<HTMLElement>('#navBackdrop');
    const closeBtn = $<HTMLButtonElement>('#navClose');

    if (!toggle || !panel || !backdrop) return;

    let isOpen = false;
    let lastFocused: HTMLElement | null = null;

    const open = (): void => {
      if (isOpen) return;
      isOpen = true;
      lastFocused = document.activeElement as HTMLElement | null;

      backdrop.hidden = false;
      // force reflow so the opacity transition runs
      void backdrop.offsetWidth;

      backdrop.classList.add('is-visible');
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close navigation menu');
      document.body.classList.add('nav-open');

      window.setTimeout(() => closeBtn?.focus(), 120);
    };

    const close = (restoreFocus = true): void => {
      if (!isOpen) return;
      isOpen = false;

      backdrop.classList.remove('is-visible');
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      document.body.classList.remove('nav-open');

      window.setTimeout(() => {
        if (!isOpen) backdrop.hidden = true;
      }, 320);

      if (restoreFocus) lastFocused?.focus();
    };

    toggle.addEventListener('click', () => (isOpen ? close() : open()));
    closeBtn?.addEventListener('click', () => close());
    backdrop.addEventListener('click', () => close());

    // close after choosing a destination
    $$<HTMLAnchorElement>('a[href^="#"]', panel).forEach((link) => {
      link.addEventListener('click', () => close(false));
    });

    document.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) close();
    });

    // keep the panel closed if the viewport grows to desktop
    const desktopQuery = window.matchMedia('(min-width: 992px)');
    const onDesktop = (event: MediaQueryListEvent): void => {
      if (event.matches) close(false);
    };

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', onDesktop);
    }
  };

  /* -------------------------------------------------------
     3. Scroll reveal (IntersectionObserver)
     ------------------------------------------------------- */
  const initReveal = (): void => {
    const items = $$<HTMLElement>('.reveal');
    if (!items.length) return;

    // No observer support, or motion disabled → show everything immediately.
    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    items.forEach((el) => {
      const delay = el.dataset.delay;
      if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);
    });

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    items.forEach((el) => observer.observe(el));
  };

  /* -------------------------------------------------------
     4. Active navigation link
     ------------------------------------------------------- */
  const initActiveNav = (): void => {
    const links = $$<HTMLAnchorElement>('.desktop-nav .nav-link');
    if (!links.length || !('IntersectionObserver' in window)) return;

    const sections: HTMLElement[] = [];
    links.forEach((link) => {
      const id = link.getAttribute('href');
      if (!id || !id.startsWith('#')) return;
      const section = document.getElementById(id.slice(1));
      if (section) sections.push(section);
    });

    if (!sections.length) return;

    const setActive = (id: string): void => {
      links.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 1] }
    );

    sections.forEach((section) => observer.observe(section));
  };

  /* -------------------------------------------------------
     5. Lightbox gallery
     ------------------------------------------------------- */
  const initLightbox = (): void => {
    const triggers = $$<HTMLButtonElement>('[data-lightbox]');
    const box = $<HTMLElement>('#lightbox');
    const img = $<HTMLImageElement>('#lightboxImg');
    const caption = $<HTMLElement>('#lightboxCaption');
    const closeBtn = $<HTMLButtonElement>('#lightboxClose');
    const prevBtn = $<HTMLButtonElement>('#lightboxPrev');
    const nextBtn = $<HTMLButtonElement>('#lightboxNext');

    if (!triggers.length || !box || !img || !caption) return;

    let index = 0;
    let lastFocused: HTMLElement | null = null;

    const render = (): void => {
      const trigger = triggers[index];
      const src = trigger.dataset.src ?? '';
      const text = trigger.dataset.caption ?? '';
      const thumb = trigger.querySelector('img');

      img.src = src;
      img.alt = thumb?.alt ?? text;
      caption.textContent = text;
    };

    const open = (i: number): void => {
      index = i;
      lastFocused = document.activeElement as HTMLElement | null;
      render();

      box.hidden = false;
      void box.offsetWidth;
      box.classList.add('is-open');
      document.body.classList.add('nav-open');
      closeBtn?.focus();
    };

    const close = (): void => {
      box.classList.remove('is-open');
      document.body.classList.remove('nav-open');
      window.setTimeout(() => {
        box.hidden = true;
        img.removeAttribute('src');
      }, 280);
      lastFocused?.focus();
    };

    const step = (delta: number): void => {
      index = (index + delta + triggers.length) % triggers.length;
      render();
    };

    triggers.forEach((trigger, i) => {
      trigger.addEventListener('click', () => open(i));
    });

    closeBtn?.addEventListener('click', close);
    prevBtn?.addEventListener('click', () => step(-1));
    nextBtn?.addEventListener('click', () => step(1));

    box.addEventListener('click', (event: MouseEvent) => {
      if (event.target === box) close();
    });

    document.addEventListener('keydown', (event: KeyboardEvent) => {
      if (box.hidden) return;
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    });

    // swipe support on touch devices
    let touchStartX = 0;
    box.addEventListener(
      'touchstart',
      (event: TouchEvent) => {
        touchStartX = event.changedTouches[0].clientX;
      },
      { passive: true }
    );

    box.addEventListener(
      'touchend',
      (event: TouchEvent) => {
        const delta = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 55) step(delta > 0 ? -1 : 1);
      },
      { passive: true }
    );
  };

  /* -------------------------------------------------------
     6. Enquiry form validation
     ------------------------------------------------------- */
  interface FieldRule {
    id: string;
    validate: (value: string) => string | null;
  }

  const initForm = (): void => {
    const form = $<HTMLFormElement>('#enquiryForm');
    if (!form) return;

    const success = $<HTMLElement>('#formSuccess');
    const successText = $<HTMLElement>('#formSuccessText');

    const emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    const namePattern = /^[a-zA-Z\u00C0-\u024F.'\-\s]{2,60}$/;

    const rules: FieldRule[] = [
      {
        id: 'fullName',
        validate: (value) => {
          if (!value.trim()) return 'Please enter your full name.';
          if (!namePattern.test(value.trim())) return 'Enter a valid name (letters only, 2–60 characters).';
          return null;
        },
      },
      {
        id: 'mobile',
        validate: (value) => {
          let digits = value.replace(/[\s\-()]/g, '');
          if (digits.charAt(0) === '+') digits = digits.slice(1);
          if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
          if (!digits) return 'Please enter your mobile number.';
          if (!/^[6-9]\d{9}$/.test(digits)) return 'Enter a valid 10-digit mobile number.';
          return null;
        },
      },
      {
        id: 'email',
        validate: (value) => {
          if (!value.trim()) return 'Please enter your email address.';
          if (!emailPattern.test(value.trim())) return 'Enter a valid email address.';
          return null;
        },
      },
      {
        id: 'company',
        validate: (value) => (value.length > 80 ? 'Company name is too long.' : null),
      },
      {
        id: 'product',
        validate: (value) => (value ? null : 'Please select the product you are interested in.'),
      },
      {
        id: 'message',
        validate: (value) => {
          if (!value.trim()) return 'Please tell us about your requirement.';
          if (value.trim().length < 10) return 'Please add a little more detail (at least 10 characters).';
          return null;
        },
      },
    ];

    const setError = (id: string, message: string | null): boolean => {
      const input = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
      const errorBox = $(`[data-error-for="${id}"]`, form);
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

    const validateField = (rule: FieldRule): boolean => {
      const input = document.getElementById(rule.id) as HTMLInputElement | HTMLSelectElement | null;
      if (!input) return true;
      return setError(rule.id, rule.validate(input.value));
    };

    // live validation once a field has been touched
    rules.forEach((rule) => {
      const input = document.getElementById(rule.id) as HTMLInputElement | HTMLSelectElement | null;
      if (!input) return;

      const handler = (): void => {
        if (input.classList.contains('is-invalid')) validateField(rule);
      };

      input.addEventListener('blur', () => validateField(rule));
      input.addEventListener('input', handler);
      input.addEventListener('change', handler);
    });

    form.addEventListener('submit', (event: SubmitEvent) => {
      event.preventDefault();

      let firstInvalid: HTMLElement | null = null;

      rules.forEach((rule) => {
        const valid = validateField(rule);
        if (!valid && !firstInvalid) {
          firstInvalid = document.getElementById(rule.id);
        }
      });

      if (firstInvalid) {
        (firstInvalid as HTMLElement).focus();
        success?.setAttribute('hidden', '');
        return;
      }

      // Build a ready-to-send summary (no backend required).
      const data = new FormData(form);
      const lines = [
        'New enquiry — Premium Garage Equipment',
        `Name: ${String(data.get('fullName') ?? '')}`,
        `Mobile: ${String(data.get('mobile') ?? '')}`,
        `Email: ${String(data.get('email') ?? '')}`,
        `Company: ${String(data.get('company') ?? '') || '—'}`,
        `Product: ${String(data.get('product') ?? '')}`,
        `Message: ${String(data.get('message') ?? '')}`,
      ];

      const waUrl = `https://wa.me/919360375021?text=${encodeURIComponent(lines.join('\n'))}`;

      if (success && successText) {
        const firstName = String(data.get('fullName') ?? '').split(' ')[0];
        successText.textContent = `Thank you, ${firstName}. Your enquiry is ready — `;

        const waLink = document.createElement('a');
        waLink.href = waUrl;
        waLink.target = '_blank';
        waLink.rel = 'noopener';
        waLink.textContent = 'send it to us on WhatsApp';

        successText.appendChild(waLink);
        successText.appendChild(document.createTextNode(' for the fastest reply.'));

        success.removeAttribute('hidden');
        success.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
      }

      form.reset();
      $$<HTMLElement>('.form-control, .form-select', form).forEach((el) => {
        el.classList.remove('is-valid', 'is-invalid');
        el.removeAttribute('aria-invalid');
      });
    });
  };

  /* -------------------------------------------------------
     7. Footer year
     ------------------------------------------------------- */
  const initYear = (): void => {
    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  };

  /* -------------------------------------------------------
     8. Image fallback (keeps layout intact if a CDN fails)
     ------------------------------------------------------- */
  const initImageFallback = (): void => {
    const placeholder =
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

    $$<HTMLImageElement>('img').forEach((img) => {
      img.addEventListener('error', () => {
        if (img.dataset.fallbackApplied === 'true') return;
        img.dataset.fallbackApplied = 'true';
        img.src = placeholder;
      });
    });
  };

  /* -------------------------------------------------------
     Boot
     ------------------------------------------------------- */
  const boot = (): void => {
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
