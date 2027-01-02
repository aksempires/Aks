# AKS EMPIRE — Stage 3 Implementation Changelog

**Release Scope:** Stage 2 Architecture Review approved security fixes, bug fixes, and stability upgrades.  
**Preserved Unchanged:** Existing Dark Matte & Metallic Gold branding, Govindgarh/Rewa identity, all 6 ventures (SOLVIA, KREON, ARTHAM, ROOMZY, SAFAR, HOMECRAFT) and their portal URLs, canonical/OG/JSON-LD URLs (`https://aksempires.github.io/Aks/`), Google + Email/Password login UI, Base64-in-Firestore image workflow, `hideEmptySocials: false` default, Firebase Compat SDK v10.12.5 architecture, and `firebase-config.js` (byte-for-byte untouched).

---

## File-by-File Changes (Mapped to Stage 2 Issue IDs)

### 1. `index.html`
- **[P1-1]** Added static fallback `#about` section before `#brands` and static fallback `#team` section after `#brands`, synced with `site-data.json` so anchor navigation (`#about`, `#team`) and SEO work even without JS/fetch.
- **[P2-6]** Added `role="tab"` and `aria-selected` (`true` on All Ventures, `false` on others) to all `.filter-btn` elements inside `.filter-bar`.
- **[P2-6]** Added explicit IDs `footerPortalsList`, `footerNavList`, `contactPhoneItem`, `contactEmailItem`, and `contactOfficeItem` to eliminate fragile index-only selectors.
- **[H / Cache Busting]** Bumped asset query strings consistently to `?v=12` (`style.css?v=12`, `firebase-config.js?v=12`, `script.js?v=12`).
- **[HTML5 Hygiene]** Escaped `&` to `&amp;` in the Google Fonts `<link>` URL so strict HTML5 parsing reports 0 errors.

### 2. `style.css`
- **[P1-2]** Moved/added static CSS for `#about` (`.aks-about-*`), `#team` (`.aks-team-*`), Footer Venture Portals (`.aks-footer-portal-grid`, `.aks-portal-*`), Contact Social Pills (`.aks-social-row`, `.aks-social-pill`), and Footer Connect Bar (`.aks-footer-connect`, `.aks-social-icon`) directly into `style.css` to eliminate initial-paint FOUC and unstyled SVGs.
- **[P2-4]** Added `html { scroll-padding-top: 84px; }` so scrolled anchor targets are not hidden behind the fixed `.site-header`.
- **[P2-4]** Updated desktop `.footer-grid` to `1.15fr 1.35fr 0.7fr` to prevent 2-column footer portal card squeezing on tablet/small-laptop viewports.
- **[P2-4]** Added `max-height: calc(100vh - 88px); max-height: calc(100dvh - 88px); overflow-y: auto;` to mobile `.nav-menu` (`@media (max-width: 860px)`).
- **[P2-6]** Added accessible `:focus-visible` gold outlines for interactive controls and `@media (prefers-reduced-motion: reduce)` disabling `heroFloat`, `tickerScroll`, and smooth scroll.
- **[P3-2]** Added `min-width: 0;` to `.brand-mark` and adjusted `.brand-zoom-logo` default scale to `1.04` (hover `1.1`) to avoid edge clipping on tightly-cropped uploaded logos.

### 3. `script.js`
- **[P0-1]** Hardened `normalizeUrl(url, fallback)` with a strict allowlist (`https:`, `http:`, `mailto:`, `tel:`, `#anchors`, safe relative paths) and explicit rejection of `javascript:`, `vbscript:`, `data:`, `file:`, `blob:`, protocol-relative `//`, and unknown schemes.
- **[P0-1]** Added `sanitizeImageSrc(src)` (allowing only `https:`, `http:`, safe relative paths, and `data:image/(png|jpeg|jpg|webp|gif);base64,`) and enforced it in `setImgWithFallback()`.
- **[P0-1]** Added `sanitizeEmail()` validation and URL-encoding for `mailto:` links.
- **[P1-1, P1-7]** Reused existing static `#about` and `#team` DOM sections in `applySiteData()` without duplication and preserved `activeVentureFilter` across Firestore re-hydration via `applyVentureFilter()`.
- **[P1-2]** Removed duplicate static-section CSS from `injectDynamicStyles()` (now in `style.css`), keeping scoped Ask Aksa AI styles and adding `100dvh` + `prefers-reduced-motion` support.
- **[P1-3]** Tracked `hasUserInteracted` in Ask Aksa so `updateAiWidgetConfig()` refreshes the initial welcome bubble (`[data-aks-welcome="1"]`) whenever Firestore/JSON updates `assistant.welcome` before the user sends a message.
- **[P2-5]** Replaced hardcoded `"Atul Singh"` in `generateAiReply()` with dynamic lookup from `currentSiteData.team.members[0]` (with safe fallback), removed the legacy AI name override in Section J, added `setPointerCapture` on FAB drag, and added `positionAiPanel()` to keep the chat drawer within viewport bounds.
- **[P2-6]** Switched footer/contact updates to prefer explicit IDs (`footerPortalsList`, `footerNavList`, `contactPhoneItem`, `contactEmailItem`, `contactOfficeItem`) with backward-compatible fallback selectors; updated `aria-selected` on filter clicks; added `Escape`-key close for `#navMenu` and `#aksAiPanel`.
- **[P2-7]** Added `normalizeWhatsappNumber()` (auto-prefixing `91` for 10-digit Indian numbers) across `currentWhatsapp`, WhatsApp enquiry submission, and `tel:` links.

### 4. `admin.html`
- **[P0-2]** Removed hardcoded default passcode `'4564'`, `PIN_KEY`, `SESSION_KEY`, and `#localLoginForm` fail-open local bypass. When Firebase Auth SDK or config fails to load, the dashboard now stays fail-closed and displays `#authLockedBox` with a clear error message.
- **[P0-3]** Consolidated authorization into a single `auth.onAuthStateChanged` gate enforcing both `user.emailVerified === true` and `isAllowedAdminEmail(user.email)`, and removed the duplicate `signOut()` race from `btnGoogleLogin`.
- **[P1-4]** Adjusted Firestore content size meter to safe limits: warning at `700 KB`, hard block at `850 KB` (safe buffer below Firestore's 1 MiB protobuf limit).
- **[P1-5]** Added initial cloud load lock (`isInitialCloudLoading` + Retry button on load failure) so async Firestore reads never overwrite active edits; added in-flight save lock (`isSaving`, disabled `"Saving..."` state on `#btnSaveAll`); triggered automatic timestamped JSON backup download (`site-data-backup-before-reset-<ts>.json`) before `#btnResetDefaults` resets and saves.
- **[P1-6]** Added strict `validateImportedSiteData()` schema and type validation in `#inputImportJson` and hardened `mergeWithDefaults()` with `isPlainObject()` guards so corrupt JSON imports are rejected without modifying state.
- **[P2-1]** Added `shortTag` to all 6 ventures in `DEFAULT_DATA` (100% synced with `site-data.json`) and added an editable `Footer Short Tag` (`data-v-shorttag`) input in `renderVenturesList()`.
- **[P2-2]** Added dynamic `syncStickyTabsOffset()` (with `resize` + `ResizeObserver`) so `#adminTabsBar` always aligns cleanly below wrapped `#adminTopbar` on mobile screens.
- **[P2-3]** Hid `#localPasscodeBlock` in Tab 7 and updated the Tab 7 security notice to reflect Firebase Auth + Firestore Security Rules.
- **[P2-7]** Added `normalizeWhatsappNumber()` validation/normalization on `#ctWhatsapp` before saving.
- **[P3-1]** Added live card header updates (`data-t-heading`, `data-v-heading`) and debounced live size meter updates (`scheduleLiveSizeUpdate()`) on text edits, plus `sanitizeImageSrc()` in `setPreviewSrc()`.
- **[Cache Busting & HTML5 Hygiene]** Bumped `firebase-config.js?v=12` and escaped `&` to `&amp;` in the Google Fonts `<link>`.

### 5. `site-data.json`
- Verified valid JSON with 100% schema parity against `admin.html` `DEFAULT_DATA` (all 6 ventures, `shortTag`, portal links, team details, contact info, and `hideEmptySocials: false` preserved intact).

### 6. `firebase-config.js`
- **UNTOUCHED (Byte-for-Byte Identical)** — preserved original configuration and `AKS_ALLOWED_ADMINS` list without modification.

### 7. `firestore.rules` (New External Deployment Artifact)
- **[P0-3]** Added deploy-ready Firestore Security Rules granting public `read` on `/siteContent/main`, restricting `write` strictly to authenticated users with `request.auth.token.email_verified == true` and allowlisted admin emails (`empiresaks@gmail.com`, `atulsingh.as4564@gmail.com`), and enforcing default deny (`allow read, write: if false;`) on all other paths.

---

## Stage 4 Final QA Fixes (Independent Audit of Stage 3 Package)

### 1. `script.js`
- **[QA-1 / P1 — Ask Aksa Panel Off-Screen Growth & Soft Keyboard Fix]:** Updated `positionAiPanel()` to anchor above the FAB using CSS `bottom` (with `top: auto` and dynamic `maxHeight` clamping) so the chat drawer expands upward as messages are added instead of pushing `#aksAiInput` below the bottom viewport edge. Added `window.visualViewport` resize listener for Android/iOS virtual keyboard handling.
- **[QA-2 / P1 — Backslash Open-Redirect & Empty-Host URL Hardening]:** Tightened `normalizeUrl()` to reject leading/embedded backslashes (blocking `/\evil.com` open-redirect vectors) and whitespace/empty-host `https://` URLs; applied matching host/backslash checks in `sanitizeImageSrc()`.
- **[QA-4 / P1 — Malformed Array Element Crash Guards]:** Added `isPlainObj()` guards across `applySiteData()` and `getActiveVentures()` (`about.highlights`, `ventures`, `team.members`, `vision.pillars`) so `null` or malformed Firestore array elements cannot trigger runtime `TypeError`.
- **[QA-6 / P2 — Deferred Static Image Fallback Race Fix]:** Extracted `tryStaticImgFallback()` with an `img.onerror` ownership check and an immediate `img.complete && img.naturalWidth === 0` check so images that 404 before `script.js` (`defer`) executes still trigger root <-> `assets/` fallback without fighting `setImgWithFallback()`.

### 2. `admin.html`
- **[QA-2 / P1 — Image URL Sanitizer Parity]:** Added matching empty-host and backslash rejection in `sanitizeImageSrc()`.
- **[QA-3 / P1 — Auth Session Revocation / Expiry Lock]:** Added `lockDashboardToLogin()` inside `auth.onAuthStateChanged` so if the admin session expires or signs out in another tab while the dashboard is open, `#adminApp` immediately closes and returns cleanly to `#loginView`.
- **[QA-4 / P1 — Nested Array Sanitization in `mergeWithDefaults()`]:** Filtered `about.highlights`, `team.members` with `.filter(isPlainObject)` and `vision.pillars` with string filtering so malformed nested cloud/cached entries cannot crash the editor.
- **[QA-5 / P2 — Tabnabbing Hygiene]:** Added `rel="noopener noreferrer"` to the `View Website` (`target="_blank"`) topbar button.
- **[QA-7 / P2 — Upload Robustness & Topbar Logo Sync]:** Added image MIME check, 15 MB pre-compression cap, `reader.onerror`, and `canvas.getContext('2d')` null check in `compressImageFile()`; synced `#topLogoPreview` live when `brandLogoUrl` is uploaded or edited.

### 3. `firestore.rules`
- **[QA-8 / P2 — Strict Write/Delete & Email Type Hardening]:** Updated `/siteContent/main` rule to require `request.auth.token.email is string`, case-insensitive `.lower()` allowlist check, `allow create, update:` with required top-level keys (`['brand', 'ventures', 'contact']`), and explicit `allow delete: if false;` to prevent accidental live document deletion.

### 4. Untouched Files Verified in Stage 4
- `firebase-config.js` — Verified byte-for-byte identical to original (`SHA-256: 27dc67d0304f9e186748820a7f64f5184728b46ce8c25859a1afae60b998d43e`).
- `index.html`, `style.css`, `site-data.json` — Independently audited in Stage 4; zero HTML5/CSS/JSON/anchor/ARIA defects found, preserved cleanly.
