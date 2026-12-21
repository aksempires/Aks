/* AKS EMPIRE — Interactive Scripts (v4) */
(function () {
  'use strict';

  /* 1. Header scroll state */
  var header = document.getElementById('siteHeader');
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 24) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 2. Mobile navigation drawer */
  var menuToggle = document.getElementById('menuToggle');
  var navMenu = document.getElementById('navMenu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', function () {
      var isOpen = navMenu.classList.toggle('open');
      menuToggle.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 3. Dynamic copyright year */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* 4. Sector filter tabs */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var cards = document.querySelectorAll('.venture-card');
  if (filterBtns.length && cards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        cards.forEach(function (card) {
          var cat = card.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            card.classList.remove('hidden-card');
            card.classList.add('visible');
          } else {
            card.classList.add('hidden-card');
          }
        });
      });
    });
  }

  /* 5. Auto-swap Kreon custom SVG if assets/kreon-logo.png is later added */
  var kreonBox = document.getElementById('kreonLogoBox');
  if (kreonBox) {
    var probe = new Image();
    probe.onload = function () {
      if (probe.naturalWidth > 0) {
        kreonBox.classList.remove('logo-box-dark');
        kreonBox.innerHTML = '';
        probe.alt = 'Kreon Smart Tech Solutions Logo';
        probe.className = 'brand-zoom-logo';
        kreonBox.appendChild(probe);
      }
    };
    probe.src = 'assets/kreon-logo.png';
  }

  /* 6. Quick enquire buttons pre-fill the WhatsApp desk */
  var brandSelect = document.getElementById('enqBrand');
  var msgInput = document.getElementById('enqMsg');
  var connectSec = document.getElementById('connect');
  document.querySelectorAll('.card-enquire').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetBrand = btn.getAttribute('data-brand');
      if (brandSelect && targetBrand) {
        for (var i = 0; i < brandSelect.options.length; i++) {
          if (brandSelect.options[i].value === targetBrand) {
            brandSelect.selectedIndex = i;
            break;
          }
        }
      }
      if (connectSec) {
        connectSec.scrollIntoView({ behavior: 'smooth' });
      }
      if (msgInput) {
        setTimeout(function () { msgInput.focus(); }, 450);
      }
    });
  });

  /* 7. Instant WhatsApp Desk submission */
  var enquiryForm = document.getElementById('enquiryForm');
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('enqName').value || '').trim();
      var brand = (document.getElementById('enqBrand').value || '').trim();
      var msg = (document.getElementById('enqMsg').value || '').trim();
      if (!name || !msg) return;

      var text = 'Hello AKS Empire,%0A'
        + '*Name:* ' + encodeURIComponent(name) + '%0A'
        + '*Venture:* ' + encodeURIComponent(brand) + '%0A'
        + '*Enquiry:* ' + encodeURIComponent(msg);

      window.open('https://wa.me/917804872610?text=' + text, '_blank', 'noopener');
    });
  }

  /* 8. Safe progressive scroll reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    revealEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.95) {
        el.classList.add('reveal-pending');
        io.observe(el);
      }
    });
  }
})();
