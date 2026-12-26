# Vamana Training Academy — Setup

## Frontend preview in Visual Studio Code
1. Extract the ZIP.
2. Open the `vta_site` folder in VS Code.
3. Install the **Live Server** extension (or use another static local server).
4. Open `index.html` with Live Server.

The public site includes the supplied logo at `assets/vamana-logo.jpg`. Keep the folder structure unchanged.

## Cloudflare Pages
Deploy the contents of this `vta_site` folder as the Pages site root. Update the canonical URL in `index.html`, `robots.txt` and `sitemap.xml` after choosing the final domain.

## Enquiry API
The enquiry form posts to `/api/enquiries`. To save enquiries:
1. Create a Cloudflare D1 database.
2. Apply `worker/schema.sql` to create the enquiries and gallery tables.
3. Put the D1 database ID in `wrangler.toml`.
4. Deploy the Worker and route `/api/*` to it.

The form also provides WhatsApp and email alternatives. Gallery items are read from the D1 `gallery_items` table; the initial eight entries in `worker/schema.sql` use the bundled `assets/gallery-*.jpg` images.

## Notes
- This public website has no admin panel and no login page.
- No administration or login interface is included.
- Confirm the current CODE 95 / Part 2 route and eligibility with the relevant authority for the destination country before publishing detailed claims.
- Replace the sample Google Search Console verification token in `index.html` with your real token, or remove the tag.
