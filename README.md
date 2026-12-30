# RogeAchi

Medicine directory, doctor prescription portal (with QR), admin console and pharmacy dashboard.
Built with Next.js 14, Ant Design and Redux Toolkit Query.

## Run

```bash
cp .env.example .env   # keep your existing .env if you have one
npm install
npm run dev
```

## Routes

| Route | Who | Purpose |
|---|---|---|
| `/`, `/medicines`, `/scan` | public | catalog and photo (OCR) search |
| `/prescription` | doctor | write, save, scan and manage prescriptions |
| `/prescription/:id` | doctor, admin | opened by the QR code (login required) |
| `/admin` | admin | overview, catalog, prescriptions, users |
| `/dashboard` | public | pharmacy inventory and invoices (stored in this browser) |

## Before going live

- Set `NEXT_PUBLIC_SITE_URL` to the real HTTPS address, then build. QR codes use it.
- Add that address to Google OAuth "Authorized JavaScript origins" and to the backend CORS list.
- Serve over HTTPS (needed for camera and location).
- The backend must enforce that a doctor can only read or delete their own prescriptions.
- OCR downloads its engine and English language data from a CDN on first use.

## Not connected yet

- User delete (no endpoint).
- Patient gender is not part of the create-prescription API, so saved prescriptions do not show it.
