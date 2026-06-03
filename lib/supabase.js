import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = 'https://oaokbjjcvhjnyftlkfae.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hb2tiampjdmhqbnlmdGxrZmFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyOTM3NjUsImV4cCI6MjA5NTg2OTc2NX0.Vk-Z7fn5fO04zv0aVsDaECcHMz4pbQEXV-jwPAwYWv4';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export async function saveGoalToSupabase(goal) {
  try {
    const { data, error } = await supabase
      .from('goals')
      .upsert(goal, { onConflict: 'id' })
      .select('*');
    if (error) throw error;
    return data;
  } catch (err) {
    console.log('Save goal error:', err.message);
    return null;
  }
}

export async function updateGoalInSupabase(goalId, updates) {
  try {
    const { error } = await supabase
      .from('goals')
      .update(updates)
      .eq('id', goalId);
    if (error) throw error;
  } catch (err) {
    console.log('Update goal error:', err.message);
  }
}

export async function syncGoalsFromSupabase(setGoals) {
  try {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    if (data && data.length > 0) setGoals(data);
  } catch (err) {
    console.log('Sync failed — using local data');
  }
}

export async function syncPokemonFromSupabase(roster) {
  try {
    for (const pokemon of roster) {
      await supabase
        .from('pokemon_roster')
        .upsert(pokemon, { onConflict: 'pokemon_type' });
    }
  } catch (err) {
    console.log('Pokemon sync error:', err.message);
  }
}

export async function savePokemonXPToSupabase(pokemonType, repeatType, currentXP, evolutionStage) {
  try {
    const { error } = await supabase
      .from('pokemon_roster')
      .update({ current_xp: currentXP, evolution_stage: evolutionStage })
      .eq('pokemon_type', pokemonType)
      .eq('repeat_type', repeatType);
    if (error) throw error;
  } catch (err) {
    console.log('Pokemon XP save error:', err.message);
  }
}
