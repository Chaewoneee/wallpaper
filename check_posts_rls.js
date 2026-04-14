const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const url = "https://mzzbmuudwirjmjodtwiq.supabase.co";
const key = "sb_publishable_Vc9H1HyCpVQUHrItfO423Q_yKdmibq4";
const supabase = createClient(url, key);

async function check() {
  const { error } = await supabase.from('posts').delete().eq('id', '11111111-1111-1111-1111-111111111111');
  console.log("Delete error:", error);
}
check();
