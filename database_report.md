# Database Verification Report

An audit of `supabase/migrations/001_initial_schema.sql` and the associated JavaScript query implementations in the `server` layer confirms exact compliance with the constraints outlined in the technical specification. No prohibited queue-based, heartbeat, or job runner tables are present.

## Verified Tables & Schemas

### 1. `smtp_profiles`
* **Columns**: `id` (uuid, PK), `sender_email` (text, NN), `smtp_host` (text, NN), `smtp_port` (integer, NN), `smtp_username` (text, NN), `smtp_password` (text, NN), `created_at` (timestamptz)
* **Code References**: `server/lib/mailer.js` and `server/routes/smtp.js`.
* **Note**: `smtp_password` receives AES-256-CBC encrypted values on write, and is dynamically decrypted upon instantiation of Nodemailer in the mailer library.

### 2. `campaigns`
* **Columns**: `id` (uuid, PK), `name` (text, NN), `subject` (text, NN), `body` (text, NN), `total_contacts` (integer, DEFAULT 0), `sent_count` (integer, DEFAULT 0), `failed_count` (integer, DEFAULT 0), `created_at` (timestamptz)
* **Code References**: Created securely during `POST /api/send-campaign`. Used in `/api/campaigns` loops for analytics payload derivations.

### 3. `campaign_recipients`
* **Columns**: `id` (uuid, PK), `campaign_id` (uuid, FK cascade), `recipient_email` (text, NN), `recipient_name` (text), `company` (text), `status` (text, DEFAULT 'Pending'), `error_message` (text), `created_at` (timestamptz)
* **Code References**: All target arrays derived from the validated Multer parsed CSV upload are mapped to rows here and pushed via batch inserts *prior* to SMTP delivery loops to ensure complete logging integrity. Sequential node updates push individual statuses to `Sent` or `Failed` alongside standard error strings mapping (`ECONNREFUSED`, `EAUTH`, etc.).

### 4. `templates`
* **Columns**: `id` (uuid, PK), `name` (text, NN), `subject` (text, NN), `body` (text, NN), `created_at` (timestamptz)
* **Code References**: Driven strictly via `server/routes/templates.js` (GET, POST, PUT, DELETE).

## Validation Result
All queries exactly match column configurations. The system is structurally completely isolated from RLS rules, Supabase Auth instances, or multi-tenant complexity blocks. Data manipulation uses standard CRUD abstractions provided by the native `@supabase/supabase-js` framework.
