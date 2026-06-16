# Thanda Mail — Frontend Client

This is the React frontend for the Thanda Mail application. It provides the user interface for managing templates, configuring SMTP profiles, and executing cold email campaigns with live real-time tracking.

## Technology Stack

- **Framework:** React 19
- **Build Tool:** Vite
- **Styling:** Tailwind CSS (v4)
- **Routing:** React Router DOM
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **CSV Parsing:** PapaParse

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- The Thanda Mail [Express backend](../server/) must be running locally to handle API requests.

### Installation

1. Install the dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5173`.

## Architecture Overview

The frontend is structured to be lightweight, modular, and performant:

- `src/pages/`: Contains the main route views (`Overview`, `CampaignBuilder`, `History`, `Settings`, `Results`, `Guide`).
- `src/components/`: Contains reusable UI components like the `Sidebar`.
- `src/lib/`: Contains utility configurations, such as the global `api.js` Axios instance.

### Communication with the Backend

By default, the React app expects the Express backend to be running on `http://localhost:5000`. 
All standard API calls (fetching templates, saving profiles) are orchestrated through the `api.js` Axios instance. 

For live campaign updates (live logging and progress tracking), the frontend uses native **Server-Sent Events (SSE)** connecting to the backend's stream endpoints.

## Building for Production

To build the application for production:

```bash
npm run build
```

This will generate optimized static assets in the `dist` directory. You can preview the production build locally using:

```bash
npm run preview
```
