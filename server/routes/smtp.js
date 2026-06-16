require('dotenv').config();
const supabase = require('../lib/supabase');
const { verifyConnection, createTransporter } = require('../lib/mailer');
const { encrypt, decrypt } = require('../lib/crypto');

/**
 * GET /api/get-smtp
 * Returns latest SMTP settings without password
 */
async function getSMTP(req, res) {
  try {
    const { data, error } = await supabase
      .from('smtp_profiles')
      .select('id, profile_name, sender_email, smtp_host, smtp_port, smtp_username, created_at')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, message: 'No SMTP settings found' });
    }

    res.json({ success: true, data });
  } catch (error) {
    console.error('[SMTP] getSMTP error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
}

/**
 * GET /api/all-smtp
 * Returns all saved SMTP profiles
 */
async function getAllProfiles(req, res) {
  try {
    const { data, error } = await supabase
      .from('smtp_profiles')
      .select('id, profile_name, sender_email, smtp_host, smtp_port, smtp_username, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    console.error('[SMTP] getAllProfiles error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
}

/**
 * DELETE /api/smtp/:id
 * Deletes a specific SMTP profile
 */
async function deleteProfile(req, res) {
  try {
    const { error } = await supabase
      .from('smtp_profiles')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ success: true, message: 'Profile deleted successfully.' });
  } catch (error) {
    console.error('[SMTP] deleteProfile error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
}

/**
 * POST /api/save-smtp
 * Validates, encrypts password, inserts into smtp_profiles
 */
async function saveSMTP(req, res) {
  const { profile_name, sender_email, smtp_host, smtp_port, smtp_username, smtp_password } = req.body;

  if (!sender_email || !smtp_host || !smtp_port || !smtp_username || !smtp_password) {
    return res.status(400).json({ success: false, message: 'All SMTP fields are required.' });
  }

  if (isNaN(Number(smtp_port))) {
    return res.status(400).json({ success: false, message: 'SMTP port must be a valid number.' });
  }

  try {
    // Encrypt password before storage
    let encryptedPassword;
    try {
      encryptedPassword = encrypt(smtp_password);
    } catch (cryptoErr) {
      console.warn('[SMTP] Encryption unavailable, storing plaintext. Set ENCRYPTION_KEY in .env');
      encryptedPassword = smtp_password;
    }

    const { data: existing } = await supabase
      .from('smtp_profiles')
      .select('id')
      .eq('sender_email', sender_email.trim())
      .eq('smtp_host', smtp_host.trim())
      .eq('smtp_username', smtp_username.trim())
      .limit(1);

    if (existing && existing.length > 0) {
      // Update existing profile
      const { data, error } = await supabase
        .from('smtp_profiles')
        .update({
          smtp_password: encryptedPassword,
          profile_name: profile_name ? profile_name.trim() : null,
          smtp_port: Number(smtp_port),
        })
        .eq('id', existing[0].id)
        .select('id, profile_name, sender_email, smtp_host, smtp_port, smtp_username, created_at');

      if (error) throw error;
      return res.json({ success: true, message: 'Profile updated successfully.', data: data[0] });
    }

    // Insert new profile
    const { data, error } = await supabase
      .from('smtp_profiles')
      .insert([{
        profile_name: profile_name ? profile_name.trim() : null,
        sender_email: sender_email.trim(),
        smtp_host: smtp_host.trim(),
        smtp_port: Number(smtp_port),
        smtp_username: smtp_username.trim(),
        smtp_password: encryptedPassword,
      }])
      .select('id, profile_name, sender_email, smtp_host, smtp_port, smtp_username, created_at');

    if (error) throw error;

    res.json({ success: true, message: 'SMTP settings saved successfully.', data: data[0] });
  } catch (error) {
    console.error('[SMTP] saveSMTP error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
}

/**
 * POST /api/test-connection
 * Accepts settings from request body and calls transporter.verify()
 * Returns detailed diagnostics on failure
 */
async function testConnection(req, res) {
  const { sender_email, smtp_host, smtp_port, smtp_username, smtp_password } = req.body;

  // Build settings object, using raw password from request (user is testing, not from DB)
  const settingsToTest = {
    sender_email,
    smtp_host,
    smtp_port,
    smtp_username,
    // For test connection, try to encrypt and immediately decrypt to test round-trip
    smtp_password: smtp_password ? (() => {
      try { return encrypt(smtp_password); } catch { return smtp_password; }
    })() : undefined,
  };

  // If no settings provided, fall back to DB
  if (!smtp_host || !smtp_password) {
    // Pass null so mailer.js will fetch from DB
    const result = await verifyConnection(null);
    if (result.success) return res.json({ success: true, message: 'Connection successful!' });
    return res.status(400).json(result);
  }

  const result = await verifyConnection(settingsToTest);
  if (result.success) {
    res.json({ success: true, message: 'Connection successful!' });
  } else {
    res.status(400).json(result);
  }
}

module.exports = { getSMTP, saveSMTP, testConnection, getAllProfiles, deleteProfile };
