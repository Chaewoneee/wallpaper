const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const url = "https://mzzbmuudwirjmjodtwiq.supabase.co";
const key = "sb_publishable_Vc9H1HyCpVQUHrItfO423Q_yKdmibq4";
const supabase = createClient(url, key);

async function check() {
  const { data, error } = await supabase
    .from('walls')
    .delete()
    .in('slug', ['finder', 'test-wall']);
  
  if (error) {
    console.log("Delete Error:", error);
  } else {
    console.log("Deleted walls successfully.");
  }
}
check();
