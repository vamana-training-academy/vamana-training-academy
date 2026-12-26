# Vamana Training Academy Website

A responsive, multi-section public website for Vamana Training Academy. Includes the supplied academy logo, Home, About Us, Programs, Gallery and Contact sections, a persistent Enquire Now action, and a public enquiry form.

## Open in VS Code
1. Extract this ZIP.
2. Open the `vta_site` folder in Visual Studio Code.
3. Use the **Live Server** extension to preview `index.html`, or deploy the folder to Cloudflare Pages.
4. The public enquiry database endpoint uses the Cloudflare Worker in `worker/index.js`; see `SETUP.md`.

No admin panel or login page is included.


## Programme terminology note
The programme page uses **PÁV II** (Hungarian Category II fitness-to-drive assessment), not “Code 95 Part 2”.
PÁV II is a separate Hungarian aptitude assessment and is not a component of EU Code 95. Its applicability depends on the driving activity and the competent authority. See the official KAV assessment information: https://vizsgakozpont.hu/pav/assessment-of-fitness-to-drive

## Backend and database
The public information pages do not require a backend. The optional enquiry-saving feature uses the included Cloudflare Worker and a Cloudflare D1 database. If you only want enquiries to arrive through WhatsApp or email, you can keep those direct contact options and omit D1 storage.
