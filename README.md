# Slanup_Task

A small React + Express app for creating and listing events. The project is split into two folders: `Client` (Vite + React + TypeScript) and `Server` (Node + Express). This README explains how to run the project, environment variables, and a few implementation notes.

---

## Quick start (development)

Prerequisites:
- Node.js (v18+ recommended)
- npm

Start the server and the client in separate terminals:

Server
```bash
cd /path/to/Slanup_Task/Server
npm install
npm run dev
```

Client
```bash
cd /path/to/Slanup_Task/Client
npm install
npm run dev
```

- The client dev server (Vite) typically runs on `http://localhost:5173`.
- The server listens on `http://localhost:3000` by default.

---

## Environment variables

Server (.env)
```
PORT=3000
CLIENT_ORIGIN=http://localhost:5173
```
- The server reads `.env` via `dotenv` in development. `CLIENT_ORIGIN` is used to set CORS headers.

Client (`Client/.env`)
```
VITE_API_BASE=http://localhost:3000/api/events
```
- Vite exposes `VITE_` prefixed variables to the client app. `VITE_API_BASE` is used as the base URL for API calls.

After changing `.env` files, restart the relevant dev server (Vite or Node) to pick up changes.

---

## API

Base: `http://localhost:3000/api/events`

- GET `/api/events` - list events. Supports `?q=search` which matches title OR location (case-insensitive).
- GET `/api/events/:id` - fetch a single event by id.
- POST `/api/events` - create an event. Example payload:

```json
{
  "title": "My Event",
  "description": "Details",
  "location": "Remote",
  "date": "2025-11-15T00:00:00.000Z",
  "maxParticipants": 20,
  "currentParticipants": 0,
  "latitude": 37.422,
  "longitude": -122.084
}
```

Notes:
- The server validates the payload and returns `400` with an `errors` array when validation fails.
- The server prevents creating events with dates in the past (today is allowed).
- IDs on the server are UUID strings.

---

## Notable features implemented

- Client & server separation (React front-end + Express backend).
- Search: server-side `q` parameter matches title OR location.
- Distance calculation: events may include `latitude`/`longitude`. The client can request the user's geolocation and compute distance (Haversine) to each event.
- Toast/notification system: lightweight `ToastProvider` and `useToast` hook; used in the form to show success/error messages.
- Validation: client- and server-side validation for required fields and preventing past dates.
- Basic responsive CSS for small screens.

---

## UI notes

- Create Event form is in the client (`Client/src/components/EventForm.tsx`). It accepts optional latitude/longitude (manual entry). You can add a feature to auto-fill coordinates using the browser geolocation API or add a map picker.
- Event list (`Client/src/components/EventList.tsx`) shows events, participants, and distance (if available and if the user grants geolocation permission).

---

## Troubleshooting

- If you see CORS errors, verify `Server/.env` has `CLIENT_ORIGIN` set to your client URL and the server was restarted.
- If the client cannot reach the API, check `Client/.env` `VITE_API_BASE` value and restart Vite.
- If create event returns a 400, inspect the response JSON — the client now surfaces server validation messages under the form and via toast notifications.
- When running in development the Vite server must be restarted after `.env` changes.

---

## Next improvements (suggestions)

- Add geocoding to convert `location` text into coordinates automatically (requires a third-party service and API key).
- Add join/leave endpoints to safely increment/decrement `currentParticipants` on the server rather than allowing arbitrary client-provided values.
- Add automated tests for server validation and client components.
- Add a small README or `.env.example` files inside `Client/` and `Server/` to document required env vars.

---

If you want, I can add `.env.example` files and a short note showing the minimal variables required for each environment. Want me to add those now?
