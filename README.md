# UNKNOWN® — Experimental Digital Universe

An experimental brutalist 3D web experience built with React, Vite, TypeScript, Tailwind CSS, Three.js, GSAP ScrollTrigger, Lenis, Framer Motion, and an Express + Firebase REST API.

## Quick Start

```bash
# 1. Install frontend dependencies
npm install

# 2. Install backend dependencies
npm --prefix server install

# 3. Configure environment variables
cp .env.example .env

# 4. Run frontend (http://localhost:5173)
npm run dev

# 5. Run backend API (http://localhost:4000)
npm run server:dev
```

## Features

- **Hero Experience**: Oversized typography (`YOU ARE NOT SUPPOSED TO BE HERE.`), lazy-loaded interactive Three.js obsidian monolith with electric lime wireframe, custom magnetic cursor, film grain, and glowing `ENTER` button.
- **Section A — The Void**: Interactive spatial 3D chamber with floating geometries reacting to mouse and touch.
- **Section B — Break The Scroll**: Horizontal scrolling experience powered by GSAP + ScrollTrigger with masked artwork and dynamic background color transitions.
- **Section C — Interactive Chaos**: GPU-friendly canvas particle explosion playground with cursor trails and proximity-reactive typography (reduced particle counts on mobile).
- **Section D — The Impossible Gallery**: Asymmetrical brutalist archive with distortion hover states and a cinematic fullscreen preview modal.
- **Section E — The Final Message**: `REALITY IS JUST AN INTERFACE.` with an interactive restart trigger.
- **Admin Console (`ADMIN` button)**: Privacy-conscious analytics telemetry, Gallery CMS (add/delete artwork), live Site Copy editor, and Contact Inbox.

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & Firebase connection status |
| `GET` | `/api/gallery` | Public | List gallery artifacts |
| `POST` | `/api/gallery` | Admin | Create new artifact |
| `DELETE` | `/api/gallery/:id` | Admin | Delete artifact |
| `GET` | `/api/content` | Public | Get dynamic site copy |
| `PUT` | `/api/content` | Admin | Update dynamic site copy |
| `POST` | `/api/analytics/event` | Public | Track anonymous interaction event |
| `GET` | `/api/analytics/summary` | Admin | Aggregated telemetry |
| `POST` | `/api/contact` | Public | Submit contact transmission |
| `GET` | `/api/contact` | Admin | Read contact inbox |
| `DELETE` | `/api/contact/:id` | Admin | Delete contact message |

## Vercel Deployment

1. Push the repository to GitHub.
2. Import into Vercel — `vercel.json` is preconfigured for Vite (`dist` output).
3. Add your `VITE_*` environment variables in Vercel Project Settings.
4. Deploy the Express server (`server/`) to Render, Railway, or Cloud Run and set `VITE_API_URL` to its public URL.
