const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const url = "https://mzzbmuudwirjmjodtwiq.supabase.co";
const key = "sb_publishable_Vc9H1HyCpVQUHrItfO423Q_yKdmibq4";
const supabase = createClient(url, key);

async function check() {
  const { data, error } = await supabase
    .from('walls')
    .update({ title: '담벼락' })
    .eq('slug', 'default');
  
  if (error) {
    console.log("Update Error:", error);
  } else {
    console.log("Updated wall successfully.");
  }
}
check();
