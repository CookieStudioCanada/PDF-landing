/**
 * PDF Editor Landing Page — Main Application Script
 * Modular, well-commented vanilla JavaScript
 * Dependencies: Bootstrap 5.3 (accordion), no build step
 */

(function () {
  'use strict';

  /* ==========================================================================
     UTILITY MODULE
     Shared helpers used across modules
     ========================================================================== */
  const Utils = {
    /**
     * Debounce function calls — useful for scroll/resize handlers
     * @param {Function} fn - Function to debounce
     * @param {number} delay - Delay in milliseconds
     * @returns {Function}
     */
    debounce(fn, delay) {
      let timer;
      return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
      };
    },

    /**
     * Check if user prefers reduced motion
     * @returns {boolean}
     */
    prefersReducedMotion() {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    },

    /**
     * Smooth scroll to element with offset for sticky navbar
     * @param {string} targetId - Element ID (with or without #)
     */
    smoothScrollTo(targetId) {
      const id = targetId.replace('#', '');
      const element = document.getElementById(id);
      if (!element) return;

      const navbar = document.getElementById('navbar');
      const navHeight = navbar ? navbar.offsetHeight : 72;
      const targetPosition = element.getBoundingClientRect().top + window.scrollY - navHeight - 16;

      window.scrollTo({
        top: targetPosition,
        behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth'
      });
    }
  };

  /* ==========================================================================
     PAGE INIT MODULE
     Handles initial page load fade-in
     ========================================================================== */
  const PageInit = {
    init() {
      // Fade in page once DOM and critical assets are ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.onReady());
      } else {
        this.onReady();
      }
    },

    onReady() {
      requestAnimationFrame(() => {
        document.body.classList.add('page-loaded');
      });
    }
  };

  /* ==========================================================================
     NAVBAR MODULE
     Sticky navbar with shrink-on-scroll behavior
     ========================================================================== */
  const Navbar = {
    element: null,
    scrollThreshold: 50,

    init() {
      this.element = document.getElementById('navbar');
      if (!this.element) return;

      // Scroll handler with debounce for performance
      window.addEventListener('scroll', Utils.debounce(() => this.onScroll(), 10), { passive: true });
      this.onScroll(); // Initial check
    },

    onScroll() {
      const scrolled = window.scrollY > this.scrollThreshold;
      this.element.classList.toggle('navbar-scrolled', scrolled);
    }
  };

  /* ==========================================================================
     SMOOTH SCROLL MODULE
     Intercepts anchor clicks for smooth scrolling with nav offset
     ========================================================================== */
  const SmoothScroll = {
    init() {
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
          const href = anchor.getAttribute('href');
          if (!href || href === '#') return;

          const target = document.querySelector(href);
          if (!target) return;

          e.preventDefault();
          Utils.smoothScrollTo(href);

          // Close mobile nav if open
          const navCollapse = document.getElementById('navbarNav');
          if (navCollapse && navCollapse.classList.contains('show')) {
            const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
            if (bsCollapse) bsCollapse.hide();
          }
        });
      });
    }
  };

  /* ==========================================================================
     SCROLL REVEAL MODULE
     Fade-up animations triggered when elements enter viewport
     ========================================================================== */
  const ScrollReveal = {
    observer: null,

    init() {
      const elements = document.querySelectorAll('[data-reveal]');
      if (!elements.length) return;

      // If reduced motion, reveal all immediately
      if (Utils.prefersReducedMotion()) {
        elements.forEach(el => el.classList.add('revealed'));
        return;
      }

      this.observer = new IntersectionObserver(
        (entries) => this.onIntersect(entries),
        {
          root: null,
          rootMargin: '0px 0px -60px 0px',
          threshold: 0.1
        }
      );

      elements.forEach(el => {
        const delay = el.dataset.delay || 0;
        if (delay) {
          el.style.transitionDelay = `${delay}ms`;
        }
        this.observer.observe(el);
      });
    },

    onIntersect(entries) {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          this.observer.unobserve(entry.target);
        }
      });
    }
  };

  /* ==========================================================================
     WORKFLOW ANIMATION MODULE
     Interactive merge workflow demonstration
     ========================================================================== */
  const WorkflowAnimation = {
    container: null,
    interval: null,

    init() {
      this.container = document.querySelector('.workflow-visual');
      if (!this.container || Utils.prefersReducedMotion()) return;

      // Start animation loop when section is visible
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              this.startLoop();
            } else {
              this.stopLoop();
            }
          });
        },
        { threshold: 0.3 }
      );

      observer.observe(this.container);
    },

    startLoop() {
      if (this.interval) return;
      this.runAnimation();
      this.interval = setInterval(() => this.runAnimation(), 5000);
    },

    stopLoop() {
      if (this.interval) {
        clearInterval(this.interval);
        this.interval = null;
      }
    },

    runAnimation() {
      const pdfA = document.getElementById('workflow-pdf-a');
      const pdfB = document.getElementById('workflow-pdf-b');
      const result = document.getElementById('workflow-result');

      if (!pdfA || !pdfB || !result) return;

      // Reset state
      this.container.classList.remove('merged', 'animating');
      pdfA.style.transform = '';
      pdfB.style.transform = '';
      pdfA.style.opacity = '';
      pdfB.style.opacity = '';

      // Phase 1: Highlight sources
      setTimeout(() => {
        this.container.classList.add('animating');
        pdfA.style.transform = 'translateX(20px)';
        pdfB.style.transform = 'translateX(-20px)';
      }, 600);

      // Phase 2: Merge animation
      setTimeout(() => {
        pdfA.style.transform = 'translateX(60px) scale(0.7)';
        pdfB.style.transform = 'translateX(-60px) scale(0.7)';
        pdfA.style.opacity = '0';
        pdfB.style.opacity = '0';
      }, 1400);

      // Phase 3: Show result
      setTimeout(() => {
        this.container.classList.remove('animating');
        this.container.classList.add('merged');
      }, 2200);

      // Phase 4: Reset for next loop
      setTimeout(() => {
        this.container.classList.remove('merged');
      }, 4200);
    }
  };

  /* ==========================================================================
     STAT COUNTER MODULE
     Animated number counters on scroll into view
     ========================================================================== */
  const StatCounter = {
    init() {
      const counters = document.querySelectorAll('.stat-counter');
      if (!counters.length || Utils.prefersReducedMotion()) {
        // Set final values immediately
        counters.forEach(counter => {
          const target = parseInt(counter.dataset.target, 10);
          const suffix = counter.dataset.suffix || '';
          counter.textContent = target + suffix;
        });
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              this.animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );

      counters.forEach(counter => observer.observe(counter));
    },

    animateCounter(element) {
      const target = parseInt(element.dataset.target, 10);
      const suffix = element.dataset.suffix || '';
      const duration = 1500;
      const startTime = performance.now();

      const tick = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        element.textContent = current + suffix;

        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      };

      requestAnimationFrame(tick);
    }
  };

  /* ==========================================================================
     SCREENSHOTS CAROUSEL MODULE
     Horizontal scroll carousel with drag, dots, and keyboard nav
     ========================================================================== */
  const ScreenshotsCarousel = {
    carousel: null,
    slides: [],
    dotsContainer: null,
    prevBtn: null,
    nextBtn: null,
    currentIndex: 0,
    isDragging: false,
    startX: 0,
    scrollLeft: 0,

    init() {
      this.carousel = document.getElementById('screenshotsCarousel');
      this.dotsContainer = document.getElementById('carouselDots');
      this.prevBtn = document.getElementById('carouselPrev');
      this.nextBtn = document.getElementById('carouselNext');

      if (!this.carousel) return;

      this.slides = Array.from(this.carousel.querySelectorAll('.screenshot-slide'));
      this.createDots();
      this.bindEvents();
      this.updateActiveSlide();
    },

    createDots() {
      if (!this.dotsContainer) return;

      this.slides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Go to screenshot ${index + 1}`);
        dot.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
        dot.addEventListener('click', () => this.goToSlide(index));
        this.dotsContainer.appendChild(dot);
      });
    },

    bindEvents() {
      // Navigation buttons
      this.prevBtn?.addEventListener('click', () => this.prev());
      this.nextBtn?.addEventListener('click', () => this.next());

      // Scroll sync
      this.carousel.addEventListener('scroll', Utils.debounce(() => this.onScroll(), 50), { passive: true });

      // Drag to scroll
      this.carousel.addEventListener('mousedown', (e) => this.onDragStart(e));
      this.carousel.addEventListener('mousemove', (e) => this.onDragMove(e));
      this.carousel.addEventListener('mouseup', () => this.onDragEnd());
      this.carousel.addEventListener('mouseleave', () => this.onDragEnd());

      // Touch events handled natively via overflow scroll

      // Keyboard navigation when carousel is focused
      this.carousel.addEventListener('keydown', (e) => this.onKeydown(e));
    },

    onDragStart(e) {
      this.isDragging = true;
      this.carousel.classList.add('is-dragging');
      this.startX = e.pageX - this.carousel.offsetLeft;
      this.scrollLeft = this.carousel.scrollLeft;
    },

    onDragMove(e) {
      if (!this.isDragging) return;
      e.preventDefault();
      const x = e.pageX - this.carousel.offsetLeft;
      const walk = (x - this.startX) * 1.5;
      this.carousel.scrollLeft = this.scrollLeft - walk;
    },

    onDragEnd() {
      this.isDragging = false;
      this.carousel.classList.remove('is-dragging');
    },

    onKeydown(e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.prev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.next();
      }
    },

    onScroll() {
      const slideWidth = this.slides[0]?.offsetWidth + 32; // gap
      if (!slideWidth) return;

      const index = Math.round(this.carousel.scrollLeft / slideWidth);
      if (index !== this.currentIndex && index >= 0 && index < this.slides.length) {
        this.currentIndex = index;
        this.updateActiveSlide();
      }
    },

    goToSlide(index) {
      if (index < 0 || index >= this.slides.length) return;
      this.currentIndex = index;

      const slide = this.slides[index];
      const scrollPosition = slide.offsetLeft - (this.carousel.offsetWidth - slide.offsetWidth) / 2;

      this.carousel.scrollTo({
        left: scrollPosition,
        behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth'
      });

      this.updateActiveSlide();
    },

    prev() {
      this.goToSlide(Math.max(0, this.currentIndex - 1));
    },

    next() {
      this.goToSlide(Math.min(this.slides.length - 1, this.currentIndex + 1));
    },

    updateActiveSlide() {
      this.slides.forEach((slide, index) => {
        slide.classList.toggle('is-active', index === this.currentIndex);
      });

      const dots = this.dotsContainer?.querySelectorAll('.carousel-dot');
      dots?.forEach((dot, index) => {
        dot.classList.toggle('is-active', index === this.currentIndex);
        dot.setAttribute('aria-selected', index === this.currentIndex ? 'true' : 'false');
      });
    }
  };

  /* ==========================================================================
     FAQ MODULE
     Enhancements to Bootstrap accordion
     ========================================================================== */
  const FAQ = {
    init() {
      const accordion = document.getElementById('faqAccordion');
      if (!accordion) return;

      // Smooth scroll to opened item on mobile
      accordion.addEventListener('shown.bs.collapse', (e) => {
        if (window.innerWidth < 768) {
          setTimeout(() => {
            const header = e.target.previousElementSibling;
            if (header) {
              const navHeight = document.getElementById('navbar')?.offsetHeight || 72;
              const top = header.getBoundingClientRect().top + window.scrollY - navHeight - 16;
              window.scrollTo({ top, behavior: 'smooth' });
            }
          }, 350);
        }
      });

      // Track analytics-friendly aria updates (accessibility enhancement)
      accordion.querySelectorAll('.accordion-button').forEach(button => {
        button.addEventListener('click', () => {
          // Ensure only one item has aria-expanded true (Bootstrap handles this,
          // but we add visual focus management)
          setTimeout(() => {
            if (!button.classList.contains('collapsed')) {
              button.setAttribute('aria-expanded', 'true');
            }
          }, 50);
        });
      });
    }
  };

  /* ==========================================================================
     BACK TO TOP MODULE
     Floating button appears after scrolling down
     ========================================================================== */
  const BackToTop = {
    button: null,
    threshold: 600,

    init() {
      this.button = document.getElementById('backToTop');
      if (!this.button) return;

      this.button.removeAttribute('hidden');

      window.addEventListener('scroll', Utils.debounce(() => this.onScroll(), 10), { passive: true });
      this.button.addEventListener('click', () => this.scrollToTop());
    },

    onScroll() {
      const visible = window.scrollY > this.threshold;
      this.button.classList.toggle('is-visible', visible);
    },

    scrollToTop() {
      window.scrollTo({
        top: 0,
        behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth'
      });
    }
  };

  /* ==========================================================================
     DARK MODE MODULE
     Detects and responds to system color scheme preference
     ========================================================================== */
  const DarkMode = {
    init() {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

      // Set initial data attribute for potential JS hooks
      this.updateMode(mediaQuery.matches);

      // Listen for changes
      mediaQuery.addEventListener('change', (e) => {
        this.updateMode(e.matches);
      });
    },

    updateMode(isDark) {
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');

      // Update meta theme-color for mobile browsers
      let metaTheme = document.querySelector('meta[name="theme-color"]');
      if (!metaTheme) {
        metaTheme = document.createElement('meta');
        metaTheme.name = 'theme-color';
        document.head.appendChild(metaTheme);
      }
      metaTheme.content = isDark ? '#0B0F14' : '#F7F8FA';
    }
  };

  /* ==========================================================================
     ACTIVE NAV LINK MODULE
     Highlights current section in navbar while scrolling
     ========================================================================== */
  const ActiveNavLink = {
    sections: [],
    navLinks: [],

    init() {
      this.sections = document.querySelectorAll('section[id]');
      this.navLinks = document.querySelectorAll('.navbar-nav .nav-link');

      if (!this.sections.length || !this.navLinks.length) return;

      window.addEventListener('scroll', Utils.debounce(() => this.onScroll(), 50), { passive: true });
    },

    onScroll() {
      const scrollPos = window.scrollY + 120;

      let currentSection = '';

      this.sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          currentSection = section.getAttribute('id');
        }
      });

      this.navLinks.forEach(link => {
        const href = link.getAttribute('href');
        const isActive = href === `#${currentSection}`;
        link.classList.toggle('active', isActive);
        if (isActive) {
          link.style.color = 'var(--color-text)';
          link.style.fontWeight = '600';
        } else {
          link.style.color = '';
          link.style.fontWeight = '';
        }
      });
    }
  };

  /* ==========================================================================
     APPLICATION BOOTSTRAP
     Initialize all modules when DOM is ready
     ========================================================================== */
  function initApp() {
    PageInit.init();
    Navbar.init();
    SmoothScroll.init();
    ScrollReveal.init();
    WorkflowAnimation.init();
    StatCounter.init();
    ScreenshotsCarousel.init();
    FAQ.init();
    BackToTop.init();
    DarkMode.init();
    ActiveNavLink.init();
  }

  // Boot
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }

})();
