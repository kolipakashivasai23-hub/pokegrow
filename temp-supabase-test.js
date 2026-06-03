const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://oaokbjjcvhjnyftlkfae.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hb2tiampjdmhqbnlmdGxrZmFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyOTM3NjUsImV4cCI6MjA5NTg2OTc2NX0.Vk-Z7fn5fO04zv0aVsDaECcHMz4pbQEXV-jwPAwYWv4'
);

(async () => {
  const payload = {
    title: 'Test goal from CLI',
    type: 'daily',
    difficulty: 'easy',
    xp_reward: 10,
    pokemon_type: 'fire',
    is_complete: false,
    streak: 0,
  };

  const response = await supabase.from('goals').insert(payload).select();
  console.log(JSON.stringify(response, null, 2));
})();
