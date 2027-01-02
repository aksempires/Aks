# AKS EMPIRE — Stage 4 Final QA Verification Report

**Honest Verification Notice:** This report strictly separates (A) automated static/code-level checks actually run during Stage 4 QA, (B) concrete defects discovered and fixed during Stage 4 independent code review, and (C) checks requiring Node.js, a real browser/Android device, or Firebase Console that were **NOT RUN** in this environment. No claim of "100% bug-free", "fully secure", or "live verified" is made.

---

## A. Tests Actually Run in Stage 4 QA & Results

**Environment:** Python 3 (`html5lib`, `lxml`, `tinycss2`, `json`, `hashlib`, custom JS lexer/delimiter checker).  
**Runtime Limitation:** `node` (`node --check`) and headless browser runtimes (Playwright/Chromium) are **not installed** in this sandbox, so Node CLI JS parsing and live DOM execution could **not** be run here.

| Check | Status | Verified Result |
| :--- | :---: | :--- |
| firebase-config.js byte-for-byte untouched | **PASS** | SHA-256=27dc67d0304f9e186748820a7f64f5184728b46ce8c25859a1afae60b998d43e (508 bytes) |
| site-data.json valid JSON & content preserved | **PASS** | 12 top-level keys, 6 ventures, all shortTags present, untouched from original |
| index.html HTML5 parse & unique IDs | **PASS** | html5lib_errors=0, total_ids=25, duplicate_ids=[] |
| admin.html HTML5 parse & unique IDs | **PASS** | html5lib_errors=0, total_ids=116, duplicate_ids=[] |
| style.css tinycss2 syntax parse | **PASS** | parsed_rules=185, errors=0 |
| admin.html inline CSS tinycss2 syntax parse | **PASS** | parsed_rules=74, errors=0 |
| script.js JS lexer/delimiter balance | **PASS** | lines=1519, errors=none |
| admin.html inline script JS lexer/delimiter balance | **PASS** | lines=1180, errors=none |
| index.html internal #anchor integrity | **PASS** | broken=[] |
| All target=_blank links have rel=noopener | **PASS** | index_missing=0, admin_missing=0 |
| All <button> elements specify type attribute | **PASS** | missing_type=0 |
| index.html JSON-LD schema valid JSON | **PASS** | Organization + WebSite + 6 OfferCatalog entries valid |
| Cross-file getElementById DOM resolution | **PASS** | script.js_unresolved=[], admin.html_unresolved=[] |
| All 8 Stage 4 QA fixes verified in source code | **PASS** | QA-1 through QA-8 confirmed present in script.js, admin.html, and firestore.rules |
| Fail-closed auth & zero hardcoded PINs | **PASS** | No '4564' PIN, no localLoginForm bypass |
| All 6 ventures & portal URLs preserved | **PASS** | SOLVIA, KREON, ARTHAM, ROOMZY, SAFAR, HOMECRAFT verified in all 4 core files |
| Asset path parity (index.html vs site-data.json) | **PASS** | 8 local asset paths matched identically: ['aks-empire-logo.png', 'artham-logo.png', 'assets/atul.jpg', 'homecraft-logo.png', 'kreon-logo.png', 'roomzy-logo.png', 'safar-logo.png', 'solvia-logo.png'] |

**Summary:** 17 / 17 available static checks passed after Stage 4 fixes.

---

## B. Independent Verification of Stage 3 Claims & Stage 4 Defects Found/Fixed

Stage 3's static checks (HTML5 0 errors, CSS 0 errors, `firebase-config.js` untouched, `?v=12`, fail-closed auth) were independently confirmed. However, Stage 4 line-by-line code review caught **8 real defects** missed by Stage 3 — all 8 have now been fixed in this package:

1. **QA-1 (P1 — `script.js`):** Ask Aksa chat drawer anchored with fixed `top` on initial open, causing the panel to grow off-screen downward as messages were added; `window.visualViewport` resize for mobile soft keyboards was also missing. → **Fixed** (bottom-anchored upward growth + `visualViewport` listener).
2. **QA-2 (P1 — `script.js`, `admin.html`):** `normalizeUrl()` accepted `/\evil.com` backslash open-redirects and empty-host `https://`. → **Fixed** (strict backslash & host checks).
3. **QA-3 (P1 — `admin.html`):** `auth.onAuthStateChanged` returned early on `!user`, leaving the admin dashboard open if the session expired or signed out in another tab. → **Fixed** (`lockDashboardToLogin()`).
4. **QA-4 (P1 — `admin.html`, `script.js`):** Nested arrays (`about.highlights`, `team.members`, `vision.pillars`, `ventures`) were not element-filtered against `null`/non-objects, risking runtime `TypeError`. → **Fixed**.
5. **QA-5 (P2 — `admin.html`):** `View Website` (`target="_blank"`) link lacked `rel="noopener noreferrer"`. → **Fixed**.
6. **QA-6 (P2 — `script.js`):** Deferred static image fallback missed images that 404'd before `script.js` executed and could race with `setImgWithFallback()`. → **Fixed**.
7. **QA-7 (P2 — `admin.html`):** `compressImageFile()` lacked MIME/15 MB guards, `reader.onerror`, and `2d` context null check; `#topLogoPreview` did not live-sync with `brandLogoUrl`. → **Fixed**.
8. **QA-8 (P2 — `firestore.rules`):** Added `email is string`, `.lower()` normalization, required keys check on `create, update`, and `allow delete: if false;`.

---

## C. Tests NOT Run Here (Manual / External Verification Required Before Production Sign-Off)

1. **Node JS Syntax Check (`node --check`):** Not executed because `node` is not installed in this environment. If you have Node or use GitHub Actions, run `node --check script.js` and extract/check the inline `<script>` in `admin.html` (or verify zero Console SyntaxErrors in Chrome DevTools).
2. **Firebase Console `firestore.rules` Deployment & Rules Playground:**
   - Deploy `firestore.rules` in Firebase Console → Project `aks-empire-48d5d` → Firestore Database → Rules.
   - Test in Rules Playground: unauthenticated write (`DENY`), unauthorized Gmail (`DENY`), unverified email (`DENY`), verified `empiresaks@gmail.com` / `atulsingh.as4564@gmail.com` with `brand`/`ventures`/`contact` keys (`ALLOW`), delete on `/siteContent/main` (`DENY`), any other collection read/write (`DENY`).
3. **Firebase Storage Audit:** Confirm in Firebase Console → Storage whether `aks-empire-48d5d.firebasestorage.app` is disabled or locked with restrictive `storage.rules`.
4. **Firebase Auth Providers & Authorized Domains:** Confirm `aksempires.github.io` (and `aksempire.com` / `www.aksempire.com` if used) are listed under Authentication → Settings → Authorized Domains. Note: If using Email/Password login (not Google Sign-In), the account's `email_verified` flag must be `true` in Firebase Auth or both `admin.html` and `firestore.rules` will block access.
5. **Hosted Image Assets & 404 Check:** Confirm on live hosting that all 8 referenced local assets exist (`aks-empire-logo.png`, `solvia-logo.png`, `kreon-logo.png`, `artham-logo.png`, `roomzy-logo.png`, `safar-logo.png`, `homecraft-logo.png`, `assets/atul.jpg`) — these image files are not inside the code ZIP and must remain present in your repository.
6. **Real Desktop & Android Chrome Browser Testing:**
   - JS-disabled / slow-network static render of `#about`, `#team`, Footer Portals, and Social Bar (no FOUC / unstyled SVGs).
   - Admin Google Sign-In, unauthorized Gmail rejection, Firebase SDK blocked (DevTools Network block) fail-closed test, session logout lock, Save double-click lock, corrupt JSON import rejection, 850 KB cap, Reset auto-backup download, and mobile sticky `.tabs-bar` alignment.
   - Venture filter preservation across Firestore load, Quick Enquire scroll + WhatsApp 10-digit/12-digit form submission.
   - Ask Aksa drag-and-drop reload persistence, multi-message chat growth (verify input stays visible above FAB), Android soft keyboard viewport behavior, updated `assistant.welcome` sync, and dynamic Founder contact reply.
