-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- SMTP Profiles Table
CREATE TABLE IF NOT EXISTS smtp_profiles (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_name text,
    sender_email text NOT NULL,
    smtp_host text NOT NULL,
    smtp_port integer NOT NULL,
    smtp_username text NOT NULL,
    smtp_password text NOT NULL,
    created_at timestamptz DEFAULT NOW()
);

-- Campaigns Table
CREATE TABLE IF NOT EXISTS campaigns (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    name text NOT NULL,
    subject text NOT NULL,
    body text NOT NULL,
    total_contacts integer DEFAULT 0,
    sent_count integer DEFAULT 0,
    failed_count integer DEFAULT 0,
    created_at timestamptz DEFAULT NOW()
);

-- Campaign Recipients Table
CREATE TABLE IF NOT EXISTS campaign_recipients (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id uuid REFERENCES campaigns(id) ON DELETE CASCADE,
    recipient_email text NOT NULL,
    recipient_name text,
    company text,
    status text DEFAULT 'Pending',
    error_message text,
    created_at timestamptz DEFAULT NOW()
);

-- Templates Table
CREATE TABLE IF NOT EXISTS templates (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    name text NOT NULL,
    subject text NOT NULL,
    body text NOT NULL,
    created_at timestamptz DEFAULT NOW()
);
