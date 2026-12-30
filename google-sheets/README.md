# Google Sheets enquiry saving

The contact form can send each enquiry to a Google Sheet and then offers the
existing email and WhatsApp options. The Apps Script endpoint must be deployed
from the Google account that should own the sheet.

## Set up the sheet endpoint

1. Create a Google Sheet for contact enquiries.
2. In the sheet, open **Extensions → Apps Script**.
3. Replace the editor contents with `Code.gs` from this folder and save. The
   sheet ID is already configured in that file.
4. Choose **Deploy → New deployment → Web app**.
5. Set **Execute as** to your account and **Who has access** to **Anyone**,
   then deploy and authorize the script.
6. Copy the deployed web app URL (ending in `/exec`) into `APPS_SCRIPT_URL` in
   `api/submit-enquiry.js`.
7. Submit a test enquiry and check the `Enquiries` tab in the sheet.

The endpoint is public so the website can submit without requiring visitors to
sign in. The script validates field lengths and email format, ignores the
honeypot field, and neutralizes spreadsheet formulas in submitted values.
The website posts through its same-origin `/api/submit-enquiry` endpoint, which
checks the Apps Script JSON response before showing success. Deploy the site
with its Vercel API function enabled; the page will offer email and WhatsApp
links if delivery cannot be confirmed.
