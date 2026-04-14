const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const url = "https://mzzbmuudwirjmjodtwiq.supabase.co";
const key = "sb_publishable_Vc9H1HyCpVQUHrItfO423Q_yKdmibq4";
const supabase = createClient(url, key);

async function check() {
  const { error } = await supabase
    .from('walls')
    .update({ title: 'Desktop' })
    .eq('slug', 'default');
  console.log("Update Error:", error);
}
check();
