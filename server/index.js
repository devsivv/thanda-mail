require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Import route handlers
const smtpRoutes = require('./routes/smtp');
const campaignRoutes = require('./routes/campaigns');
const templateRoutes = require('./routes/templates');

// Mount at exact flat paths as required by spec
app.post('/api/save-smtp', smtpRoutes.saveSMTP);
app.get('/api/get-smtp', smtpRoutes.getSMTP);
app.post('/api/test-connection', smtpRoutes.testConnection);
app.get('/api/all-smtp', smtpRoutes.getAllProfiles);
app.delete('/api/smtp/:id', smtpRoutes.deleteProfile);

app.post('/api/upload-csv', campaignRoutes.uploadCSV);
app.post('/api/send-test', campaignRoutes.sendTest);
app.post('/api/send-campaign', campaignRoutes.sendCampaign);
app.get('/api/campaigns', campaignRoutes.getCampaigns);
app.get('/api/campaigns/:id', campaignRoutes.getCampaignById);

app.use('/api/templates', templateRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Thanda Mail API is running' });
});

app.get('/api/health', (req, res) => {
  res.json({ success: true });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Global Error]', err.stack || err.message);
  res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`[SERVER] Thanda Mail API running on http://localhost:${PORT}`);
});
