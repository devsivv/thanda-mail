const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function runSuite() {
  console.log('--- PHASE 4: SMTP TEST VALIDATION ---');
  try {
    const testRes = await fetch('http://localhost:5000/api/test-connection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender_email: 'test@example.com',
        smtp_host: 'smtp.example.com',
        smtp_port: 587,
        smtp_username: 'test',
        smtp_password: 'badpassword'
      })
    });
    console.log('TEST CONNECTION RESPONSE:', await testRes.text());
  } catch(e) {
    console.error(e);
  }

  console.log('\n--- PHASE 5: CAMPAIGN EXECUTION TEST ---');
  try {
    const formData = new FormData();
    formData.append('name', 'Test CLI Campaign');
    formData.append('subject', 'Hello {{name}}');
    formData.append('body', 'Your company is {{company}}.');
    
    // Exact contact shape expected by sendCampaign:
    const contacts = [{
      name: 'Test User',
      email: 'test@example.com',
      company: 'Example Inc'
    }];
    formData.append('contacts', JSON.stringify(contacts));

    const campRes = await fetch('http://localhost:5000/api/send-campaign', {
      method: 'POST',
      body: formData
    });
    
    // We expect SSE streaming text
    const text = await campRes.text();
    console.log('SSE OUTPUT STREAM:\n' + text);
  } catch(e) {
    console.error(e);
  }

  console.log('\n--- PHASE 6: DATABASE RESULT VERIFICATION ---');
  try {
    const { data: camps } = await supabase
      .from('campaigns')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1);
    
    console.log('LATEST CAMPAIGN:', JSON.stringify(camps[0], null, 2));

    if (camps[0]) {
      const { data: recips } = await supabase
        .from('campaign_recipients')
        .select('*')
        .eq('campaign_id', camps[0].id);
      console.log('CAMPAIGN RECIPIENTS:', JSON.stringify(recips, null, 2));
    }
  } catch(e) {
    console.error(e);
  }

  console.log('\n--- PHASE 8: ROUTE VALIDATION ---');
  try {
    console.log('GET / ->', await (await fetch('http://localhost:5000/')).text());
    console.log('GET /api/health ->', await (await fetch('http://localhost:5000/api/health')).text());
    console.log('GET /api/get-smtp ->', await (await fetch('http://localhost:5000/api/get-smtp')).text());
  } catch(e) {
    console.error(e);
  }
}

runSuite();
