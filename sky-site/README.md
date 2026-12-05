# Sky Industrial Park – website + admin panel

Edit photos, videos and text at **/admin.html** (no code needed).

## What is where
- `index.html`  the website (reads its content from the backend, falls back to defaults)
- `admin.html`  the admin panel
- `defaults.js` default text (used when nothing is saved yet)
- `functions/`  the backend (Cloudflare Pages Functions): content, login check, upload, media
- Data lives in Cloudflare **KV** (text) and **R2** (photos/videos).

## One-time setup (Cloudflare dashboard)
1. **R2** → Create bucket named `sky-media`.
2. **Workers & Pages → KV** → Create namespace `sky-content`. Copy its ID.
3. Put the KV ID into `wrangler.toml` (replace `PASTE_KV_NAMESPACE_ID_HERE`).
4. Deploy the folder. Functions need either Git or Wrangler (drag-and-drop upload may ignore the `functions` folder):
   - Git: push this folder to GitHub → Workers & Pages → Create → Pages → Connect to Git. Build command empty, output directory `/`.
   - Wrangler: `npx wrangler pages deploy . --project-name sky-industrial-park`
5. Pages project → **Settings → Bindings** (skip if `wrangler.toml` already lists them):
   KV namespace binding `CONTENT` → `sky-content`; R2 bucket binding `MEDIA` → `sky-media`.
6. Pages project → **Settings → Variables and Secrets** → add secret `ADMIN_PASSWORD` (choose a long password). Redeploy once.
7. Open `https://YOUR-SITE.pages.dev/admin.html`, login, edit, press **Save changes**, refresh the website.

## Notes
- Photos are shrunk to max 1800 px in your browser before upload. Video limit 95 MB (MP4 recommended).
- Plots: first 3 appear in the big slider, all appear in the highlighted row and the search list.
- Not set up yet = site still works with default text; admin login will say the backend is missing.
- Extra protection (optional): put `/admin.html` and `/api/*` behind Cloudflare Access.
- Local test: `npx wrangler pages dev .` then open /admin.html.

## What you can change in /admin.html
Contact & map, Hero banners, Search tabs, Quick tiles, Plots, Service boxes, Overview boxes, Infrastructure boxes,
About & main video, Video gallery (MP4 or YouTube link), Photo gallery, Headings & texts.
Every list lets you add, edit, reorder (arrows) and delete items. Press **Save changes** to publish.

## Everything is editable (A to Z)
Contact & map (incl. site title, logo text/image, favicon, 2 brand colours, WhatsApp message wording) · Hero banners · Search tabs · Quick tiles ·
Plots · Service boxes · Overview boxes · Infrastructure boxes · About & main video · Video gallery · Photo gallery · Top menu (dropdowns) ·
Side menu (☰) · Section tabs · Footer links · Plot tags · Show/Hide whole sections · All headings & texts (43 labels: buttons, hints, form texts, footer text...).
Link values: `#picks`, `#overview`, `#amenities`, `#gallery`, `#location`, `contact` (opens the form) or `whatsapp`.

## Advanced features
- **Find your plot** explorer: search, status filter, sort by area, Details window with photos (up to 4), area in Acre/Decimal/Katha/Sq ft, Share link (`#plot=Plot%20A`), Save (shortlist stored in the visitor's browser), Compare up to 3 plots.
  Fill "Area in square feet" in the admin for each plot to enable unit conversion, sorting and comparison.
- **Land area converter** (set "1 Katha = ? sq ft" in Contact & map).
- **Leads**: the enquiry form now saves to the backend (admin > Leads, with CSV download and delete). If the backend is unreachable it falls back to WhatsApp.
  Spam protection: hidden honeypot field + max 8 enquiries per IP per hour. No email notification yet (it needs an email service) – check the Leads tab regularly.
- **Brochure PDF** button (upload in Contact & map), back-to-top button, search-engine structured data (JSON-LD).
- Show/hide the explorer and converter under "Show / hide sections".
