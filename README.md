# LogiFlow

**LogiFlow** is a full-stack logistics and workflow web application with a Node.js backend and a React + Vite frontend.

## How It Works

LogiFlow is split into a backend service and a React web client:

- **Backend Server (`Backend/server.js`):** Initializes the backend application, loads environment settings from `.env`, and exposes API routes/endpoints for the frontend.
- **Database Layer (`Backend/db.js`):** Handles database connection and data persistence.
- **Simulation Engine (`Backend/simulator.js`):** Generates or simulates live logistics/workflow activity or telemetry data.
- **Frontend Client (`Frontend/logiflow-frontend/src/App.jsx` & `src/main.jsx`):** Renders the user interface in React (bundled with Vite), styles views via `App.css` and `index.css`, and displays visual assets from `src/assets/` and `public/`.

## Project Structure

- `Backend/`
  - `server.js` — Backend server entry point and API routes
  - `db.js` — Database configuration and connection
  - `simulator.js` — Data/workflow simulation logic
  - `.env` — Local environment variables (keep secrets out of Git)
  - `package.json` — Backend dependencies and scripts
- `Frontend/logiflow-frontend/`
  - `src/App.jsx` — Main React application component
  - `src/main.jsx` — React entry point
  - `src/App.css` & `src/index.css` — Stylesheets
  - `src/assets/` & `public/` — Images (`hero.png`), SVGs, and icons
  - `package.json` — Frontend dependencies and Vite scripts

## Getting Started

### Prerequisites

- **Node.js** and **npm**
- **Git**

