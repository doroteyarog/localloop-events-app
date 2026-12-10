# LocalLoop — Multi-Device Community Events & Meetups Hub

A responsive Single Page Application (SPA) built with **React (Vite)** and **Express.js**, designed for the **Web Dev II (CCO5104-20P) Multi-Device Application** assessment.

---

## What Makes LocalLoop Unique

### Responsive Multi-Device Experience (React)
- **Phone (`< 768px`):** Sticky search header, horizontally scrollable category chips, single-column rich event cards, floating bottom tab bar (`Explore`, `Saved`, `Host`, `Stats`), and bottom-sheet modals.
- **Tablet (`768px – 1023px`):** Top navigation bar, 2-column event grid, horizontal hero banner, and right slide-over event detail drawer.
- **Desktop (`>= 1024px`):** Full 3-column responsive card grid, single-row filter ribbon, live community insights dashboard, and keyboard-accessible slide-over drawer.
- **Theme & Bookmarks:** Automatic OS light/dark theme detection (`prefers-color-scheme`) with manual override, plus persistent event bookmarking stored in `localStorage`.

### Dynamic Back-End Features (Express.js)
- **Live RSVP & Seat Capacity Engine (`POST /api/events/:id/rsvp`):** Attendees can join or cancel their RSVP by name. The server enforces live seat capacity and returns `409 Conflict` when an event is full.
- **Host New Events (`POST /api/events`):** Server-validated event creation with selectable gradient banner themes.
- **Event Q&A Thread (`POST /api/events/:id/questions`):** Attendees can post questions directly to any event.
- **Live Community Insights (`GET /api/insights`):** Dynamically calculates total events, total RSVPs, average seat fill rate, online vs in-person split, and the most popular meetup.
- **Persistent JSON Storage:** Auto-creates `server/storage/events-db.json` from `server/storage/seed-events.json` on first launch.

---

## Project Folder Structure

```text
localloop-events-app/
├── .gitignore
├── package.json
├── README.md
├── server/                       # Express.js REST API (port 5050)
│   ├── package.json
│   ├── server.js                 # Express entry point + /api/insights
│   ├── routes/
│   │   └── events.js             # Events CRUD, RSVP capacity & Q&A endpoints
│   └── storage/
│       ├── database.js           # Persistent JSON file storage helper
│       └── seed-events.json      # Pre-loaded sample events
└── client/                       # React + Vite SPA (port 5174)
    ├── package.json
    ├── vite.config.js            # Proxies /api -> http://localhost:5050
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── services/eventsApi.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── MobileTabBar.jsx
        │   ├── FilterRibbon.jsx
        │   ├── EventCard.jsx
        │   ├── EventDrawer.jsx
        │   ├── HostEventModal.jsx
        │   └── InsightsPanel.jsx
        └── styles/theme.css
```

---

## Prerequisites

- **Node.js** `v18+` (`node -v`)
- **npm** (`npm -v`)

---

## Step-by-Step Setup & Run Guide

### 1. Open Project Directory
Extract the ZIP file and navigate into the root folder:

```bash
cd localloop-events-app
```

### 2. Install All Dependencies
Install root, Express server, and React client dependencies in one command:

```bash
npm run setup
```

### 3. Run in Development Mode
Start both the Express API (`http://localhost:5050`) and React Vite app (`http://localhost:5174`) together:

```bash
npm run dev
```

Open **`http://localhost:5174`** in your browser.

### 4. Run in Production Mode (Single Port)
Build the React app and serve both frontend and API directly from Express:

```bash
npm run build
npm start
```

Open **`http://localhost:5050`** in your browser.

---

## API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check Express server status |
| `GET` | `/api/insights` | Live community stats (RSVPs, fill rate, trending event) |
| `GET` | `/api/events` | List events (`?category=`, `?mode=`, `?search=`, `?sort=`) |
| `GET` | `/api/events/:id` | Get full details of a single event |
| `POST` | `/api/events` | Publish a new event (server-validated) |
| `POST` | `/api/events/:id/rsvp` | Join or cancel RSVP with live capacity check |
| `POST` | `/api/events/:id/questions` | Post a question in the event Q&A |
| `DELETE` | `/api/events/:id` | Delete an event |

---

## Testing Across Devices

1. Open `http://localhost:5174` in Chrome/Edge/Firefox.
2. Open DevTools (`F12`) and toggle Device Toolbar (`Ctrl+Shift+M`).
3. Verify:
   - **Mobile (`390 × 844`):** Bottom tab bar, scrollable category pills, single-column cards, bottom-sheet Host modal.
   - **Tablet (`820 × 1180`):** 2-column event grid, top navbar, slide-over event detail drawer.
   - **Desktop (`1280 × 800`+):** 3-column grid, full filter ribbon, and live Community Stats view.

---

## Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial commit: LocalLoop multi-device React and Express app"
git branch -M main
git remote add origin <YOUR-GITHUB-REPO-URL>
git push -u origin main
```
