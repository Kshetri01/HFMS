# NepStay

NepStay is a hostel-finding and management prototype for students, hostel owners, and administrators in Kathmandu and Lalitpur.

Students can browse and compare hostel listings, then send booking inquiries. Owners can manage listings and respond to requests, while administrators can review listings and reports.

## Getting started

Install Node.js 20.19 or newer. From the project directory, install the dependencies and start the development server:

```bash
npm install --legacy-peer-deps
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The `--legacy-peer-deps` option is needed for the current dependency versions.

## Optional integrations

The app runs without API keys. To enable the Gemini assistant or the interactive Google Map, create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

Keep your keys out of Git. The repository's `.gitignore` excludes environment files; for a deployed app, configure the keys through your hosting provider.

## Checks

```bash
npm run lint
npm run build
```

## Project status

This is a prototype. Hostel listings use sample data, and changes made in the app are held in memory, so they won't persist after a reload.
