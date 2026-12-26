# Vamana Training Academy — Cloudflare setup

The site remains plain HTML, CSS and JavaScript. Cloudflare Workers serves the files in `public/`; a Worker handles only enquiry writes, and Cloudflare D1 is the only database. Gallery photographs remain local files in `public/assets/`.

## 1. Configure Cloudflare D1

1. In the Cloudflare dashboard, create a D1 database named `vamana-academy-enquiries`.
2. Copy its database ID into `database_id` in the root `wrangler.toml`, replacing `REPLACE_WITH_D1_DATABASE_ID`.
3. Install Node.js LTS if it is not already available, then authenticate Wrangler with `npx wrangler login`.
4. For a new database, initialize the schema:

   ```powershell
   npx wrangler d1 execute vamana-academy-enquiries --remote --file=worker/schema.sql
   ```

   The schema creates the enquiries table and indexes. It does not create gallery or customer-read APIs.

### Existing D1 database

If the database already has the older `enquiries` table (`created_at`, `name`, `phone`, `email`, `program`, `message`, and `status`), preserve its existing rows and run this one-time migration instead of applying the fresh schema:

```powershell
npx wrangler d1 execute vamana-academy-enquiries --remote --file=worker/migrations/0001_add_enquiry_metadata.sql
```

The migration adds nullable metadata columns for existing rows; new enquiries receive all required metadata. Do not run this migration more than once. If unsure which schema is present, inspect it first with `PRAGMA table_info(enquiries);` in the D1 dashboard.

## 2. Test locally

From the project root, initialize the local D1 database and start the Worker:

```powershell
npx wrangler d1 execute vamana-academy-enquiries --local --file=worker/schema.sql
npx wrangler dev
```

Open the local address Wrangler prints (normally `http://localhost:8787`). Submit the contact form through either existing button. The enquiry is written to local D1 before WhatsApp or Gmail opens. Review the prefilled draft and choose Send yourself; opening the app is not treated as message delivery. Live Server alone can preview the static page but cannot exercise the Worker/D1 submission API.

To inspect local test rows:

```powershell
npx wrangler d1 execute vamana-academy-enquiries --local --command="SELECT enquiry_id, submitted_at, name, age, phone, email, program, submission_channel, status FROM enquiries ORDER BY id DESC LIMIT 20;"
```

## 3. Push changes to GitHub

Review the changes, then use your normal branch and review process. For example:

```powershell
git add public worker wrangler.toml README.md SETUP.md
git commit -m "Configure Cloudflare Worker and D1"
git push origin <your-branch>
```

No changes are pushed automatically by this setup.

## 4. Deploy the Worker and static site

After confirming the database ID and schema:

```powershell
npx wrangler deploy
```

The Worker config points static assets at `./public`, routes `/api/*` through the Worker first, and binds D1 as `DB`. There is no separate Cloudflare Pages build directory or build step.

## 5. Connect the existing custom domain

In Cloudflare, open **Workers & Pages**, select `vamana-training-academy`, then use **Settings → Domains & Routes → Add Custom Domain** to attach `vamanatrainingacademy.com` (and `www` only if desired). Confirm the existing domain and DNS setup before accepting any changes; do not remove or replace existing records without approval. The site canonical URL, `robots.txt` and `sitemap.xml` use `https://vamanatrainingacademy.com/`.

## 6. View saved enquiries

Use the Cloudflare dashboard's D1 console, or run:

```powershell
npx wrangler d1 execute vamana-academy-enquiries --remote --command="SELECT enquiry_id, submitted_at, name, age, phone, email, program, submission_channel, status FROM enquiries ORDER BY id DESC LIMIT 50;"
```

Enquiries are not exposed through a public read endpoint. `submission_channel` records whether WhatsApp or email was selected; `status` remains `new` and does not indicate delivery. The browser must still have the customer send the prefilled WhatsApp message or Gmail draft manually.

## Form behavior and limits

- The existing form fields, labels, required/optional status, program options, client-side validation, buttons, and WhatsApp/Gmail message template are retained.
- The generated enquiry ID and ISO submission timestamp are saved in D1 and used to render the date and time in the existing message format.
- Repeated requests with the same enquiry ID do not create duplicate rows.
- The Worker checks required values, optional email/age values, allowed programs, submission channel, request origin and the existing hidden honeypot field.
- Only D1 is used for database storage. Gallery images continue to load from the local `public/assets/` directory.
- This configuration uses Workers and D1 without a paid add-on or other hosted service. Each form submission uses one D1 write and a confirmation read; check Cloudflare's current free-plan quotas as they can change.
- No paid services, DNS changes, database creation, deployment, or GitHub push are performed as part of the code changes.
