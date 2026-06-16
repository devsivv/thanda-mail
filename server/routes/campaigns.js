require('dotenv').config();
const multer = require('multer');
const csv = require('csv-parser');
const stream = require('stream');
const supabase = require('../lib/supabase');
const { createTransporter } = require('../lib/mailer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

/**
 * Replace template variables in text with contact values.
 * Missing values default to empty string.
 */
function replaceVariables(text, contact) {
  if (!text) return '';
  return text
    .replace(/\{\{name\}\}/g, contact.name || '')
    .replace(/\{\{company\}\}/g, contact.company || '')
    .replace(/\{\{email\}\}/g, contact.email || '');
}

/**
 * POST /api/upload-csv
 * Parse CSV file on the backend and return contacts array.
 * Required column: email
 * Optional columns: name, company
 */
const uploadCSVMiddleware = upload.single('file');

async function uploadCSV(req, res) {
  // Run multer middleware manually
  uploadCSVMiddleware(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded. Send a .csv file in the "file" field.' });
    }

    const results = [];
    const errors = [];
    const bufferStream = new stream.PassThrough();
    bufferStream.end(req.file.buffer);

    bufferStream
      .pipe(csv())
      .on('data', (row) => {
        // Normalize column names: lowercase + trim
        const contact = {};
        for (const [key, value] of Object.entries(row)) {
          contact[key.trim().toLowerCase()] = typeof value === 'string' ? value.trim() : value;
        }

        // email is REQUIRED
        if (!contact.email || !contact.email.includes('@')) {
          errors.push({ row: contact, reason: 'Missing or invalid email address' });
          return;
        }

        results.push({
          email: contact.email,
          name: contact.name || '',
          company: contact.company || '',
        });
      })
      .on('end', () => {
        res.json({
          success: true,
          contacts: results,
          skipped: errors.length,
          skippedRows: errors,
          total: results.length,
        });
      })
      .on('error', (parseError) => {
        res.status(500).json({ success: false, message: `CSV parse error: ${parseError.message}` });
      });
  });
}

/**
 * POST /api/send-test
 * Sends a single test email with optional attachments
 */
const sendTestMiddleware = upload.array('attachments', 10);

async function sendTest(req, res) {
  sendTestMiddleware(req, res, async (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });

    const { to_email, subject, body } = req.body;

    if (!to_email || !subject) {
      return res.status(400).json({ success: false, message: 'to_email and subject are required.' });
    }

    const attachments = (req.files || []).map(file => ({
      filename: file.originalname,
      content: file.buffer,
      contentType: file.mimetype,
    }));

    try {
      const transporter = await createTransporter();
      const senderEmail = transporter._senderEmail;

      await transporter.sendMail({
        from: senderEmail,
        to: to_email,
        subject: subject,
        html: body ? body.replace(/\n/g, '<br>') : '',
        attachments,
      });

      res.json({ success: true, message: `Test email sent to ${to_email}` });
    } catch (error) {
      console.error('[SEND TEST] Error:', error.message);
      res.status(500).json({
        success: false,
        message: error.message,
        code: error.code || null,
      });
    }
  });
}

/**
 * POST /api/send-campaign
 * Creates a campaign, inserts recipients, sends sequentially via Nodemailer.
 * Streams progress back to client as Server-Sent Events (SSE).
 */
const sendCampaignMiddleware = upload.array('attachments', 10);

async function sendCampaign(req, res) {
  sendCampaignMiddleware(req, res, async (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });

    const { name, subject, body, contacts: contactsStr } = req.body;

    let contacts = [];
    try {
      contacts = JSON.parse(contactsStr);
    } catch (e) {
      return res.status(400).json({ success: false, message: 'Invalid contacts JSON.' });
    }

    if (!name || !subject || !body) {
      return res.status(400).json({ success: false, message: 'name, subject, and body are required.' });
    }

    if (!Array.isArray(contacts) || contacts.length === 0) {
      return res.status(400).json({ success: false, message: 'No contacts provided.' });
    }

    // Validate all contacts have email
    const validContacts = contacts.filter(c => c.email && c.email.includes('@'));
    if (validContacts.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid contacts with email addresses.' });
    }

    const attachments = (req.files || []).map(file => ({
      filename: file.originalname,
      content: file.buffer,
      contentType: file.mimetype,
    }));

    // Create the campaign in the DB first
    let campaign;
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .insert([{
          name,
          subject,
          body,
          total_contacts: validContacts.length,
          sent_count: 0,
          failed_count: 0,
        }])
        .select()
        .single();

      if (error) throw error;
      campaign = data;
    } catch (dbErr) {
      console.error('[CAMPAIGN] Failed to create campaign:', dbErr.message);
      return res.status(500).json({ success: false, message: `DB error: ${dbErr.message}` });
    }

    // Insert all recipients as Pending
    const recipientRows = validContacts.map(c => ({
      campaign_id: campaign.id,
      recipient_email: c.email,
      recipient_name: c.name || '',
      company: c.company || '',
      status: 'Pending',
    }));

    try {
      const { error: recipientErr } = await supabase
        .from('campaign_recipients')
        .insert(recipientRows);

      if (recipientErr) throw recipientErr;
    } catch (dbErr) {
      console.error('[CAMPAIGN] Failed to insert recipients:', dbErr.message);
      return res.status(500).json({ success: false, message: `DB error: ${dbErr.message}` });
    }

    // === Start SSE Streaming ===
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const sendSSE = (data) => {
      try {
        res.write(`data: ${JSON.stringify(data)}\n\n`);
      } catch (e) {
        console.warn('[SSE] Failed to write:', e.message);
      }
    };

    // Create transporter
    let transporter;
    try {
      transporter = await createTransporter();
    } catch (transpErr) {
      sendSSE({ type: 'error', message: `SMTP transporter error: ${transpErr.message}` });
      return res.end();
    }

    const senderEmail = transporter._senderEmail;
    let sentCount = 0;
    let failedCount = 0;

    // Send each email sequentially
    for (const contact of validContacts) {
      const personalizedSubject = replaceVariables(subject, contact);
      const personalizedBody = replaceVariables(body, contact);

      try {
        await transporter.sendMail({
          from: senderEmail,
          to: contact.email,
          subject: personalizedSubject,
          html: personalizedBody ? personalizedBody.replace(/\n/g, '<br>') : '',
          attachments,
        });

        sentCount++;

        // Update recipient status in DB
        await supabase
          .from('campaign_recipients')
          .update({ status: 'Sent' })
          .eq('campaign_id', campaign.id)
          .eq('recipient_email', contact.email);

        sendSSE({
          type: 'progress',
          status: 'Sent',
          email: contact.email,
          sent: sentCount,
          failed: failedCount,
          remaining: validContacts.length - sentCount - failedCount,
        });

      } catch (mailErr) {
        failedCount++;

        const errorMsg = mailErr.message;
        console.error(`[CAMPAIGN] Failed to send to ${contact.email}:`, errorMsg);

        // Map common SMTP errors to human-readable messages
        let friendlyError = errorMsg;
        if (mailErr.code === 'EAUTH') friendlyError = 'Authentication failed';
        else if (mailErr.code === 'ETIMEDOUT') friendlyError = 'Connection timeout';
        else if (mailErr.code === 'ECONNREFUSED') friendlyError = 'Connection refused';
        else if (mailErr.responseCode === 550) friendlyError = 'Invalid recipient';

        // Update recipient with error
        await supabase
          .from('campaign_recipients')
          .update({ status: 'Failed', error_message: friendlyError })
          .eq('campaign_id', campaign.id)
          .eq('recipient_email', contact.email);

        sendSSE({
          type: 'progress',
          status: 'Failed',
          email: contact.email,
          error: friendlyError,
          sent: sentCount,
          failed: failedCount,
          remaining: validContacts.length - sentCount - failedCount,
        });
      }
    }

    // Final update to campaign totals
    await supabase
      .from('campaigns')
      .update({ sent_count: sentCount, failed_count: failedCount })
      .eq('id', campaign.id);

    sendSSE({
      type: 'complete',
      sent: sentCount,
      failed: failedCount,
      campaignId: campaign.id,
    });

    res.end();
  });
}

/**
 * GET /api/campaigns
 */
async function getCampaigns(req, res) {
  try {
    const { data, error } = await supabase
      .from('campaigns')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

/**
 * GET /api/campaigns/:id
 */
async function getCampaignById(req, res) {
  try {
    const { data: campaign, error: campaignErr } = await supabase
      .from('campaigns')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (campaignErr) throw campaignErr;

    const { data: results, error: resultsErr } = await supabase
      .from('campaign_recipients')
      .select('*')
      .eq('campaign_id', req.params.id)
      .order('created_at', { ascending: true });

    if (resultsErr) throw resultsErr;

    res.json({ success: true, campaign, results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = { uploadCSV, sendTest, sendCampaign, getCampaigns, getCampaignById };
