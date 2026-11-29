# How to Update the Kids Club Website (No Coding Needed!)

Everything on the website—text, photos, videos, phone numbers, programs, and tracking IDs—is stored in **one file**: `site-content.json`, and all photos/videos live in the `media/` folder.

You never need to touch `index.html`, `styles.css`, or `app.js`.

---

## 1. Updating with Simple AI Prompts

Open this folder in Antigravity (or any AI assistant) and type plain-English requests like:

### Add New Photos
1. Copy your photos (`.jpg`, `.png`, or `.webp`) into the `media/` folder.
2. Ask the AI:
   > *"Add `media/annual-day-1.jpg` and `media/annual-day-2.jpg` to the gallery in `site-content.json` under the category 'Events' with a nice title and caption."*

### Add a Video
1. Either drop an `.mp4` video into `media/` (keep it under ~20 MB for fast loading), **or** upload it to YouTube and copy the link.
2. Ask the AI:
   > *"Add `media/diwali-dance.mp4` as a video in the gallery in `site-content.json` titled 'Diwali Celebration 2026'."*
   *(Or paste a YouTube link: "Add this YouTube video `https://youtu.be/...` to the gallery.")*

### Change Text, Banner, or Contact Info
Ask the AI:
> *"Update the announcement banner in `site-content.json` to say 'Summer Camp Registrations Open!'."*
> *"Update the phone number to ... and add a new parent testimonial from ..."*

### Add Your Meta Pixel & Google Tag
Ask the AI:
> *"Set `metaPixelId` to `YOUR_PIXEL_ID` and `googleTagId` to `YOUR_TAG_ID` in `site-content.json`."*

---

## 2. Publishing Updates to Cloudflare Pages

1. Go to your **Cloudflare Dashboard → Workers & Pages → your Kids Club project**.
2. If connected to GitHub: commit & push your changes—Cloudflare updates the live site automatically in ~30 seconds.
3. If using Direct Upload: drag and drop the `kids-club-website` folder into Cloudflare Pages to publish.

---

## 3. Why This Website Stays Safe
- **No WordPress, PHP, or database:** Hackers cannot inject spam links or malware into a database that doesn't exist.
- **Strict Security Headers (`_headers`):** Blocks unauthorized third-party scripts from running on your site, keeping your Google Business Profile and ad accounts clean.
