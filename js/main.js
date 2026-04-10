/* ================================================================
   REAL ESTATE INSTITUTE — Main JavaScript
   Features: Sticky nav, hamburger, scroll reveal, counter animation,
   testimonial slider, back-to-top, marquee pause, form handling
   ================================================================ */

(function () {
  'use strict';

  /* ---- DOM references ---- */
  const navbar       = document.getElementById('navbar');
  const topbar       = document.getElementById('topbar');
  const hamburger    = document.getElementById('hamburger');
  const mobileMenu   = document.getElementById('mobileMenu');
  const mobileClose  = document.getElementById('mobileClose');
  const mobileOverlay= document.getElementById('mobileOverlay');
  const backToTop    = document.getElementById('backToTop');

  /* ================================================================
     SCROLL HANDLER — sticky nav colour change + back-to-top
  ================================================================ */
  function handleScroll() {
    const scrollY = window.scrollY;

    // Navbar
    if (navbar) {
      if (scrollY > 60) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Back to top
    if (backToTop) {
      if (scrollY > 400) {
        backToTop.classList.add('show');
      } else {
        backToTop.classList.remove('show');
      }
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ================================================================
     BACK TO TOP
  ================================================================ */
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ================================================================
     HAMBURGER / MOBILE MENU
  ================================================================ */
  function openMenu() {
    mobileMenu && mobileMenu.classList.add('open');
    mobileOverlay && mobileOverlay.classList.add('show');
    hamburger && hamburger.classList.add('open');
    hamburger && hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu && mobileMenu.classList.remove('open');
    mobileOverlay && mobileOverlay.classList.remove('show');
    hamburger && hamburger.classList.remove('open');
    hamburger && hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (hamburger) hamburger.addEventListener('click', openMenu);
  if (mobileClose) mobileClose.addEventListener('click', closeMenu);
  if (mobileOverlay) mobileOverlay.addEventListener('click', closeMenu);

  // Close on ESC
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  /* ================================================================
     SCROLL REVEAL — Intersection Observer
  ================================================================ */
  const revealEls = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right, .fade-up'
  );

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = el.dataset.delay ? parseInt(el.dataset.delay) : 0;
            setTimeout(function () {
              el.classList.add('revealed');
            }, delay);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // Fallback: just show all
    revealEls.forEach(function (el) { el.classList.add('revealed'); });
  }

  /* ================================================================
     COUNTER ANIMATION
  ================================================================ */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const start = performance.now();
    const startVal = 0;

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(startVal + (target - startVal) * eased);
      el.textContent = prefix + current.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterEls = document.querySelectorAll('[data-target]');

  if (counterEls.length && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counterEls.forEach(function (el) {
      counterObserver.observe(el);
    });
  }

  /* ================================================================
     TESTIMONIAL SLIDER
  ================================================================ */
  const slides     = document.querySelectorAll('.testimonial-slide');
  const dotsWrap   = document.getElementById('sliderDots');
  const prevBtn    = document.getElementById('prevTestimonial');
  const nextBtn    = document.getElementById('nextTestimonial');
  let currentSlide = 0;
  let autoSlide;

  if (slides.length) {
    // Build dots
    slides.forEach(function (_, i) {
      const dot = document.createElement('button');
      dot.className = 'dot-btn' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
      dot.addEventListener('click', function () { goToSlide(i); });
      dotsWrap && dotsWrap.appendChild(dot);
    });

    function goToSlide(n) {
      slides[currentSlide].classList.remove('active');
      dotsWrap && dotsWrap.querySelectorAll('.dot-btn')[currentSlide]
        && dotsWrap.querySelectorAll('.dot-btn')[currentSlide].classList.remove('active');
      currentSlide = (n + slides.length) % slides.length;
      slides[currentSlide].classList.add('active');
      dotsWrap && dotsWrap.querySelectorAll('.dot-btn')[currentSlide]
        && dotsWrap.querySelectorAll('.dot-btn')[currentSlide].classList.add('active');
    }

    slides[0].classList.add('active');
    if (prevBtn) prevBtn.addEventListener('click', function () { clearInterval(autoSlide); goToSlide(currentSlide - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { clearInterval(autoSlide); goToSlide(currentSlide + 1); startAuto(); });

    function startAuto() {
      autoSlide = setInterval(function () { goToSlide(currentSlide + 1); }, 5000);
    }
    startAuto();

    // Pause on focus / hover
    const sliderEl = document.getElementById('testimonialsSlider');
    if (sliderEl) {
      sliderEl.addEventListener('mouseenter', function () { clearInterval(autoSlide); });
      sliderEl.addEventListener('mouseleave', startAuto);
    }
  }

  /* ================================================================
     SMOOTH ANCHOR SCROLL (for in-page links like #foundations)
  ================================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        closeMenu();
        const offset = navbar ? navbar.offsetHeight + 20 : 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ================================================================
     CONTACT FORM HANDLING
  ================================================================ */
  const contactForm  = document.getElementById('contactForm');
  const formSuccess  = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      // Simulate submission
      const btn = contactForm.querySelector('button[type="submit"]');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Sending…';
      }
      setTimeout(function () {
        if (btn) { btn.disabled = false; btn.textContent = 'Send Message'; }
        if (formSuccess) { formSuccess.style.display = 'block'; }
        contactForm.reset();
        setTimeout(function () {
          if (formSuccess) formSuccess.style.display = 'none';
        }, 5000);
      }, 1500);
    });
  }

  /* ================================================================
     NEWSLETTER FORM
  ================================================================ */
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      const btn   = newsletterForm.querySelector('button');
      if (btn) { btn.innerHTML = '<i class="fas fa-check"></i>'; }
      setTimeout(function () {
        if (btn) { btn.innerHTML = '<i class="fas fa-paper-plane"></i>'; }
        if (input) { input.value = ''; }
      }, 3000);
    });
  }

  /* ================================================================
     ACTIVE NAV LINK — highlight current page
  ================================================================ */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  /* ================================================================
     PROGRAM CARDS — small entrance stagger
  ================================================================ */
  document.querySelectorAll('.program-card, .why-card, .insight-card').forEach(function (card, i) {
    card.style.transitionDelay = (i * 60) + 'ms';
  });

})();
