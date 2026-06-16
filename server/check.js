const { Pool } = require('pg');
require('dotenv').config();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
async function check() {
  try {
    const res = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='smtp_profiles'");
    console.log('Columns:', res.rows.map(r => r.column_name));
    
    if (!res.rows.find(r => r.column_name === 'profile_name')) {
      console.log('Adding profile_name column...');
      await pool.query("ALTER TABLE smtp_profiles ADD COLUMN profile_name TEXT");
      console.log('Column added.');
    } else {
      console.log('profile_name column already exists.');
    }
  } catch (err) {
    console.error(err);
  } finally {
    pool.end();
  }
}
check();
