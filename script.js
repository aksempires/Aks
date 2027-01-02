/* AKS EMPIRE — Dynamic Site Loader, Compact Footer Portals & Draggable "Ask Aksa" AI (v11) */
(function () {
  'use strict';

  var currentWhatsapp = '917804872610';
  var firestoreLoaded = false;
  var currentSiteData = null;

  var SOCIAL_PLATFORMS = [
    {
      key: 'instagram',
      label: 'Instagram',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>'
    },
    {
      key: 'facebook',
      label: 'Facebook',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>'
    },
    {
      key: 'youtube',
      label: 'YouTube',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>'
    },
    {
      key: 'telegram',
      label: 'Telegram',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.93 4.18a1.15 1.15 0 0 0-1.22-.2L2.76 11.16a1.1 1.1 0 0 0 .06 2.06l4.48 1.48 1.72 5.26a.85.85 0 0 0 1.42.34l2.53-2.46 4.74 3.5a1.15 1.15 0 0 0 1.8-.68l2.86-15.27a1.15 1.15 0 0 0-.44-1.21zM9.18 14.37l8.53-5.43-6.64 6.72-.28 2.95-1.19-3.65-3.22-1.07 11.46-4.58-8.66 5.06z"/></svg>'
    },
    {
      key: 'x',
      label: 'X',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>'
    }
  ];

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

  function getPortalShortMeta(v) {
    var n = String((v && v.name) || '').toLowerCase();
    var c = String((v && v.category) || '').toLowerCase();
    var customShort = v && v.shortTag ? String(v.shortTag).trim() : '';

    var icons = {
      solvia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/></svg>',
      kreon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
      artham: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 7-7"/><path d="M14 8h6v6"/><path d="M3 21h18"/></svg>',
      roomzy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/></svg>',
      safar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11l1.8-4.5A2 2 0 0 1 8.65 5h6.7a2 2 0 0 1 1.85 1.5L19 11"/><path d="M3 11h18v6a1 1 0 0 1-1 1h-1v1.5a1 1 0 0 1-2 0V18H7v1.5a1 1 0 0 1-2 0V18H4a1 1 0 0 1-1-1v-6z"/><circle cx="7.5" cy="14.5" r="1"/><circle cx="16.5" cy="14.5" r="1"/></svg>',
      homecraft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M2 13a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v2h10v-2a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v5H2v-5z"/><path d="M5 18v2M19 18v2"/></svg>',
      default: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.1 5.9L20 10l-5.9 2.1L12 18l-2.1-5.9L4 10l5.9-2.1L12 2z"/></svg>'
    };

    if (n.indexOf('solvia') !== -1 || c === 'all-services') {
      return { icon: icons.solvia, sub: customShort || 'Digital & Travel' };
    }
    if (n.indexOf('kreon') !== -1 || c === 'tech') {
      return { icon: icons.kreon, sub: customShort || 'Smart Tech' };
    }
    if (n.indexOf('artham') !== -1 || c === 'finance') {
      return { icon: icons.artham, sub: customShort || 'Finance & Loans' };
    }
    if (n.indexOf('roomzy') !== -1 || c === 'room-pg') {
      return { icon: icons.roomzy, sub: customShort || 'Room Rent & PG' };
    }
    if (n.indexOf('safar') !== -1 || c === 'travel') {
      return { icon: icons.safar, sub: customShort || 'Travel & Cabs' };
    }
    if (n.indexOf('homecraft') !== -1 || c === 'home-services') {
      return { icon: icons.homecraft, sub: customShort || 'Home & Interiors' };
    }

    var fallbackSub = customShort;
    if (!fallbackSub && v && v.tag) {
      var parts = String(v.tag).split(/[•|–—-]/).map(function (s) { return s.trim(); }).filter(Boolean);
      fallbackSub = parts.slice(0, 2).join(' & ');
      if (fallbackSub.length > 20) fallbackSub = parts[0].slice(0, 20);
      fallbackSub = fallbackSub.toLowerCase().replace(/(^|\s)\S/g, function (ch) { return ch.toUpperCase(); });
    }
    return { icon: icons.default, sub: fallbackSub || 'Explore Portal' };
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

  /* ---------- Scoped CSS for Dynamic Sections, Compact Footer Portals & Draggable Aksa ---------- */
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
      /* Clean 2-Column Venture Portals Card Grid in Footer */
      + '.aks-footer-portal-grid{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;list-style:none !important;padding:0 !important;margin:12px 0 0 !important;}'
      + '.aks-footer-portal-grid li{margin:0 !important;padding:0 !important;list-style:none !important;min-width:0;}'
      + '.aks-portal-card{display:flex !important;flex-direction:column;justify-content:space-between;gap:7px;padding:12px 12px 11px;border-radius:14px;background:linear-gradient(160deg,rgba(255,255,255,0.045),rgba(255,255,255,0.015));border:1px solid rgba(212,175,55,0.22);text-decoration:none !important;transition:transform .2s ease,border-color .2s ease,background .2s ease,box-shadow .2s ease;height:100%;min-width:0;box-sizing:border-box;}'
      + '.aks-portal-card:hover{transform:translateY(-2px);border-color:rgba(243,210,122,0.62);background:rgba(212,175,55,0.09);box-shadow:0 8px 20px rgba(0,0,0,0.32);}'
      + '.aks-portal-top{display:flex;align-items:center;gap:7px;min-width:0;}'
      + '.aks-portal-ico{width:17px;height:17px;color:#e7c56b;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;}'
      + '.aks-portal-ico svg{width:17px;height:17px;display:block;}'
      + '.aks-portal-name{color:#f8fafc;font-weight:800;font-size:0.83rem;letter-spacing:0.7px;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
      + '.aks-portal-bottom{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;}'
      + '.aks-portal-sub{color:rgba(226,232,240,0.68);font-size:0.74rem;font-weight:500;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
      + '.aks-portal-arrow{color:#d4af37;font-size:0.82rem;font-weight:700;flex-shrink:0;transition:transform .2s ease;}'
      + '.aks-portal-card:hover .aks-portal-arrow{transform:translateX(3px);}'
      /* Contact Social Pills */
      + '.aks-social-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;}'
      + '.aks-social-pill{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,0.04);border:1px solid rgba(212,175,55,0.28);color:#f3d27a;font-size:0.82rem;font-weight:600;text-decoration:none;transition:all .2s ease;}'
      + '.aks-social-pill svg{width:15px;height:15px;flex-shrink:0;}'
      + '.aks-social-pill:hover{background:rgba(212,175,55,0.16);border-color:#f3d27a;transform:translateY(-2px);}'
      /* Footer Bottom Connect With Us Bar */
      + '.aks-footer-connect{margin-top:20px;padding:22px 0 8px;border-top:1px solid rgba(212,175,55,0.2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;}'
      + '.aks-footer-connect-title{font-size:0.74rem;font-weight:800;letter-spacing:2.4px;text-transform:uppercase;color:#f3d27a;}'
      + '.aks-footer-social-icons{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:12px;}'
      + '.aks-social-icon{width:42px;height:42px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.04);border:1px solid rgba(212,175,55,0.38);color:#f3d27a;text-decoration:none;transition:transform .2s ease,background .2s ease,border-color .2s ease,color .2s ease,box-shadow .2s ease;}'
      + '.aks-social-icon svg{width:19px;height:19px;display:block;}'
      + '.aks-social-icon:hover{background:linear-gradient(135deg,#f6de98,#c89b3c);color:#090b10;border-color:#f6de98;transform:translateY(-3px);box-shadow:0 8px 20px rgba(212,175,55,0.32);}'
      + '.aks-social-icon.is-pending{opacity:0.46;border-style:dashed;}'
      + '.aks-social-icon.is-pending:hover{opacity:0.9;}'
      /* Draggable Floating "Ask Aksa" AI Help Button + Chat Drawer */
      + '.aks-ai-fab{position:fixed;right:16px;bottom:18px;z-index:9990;display:inline-flex;align-items:center;gap:8px;height:52px;padding:0 18px 0 14px;border-radius:999px;border:1px solid rgba(246,222,152,0.82);background:linear-gradient(135deg,#f6de98 0%,#d4af37 55%,#b8862b 100%);color:#090b10;font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-weight:800;font-size:0.86rem;letter-spacing:0.25px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;box-shadow:0 12px 30px rgba(0,0,0,0.55),0 0 0 0 rgba(212,175,55,0.45);animation:aksAiBob 3.2s ease-in-out infinite,aksAiPulse 2.8s infinite;transition:box-shadow .2s ease,filter .2s ease;}'
      + '.aks-ai-fab:hover{filter:brightness(1.04);box-shadow:0 16px 36px rgba(212,175,55,0.38);}'
      + '.aks-ai-fab.is-dragging{cursor:grabbing;animation:none;transform:scale(1.05);box-shadow:0 18px 40px rgba(212,175,55,0.45);transition:none;}'
      + '.aks-ai-fab svg{width:21px;height:21px;flex-shrink:0;pointer-events:none;}'
      + '.aks-ai-fab span{pointer-events:none;}'
      + '.aks-ai-fab-dot{position:absolute;top:2px;right:4px;width:11px;height:11px;border-radius:50%;background:#22c55e;border:2px solid #090b10;}'
      + '@keyframes aksAiBob{0%,100%{transform:translateY(0);}50%{transform:translateY(-5px);}}'
      + '@keyframes aksAiPulse{0%{box-shadow:0 12px 30px rgba(0,0,0,0.55),0 0 0 0 rgba(212,175,55,0.45);}70%{box-shadow:0 12px 30px rgba(0,0,0,0.55),0 0 0 13px rgba(212,175,55,0);}100%{box-shadow:0 12px 30px rgba(0,0,0,0.55),0 0 0 0 rgba(212,175,55,0);}}'
      + '.aks-ai-panel{position:fixed;right:16px;bottom:80px;z-index:9995;width:min(365px,calc(100vw - 24px));max-height:min(540px,calc(100vh - 106px));background:#0b101b;border:1px solid rgba(212,175,55,0.38);border-radius:20px;box-shadow:0 24px 64px rgba(0,0,0,0.78);display:none;flex-direction:column;overflow:hidden;font-family:"Plus Jakarta Sans",system-ui,sans-serif;}'
      + '.aks-ai-panel.open{display:flex;animation:aksAiPop .2s ease-out;}'
      + '@keyframes aksAiPop{from{opacity:0;transform:translateY(12px) scale(0.97);}to{opacity:1;transform:translateY(0) scale(1);}}'
      + '.aks-ai-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 15px;background:linear-gradient(135deg,#131b2c,#0d1320);border-bottom:1px solid rgba(212,175,55,0.22);}'
      + '.aks-ai-head-left{display:flex;align-items:center;gap:10px;min-width:0;}'
      + '.aks-ai-avatar{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#f6de98,#b8862b);color:#090b10;display:flex;align-items:center;justify-content:center;flex-shrink:0;}'
      + '.aks-ai-avatar svg{width:20px;height:20px;}'
      + '.aks-ai-title{color:#f8fafc;font-weight:800;font-size:0.9rem;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
      + '.aks-ai-status{display:inline-flex;align-items:center;gap:5px;color:#86efac;font-size:0.7rem;font-weight:600;}'
      + '.aks-ai-status i{width:7px;height:7px;border-radius:50%;background:#22c55e;display:inline-block;}'
      + '.aks-ai-head-btns{display:flex;align-items:center;gap:6px;}'
      + '.aks-ai-icon-btn{width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.05);color:#cbd5e1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:0.9rem;line-height:1;}'
      + '.aks-ai-icon-btn:hover{border-color:#f3d27a;color:#f3d27a;}'
      + '.aks-ai-messages{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:radial-gradient(circle at top right,rgba(212,175,55,0.07),transparent 55%),#080c14;}'
      + '.aks-ai-msg{max-width:88%;padding:10px 13px;border-radius:14px;font-size:0.84rem;line-height:1.55;word-wrap:break-word;}'
      + '.aks-ai-msg.bot{align-self:flex-start;background:#131a2a;border:1px solid rgba(212,175,55,0.22);color:#e2e8f0;border-bottom-left-radius:4px;}'
      + '.aks-ai-msg.user{align-self:flex-end;background:linear-gradient(135deg,#f2d998,#cfa348);color:#090b10;font-weight:600;border-bottom-right-radius:4px;}'
      + '.aks-ai-msg strong{color:#f6de98;}'
      + '.aks-ai-msg.user strong{color:#090b10;}'
      + '.aks-ai-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}'
      + '.aks-ai-action-link{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:999px;font-size:0.75rem;font-weight:700;text-decoration:none;background:rgba(212,175,55,0.14);border:1px solid rgba(212,175,55,0.45);color:#f6de98;transition:all .15s ease;}'
      + '.aks-ai-action-link:hover{background:#d4af37;color:#090b10;}'
      + '.aks-ai-action-link.wa{background:rgba(34,197,94,0.14);border-color:rgba(34,197,94,0.45);color:#86efac;}'
      + '.aks-ai-action-link.wa:hover{background:#22c55e;color:#052e16;}'
      + '.aks-ai-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;background:#0c111d;border-top:1px solid rgba(255,255,255,0.07);scrollbar-width:none;}'
      + '.aks-ai-chips::-webkit-scrollbar{display:none;}'
      + '.aks-ai-chip{flex-shrink:0;padding:6px 11px;border-radius:999px;border:1px solid rgba(212,175,55,0.32);background:rgba(255,255,255,0.04);color:#f3d27a;font-size:0.74rem;font-weight:600;cursor:pointer;white-space:nowrap;}'
      + '.aks-ai-chip:hover{background:rgba(212,175,55,0.18);}'
      + '.aks-ai-form{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#0f1524;border-top:1px solid rgba(255,255,255,0.08);}'
      + '.aks-ai-input{flex:1;background:#070a11;border:1px solid rgba(255,255,255,0.14);border-radius:999px;padding:10px 14px;color:#f8fafc;font-size:0.84rem;outline:none;}'
      + '.aks-ai-input:focus{border-color:#d4af37;}'
      + '.aks-ai-send{width:38px;height:38px;border-radius:50%;border:none;background:linear-gradient(135deg,#f6de98,#c89b3c);color:#090b10;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;}'
      + '.aks-ai-send:hover{filter:brightness(1.06);}'
      + '@media (max-width:860px){.aks-about-grid{grid-template-columns:1fr;gap:28px;}.aks-about-highlights{grid-template-columns:1fr;}}'
      + '@media (max-width:480px){.aks-ai-fab{height:48px;padding:0 15px 0 12px;font-size:0.82rem;}.aks-ai-panel{right:12px;bottom:74px;}}'
      + '@media (max-width:330px){.aks-footer-portal-grid{grid-template-columns:1fr;}}';
    document.head.appendChild(style);
  }

  injectDynamicStyles();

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

  /* ---------- 8. Social Helpers (Contact Pills + Bottom Footer Logos) ---------- */
  function buildContactSocialRow(socials) {
    if (!socials || typeof socials !== 'object') return '';
    var linksHtml = SOCIAL_PLATFORMS
      .filter(function (item) { return socials[item.key] && String(socials[item.key]).trim(); })
      .map(function (item) {
        var href = normalizeUrl(socials[item.key]);
        return '<a class="aks-social-pill" href="' + esc(href) + '" target="_blank" rel="noopener">' + item.svg + '<span>' + esc(item.label) + '</span></a>';
      })
      .join('');
    return linksHtml ? '<div class="aks-social-row">' + linksHtml + '</div>' : '';
  }

  function renderFooterSocialBar(socials, hideEmpty) {
    var footer = document.querySelector('.site-footer');
    if (!footer) return;
    var bar = document.getElementById('footerConnectBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'footerConnectBar';
      bar.className = 'container aks-footer-connect';
      bar.innerHTML = '<span class="aks-footer-connect-title">Connect With Us</span><div class="aks-footer-social-icons" id="footerSocialIcons" aria-label="Connect With Us Social Links"></div>';
      footer.appendChild(bar);
    }
    var iconsWrap = document.getElementById('footerSocialIcons');
    if (!iconsWrap) return;

    var s = (socials && typeof socials === 'object') ? socials : {};
    var html = SOCIAL_PLATFORMS.map(function (item) {
      var raw = s[item.key] ? String(s[item.key]).trim() : '';
      if (!raw) {
        if (hideEmpty) return '';
        return '<a class="aks-social-icon is-pending" href="#connect" aria-label="' + esc(item.label) + '" title="' + esc(item.label) + ' (Coming Soon)">' + item.svg + '</a>';
      }
      var href = normalizeUrl(raw);
      return '<a class="aks-social-icon" href="' + esc(href) + '" target="_blank" rel="noopener" aria-label="' + esc(item.label) + '" title="' + esc(item.label) + '">' + item.svg + '</a>';
    }).join('');

    if (!html) {
      bar.style.display = 'none';
    } else {
      bar.style.display = '';
      iconsWrap.innerHTML = html;
    }
  }

  /* ---------- 9. Free Draggable Floating AI Assistant ("Ask Aksa") ---------- */
  var aiWidgetInitialized = false;
  var FAB_POS_KEY = 'aks_aksa_fab_pos_v1';
  var aiConfig = {
    enabled: true,
    name: 'Aksa — AKS AI',
    badgeText: 'Ask Aksa',
    welcome: 'Namaste! Main Aksa hoon — AKS Empire ki AI Assistant. Solvia, Kreon, Artham, Roomzy, Safar ya Homecraft, aapko kis service me madad chahiye?'
  };

  function getActiveVentures() {
    if (currentSiteData && Array.isArray(currentSiteData.ventures) && currentSiteData.ventures.length) {
      return currentSiteData.ventures;
    }
    return [
      { name: 'SOLVIA', tag: 'DIGITAL • FINANCIAL • TRAVEL • ALL SERVICES', shortTag: 'Digital & Travel', parent: 'By AKS ENTERPRISES (Main Shop)', category: 'all-services', description: 'Main physical service center in Govindgarh, Rewa for MPOnline, CSC, digital documentation, AEPS banking, financial assistance, and travel bookings.', link: 'https://aksempires.github.io/Solvia/' },
      { name: 'KREON', tag: 'TECH • SMART TECH SOLUTIONS', shortTag: 'Smart Tech', parent: 'By AKS TECHNOLOGY (Online • Pan-India)', category: 'tech', description: 'Online website development, mobile apps, QR digital menus, and smart business automation for Rewa and clients across India.', link: 'https://aksempires.github.io/Kreon/' },
      { name: 'ARTHAM', tag: 'FINANCE • INSURANCE • INVESTMENT • LOAN', shortTag: 'Finance & Loans', parent: 'By AKS FINANCIAL SERVICES (Online • Pan-India)', category: 'finance', description: 'Online advisory for life, health, and motor insurance, SIP & mutual fund planning, and personal or business loans across India and Rewa.', link: 'https://aksempires.github.io/Artham/' },
      { name: 'ROOMZY', tag: 'ROOM RENT • PG SERVICES', shortTag: 'Room Rent & PG', parent: 'By AKS HOME CONNECT (Online)', category: 'room-pg', description: 'Verified PG accommodations, rental rooms, and family stays in Govindgarh and Rewa.', link: 'https://aksempires.github.io/Roomzy/' },
      { name: 'SAFAR', tag: 'TRAVEL • CAR RENTALS & TAXI', shortTag: 'Travel & Cabs', parent: 'By AKS LIFESTYLE & SERVICES (Online)', category: 'travel', description: 'Outstation cabs, local hourly rentals, wedding cars, and intercity taxi booking from Govindgarh & Rewa.', link: 'https://aksempires.github.io/Safar/' },
      { name: 'HOMECRAFT', tag: 'HOME SERVICES • INTERIORS • TILES • RAILINGS • PAINTING', shortTag: 'Home & Interiors', parent: 'By AKS LIFESTYLE & SERVICES (Online)', category: 'home-services', description: 'Home interiors, tile work, steel & glass railings, and painting services in Govindgarh & Rewa.', link: 'https://aksempires.github.io/Homecraft/' }
    ];
  }

  function findVentureByKey(keyword) {
    var list = getActiveVentures();
    var k = String(keyword || '').toLowerCase();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].name || '').toLowerCase().indexOf(k) !== -1) return list[i];
    }
    return null;
  }

  function generateAiReply(rawQuery) {
    var q = String(rawQuery || '').trim();
    var ql = q.toLowerCase();
    var contact = (currentSiteData && currentSiteData.contact) || {};
    var phone = contact.phoneDisplay || '+91 78048 72610';
    var email = contact.email || 'empiresaks@gmail.com';
    var office = contact.office || 'Ward No. 09, Govindgarh, Rewa (M.P.)';
    var waBase = 'https://wa.me/' + currentWhatsapp + '?text=';

    function waBtn(label, msgText) {
      return { label: label, href: waBase + encodeURIComponent(msgText), isWa: true };
    }

    function ventureResponse(v, extraNote) {
      var actions = [];
      if (v.link) actions.push({ label: 'Visit ' + v.name + ' Portal', href: normalizeUrl(v.link) });
      actions.push(waBtn('WhatsApp for ' + v.name, 'Hello AKS Empire, mujhe ' + v.name + ' ki service ke baare me jankari chahiye.'));
      return {
        html: '<strong>' + esc(v.name) + '</strong>'
          + (v.parent ? ' — ' + esc(v.parent) : '')
          + '<br>' + esc(v.description || v.tag || '')
          + (extraNote ? '<br><br>' + esc(extraNote) : ''),
        actions: actions
      };
    }

    /* 0. Aksa self intro */
    if (/(aksa|who are you|tum kaun|aap kaun|your name|naam kya)/i.test(ql)) {
      return {
        html: 'Main <strong>Aksa</strong> hoon — <strong>AKS Empire</strong> ki free AI Assistant! Main aapko Solvia, Kreon, Artham, Roomzy, Safar aur Homecraft ki services, links aur contact details turant bata sakti hoon.',
        actions: [waBtn('Chat on WhatsApp', 'Hello AKS Empire, mujhe aapse connect karna hai.')]
      };
    }

    /* 1. Greetings */
    if (/^(hi|hii+|hello|hey|namaste|namaskar|pranam|hlo|hola|good\s*(morning|afternoon|evening))[\s!.,?]*$/i.test(ql)) {
      return {
        html: 'Namaste! Main <strong>Aksa</strong> hoon. <strong>AKS Empire</strong> me aapka swagat hai — niche diye gaye quick buttons ya apna sawal likhkar poochein: <strong>Solvia (Shop)</strong>, <strong>Kreon (Website/App)</strong>, <strong>Artham (Insurance/Loan)</strong>, <strong>Roomzy (Room/PG)</strong>, <strong>Safar (Taxi)</strong> ya <strong>Homecraft</strong>.',
        actions: [waBtn('Chat on WhatsApp', 'Hello AKS Empire, mujhe aapki services ke baare me jankari chahiye.')]
      };
    }

    /* 2. Solvia / Main Shop */
    if (/(solvia|enterprises|mponline|mp\s*online|csc|pan\s*card|aadhar|aadhaar|aeps|samagra|certificate|khasra|banking|shop|dukan|center|centre|all\s*services)/i.test(ql)) {
      var solvia = findVentureByKey('solvia');
      if (solvia) return ventureResponse(solvia, 'Location: ' + office + ' | Call/WhatsApp: ' + phone);
    }

    /* 3. Kreon / Tech / Website / App */
    if (/(kreon|tech|website|web\s*site|app|mobile\s*app|qr\s*menu|software|automation|developer|coding|online\s*store|landing\s*page)/i.test(ql)) {
      var kreon = findVentureByKey('kreon');
      if (kreon) return ventureResponse(kreon, 'Service Area: Rewa, MP & All India (100% Online Delivery).');
    }

    /* 4. Artham / Finance / Insurance / Loan */
    if (/(artham|finance|insurance|bima|beema|lic|health\s*policy|car\s*insurance|bike\s*insurance|motor|term\s*plan|loan|mudra|personal\s*loan|business\s*loan|home\s*loan|sip|mutual\s*fund|invest)/i.test(ql)) {
      var artham = findVentureByKey('artham');
      if (artham) return ventureResponse(artham, 'Service Area: Rewa, MP & All India (Online Advisory & Paperless Processing).');
    }

    /* 5. Roomzy / Room Rent & PG */
    if (/(roomzy|room|kamra|pg|hostel|flat|rent|kiraya|stay|accommodation|bachelor|student\s*room)/i.test(ql)) {
      var roomzy = findVentureByKey('roomzy');
      if (roomzy) return ventureResponse(roomzy, 'Location: Govindgarh & Rewa, MP.');
    }

    /* 6. Safar / Taxi / Cab / Car Rental */
    if (/(safar|taxi|cab|car\s*rent|rental|gaadi|gadi|scorpio|bolero|dzire|ertiga|outstation|airport|station|wedding\s*car|shaadi|trip|travel|fare|kiraya)/i.test(ql)) {
      var safar = findVentureByKey('safar');
      if (safar) return ventureResponse(safar, 'Pickup: Govindgarh & Rewa — Local & Outstation trips across India.');
    }

    /* 7. Homecraft / Home Services */
    if (/(homecraft|home\s*craft|home\s*service|interior|tile|tiles|railing|steel|glass|paint|painting|putai|plumber|renovation|ghar|construction)/i.test(ql)) {
      var homecraft = findVentureByKey('homecraft');
      if (homecraft) return ventureResponse(homecraft, 'Service Area: Govindgarh, Rewa & nearby areas.');
    }

    /* 8. Contact / Phone / Email / Location / Partner */
    if (/(contact|phone|mobile|number|call|whatsapp|email|gmail|mail|address|location|kaha|kahan|office|partner|franchise|attach|driver|founder|owner|atul|team)/i.test(ql)) {
      return {
        html: '<strong>AKS Empire Corporate Desk</strong><br>'
          + 'Phone / WhatsApp: <strong>' + esc(phone) + '</strong><br>'
          + 'Official Email: <strong>' + esc(email) + '</strong><br>'
          + 'Headquarters: <strong>' + esc(office) + '</strong><br>'
          + 'Founder &amp; MD: <strong>Atul Singh</strong>',
        actions: [
          { label: 'Call Now', href: 'tel:+' + currentWhatsapp },
          waBtn('Message on WhatsApp', 'Hello AKS Empire, mujhe aapse connect karna hai: ' + q)
        ]
      };
    }

    /* 9. Dynamic check across all ventures */
    var allVentures = getActiveVentures();
    for (var i = 0; i < allVentures.length; i++) {
      var v = allVentures[i];
      var hay = ((v.name || '') + ' ' + (v.tag || '') + ' ' + (v.parent || '') + ' ' + (v.description || '')).toLowerCase();
      if (v.name && ql.indexOf(v.name.toLowerCase()) !== -1) {
        return ventureResponse(v, '');
      }
      var words = ql.split(/\s+/).filter(function (w) { return w.length >= 4; });
      for (var wIdx = 0; wIdx < words.length; wIdx++) {
        if (hay.indexOf(words[wIdx]) !== -1) {
          return ventureResponse(v, '');
        }
      }
    }

    /* 10. All brands / general help */
    if (/(brand|venture|service|list|all|kya|what|about|empire|help|madad|batao|jankari)/i.test(ql)) {
      var names = allVentures.map(function (item) { return '<strong>' + esc(item.name) + '</strong>'; }).join(', ');
      return {
        html: '<strong>AKS Empire</strong> ek multi-sector parent group hai (Govindgarh, Rewa) jiske under ' + allVentures.length + ' brands hain: ' + names + '.<br><br>Kisi bhi brand ka naam likhein ya <strong>Our Ventures</strong> section dekhein.',
        actions: [
          { label: 'View All Ventures', href: '#brands' },
          waBtn('Ask on WhatsApp', 'Hello AKS Empire, mujhe services ki detail chahiye.')
        ]
      };
    }

    /* 11. Smart Fallback with WhatsApp Handoff */
    return {
      html: 'Is sawal ke liye hamari team aapko direct best guidance de sakti hai. Aap 1 click me apna sawal <strong>WhatsApp Desk</strong> par bhej sakte hain ya kisi brand ka naam (Solvia, Kreon, Artham, Roomzy, Safar, Homecraft) likh sakte hain.',
      actions: [
        waBtn('Send This on WhatsApp', 'Hello AKS Empire, mera sawal hai: ' + q),
        { label: 'Contact Desk', href: '#connect' }
      ]
    };
  }

  function appendAiMessage(role, htmlContent, actions) {
    var box = document.getElementById('aksAiMessages');
    if (!box) return;
    var msgEl = document.createElement('div');
    msgEl.className = 'aks-ai-msg ' + role;
    var inner = '<div>' + htmlContent + '</div>';
    if (Array.isArray(actions) && actions.length) {
      inner += '<div class="aks-ai-actions">' + actions.map(function (a) {
        var href = a.href || '#connect';
        var isExt = /^https?:/i.test(href);
        var cls = 'aks-ai-action-link' + (a.isWa ? ' wa' : '');
        return '<a class="' + cls + '" href="' + esc(href) + '"' + (isExt ? ' target="_blank" rel="noopener"' : '') + '>' + esc(a.label) + '</a>';
      }).join('') + '</div>';
    }
    msgEl.innerHTML = inner;
    box.appendChild(msgEl);
    box.scrollTop = box.scrollHeight;
  }

  function initAiWidget() {
    if (aiWidgetInitialized) {
      updateAiWidgetConfig();
      return;
    }
    aiWidgetInitialized = true;

    var fab = document.createElement('button');
    fab.id = 'aksAiFab';
    fab.className = 'aks-ai-fab';
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Open Ask Aksa AI Assistant (Drag to move)');
    fab.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.1 5.9L20 10l-5.9 2.1L12 18l-2.1-5.9L4 10l5.9-2.1L12 2zm7.5 13l1.05 2.95L23.5 19l-2.95 1.05L19.5 23l-1.05-2.95L15.5 19l2.95-1.05L19.5 15zM5 15.5l.8 2.2L8 18.5l-2.2.8L5 21.5l-.8-2.2L2 18.5l2.2-.8L5 15.5z"/></svg><span id="aksAiFabLabel">' + esc(aiConfig.badgeText) + '</span><span class="aks-ai-fab-dot" aria-hidden="true"></span>';

    var panel = document.createElement('section');
    panel.id = 'aksAiPanel';
    panel.className = 'aks-ai-panel';
    panel.setAttribute('aria-label', 'Ask Aksa AI Assistant');
    panel.innerHTML = ''
      + '<div class="aks-ai-head">'
      + '  <div class="aks-ai-head-left">'
      + '    <div class="aks-ai-avatar"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.1 5.9L20 10l-5.9 2.1L12 18l-2.1-5.9L4 10l5.9-2.1L12 2z"/></svg></div>'
      + '    <div>'
      + '      <div class="aks-ai-title" id="aksAiPanelTitle">' + esc(aiConfig.name) + '</div>'
      + '      <div class="aks-ai-status"><i></i>Free Instant Help • 24×7</div>'
      + '    </div>'
      + '  </div>'
      + '  <div class="aks-ai-head-btns">'
      + '    <button class="aks-ai-icon-btn" id="aksAiReset" type="button" title="Reset Chat" aria-label="Reset Chat">↻</button>'
      + '    <button class="aks-ai-icon-btn" id="aksAiClose" type="button" title="Close" aria-label="Close">✕</button>'
      + '  </div>'
      + '</div>'
      + '<div class="aks-ai-messages" id="aksAiMessages"></div>'
      + '<div class="aks-ai-chips" id="aksAiChips">'
      + '  <button class="aks-ai-chip" type="button" data-q="Solvia shop services">Solvia Shop</button>'
      + '  <button class="aks-ai-chip" type="button" data-q="Website ya App banana hai Kreon">Website / App</button>'
      + '  <button class="aks-ai-chip" type="button" data-q="Insurance aur Loan Artham">Insurance / Loan</button>'
      + '  <button class="aks-ai-chip" type="button" data-q="Room ya PG chahiye Roomzy">Room / PG</button>'
      + '  <button class="aks-ai-chip" type="button" data-q="Taxi book karni hai Safar">Book Taxi</button>'
      + '  <button class="aks-ai-chip" type="button" data-q="Home interior tiles painting Homecraft">Home Work</button>'
      + '  <button class="aks-ai-chip" type="button" data-q="Contact number aur address">Contact</button>'
      + '</div>'
      + '<form class="aks-ai-form" id="aksAiForm">'
      + '  <input class="aks-ai-input" id="aksAiInput" type="text" placeholder="Aksa se Hindi ya English me poochein..." autocomplete="off" required>'
      + '  <button class="aks-ai-send" type="submit" aria-label="Send"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg></button>'
      + '</form>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    /* ---------- Smooth Drag-Anywhere Support (Mobile Touch + Desktop Mouse) ---------- */
    var isDragging = false;
    var hasMoved = false;
    var suppressClick = false;
    var startClientX = 0, startClientY = 0;
    var startLeft = 0, startTop = 0;

    function clampFab(left, top) {
      var pad = 10;
      var w = fab.offsetWidth || 132;
      var h = fab.offsetHeight || 50;
      var maxLeft = Math.max(pad, window.innerWidth - w - pad);
      var maxTop = Math.max(pad, window.innerHeight - h - pad);
      return {
        left: Math.min(Math.max(pad, left), maxLeft),
        top: Math.min(Math.max(pad, top), maxTop)
      };
    }

    function setFabPosition(left, top) {
      var pos = clampFab(left, top);
      fab.style.left = pos.left + 'px';
      fab.style.top = pos.top + 'px';
      fab.style.right = 'auto';
      fab.style.bottom = 'auto';
      return pos;
    }

    try {
      var savedPosRaw = localStorage.getItem(FAB_POS_KEY);
      if (savedPosRaw) {
        var savedPos = JSON.parse(savedPosRaw);
        if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
          setFabPosition(savedPos.left, savedPos.top);
        }
      }
    } catch (e) {}

    function onDragStart(clientX, clientY) {
      var rect = fab.getBoundingClientRect();
      isDragging = true;
      hasMoved = false;
      startClientX = clientX;
      startClientY = clientY;
      startLeft = rect.left;
      startTop = rect.top;
    }

    function onDragMove(clientX, clientY) {
      if (!isDragging) return;
      var dx = clientX - startClientX;
      var dy = clientY - startClientY;
      if (!hasMoved && Math.sqrt(dx * dx + dy * dy) > 6) {
        hasMoved = true;
        fab.classList.add('is-dragging');
      }
      if (hasMoved) {
        setFabPosition(startLeft + dx, startTop + dy);
      }
    }

    function onDragEnd() {
      if (!isDragging) return;
      isDragging = false;
      fab.classList.remove('is-dragging');
      if (hasMoved) {
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 260);
        try {
          var finalRect = fab.getBoundingClientRect();
          localStorage.setItem(FAB_POS_KEY, JSON.stringify({ left: Math.round(finalRect.left), top: Math.round(finalRect.top) }));
        } catch (e) {}
      }
    }

    if (window.PointerEvent) {
      fab.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        onDragStart(e.clientX, e.clientY);
      });
      window.addEventListener('pointermove', function (e) {
        if (!isDragging) return;
        onDragMove(e.clientX, e.clientY);
      }, { passive: true });
      window.addEventListener('pointerup', onDragEnd);
      window.addEventListener('pointercancel', onDragEnd);
    } else {
      fab.addEventListener('touchstart', function (e) {
        if (!e.touches || !e.touches[0]) return;
        onDragStart(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      window.addEventListener('touchmove', function (e) {
        if (!isDragging || !e.touches || !e.touches[0]) return;
        onDragMove(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      window.addEventListener('touchend', onDragEnd);
      fab.addEventListener('mousedown', function (e) {
        if (e.button !== 0) return;
        onDragStart(e.clientX, e.clientY);
      });
      window.addEventListener('mousemove', function (e) {
        if (!isDragging) return;
        onDragMove(e.clientX, e.clientY);
      });
      window.addEventListener('mouseup', onDragEnd);
    }

    window.addEventListener('resize', function () {
      if (fab.style.left && fab.style.top && fab.style.left !== 'auto') {
        setFabPosition(parseFloat(fab.style.left), parseFloat(fab.style.top));
      }
    });

    function resetChat() {
      var box = document.getElementById('aksAiMessages');
      if (box) box.innerHTML = '';
      appendAiMessage('bot', esc(aiConfig.welcome));
    }

    function handleUserQuestion(text) {
      var clean = String(text || '').trim();
      if (!clean) return;
      appendAiMessage('user', esc(clean));
      var reply = generateAiReply(clean);
      setTimeout(function () {
        appendAiMessage('bot', reply.html, reply.actions);
      }, 220);
    }

    resetChat();

    fab.addEventListener('click', function () {
      if (suppressClick) return;
      var isOpen = panel.classList.toggle('open');
      if (isOpen) {
        var inp = document.getElementById('aksAiInput');
        if (inp) setTimeout(function () { inp.focus(); }, 120);
      }
    });

    document.getElementById('aksAiClose').addEventListener('click', function () {
      panel.classList.remove('open');
    });

    document.getElementById('aksAiReset').addEventListener('click', resetChat);

    document.getElementById('aksAiChips').addEventListener('click', function (e) {
      var chip = e.target.closest('.aks-ai-chip');
      if (!chip) return;
      handleUserQuestion(chip.getAttribute('data-q') || chip.textContent);
    });

    document.getElementById('aksAiForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = document.getElementById('aksAiInput');
      if (!inp) return;
      var q = inp.value.trim();
      if (!q) return;
      inp.value = '';
      handleUserQuestion(q);
    });

    panel.addEventListener('click', function (e) {
      var link = e.target.closest('.aks-ai-action-link');
      if (link && String(link.getAttribute('href') || '').indexOf('#') === 0) {
        panel.classList.remove('open');
      }
    });

    updateAiWidgetConfig();
  }

  function updateAiWidgetConfig() {
    var fab = document.getElementById('aksAiFab');
    var panel = document.getElementById('aksAiPanel');
    var lbl = document.getElementById('aksAiFabLabel');
    var title = document.getElementById('aksAiPanelTitle');
    if (lbl) lbl.textContent = aiConfig.badgeText || 'Ask Aksa';
    if (title) title.textContent = aiConfig.name || 'Aksa — AKS AI';
    if (fab) fab.style.display = aiConfig.enabled === false ? 'none' : 'inline-flex';
    if (panel && aiConfig.enabled === false) panel.classList.remove('open');
  }

  /* Mount Draggable "Ask Aksa" Widget immediately on load */
  initAiWidget();

  /* ---------- 10. Dynamic Site Data Renderer ---------- */
  function applySiteData(data) {
    if (!data || typeof data !== 'object') return;
    currentSiteData = data;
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

    /* E. Ventures Section + Clean 2-Column Footer Portals */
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
          portalUl.classList.add('aks-footer-portal-grid');
          portalUl.innerHTML = data.ventures.map(function (v) {
            var linkUrl = normalizeUrl(v.link || '#brands');
            var isExt = /^https?:/i.test(linkUrl);
            var meta = getPortalShortMeta(v);
            return ''
              + '<li>'
              + '<a class="aks-portal-card" href="' + esc(linkUrl) + '"' + (isExt ? ' target="_blank" rel="noopener"' : '') + '>'
              + '<div class="aks-portal-top"><span class="aks-portal-ico">' + meta.icon + '</span><span class="aks-portal-name">' + esc(v.name || 'VENTURE') + '</span></div>'
              + '<div class="aks-portal-bottom"><span class="aks-portal-sub">' + esc(meta.sub) + '</span><span class="aks-portal-arrow" aria-hidden="true">→</span></div>'
              + '</a>'
              + '</li>';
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

    /* I. Contact Desk, Footer & Bottom Connect With Us Bar */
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
          var socialHtml = buildContactSocialRow(c.socials);
          if (socialHtml) conInfo.insertAdjacentHTML('beforeend', socialHtml);
        }
      }

      var footerBrand = document.querySelector('.footer-brand');
      if (footerBrand) {
        var fAbout = footerBrand.querySelector('p');
        if (fAbout && c.footerAbout) fAbout.textContent = c.footerAbout;
        var oldFSocial = footerBrand.querySelector('.aks-social-row');
        if (oldFSocial) oldFSocial.remove();
      }

      var fBottomSpans = document.querySelectorAll('.footer-bottom > span');
      if (fBottomSpans[0] && c.footerCopyright) {
        fBottomSpans[0].innerHTML = '© <span id="year">' + new Date().getFullYear() + '</span> ' + esc(c.footerCopyright);
      }
      if (fBottomSpans[1] && c.footerLocation) {
        fBottomSpans[1].textContent = c.footerLocation;
      }

      renderFooterSocialBar(c.socials, !!c.hideEmptySocials);
    }

    /* J. Aksa AI Settings Sync (auto-upgrades legacy "AI Help" to "Ask Aksa") */
    if (data.assistant && typeof data.assistant === 'object') {
      aiConfig.enabled = data.assistant.enabled !== false;
      if (data.assistant.name && data.assistant.name !== 'AKS AI Assistant') {
        aiConfig.name = data.assistant.name;
      }
      if (data.assistant.badgeText && data.assistant.badgeText !== 'AI Help') {
        aiConfig.badgeText = data.assistant.badgeText;
      }
      if (data.assistant.welcome && data.assistant.welcome.indexOf('Main AKS AI Assistant hoon') === -1) {
        aiConfig.welcome = data.assistant.welcome;
      }
      updateAiWidgetConfig();
    }
  }

  /* ---------- 11. Load site-data.json + Live Firebase Firestore Sync (Firestore Priority) ---------- */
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
