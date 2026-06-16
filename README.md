<div align="center">
  <img src="client/public/thanda-mail-icon-yellow.svg" width="80" alt="Thanda Mail Logo">
  <h1>Thanda Mail</h1>
  <p><strong>A reliable, self-hosted, SMTP-powered cold email campaign manager.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/Supabase-181818?style=for-the-badge&logo=supabase&logoColor=3ECF8E" alt="Supabase" />
  </p>
</div>

<br />

## Table of Contents
- [Project Overview](#project-overview)
- [Why I Built This](#why-i-built-this)
- [Why The Project Is Not Deployed](#why-the-project-is-not-deployed)
  - [SMTP Hosting Limitations](#smtp-hosting-limitations)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Localhost Usage Guide](#localhost-usage-guide)
  - [Installation](#installation)
  - [Frontend Setup](#frontend-setup)
  - [Backend Setup](#backend-setup)
  - [Supabase Setup](#supabase-setup)
    - [Database Migration](#database-migration)
    - [Disable RLS](#disable-rls)
  - [Environment Variables](#environment-variables)
- [SMTP Guide](#smtp-guide)
  - [Gmail App Password Guide](#gmail-app-password-guide)
  - [Outlook SMTP](#outlook-smtp)
  - [Zoho SMTP](#zoho-smtp)
- [Campaign Setup](#campaign-setup)
  - [CSV Format](#csv-format)
  - [Variables](#variables)
- [Common Errors](#common-errors)
- [Security Notes](#security-notes)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## Project Overview

**Thanda Mail** is an enterprise-grade, SMTP-powered cold email outreach manager designed to run locally on your machine. It allows you to upload CSVs of prospects, personalize emails using variables, track delivery statuses in real time, and manage email templates securely. 

## Why I Built This

Built because cold email should not require OAuth approvals, expensive monthly subscriptions, or complicated cloud infrastructure. You bring your own SMTP credentials and data, and Thanda Mail handles the orchestration, sending, and real-time tracking entirely on your terms.

## Why The Project Is Not Deployed

If you attempt to deploy Thanda Mail to popular cloud providers (Vercel, Railway, Render, Netlify, Heroku), **it will likely fail to send emails**. 

This is not a bug in the application. **It is a strict hosting restriction.**

### SMTP Hosting Limitations

Most cloud hosting providers actively block outbound SMTP traffic on ports **465** and **587** to prevent their IP addresses from being used for spam. 
- When the backend attempts to connect to Gmail, Outlook, or Zoho via SMTP, the hosting provider silently drops the connection.
- You will encounter `ETIMEDOUT` or `Connection Refused` errors.

**Because of this, Thanda Mail is intentionally recommended for localhost usage.** Your personal ISP rarely blocks standard authenticated outbound SMTP connections, making your local machine the perfect environment for reliable campaign delivery.

---

## Features

- **Bring Your Own SMTP:** Connect to Gmail, Outlook, Zoho, or any custom SMTP server.
- **CSV Driven:** Upload a `.csv` file containing your recipient list and dynamic variables.
- **Personalized Outreach:** Inject `{{variables}}` directly into your email body and subject lines.
- **Real-Time Results:** Monitor Live Campaigns with Server-Sent Events (SSE). Watch emails succeed or fail in real-time.
- **Template Management:** Save high-converting outreach messages directly from the builder.
- **Campaign History:** Review previous campaigns and their delivery metrics.

---

## Tech Stack

- **Frontend:** React, Vite, TailwindCSS, PostCSS, Lucide React
- **Backend:** Node.js, Express, Nodemailer, Server-Sent Events (SSE)
- **Database:** Supabase (PostgreSQL)

---

## Architecture

```mermaid
graph TD
    Client[React Frontend] <-->|REST API| Server[Express Backend]
    Client <-->|SSE| Server
    Server <-->|SMTP 465/587| EmailProvider[Gmail / Outlook / Zoho]
    Server <-->|PostgREST| Supabase[(Supabase PostgreSQL)]
```

---

## Localhost Usage Guide

Follow these steps to get Thanda Mail running reliably on your local machine.

### Installation

Clone the repository to your local machine:
```bash
git clone https://github.com/devsivv/thanda-mail.git
cd thanda-mail
```

### Frontend Setup

Open a new terminal window:
```bash
cd client
npm install
npm run dev
```
*The frontend will run on `http://localhost:5173`.*

### Backend Setup

Open a second terminal window:
```bash
cd server
npm install
npm run dev
```
*The backend will run on `http://localhost:5000`.*

---

## Supabase Setup

Thanda Mail requires a Supabase PostgreSQL database to store campaigns, templates, and encrypted SMTP profiles.

1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Once the project is provisioned, locate your **Project URL** and **Anon Key** in `Project Settings -> API`.

### Database Migration

You must create the necessary tables. Go to the **SQL Editor** in your Supabase dashboard and run the following commands:

```sql
-- Create Templates Table
CREATE TABLE templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create SMTP Profiles Table
CREATE TABLE smtp_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_name TEXT,
  sender_email TEXT NOT NULL,
  smtp_host TEXT NOT NULL,
  smtp_port INTEGER NOT NULL,
  smtp_username TEXT NOT NULL,
  smtp_password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Campaigns Table
CREATE TABLE campaigns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  total_recipients INTEGER DEFAULT 0,
  successful INTEGER DEFAULT 0,
  failed INTEGER DEFAULT 0,
  status TEXT DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Disable RLS

By default, Supabase enables Row Level Security (RLS). Because the backend server interacts with the database directly using the Anon Key for simplicity in local setups, **you must disable RLS** for the application to read and write data.

1. Go to **Authentication -> Policies** in the Supabase Dashboard.
2. For each table (`campaigns`, `smtp_profiles`, `templates`), click **Disable RLS**.

> [!WARNING]
> Disabling RLS is safe *only* because this application is meant to be run locally on your personal machine and network. 

---

## Environment Variables

Create a `.env` file inside the `server/` directory:

```env
PORT=5000
SUPABASE_URL=https://your-project-url.supabase.co
SUPABASE_ANON_KEY=your-long-anon-key
ENCRYPTION_KEY=your-32-byte-hex-string
```

### Generating the Encryption Key
The `ENCRYPTION_KEY` is used to securely encrypt your SMTP passwords at rest in the Supabase database. It **must** be exactly 32 bytes (64 hex characters). 

Generate one instantly using Node.js in your terminal:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## SMTP Guide

Navigate to the **Settings** page in the application to configure your SMTP profile.

### Gmail App Password Guide

> [!CAUTION]
> **Never** use your actual Google account password. You must use an App Password.

1. Go to your Google Account -> **Security**.
2. Ensure **2-Step Verification** is enabled.
3. Search for **App Passwords** in the settings search bar.
4. Create a new app password (name it "Thanda Mail").
5. Copy the 16-character password.

**Thanda Mail Configuration:**
- **Host:** `smtp.gmail.com`
- **Port:** `465` (SSL) or `587` (TLS)
- **Username:** Your Gmail Address
- **Password:** The 16-character App Password

### Outlook SMTP
- **Host:** `smtp.office365.com`
- **Port:** `587`
- [View Official Docs](https://learn.microsoft.com/exchange/clients-and-mobile-in-exchange-online/authenticated-client-smtp-submission)

### Zoho SMTP
- **Host:** `smtp.zoho.com`
- **Port:** `465`
- [View Official Docs](https://www.zoho.com/mail/help/imap-access.html)

---

## Campaign Setup

### CSV Format

Upload a `.csv` file. It **must** contain an `email` column. All other columns are treated as variables.

```csv
email,name,company
elon@tesla.com,Elon,Tesla
tim@apple.com,Tim,Apple
```

### Variables

In your Campaign Builder, wrap column headers in double curly braces to inject data dynamically.

**Subject:** `Quick question about {{company}}`
**Body:** `Hi {{name}}, I love the work you are doing at {{company}}!`

---

## Common Errors

| Error | Cause | Solution |
| :--- | :--- | :--- |
| **ETIMEDOUT** | Network blocked port 465/587 | You are running on a cloud provider, corporate VPN, or strict ISP. Run on localhost/home network. |
| **Authentication Failed** | Wrong credentials | Verify your Username and App Password. |
| **Invalid Login** | 2FA disabled | If you disabled 2FA on Google, your App Password was instantly revoked. |
| **Connection Refused** | Wrong Host/Port | Verify you are using the correct SMTP Host URL and port. |

---

## Security Notes

> [!IMPORTANT]
> - **Never commit your `.env` file.** The repository includes a proper `.gitignore` to prevent this.
> - **Never expose your Encryption Key.** If you lose it, you will not be able to decrypt your saved SMTP profiles.
> - Copy `.env.example` to `.env` to get started.

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.


---

## 👨‍💻 Author

<div align="center">

### Shivam Dubey

<p>
  <a href="https://github.com/devsivv">
    <img src="https://img.shields.io/badge/GitHub-devsivv-181717?style=for-the-badge&logo=github" />
  </a>
  <a href="mailto:shivamdubey9040@gmail.com">
    <img src="https://img.shields.io/badge/Email-Contact-orange?style=for-the-badge&logo=gmail" />
  </a>
</p>


<p>
⭐ If you found THANDA MAIL useful, consider starring the repository.
</p>

</div>


*Built because cold email should not require OAuth, subscriptions, or complicated infrastructure.*
