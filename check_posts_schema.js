const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const url = "https://mzzbmuudwirjmjodtwiq.supabase.co";
const key = "sb_publishable_Vc9H1HyCpVQUHrItfO423Q_yKdmibq4";
const supabase = createClient(url, key);

async function check() {
  const { data, error } = await supabase.from('posts').select('*').limit(1);
  console.log("Posts Data:", data);
  console.log("Posts Error:", error);
}
check();
