# NCR Realty — Real Estate Brokerage Platform

Premium Delhi NCR property marketplace + broker CRM. Customers browse and enquire; every enquiry lands in
your admin dashboard; you stay the mediator between buyers, builders and owners.

**Stack:** Next.js 16 (React 19, Node.js server) · Tailwind CSS · Framer Motion · MongoDB (Mongoose) ·
JWT auth (httpOnly cookie, hashed passwords, 4 roles) · Cloudinary · SMTP email · WhatsApp click-to-chat.

## Run locally

```bash
npm install
cp .env.example .env.local      # fill what you need; everything is optional locally
npm run dev                     # http://localhost:3000
```

With no `MONGODB_URI` the app uses a file store in `.data/` (demo only). Set `MONGODB_URI` for real use.

First admin login (until you set `ADMIN_EMAIL` / `ADMIN_PASSWORD` before first start):
`admin@sentinelrealty.in` / `Admin@12345` — **change it in Admin → Settings immediately.**

## Go live

1. Create a MongoDB Atlas cluster, a Cloudinary account and an SMTP mailbox (Gmail app password works).
2. Set the variables from `.env.example` on your host (Vercel, Railway, a VPS…). `JWT_SECRET` is **required** in production.
3. `npm run build && npm start` (or deploy to Vercel). The admin account is created from `ADMIN_*` on first start.
4. In **Admin → Settings** set your brand name, phone, WhatsApp number, email, address, map and switch on
   *Email notifications*. Turn off *Demo mode* once real inventory is in.
5. Delete or edit the 18 demo properties, demo builders and demo leads from the admin dashboard.

## What's where

| Need | Where |
|---|---|
| Add / edit / approve listings, mark verified & featured | Admin → Properties |
| Owner & builder-floor submissions (pending until approved) | `/list-your-property` → Admin → Properties (filter *Pending*) |
| Enquiries, status pipeline, notes, follow-ups, commission | Admin → Leads |
| Site visits | Admin → Site visits |
| Developer profiles + builder project approvals | Admin → Builders |
| Owner / landlord / builder contacts (never public) | Admin → Contacts |
| Brand, phone, WhatsApp, email, map | Admin → Settings |
| Roles | admin · owner · customer · builder (builders submit projects at `/account/projects`) |

**Revenue:** the dashboard's *Commission this month* adds up the commission you enter on leads marked *Converted*.

## Business rules enforced in code

- Unapproved listings are never public; owner/builder submissions start as *pending*.
- Owner/submitter name and phone are stripped from every public page and API response.
- Developer profiles carry a "not a partnership" note unless you edit it; nothing claims authorisation.
- Sample data is demo data — replace it before launch.
- Forms are rate-limited and have a honeypot; `/admin` and `/account` need a session.

## Notes

- Without Cloudinary, photos are saved to `.data/uploads` (fine for one server; use Cloudinary on Vercel/serverless).
- Photo URLs from other hosts need the host in `IMAGE_HOSTS`.
- Google Maps uses the keyless embed; set a precise latitude/longitude per property.
