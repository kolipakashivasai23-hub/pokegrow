import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://oaokbjjcvhjnyftlkfae.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hb2tiampjdmhqbnlmdGxrZmFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyOTM3NjUsImV4cCI6MjA5NTg2OTc2NX0.Vk-Z7fn5fO04zv0aVsDaECcHMz4pbQEXV-jwPAwYWv4';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
