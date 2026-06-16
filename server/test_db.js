const supabase = require('./lib/supabase');

async function test() {
  const { data, error } = await supabase
    .from('smtp_profiles')
    .select('*')
    .limit(1);
  
  if (error) {
    console.error('Error fetching smtp_profiles:', error);
  } else {
    console.log('Columns in smtp_profiles:', data.length > 0 ? Object.keys(data[0]) : 'No rows found');
  }
  
  // Let's also check if we can run an RPC or fetch system catalogs to see if profile_name exists
  const { data: cols, error: colsErr } = await supabase
    .from('smtp_profiles')
    .select('profile_name')
    .limit(1);
    
  console.log('Direct profile_name query error:', colsErr);
  console.log('Direct profile_name query data:', cols);
}

test();
