# Cloudinary image manager

The password-protected admin page lets you paste a Cloudinary delivery URL for
each team member and advisor. It stores the URL mapping in this browser's local
storage; no database is used.

## Run locally

1. Use Node.js 18 or newer.
2. Set `ADMIN_PASSWORD` in the ignored `.env` file to your chosen password
   (at least 8 characters; use a longer random password for better security).
   `PORT` is optional and defaults to `8080`.
3. Stop any static server already using the port, then run `npm.cmd run serve`
   in PowerShell (`npm run serve` in a shell where the npm command is enabled).
4. Open `http://localhost:8080/admin.html` and sign in with the `.env`
   password.
5. Paste a secure Cloudinary image URL into a card and choose **Save URL**.
   **Use original** resets one image; **Restore all original photos** resets
   every image in this browser.

The Node server serves the site, protects the admin API, and forwards the
enquiry API to Google Sheets. A static server such as Python's `http.server`
does not support the admin login or enquiry API.

Use a URL in the form
`https://res.cloudinary.com/<cloud-name>/image/upload/...`. The Cloudinary
asset must be publicly accessible.

**Image changes are local to this browser and origin.** Other browsers,
devices, and visitors will not see them. To share changes with everyone, the
site would need a shared settings service or a code/config deployment. For a
Vercel deployment, configure `ADMIN_PASSWORD` in the project environment; the
local `.env` file is not deployed.

Do not commit `.env` to source control. Change the password before exposing
the admin endpoint to the public internet.
