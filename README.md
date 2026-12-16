# Kids Club — Preschool & Daycare Website

A secure, fast, zero-backend one-page website for **Kids Club** (a preschool and daycare in Old Panvel, Maharashtra), built to replace a compromised agency-made site and allow non-technical staff to manage updates via simple AI prompts.

**Live Site:** [https://kidsclubedu.in/](https://kidsclubedu.in/)

---

## Business Problem & Solution

Kids Club's previous externally built website was flagged as suspicious by Google Business, blocking Google Ads landing-page traffic and contributing to a Google account ban.

To fix the root cause instead of patching a fragile CMS:

- **Eliminated the attack surface:** Rebuilt as a 100% static site (HTML, CSS, vanilla JS) with no WordPress, PHP, database, plugins, or admin login panel.
- **Locked down third-party scripts:** Configured strict Cloudflare Pages HTTP security headers (`_headers`) including `Content-Security-Policy`, `HSTS`, `X-Frame-Options: DENY`, and `X-Content-Type-Options: nosniff`.
- **Decoupled content from code:** Moved all editable copy, programs, testimonials, FAQs, contact details, feature flags, and tracking IDs into a single `site-content.json` file (paired with a `media/` folder and `HOW_TO_UPDATE.md`) so the founder and teachers can request changes in plain English using an AI assistant without touching code.
- **Preserved ad measurement safely:** Integrated config-driven Meta Pixel and Google Tag (Google Ads) conversion tracking with a clear Privacy Policy modal disclosing analytics and inquiry handling.

---

## Key Features

- **Schema-driven single-file CMS (`site-content.json`):** Controls hero messaging, announcement banner, 5 programs (Play Group, Nursery, Jr. Kg, Sr. Kg., Daycare), about/philosophy pillars, team overview, parent video reviews, FAQs, contact/map info, feature toggles (`gallery.enabled`), and analytics IDs.
- **AI-prompt maintenance workflow (`HOW_TO_UPDATE.md`):** Documents copy-paste plain-English prompts for non-technical staff to update text, add media, or toggle sections before deploying via GitHub → Cloudflare Pages.
- **Safe DOM rendering (`app.js`):** Renders dynamic content from `site-content.json` using `textContent` and DOM element builders (`createElement`), avoiding HTML string interpolation.
- **Zero-database lead capture:** Admissions inquiry form validates inputs client-side and opens a pre-filled **WhatsApp** (`wa.me`) or **Email** (`mailto:`) message directly—no parent or student PII is stored on the site.
- **Config-driven analytics & conversion tracking:** Dynamically loads **Meta Pixel** and **Google Tag** only when valid IDs are configured in `site-content.json`, tracking `PageView`, `Lead` (WhatsApp/email inquiries), and `Contact` (phone/email clicks).
- **Video testimonial cards & lightbox:** Responsive parent review cards supporting YouTube Shorts thumbnails and in-page playback via `youtube-nocookie.com` (plus local MP4 support), alongside a toggleable photo/video gallery (currently hidden via `gallery.enabled: false`).
- **SEO & social sharing:** Includes Open Graph tags, Twitter Card metadata, canonical URL, `robots.txt`, `sitemap.xml`, and a Privacy Policy modal.

> **Note:** There is no runtime AI model or backend chatbot embedded in the live website. AI was used to build the site and generate placeholder imagery, and the repository is structured so non-technical staff can safely update content via AI prompts.

---

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+) — no frameworks, no bundler, zero runtime npm dependencies
- **Content Layer:** JSON (`site-content.json`) + static assets (`media/`)
- **Hosting & Security:** Cloudflare Pages with custom `_headers` (strict CSP, HSTS, framing & MIME protections)
- **Integrations:** Meta Pixel, Google Tag (Google Ads), YouTube (`youtube-nocookie.com`), Google Maps embed, WhatsApp deep links (`wa.me`), Google Fonts (`Fredoka`, `Plus Jakarta Sans`)

---

## Architecture & Folder Structure

```text
kids-club-website/
├── index.html          # Semantic one-page markup, Open Graph/canonical tags, modals
├── styles.css          # Responsive design system, brand-inspired palette & layout
├── app.js              # Safe JSON hydration, lightbox, form routing, analytics loader
├── site-content.json   # Single source of truth for copy, media paths, flags & tag IDs
├── _headers            # Cloudflare Pages security headers & strict CSP policy
├── robots.txt          # Crawler directives and sitemap reference
├── sitemap.xml         # XML sitemap for https://kidsclubedu.in/
├── HOW_TO_UPDATE.md    # Plain-English AI-prompt update guide for school staff
├── README.md           # Project documentation
└── media/
    ├── logo.png                # Kids Club wordmark logo
    ├── mascot.png              # Avi (lion cub) mascot illustration
    ├── hero-indian-kids.jpg    # Active hero image (AI-generated with uniform)
    └── gallery-*.jpg           # Placeholder images (hidden while gallery.enabled is false)
```

---

## Local Setup

Because `app.js` loads `site-content.json` via `fetch()`, serve the folder over HTTP instead of opening `index.html` via `file://`:

```bash
# Python 3 (macOS / Linux)
python3 -m http.server 8080

# Python Launcher (Windows)
py -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

### Deployment

Connect this repository to **Cloudflare Pages** with:
- **Build command:** *(leave blank)*
- **Build output directory:** `/`

Every push to `main` automatically deploys the updated static site and applies `_headers`.

---

## Built By

**Krish Dedhia** ([GitHub: @krishdedhia05-dev](https://github.com/krishdedhia05-dev)) — architected, directed, and shipped for Kids Club (Old Panvel) using **Google Antigravity** (AI coding assistant and image generation).

- Defined the static, zero-backend security architecture to resolve Google Business/Ads compliance concerns.
- Directed the visual system, brand asset integration (wordmark, mascot, uniform hero imagery), section flow, and parent video review layout.
- Designed the `site-content.json` schema and `HOW_TO_UPDATE.md` workflow for prompt-based updates by non-technical staff.
- Integrated Meta Pixel, Google Tag, WhatsApp/email lead capture, exact Google Maps pin, Open Graph tags, `robots.txt`/`sitemap.xml`, Privacy Policy disclosures, and debugged CSP rules against Google Tag Assistant.
- Set up version control and Cloudflare Pages deployment to `https://kidsclubedu.in/`.
