/* ==========================================================================
   Karsa Studio — Lightweight Interactions & Compatible Scroll Reveal
   ES5/ES6 safe syntax for Safari iOS 13+ & Chrome Android 80+
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  var toggleBtn = document.getElementById('menu-toggle');
  var drawer = document.getElementById('mobile-drawer');
  var backdrop = document.getElementById('mobile-backdrop');
  var drawerTimer = null;
  var isOpen = false;

  function openDrawer() {
    if (!toggleBtn || !drawer || !backdrop) return;
    if (drawerTimer) {
      window.clearTimeout(drawerTimer);
      drawerTimer = null;
    }

    isOpen = true;
    drawer.hidden = false;
    backdrop.hidden = false;
    drawer.setAttribute('aria-hidden', 'false');
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.setAttribute('aria-label', 'Tutup menu navigasi');
    document.body.classList.add('nav-open');

    // Trigger CSS transition on next animation frame
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        drawer.classList.add('is-open');
        backdrop.classList.add('is-open');
      });
    });
  }

  function closeDrawer(restoreFocus) {
    if (!toggleBtn || !drawer || !backdrop || !isOpen) return;

    isOpen = false;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-label', 'Buka menu navigasi');
    document.body.classList.remove('nav-open');

    var reducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      drawer.hidden = true;
      backdrop.hidden = true;
    } else {
      drawerTimer = window.setTimeout(function () {
        if (!isOpen) {
          drawer.hidden = true;
          backdrop.hidden = true;
        }
      }, 230);
    }

    if (restoreFocus) {
      toggleBtn.focus();
    }
  }

  if (toggleBtn && drawer && backdrop) {
    toggleBtn.addEventListener('click', function () {
      if (isOpen) {
        closeDrawer(false);
      } else {
        openDrawer();
      }
    });

    backdrop.addEventListener('click', function () {
      closeDrawer(true);
    });

    // Close menu when selecting any navigation link inside the drawer
    var drawerLinks = drawer.querySelectorAll('a');
    for (var i = 0; i < drawerLinks.length; i++) {
      drawerLinks[i].addEventListener('click', function () {
        closeDrawer(false);
      });
    }

    // Close on Escape key
    document.addEventListener('keydown', function (event) {
      if (isOpen && (event.key === 'Escape' || event.key === 'Esc')) {
        closeDrawer(true);
      }
    });

    // Ensure menu resets cleanly if viewport widens to desktop
    window.addEventListener('resize', function () {
      if (isOpen && window.innerWidth >= 768) {
        closeDrawer(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Editorial Scroll Reveal with Safe Fallbacks
     ------------------------------------------------------------------------ */
  var revealElements = Array.prototype.slice.call(
    document.querySelectorAll('.reveal')
  );

  function showElement(el) {
    if (!el || el.classList.contains('is-visible')) return;
    var delay = parseInt(el.getAttribute('data-delay'), 10);
    if (!isNaN(delay) && delay > 0) {
      // Cap stagger delay at 60ms increments (max 120ms) for crisp editorial flow
      el.style.transitionDelay = Math.min(delay, 120) + 'ms';
    }
    el.classList.add('is-visible');
  }

  function revealAll() {
    for (var j = 0; j < revealElements.length; j++) {
      revealElements[j].style.transitionDelay = '0ms';
      revealElements[j].classList.add('is-visible');
    }
  }

  if (revealElements.length > 0) {
    var prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!('IntersectionObserver' in window) || prefersReduced) {
      revealAll();
    } else {
      var observer = new IntersectionObserver(
        function (entries, obs) {
          for (var k = 0; k < entries.length; k++) {
            var entry = entries[k];
            if (entry.isIntersecting) {
              showElement(entry.target);
              obs.unobserve(entry.target);
            }
          }
        },
        {
          root: null,
          rootMargin: '0px 0px 24px 0px',
          threshold: 0.01
        }
      );

      function revealVisibleNow() {
        var viewportH = window.innerHeight || document.documentElement.clientHeight;
        var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
        var docH = document.documentElement.scrollHeight || document.body.scrollHeight;
        var atBottom = scrollY + viewportH >= docH - 48;

        for (var n = 0; n < revealElements.length; n++) {
          var item = revealElements[n];
          if (!item.classList.contains('is-visible')) {
            var box = item.getBoundingClientRect();
            if (atBottom || box.top <= viewportH + 24) {
              showElement(item);
              observer.unobserve(item);
            }
          }
        }
      }

      for (var m = 0; m < revealElements.length; m++) {
        var el = revealElements[m];
        var rect = el.getBoundingClientRect();
        // Immediately reveal elements already within or above the viewport
        if (rect.top <= (window.innerHeight || document.documentElement.clientHeight) + 24) {
          showElement(el);
        } else {
          observer.observe(el);
        }
      }

      // Safety fallback: reveal elements passed during fast scroll or near bottom
      window.addEventListener('scroll', revealVisibleNow, { passive: true });
      window.addEventListener('resize', revealVisibleNow, { passive: true });

      // Hard safety net: guarantee elements in viewport are never stuck hidden
      window.setTimeout(revealVisibleNow, 800);
      window.setTimeout(revealVisibleNow, 2200);

      // Ensure bfcache restores on iOS Safari never leave sections invisible
      window.addEventListener('pageshow', function (event) {
        if (event.persisted) {
          revealAll();
        }
      });
    }
  }
})();
