require('dotenv').config();
const nodemailer = require('nodemailer');
const supabase = require('./supabase');
const { decrypt } = require('./crypto');

/**
 * Get and decrypt SMTP settings from the database
 */
async function getSmtpSettings() {
  const { data, error } = await supabase
    .from('smtp_profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error || !data) {
    throw new Error('SMTP Settings not found. Please configure SMTP in the Settings page first.');
  }

  return data;
}

/**
 * Create a Nodemailer transporter from given settings or from database.
 * Port 465 => secure: true (SSL)
 * Port 587 => secure: false (STARTTLS)
 */
async function createTransporter(settings = null) {
  let smtpSettings = settings;
  if (!smtpSettings) {
    smtpSettings = await getSmtpSettings();
  }

  const { smtp_host, smtp_port, smtp_username, smtp_password, sender_email } = smtpSettings;

  // Decrypt password
  let password;
  try {
    password = decrypt(smtp_password);
  } catch (err) {
    // If decryption fails, the password may be stored plaintext (legacy).
    // Attempt to use it as-is but log a warning.
    console.warn('[MAILER] Could not decrypt password, using raw value. Re-save settings to encrypt.');
    password = smtp_password;
  }

  const port = Number(smtp_port);
  const secure = port === 465;

  console.log(`[SMTP] HOST: ${smtp_host}`);
  console.log(`[SMTP] PORT: ${port}`);
  console.log(`[SMTP] SECURE: ${secure}`);
  console.log(`[SMTP] USER: ${smtp_username}`);
  console.log(`[SMTP] PASSWORD PRESENT: ${!!password}`);
  console.log(`[SMTP] SENDER EMAIL: ${sender_email || smtp_username}`);

  const transporter = nodemailer.createTransport({
    host: smtp_host,
    port: port,
    secure: secure,
    auth: {
      user: smtp_username,
      pass: password,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  // Attach extra metadata for use by callers
  transporter._senderEmail = sender_email || smtp_username;

  return transporter;
}

/**
 * Verify SMTP connection using transporter.verify()
 * Returns detailed diagnostics on failure
 */
async function verifyConnection(settings) {
  try {
    const transporter = await createTransporter(settings);
    await transporter.verify();
    return { success: true };
  } catch (error) {
    console.error('[SMTP] Verification failed:', error);
    return {
      success: false,
      code: error.code || 'UNKNOWN_ERROR',
      command: error.command || null,
      response: error.response || null,
      responseCode: error.responseCode || null,
      message: error.message,
    };
  }
}

module.exports = { createTransporter, verifyConnection, getSmtpSettings };
