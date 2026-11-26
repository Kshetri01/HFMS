# NepStay

NepStay is a hostel finder and management website for students, hostel owners, and admins in Kathmandu and Lalitpur.

Students can search listings, compare monthly prices, and send booking inquiries. Owners can update room availability and respond to inquiries. Admins can review hostel listings and complaints.

## Run it locally

Install Node.js 20.19 or newer, then run:

```bash
npm install --legacy-peer-deps
npm run dev
```

Open http://localhost:3000.

The install flag is needed because the current Vite and esbuild versions have a peer dependency conflict.

## Optional keys

Browsing works without API keys. Add a `.env.local` file in the project folder for AI chat and the interactive map:

```env
GEMINI_API_KEY=your_gemini_api_key
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

Don't commit `.env.local`; it is ignored by Git.

## Checks

```bash
npm run lint
npm run build
```

This is a prototype. Listings, accounts, bookings, and other changes use sample data in the app and aren't saved after a reload.
