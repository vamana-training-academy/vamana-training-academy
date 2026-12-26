# Vamana Training Academy Website

A responsive, multi-section public website for Vamana Training Academy. Includes the supplied academy logo, Home, About Us, Programs, Gallery and Contact sections, a persistent Enquire Now action, and a public enquiry form.

## Open in VS Code
1. Extract this ZIP.
2. Open the `vta_site` folder in Visual Studio Code.
3. Use the **Live Server** extension to preview `public/index.html`, or use Wrangler to run the Cloudflare Worker locally.
4. The public site is served from `public/`; the enquiry API and D1 schema are in `worker/`. See `SETUP.md` for deployment.

No admin panel or login page is included.


## Programme terminology note
The programme page uses **PÁV II** (Hungarian Category II fitness-to-drive assessment), not “Code 95 Part 2”.
PÁV II is a separate Hungarian aptitude assessment and is not a component of EU Code 95. Its applicability depends on the driving activity and the competent authority. See the official KAV assessment information: https://vizsgakozpont.hu/pav/assessment-of-fitness-to-drive

## Backend and database
The enquiry form saves to Cloudflare D1 through the included Worker before opening the existing WhatsApp or Gmail draft. The customer still sends the message manually. Gallery images are served as local static assets.
