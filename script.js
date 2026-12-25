/* AKS EMPIRE — Dynamic Site Loader & Firebase Live Sync (v9) */
(function () {
  'use strict';

  var currentWhatsapp = '917804872610';
  var firestoreLoaded = false;

  /* ---------- Utilities ---------- */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeUrl(url) {
    var u = String(url || '').trim();
    if (!u) return '';
    u = u.replace(/^(https?:\/\/)?wa\.me\.(?=\d)/i, 'https://wa.me/');
    if (/^(https?:\/\/|mailto:|tel:|#|\/)/i.test(u)) return u;
    if (/^www\./i.test(u)) return 'https://' + u;
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$|\?|#)/i.test(u) && !/\.(html?|php|pdf|png|jpe?g|webp|svg|css|js|json|xml)$/i.test(u)) {
      return 'https://' + u;
    }
    return u;
  }

  function formatBrandTitle(name) {
    var parts = String(name || 'AKS EMPIRE').trim().split(/\s+/);
    if (parts.length < 2) return esc(parts[0] || '');
    var last = parts.pop();
    return esc(parts.join(' ')) + ' <em>' + esc(last) + '</em>';
  }

  function formatSectionTitle(plain, gold) {
    var p = esc(plain || '');
    var g = esc(gold || '');
    if (p && g) return p + ' <em>' + g + '</em>';
    return p || (g ? '<em>' + g + '</em>' : '');
  }

  function setImgWithFallback(imgEl, src, fallbackSvgHtml) {
    if (!imgEl) return;
    var targetSrc = String(src || '').trim();
    if (!targetSrc) {
      if (fallbackSvgHtml && imgEl.parentNode) imgEl.parentNode.innerHTML = fallbackSvgHtml;
      return;
    }
    imgEl.dataset.triedAlt = '';
    imgEl.onerror = function () {
      var cur = imgEl.getAttribute('src') || '';
      if (!imgEl.dataset.triedAlt && !/^(data:|https?:)/i.test(cur)) {
        imgEl.dataset.triedAlt = '1';
        if (cur.indexOf('assets/') === 0) {
          imgEl.src = cur.replace(/^assets\//, '');
          return;
        }
        imgEl.src = 'assets/' + cur;
        return;
      }
      if (fallbackSvgHtml && imgEl.parentNode) {
        imgEl.parentNode.innerHTML = fallbackSvgHtml;
      }
    };
    imgEl.src = targetSrc;
  }

  function getCategoryLabel(cat) {
    var key = String(cat || 'all-services').toLowerCase().trim();
    var map = {
      'all-services': 'All Services',
      tech: 'Tech',
      finance: 'Finance',
      'room-pg': 'Room Rent & PG',
      travel: 'Travel',
      'home-services': 'Home Services',
      mobility: 'Mobility & Living',
      lifestyle: 'Travel & Lifestyle',
      other: 'All Services'
    };
    if (map[key]) return map[key];
    return key.charAt(0).toUpperCase() + key.slice(1);
  }

  function getKreonFallbackSvg() {
    return ''
      + '<svg class="kreon-svg brand-zoom-logo" viewBox="0 0 260 110" role="img" aria-label="Kreon Smart Tech Solutions Emblem">'
      + '<defs>'
      + '<linearGradient id="kreonGoldDyn" x1="0%" y1="0%" x2="100%" y2="100%">'
      + '<stop offset="0%" stop-color="#F6DE98"/><stop offset="100%" stop-color="#C89B3C"/>'
      + '</linearGradient>'
      + '<linearGradient id="kreonCyanDyn" x1="0%" y1="0%" x2="100%" y2="100%">'
      + '<stop offset="0%" stop-color="#5CE1FF"/><stop offset="100%" stop-color="#2580E6"/>'
      + '</linearGradient>'
      + '</defs>'
      + '<rect x="20" y="18" width="54" height="54" rx="12" fill="none" stroke="url(#kreonGoldDyn)" stroke-width="2.5"/>'
      + '<path d="M36 31 V59 M36 45 L54 31 M44 42 L56 59" fill="none" stroke="url(#kreonCyanDyn)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<text x="90" y="51" fill="url(#kreonGoldDyn)" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="30" font-weight="800" letter-spacing="4">KREON</text>'
      + '<text x="91" y="70" fill="#9EB3CE" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="9.5" font-weight="600" letter-spacing="2.4">SMART TECH SOLUTIONS</text>'
      + '</svg>';
  }

  function getInitials(name) {
    var parts = String(name || 'AKS').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'AK';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  /* ---------- Scoped CSS for Dynamic Sections (About, Team, Socials) ---------- */
  function injectDynamicStyles() {
    if (document.getElementById('aksDynamicStyles')) return;
    var style = document.createElement('style');
    style.id = 'aksDynamicStyles';
    style.textContent = ''
      + '.aks-about-grid{display:grid;grid-template-columns:1.25fr 0.85fr;gap:42px;align-items:center;}'
      + '.aks-about-copy p{color:rgba(241,245,249,0.78);line-height:1.75;margin:0 0 16px;font-size:0.98rem;}'
      + '.aks-about-highlights{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:26px;}'
      + '.aks-highlight-box{background:rgba(255,255,255,0.03);border:1px solid rgba(212,175,55,0.22);border-radius:16px;padding:16px;}'
      + '.aks-highlight-box strong{display:block;color:#f3d27a;font-size:0.96rem;margin-bottom:5px;}'
      + '.aks-highlight-box span{display:block;color:rgba(241,245,249,0.72);font-size:0.84rem;line-height:1.5;}'
      + '.aks-about-visual{display:flex;align-items:center;justify-content:center;padding:34px;border-radius:24px;background:radial-gradient(circle at center,rgba(212,175,55,0.14),rgba(255,255,255,0.02));border:1px solid rgba(212,175,55,0.22);}'
      + '.aks-about-visual img{width:100%;max-width:300px;height:auto;object-fit:contain;border-radius:18px;filter:drop-shadow(0 18px 34px rgba(0,0,0,0.45));}'
      + '.aks-team-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:26px;margin-top:10px;}'
      + '.aks-team-card{flex:1 1 280px;max-width:360px;background:rgba(255,255,255,0.03);border:1px solid rgba(212,175,55,0.24);border-radius:22px;padding:28px 24px;text-align:center;transition:transform .25s ease,border-color .25s ease;}'
      + '.aks-team-card:hover{transform:translateY(-4px);border-color:rgba(243,210,122,0.55);}'
      + '.aks-team-avatar{width:118px;height:118px;margin:0 auto 18px;border-radius:50%;padding:4px;background:linear-gradient(135deg,#f6de98,#b8862b);box-shadow:0 10px 26px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;}'
      + '.aks-team-avatar img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:top center;display:block;background:#0d1118;}'
      + '.aks-team-initials{width:100%;height:100%;border-radius:50%;background:#0d1118;color:#f3d27a;font-size:2rem;font-weight:800;display:flex;align-items:center;justify-content:center;letter-spacing:1px;}'
      + '.aks-team-role{display:inline-block;font-size:0.72rem;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#f3d27a;margin-bottom:8px;}'
      + '.aks-team-card h3{margin:0 0 10px;font-size:1.35rem;color:#fff;}'
      + '.aks-team-card p{margin:0 0 18px;color:rgba(241,245,249,0.74);font-size:0.92rem;line-height:1.65;}'
      + '.aks-team-btn{display:inline-flex;align-items:center;justify-content:center;padding:9px 22px;border-radius:999px;border:1px solid rgba(212,175,55,0.55);color:#f3d27a;font-weight:600;font-size:0.86rem;text-decoration:none;transition:background .2s ease,color .2s ease;}'
      + '.aks-team-btn:hover{background:#d4af37;color:#0b0d12;}'
      + '.aks-social-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;}'
      + '.aks-social-pill{display:inline-flex;align-items:center;gap:8px;padding:9px 15px;border-radius:999px;background:rgba(255,255,255,0.04);border:1px solid rgba(212,175,55,0.28);color:#f3d27a;font-size:0.84rem;font-weight:600;text-decoration:none;transition:all .2s ease;}'
      + '.aks-social-pill:hover{background:rgba(212,175,55,0.16);border-color:#f3d27a;transform:translateY(-2px);}'
      + '@media (max-width:860px){.aks-about-grid{grid-template-columns:1fr;gap:28px;}.aks-about-highlights{grid-template-columns:1fr;}}';
    document.head.appendChild(style);
  }

  /* ---------- 1. Header scroll state ---------- */
  var header = document.getElementById('siteHeader');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 2. Mobile navigation drawer ---------- */
  var menuToggle = document.getElementById('menuToggle');
  var navMenu = document.getElementById('navMenu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', function () {
      var isOpen = navMenu.classList.toggle('open');
      menuToggle.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navMenu.addEventListener('click', function (e) {
      if (e.target && e.target.closest('a')) {
        navMenu.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 3. Dynamic copyright year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- 4. Filter tabs (delegated) ---------- */
  var filterBar = document.querySelector('.filter-bar');
  if (filterBar) {
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;
      var filter = String(btn.getAttribute('data-filter') || 'all').toLowerCase();
      filterBar.querySelectorAll('.filter-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      document.querySelectorAll('#ventureGrid .venture-card').forEach(function (card) {
        var cat = String(card.getAttribute('data-category') || '').toLowerCase();
        if (filter === 'all' || cat === filter) {
          card.classList.remove('hidden-card');
          card.classList.add('visible');
        } else {
          card.classList.add('hidden-card');
        }
      });
    });
  }

  /* ---------- 5. Quick enquire buttons (delegated) ---------- */
  var ventureGridEl = document.getElementById('ventureGrid');
  if (ventureGridEl) {
    ventureGridEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.card-enquire');
      if (!btn) return;
      var brandSelect = document.getElementById('enqBrand');
      var msgInput = document.getElementById('enqMsg');
      var connectSec = document.getElementById('connect');
      var targetBrand = btn.getAttribute('data-brand') || '';

      if (brandSelect && targetBrand) {
        var matched = false;
        for (var i = 0; i < brandSelect.options.length; i++) {
          if (brandSelect.options[i].value.toLowerCase() === targetBrand.toLowerCase()) {
            brandSelect.selectedIndex = i;
            matched = true;
            break;
          }
        }
        if (!matched) {
          for (var j = 0; j < brandSelect.options.length; j++) {
            if (brandSelect.options[j].value.toLowerCase().indexOf(targetBrand.split(' ')[0].toLowerCase()) !== -1) {
              brandSelect.selectedIndex = j;
              break;
            }
          }
        }
      }
      if (connectSec) connectSec.scrollIntoView({ behavior: 'smooth' });
      if (msgInput) setTimeout(function () { msgInput.focus(); }, 450);
    });
  }

  /* ---------- 6. Instant WhatsApp Desk submission ---------- */
  var enquiryForm = document.getElementById('enquiryForm');
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('enqName').value || '').trim();
      var brand = (document.getElementById('enqBrand').value || '').trim();
      var msg = (document.getElementById('enqMsg').value || '').trim();
      if (!name || !msg) return;

      var brandTitle = document.querySelector('.brand-title');
      var houseName = brandTitle ? brandTitle.textContent.trim() : 'AKS Empire';
      var text = 'Hello ' + encodeURIComponent(houseName) + ',%0A'
        + '*Name:* ' + encodeURIComponent(name) + '%0A'
        + '*Venture:* ' + encodeURIComponent(brand) + '%0A'
        + '*Enquiry:* ' + encodeURIComponent(msg);

      window.open('https://wa.me/' + currentWhatsapp + '?text=' + text, '_blank', 'noopener');
    });
  }

  /* ---------- 7. Safe progressive scroll reveal ---------- */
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

  /* ---------- Bidirectional fallback for static images on initial HTML ---------- */
  document.querySelectorAll('img[src]').forEach(function (img) {
    img.addEventListener('error', function () {
      var cur = img.getAttribute('src') || '';
      if (!img.dataset.staticFallback && !/^(data:|https?:)/i.test(cur)) {
        img.dataset.staticFallback = '1';
        if (cur.indexOf('assets/') === 0) {
          img.src = cur.replace(/^assets\//, '');
        } else {
          img.src = 'assets/' + cur;
        }
      }
    });
  });

  /* ---------- 8. Dynamic Site Data Renderer ---------- */
  function buildSocialRow(socials) {
    if (!socials || typeof socials !== 'object') return '';
    var items = [
      { key: 'instagram', label: 'Instagram' },
      { key: 'facebook', label: 'Facebook' },
      { key: 'youtube', label: 'YouTube' },
      { key: 'linkedin', label: 'LinkedIn' }
    ];
    var linksHtml = items
      .filter(function (item) { return socials[item.key] && String(socials[item.key]).trim(); })
      .map(function (item) {
        var href = normalizeUrl(socials[item.key]);
        return '<a class="aks-social-pill" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(item.label) + '</a>';
      })
      .join('');
    return linksHtml ? '<div class="aks-social-row">' + linksHtml + '</div>' : '';
  }

  function applySiteData(data) {
    if (!data || typeof data !== 'object') return;
    injectDynamicStyles();

    var aboutActive = !!(data.about && data.about.enabled !== false);
    var teamActive = !!(data.team && data.team.enabled !== false && Array.isArray(data.team.members) && data.team.members.length);

    /* A. Brand Identity (SEO document.title is intentionally preserved from index.html) */
    if (data.brand) {
      var b = data.brand;
      document.querySelectorAll('.brand-title').forEach(function (el) {
        if (b.name) el.innerHTML = formatBrandTitle(b.name);
      });
      document.querySelectorAll('.brand-sub').forEach(function (el) {
        if (b.subtitle) el.textContent = b.subtitle;
      });
      if (b.logo) {
        document.querySelectorAll('.brand-mark img, .bento-crest img').forEach(function (img) {
          setImgWithFallback(img, b.logo);
        });
      }
      var navCta = document.querySelector('.nav-cta');
      if (navCta) {
        if (b.headerCtaText) navCta.textContent = b.headerCtaText;
        if (b.headerCtaLink) navCta.setAttribute('href', normalizeUrl(b.headerCtaLink));
      }
    }

    /* B. Navigation Menu */
    if (Array.isArray(data.menu) && data.menu.length) {
      var visibleMenu = data.menu.filter(function (m) {
        if (!m || m.visible === false || !m.label) return false;
        var href = String(m.href || '').trim().toLowerCase();
        if (href === '#about' && !aboutActive) return false;
        if (href === '#team' && !teamActive) return false;
        return true;
      });
      if (navMenu && visibleMenu.length) {
        var ctaHref = (data.brand && data.brand.headerCtaLink) ? normalizeUrl(data.brand.headerCtaLink) : '#connect';
        var ctaText = (data.brand && data.brand.headerCtaText) ? data.brand.headerCtaText : 'Partner With Us';
        navMenu.innerHTML = visibleMenu.map(function (m) {
          var linkHref = normalizeUrl(m.href || '#top');
          var isExt = /^https?:/i.test(linkHref);
          return '<a href="' + esc(linkHref) + '"' + (isExt ? ' target="_blank" rel="noopener"' : '') + '>' + esc(m.label) + '</a>';
        }).join('') + '<a class="nav-mobile-cta" href="' + esc(ctaHref) + '">' + esc(ctaText) + '</a>';
      }
      var footerCols = document.querySelectorAll('.site-footer .footer-col');
      if (footerCols.length >= 2 && visibleMenu.length) {
        var navList = footerCols[1].querySelector('ul');
        if (navList) {
          navList.innerHTML = visibleMenu.map(function (m) {
            var linkHref = normalizeUrl(m.href || '#top');
            var isExt = /^https?:/i.test(linkHref);
            return '<li><a href="' + esc(linkHref) + '"' + (isExt ? ' target="_blank" rel="noopener"' : '') + '>' + esc(m.label) + '</a></li>';
          }).join('');
        }
      }
    }

    /* C. Hero Section */
    if (data.hero) {
      var h = data.hero;
      var kicker = document.querySelector('.hero-kicker');
      if (kicker && h.kicker) kicker.textContent = h.kicker;

      var heroTitle = document.querySelector('.hero-title');
      if (heroTitle && (h.titleLine1 || h.titleLine2 || h.titleGold)) {
        var line1 = h.titleLine1 ? esc(h.titleLine1) + '<br>' : '';
        var line2 = h.titleLine2 ? esc(h.titleLine2) + ' ' : '';
        var gold = h.titleGold ? '<span>' + esc(h.titleGold) + '</span>' : '';
        heroTitle.innerHTML = line1 + line2 + gold;
      }

      var heroLead = document.querySelector('.hero-lead');
      if (heroLead && h.description) heroLead.textContent = h.description;

      var btnPrimary = document.querySelector('.hero-btn-primary');
      if (btnPrimary) {
        if (h.primaryBtnText) btnPrimary.textContent = h.primaryBtnText;
        if (h.primaryBtnLink) btnPrimary.setAttribute('href', normalizeUrl(h.primaryBtnLink));
      }
      var btnGhost = document.querySelector('.hero-btn-ghost');
      if (btnGhost) {
        if (h.secondaryBtnText) btnGhost.textContent = h.secondaryBtnText;
        if (h.secondaryBtnLink) {
          var secHref = normalizeUrl(h.secondaryBtnLink);
          btnGhost.setAttribute('href', (secHref === '#about' && !aboutActive) ? '#standard' : secHref);
        }
      }
      var heroImg = document.querySelector('.hero-logo');
      if (heroImg && h.mainImage) setImgWithFallback(heroImg, h.mainImage);
    }

    /* D. About Us Section (Inject before #brands) */
    var existingAbout = document.getElementById('about');
    var brandsSec = document.getElementById('brands');
    if (aboutActive && brandsSec) {
      var ab = data.about;
      if (!existingAbout) {
        existingAbout = document.createElement('section');
        existingAbout.id = 'about';
        existingAbout.className = 'section about-section';
        brandsSec.parentNode.insertBefore(existingAbout, brandsSec);
      }
      var highlightsHtml = Array.isArray(ab.highlights) && ab.highlights.length
        ? '<div class="aks-about-highlights">' + ab.highlights.map(function (hl) {
            return '<div class="aks-highlight-box"><strong>' + esc(hl.title) + '</strong><span>' + esc(hl.text) + '</span></div>';
          }).join('') + '</div>'
        : '';

      existingAbout.innerHTML = ''
        + '<div class="container">'
        + '<div class="aks-about-grid">'
        + '<div class="aks-about-copy">'
        + (ab.kicker ? '<span class="section-kicker">' + esc(ab.kicker) + '</span>' : '')
        + '<h2 class="section-title">' + formatSectionTitle(ab.titlePlain, ab.titleGold) + '</h2>'
        + (ab.description1 ? '<p>' + esc(ab.description1) + '</p>' : '')
        + (ab.description2 ? '<p>' + esc(ab.description2) + '</p>' : '')
        + highlightsHtml
        + '</div>'
        + '<div class="aks-about-visual">'
        + '<img id="aksAboutImg" alt="' + esc((data.brand && data.brand.name) || 'AKS Empire') + '" loading="lazy">'
        + '</div>'
        + '</div>'
        + '</div>';

      var aboutImgEl = document.getElementById('aksAboutImg');
      if (aboutImgEl) {
        setImgWithFallback(aboutImgEl, ab.image || (data.brand && data.brand.logo) || 'aks-empire-logo.png');
      }
    } else if (existingAbout && !aboutActive) {
      existingAbout.remove();
    }

    /* E. Ventures Section */
    if (data.venturesSection && brandsSec) {
      var vs = data.venturesSection;
      var vk = brandsSec.querySelector('.section-kicker');
      var vt = brandsSec.querySelector('.section-title');
      var vd = brandsSec.querySelector('.section-desc');
      if (vk && vs.kicker) vk.textContent = vs.kicker;
      if (vt && (vs.titlePlain || vs.titleGold)) vt.innerHTML = formatSectionTitle(vs.titlePlain, vs.titleGold);
      if (vd && vs.description) vd.textContent = vs.description;
    }

    if (Array.isArray(data.ventures) && data.ventures.length) {
      var tickerTrack = document.querySelector('.ticker-track');
      if (tickerTrack) {
        var tickerItems = data.ventures.map(function (v) {
          var label = v.name + (v.tag ? ' — ' + v.tag : '');
          return '<span>' + esc(label.toUpperCase()) + '</span><i>✦</i>';
        }).join('');
        tickerTrack.innerHTML = tickerItems + tickerItems;
      }

      if (filterBar) {
        var seenCats = [];
        data.ventures.forEach(function (v) {
          var c = String(v.category || 'all-services').toLowerCase().trim();
          if (c && seenCats.indexOf(c) === -1) seenCats.push(c);
        });
        filterBar.innerHTML = '<button class="filter-btn active" type="button" data-filter="all">All Ventures</button>'
          + seenCats.map(function (c) {
              return '<button class="filter-btn" type="button" data-filter="' + esc(c) + '">' + esc(getCategoryLabel(c)) + '</button>';
            }).join('');
      }

      if (ventureGridEl) {
        ventureGridEl.innerHTML = data.ventures.map(function (v, idx) {
          var cat = String(v.category || 'all-services').toLowerCase().trim();
          var boxCls = v.boxTheme === 'dark' ? 'card-logo-box logo-box-dark' : 'card-logo-box';
          var chipsHtml = Array.isArray(v.chips) && v.chips.length
            ? '<div class="card-chips">' + v.chips.map(function (ch) { return '<span>' + esc(ch) + '</span>'; }).join('') + '</div>'
            : '';
          var brandLabel = v.name + (v.tag ? ' (' + v.tag + ')' : '');
          var linkUrl = normalizeUrl(v.link || '#connect');
          var isExternal = /^https?:/i.test(linkUrl);

          return ''
            + '<article class="venture-card reveal visible" data-category="' + esc(cat) + '">'
            + '<div class="' + boxCls + '">'
            + '<img class="brand-zoom-logo" data-venture-idx="' + idx + '" alt="' + esc(v.name) + ' Logo" loading="lazy">'
            + '</div>'
            + '<div class="card-body">'
            + (v.tag ? '<span class="card-tag">' + esc(v.tag) + '</span>' : '')
            + '<h3>' + esc(v.name) + '</h3>'
            + (v.parent ? '<p class="card-parent">' + esc(v.parent) + '</p>' : '')
            + (v.description ? '<p class="card-copy">' + esc(v.description) + '</p>' : '')
            + chipsHtml
            + '<div class="card-actions">'
            + '<a class="card-link" href="' + esc(linkUrl) + '"' + (isExternal ? ' target="_blank" rel="noopener"' : '') + '>Visit Portal</a>'
            + '<button class="card-enquire" type="button" data-brand="' + esc(brandLabel) + '">Enquire</button>'
            + '</div>'
            + '</div>'
            + '</article>';
        }).join('');

        data.ventures.forEach(function (v, idx) {
          var img = ventureGridEl.querySelector('img[data-venture-idx="' + idx + '"]');
          var isKreon = String(v.name || '').toLowerCase().indexOf('kreon') !== -1;
          var fallbackHtml = isKreon
            ? getKreonFallbackSvg()
            : '<div style="font-weight:800;letter-spacing:2px;font-size:1.2rem;color:#c89b3c;">' + esc(v.name || 'AKS') + '</div>';
          setImgWithFallback(img, v.logo || '', fallbackHtml);
        });
      }

      var brandSelect = document.getElementById('enqBrand');
      if (brandSelect) {
        var house = (data.brand && data.brand.name) || 'AKS EMPIRE';
        var optionsHtml = '<option value="' + esc(house + ' (Partnership / General)') + '">' + esc(house) + ' — Partnership / General</option>';
        optionsHtml += data.ventures.map(function (v) {
          var val = v.name + (v.tag ? ' (' + v.tag + ')' : '');
          var txt = v.name + (v.tag ? ' — ' + v.tag : '');
          return '<option value="' + esc(val) + '">' + esc(txt) + '</option>';
        }).join('');
        brandSelect.innerHTML = optionsHtml;
      }

      var fCols = document.querySelectorAll('.site-footer .footer-col');
      if (fCols.length >= 1) {
        var portalUl = fCols[0].querySelector('ul');
        if (portalUl) {
          portalUl.innerHTML = data.ventures.map(function (v) {
            var linkUrl = normalizeUrl(v.link || '#brands');
            var isExt = /^https?:/i.test(linkUrl);
            var label = v.name + (v.tag ? ' — ' + v.tag : '');
            return '<li><a href="' + esc(linkUrl) + '"' + (isExt ? ' target="_blank" rel="noopener"' : '') + '>' + esc(label) + '</a></li>';
          }).join('');
        }
      }
    }

    /* F. Our Team Section (Inject after #brands) */
    var existingTeam = document.getElementById('team');
    if (teamActive && brandsSec) {
      var tm = data.team;
      if (!existingTeam) {
        existingTeam = document.createElement('section');
        existingTeam.id = 'team';
        existingTeam.className = 'section team-section';
        brandsSec.parentNode.insertBefore(existingTeam, brandsSec.nextSibling);
      }

      var membersHtml = tm.members.map(function (m, idx) {
        var memberLink = normalizeUrl(m.link || '');
        var isExt = /^https?:/i.test(memberLink);
        var btnHtml = memberLink
          ? '<a class="aks-team-btn" href="' + esc(memberLink) + '"' + (isExt ? ' target="_blank" rel="noopener"' : '') + '>' + esc(m.linkLabel || 'Connect') + '</a>'
          : '';
        var avatarInner = m.image
          ? '<img data-team-idx="' + idx + '" alt="' + esc(m.name || 'Team Member') + '" loading="lazy">'
          : '<div class="aks-team-initials">' + esc(getInitials(m.name)) + '</div>';
        return ''
          + '<article class="aks-team-card">'
          + '<div class="aks-team-avatar">' + avatarInner + '</div>'
          + (m.role ? '<span class="aks-team-role">' + esc(m.role) + '</span>' : '')
          + '<h3>' + esc(m.name || '') + '</h3>'
          + (m.bio ? '<p>' + esc(m.bio) + '</p>' : '')
          + btnHtml
          + '</article>';
      }).join('');

      existingTeam.innerHTML = ''
        + '<div class="container">'
        + '<div class="section-head reveal visible">'
        + '<div>'
        + (tm.kicker ? '<span class="section-kicker">' + esc(tm.kicker) + '</span>' : '')
        + '<h2 class="section-title">' + formatSectionTitle(tm.titlePlain, tm.titleGold) + '</h2>'
        + '</div>'
        + (tm.description ? '<p class="section-desc">' + esc(tm.description) + '</p>' : '')
        + '</div>'
        + '<div class="aks-team-grid">' + membersHtml + '</div>'
        + '</div>';

      tm.members.forEach(function (m, idx) {
        if (!m.image) return;
        var img = existingTeam.querySelector('img[data-team-idx="' + idx + '"]');
        var initialsHtml = '<div class="aks-team-initials">' + esc(getInitials(m.name)) + '</div>';
        setImgWithFallback(img, m.image, initialsHtml);
      });
    } else if (existingTeam && !teamActive) {
      existingTeam.remove();
    }

    /* G. The AKS Standard */
    var stdSec = document.getElementById('standard');
    if (data.standard && stdSec) {
      var st = data.standard;
      var sk = stdSec.querySelector('.section-kicker');
      var stt = stdSec.querySelector('.section-title');
      var sd = stdSec.querySelector('.section-desc');
      if (sk && st.kicker) sk.textContent = st.kicker;
      if (stt && (st.titlePlain || st.titleGold)) stt.innerHTML = formatSectionTitle(st.titlePlain, st.titleGold);
      if (sd && st.description) sd.textContent = st.description;

      var bCards = stdSec.querySelectorAll('.bento-card');
      if (bCards[0]) {
        var fTitle = bCards[0].querySelector('h3');
        var fCopy = bCards[0].querySelector('p');
        if (fTitle && st.foundationTitle) fTitle.textContent = st.foundationTitle;
        if (fCopy && st.foundationCopy) fCopy.textContent = st.foundationCopy;
      }
      if (bCards[1]) {
        var hqStat = bCards[1].querySelector('.bento-stat');
        var hqCopy = bCards[1].querySelector('p');
        if (hqStat && st.hqCity) hqStat.textContent = st.hqCity;
        if (hqCopy && st.hqCopy) hqCopy.textContent = st.hqCopy;
      }
      if (bCards[2]) {
        var eTitle = bCards[2].querySelector('h3');
        var eCopy = bCards[2].querySelector('p');
        if (eTitle && st.ethosTitle) eTitle.textContent = st.ethosTitle;
        if (eCopy && st.ethosCopy) eCopy.textContent = st.ethosCopy;
      }
      if (bCards[3]) {
        var iTitle = bCards[3].querySelector('h3');
        var iCopy = bCards[3].querySelector('p');
        if (iTitle && st.identityTitle) iTitle.textContent = st.identityTitle;
        if (iCopy && st.identityCopy) iCopy.textContent = st.identityCopy;
      }
    }

    /* H. Vision Section */
    var visSec = document.getElementById('vision');
    if (data.vision && visSec) {
      var vis = data.vision;
      var vk2 = visSec.querySelector('.section-kicker');
      var vt2 = visSec.querySelector('.section-title');
      var vp = visSec.querySelector('.vision-copy p');
      var vImg = visSec.querySelector('.vision-seal img');
      var vUl = visSec.querySelector('.pillars');
      if (vk2 && vis.kicker) vk2.textContent = vis.kicker;
      if (vt2 && (vis.titlePlain || vis.titleGold)) vt2.innerHTML = formatSectionTitle(vis.titlePlain, vis.titleGold);
      if (vp && vis.description) vp.textContent = vis.description;
      if (vImg && vis.image) setImgWithFallback(vImg, vis.image);
      if (vUl && Array.isArray(vis.pillars) && vis.pillars.length) {
        vUl.innerHTML = vis.pillars.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
      }
    }

    /* I. Contact Desk & Footer */
    var conSec = document.getElementById('connect');
    if (data.contact) {
      var c = data.contact;
      if (c.whatsapp) {
        var cleanWa = String(c.whatsapp).replace(/\D/g, '');
        if (cleanWa) currentWhatsapp = cleanWa;
      }

      if (conSec) {
        var ct = conSec.querySelector('.section-title');
        var cd = conSec.querySelector('.connect-copy');
        if (ct && (c.titlePlain || c.titleGold)) ct.innerHTML = formatSectionTitle(c.titlePlain, c.titleGold);
        if (cd && c.description) cd.textContent = c.description;

        var cItems = conSec.querySelectorAll('.contact-item');
        if (cItems[0]) {
          if (currentWhatsapp) cItems[0].setAttribute('href', 'tel:+' + currentWhatsapp);
          var phoneStrong = cItems[0].querySelector('strong');
          if (phoneStrong && c.phoneDisplay) phoneStrong.textContent = c.phoneDisplay;
        }
        if (cItems[1]) {
          if (c.email) {
            cItems[1].setAttribute('href', 'mailto:' + c.email + '?subject=AKS%20Empire%20Enquiry');
            var emailStrong = cItems[1].querySelector('strong');
            if (emailStrong) emailStrong.textContent = c.email;
          }
        }
        if (cItems[2]) {
          var officeStrong = cItems[2].querySelector('strong');
          if (officeStrong && c.office) officeStrong.textContent = c.office;
        }

        var conInfo = conSec.querySelector('.connect-info');
        if (conInfo) {
          var oldSocial = conInfo.querySelector('.aks-social-row');
          if (oldSocial) oldSocial.remove();
          var socialHtml = buildSocialRow(c.socials);
          if (socialHtml) conInfo.insertAdjacentHTML('beforeend', socialHtml);
        }
      }

      var footerBrand = document.querySelector('.footer-brand');
      if (footerBrand) {
        var fAbout = footerBrand.querySelector('p');
        if (fAbout && c.footerAbout) fAbout.textContent = c.footerAbout;
        var oldFSocial = footerBrand.querySelector('.aks-social-row');
        if (oldFSocial) oldFSocial.remove();
        var fSocialHtml = buildSocialRow(c.socials);
        if (fSocialHtml) footerBrand.insertAdjacentHTML('beforeend', fSocialHtml);
      }

      var fBottomSpans = document.querySelectorAll('.footer-bottom > span');
      if (fBottomSpans[0] && c.footerCopyright) {
        fBottomSpans[0].innerHTML = '© <span id="year">' + new Date().getFullYear() + '</span> ' + esc(c.footerCopyright);
      }
      if (fBottomSpans[1] && c.footerLocation) {
        fBottomSpans[1].textContent = c.footerLocation;
      }
    }
  }

  /* ---------- 9. Load site-data.json + Live Firebase Firestore Sync (Firestore Priority) ---------- */
  fetch('./site-data.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (localData) {
      if (localData && !firestoreLoaded) {
        applySiteData(localData);
      }
    })
    .catch(function () {});

  (function loadFromFirestore() {
    var cfg = window.AKS_FIREBASE_CONFIG;
    if (!cfg || !cfg.apiKey || !cfg.projectId ||
        String(cfg.apiKey).indexOf('YOUR_') === 0 ||
        String(cfg.projectId).indexOf('YOUR_') === 0 ||
        typeof firebase === 'undefined') {
      return;
    }
    try {
      if (!firebase.apps.length) firebase.initializeApp(cfg);
      firebase.firestore().collection('siteContent').doc('main').get()
        .then(function (doc) {
          if (doc.exists && doc.data()) {
            firestoreLoaded = true;
            applySiteData(doc.data());
          }
        })
        .catch(function (err) {
          console.warn('Firebase live load error:', err);
        });
    } catch (e) {
      console.warn('Firebase init error:', e);
    }
  })();
})();
