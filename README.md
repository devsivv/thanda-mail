# THANDA MAIL

A lightweight, production-ready SMTP-powered cold email application built with a modern React stack and an Express backend.

## Architecture

- **Frontend**: React, Vite, Tailwind CSS, React Router, PapaParse for CSV parsing.
- **Backend**: Node.js, Express, Nodemailer, Supabase Postgres for data storage.
- **Delivery Engine**: Sequential Nodemailer execution connected to a standard SMTP server, providing real-time delivery statuses to the client via Server-Sent Events (SSE).

## Prerequisites

- Node.js v18+
- Supabase Project (Postgres Database)
- An SMTP server credentials (e.g., Gmail App Password, AWS SES, Mailgun, etc.)

## Setup Instructions

### 1. Database Setup (Supabase)

1. Create a new Supabase project.
2. Go to the SQL Editor in your Supabase dashboard.
3. Open `supabase/migrations/001_initial_schema.sql` and run the entire script to create the required tables.
4. Go to Project Settings -> API and get your `Project URL` and `anon key` (or `service_role key` if RLS is enabled, but this project expects RLS disabled for simplicity as requested).

### 2. Backend Setup

1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup

1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```

## Usage

1. Open the application in your browser (usually `http://localhost:5173`).
2. Go to the **Settings** page and configure your SMTP credentials. Click **Save Profile** and then **Test Connection** to ensure it works.
3. Go to the **Campaign Builder** page.
4. Enter a campaign name and upload a `.csv` file containing `name`, `email`, and `company` headers.
5. Craft your subject line and email body. You can use variables like `{{name}}`, `{{company}}`, and `{{email}}`.
6. Preview the email and click **Start Campaign**.
7. Watch the live activity feed to see real-time sending status!

## Deployment

### Frontend (Vercel / Netlify / Cloudflare Pages)

1. Set the root directory to `client`.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Environment variables: Point the frontend to your production backend URL by updating `client/src/lib/api.js` or using Vite environment variables (`VITE_API_URL`).

### Backend (Render / Railway / Fly.io)

1. Set the root directory to `server`.
2. Start command: `npm start`
3. Add the `SUPABASE_URL` and `SUPABASE_ANON_KEY` to the deployment platform's environment variables.
