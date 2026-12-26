# Launch check: branch.nu redesign 2027

Checked on 25 December 2026, on branch `redesign-2027`, before going live.
Result per point: pass, fail (with the fix) or n/a (with why). Points marked
**live** can only be confirmed on the live domain and must be checked by the
team right after deploy.

| # | Point | Result |
|---|---|---|
| 1 | Privacy policy | Pass. Linked in the footer of every page (NL and EN). Updated for the new appointment form (phone, topic) and the free website sign-up, which was missing before. |
| 2 | Terms and conditions | Pass. Linked in every footer. Article 11 now describes the partnership per conversion; new article 12 says the Google Ads budget is paid directly to Google and nothing is guaranteed. |
| 3 | No secrets in the front-end | Pass. New pages hold no keys. Full git history scanned for common key, password and database patterns: none found. `.env` is in `.gitignore`. `.DS_Store` files removed from the repo. |
| 4 | HTTPS forced | Pass in code (server redirects to `APP_BASE_URL`, HSTS on secure requests). **Live:** confirm http and non-www redirect to https://www.branch.nu. |
| 5 | Cookie consent | Pass. Existing `consent.js` on every page: Google Analytics loads only after "Accepteren" (tested), refusing is one click, "Cookie-instellingen" in every footer reopens it. Font and images are self-hosted; no other third parties. |
| 6 | Meta title and description | Pass. Unique on all 16 pages; titles 30 to 62 characters, descriptions 110 to 160. |
| 7 | OG image | Pass. `img/og.jpg`, 1200×630, plus og:title, og:description and og:url on every page. |
| 8 | Favicon set | Pass. `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` (180 px). |
| 9 | Sitemap and robots.txt | Pass. `sitemap.xml` lists all NL and EN pages with hreflang alternates, plus the legal pages and the Okuré case. `robots.txt` points to it and keeps /portal, /admin and /onboarding out. 404 pages are noindex. |
| 10 | Alt text | Pass. Every image has alt text; decorative SVGs are aria-hidden. |
| 11 | Compressed images | Pass. WebP and JPG, all under 300 KB, width and height set, lazy-loaded below the fold. |
| 12 | Speed | Pass. Lighthouse mobile: home 100 (NL and EN), free website 100, pricing 100; LCP 1.2 to 1.7 s, layout shift 0. **Live:** text compression and cache headers are server settings (see notes). |
| 13 | Colour contrast | Pass. axe (WCAG 2 A and AA) finds no problems on any page. |
| 14 | Responsive | Pass. Tested at 1440, 1100, 390 and 320 wide: no sideways scroll, every link and button at least 44 px, inputs 16 px. |
| 15 | Custom 404 page | Pass. `404.html` and `en/404.html`, served with a real 404 status by the new catch-all in `backend/server.js` (tested). |
| 16 | Broken links | Pass for internal links and anchors on all pages (scripted). Old URLs redirect with 301: about → over-ons, projects → werk, contact → afspraak (tested). **Live:** check the external links (Trustpilot, primecutsnl.com, freshfadezstudios.nl, wa.me). |
| 17 | Form validation | Pass. Both forms check in the browser with an error under each field, and post to the existing `/api/contact` and `/api/free-site` with exactly the fields the server validates (tested against the server's rules). **Live:** send one real test request through each form and confirm the email and the portal entry arrive. |
| 18 | Spam and abuse protection | Pass. Honeypot field on both forms (the server already honours it for free-site); rate limiting already on both endpoints. |
| 19 | Analytics | Pass. First-party `analytics.js` on every page. Both forms send `form_submit` with "verzonden" after a real send, and calls, WhatsApp and email clicks are tracked, so they count as leads in the portal (tested). The portal's page names include the new pages. |
| 20 | Clear, consistent CTAs | Pass. One main action everywhere ("Plan een afspraak" / "Book a meeting"), visible on the first phone screen, with a fixed call and book bar on phones. |

## Notes for the developers

- Turn on gzip or brotli compression and long cache headers for `img/`,
  `style.css`, `site.js` and the font, for example with the `compression`
  package and `express.static(..., { maxAge })` for those paths only.
- The legal pages and `projecten-okure.html` still use the old design; their
  links now point to the new pages. Restyling them is a follow-up.
- `backend/services/emailService.js` mentions `frontend/contact.html` in a
  comment only; nothing else uses the removed pages.
- Update `Laatst bijgewerkt` in terms and privacy to the real go-live date.
