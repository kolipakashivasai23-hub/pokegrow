import { supabase } from './supabase';
import { LEGENDARY_POKEMON } from '../constants/pokemon';

export async function checkLegendaryUnlocks(appStats, pokemonRoster, unlockedIds) {
  const newUnlocks = [];

  for (const legendary of LEGENDARY_POKEMON) {
    // If already unlocked, skip checking
    if (unlockedIds.includes(legendary.id)) continue;

    let shouldUnlock = false;

    if (legendary.name === 'Gyarados' && appStats.total_goals_completed >= 100) shouldUnlock = true;
    if (legendary.name === 'Snorlax' && appStats.current_daily_streak >= 14) shouldUnlock = true;
    if (legendary.name === 'Umbreon' && appStats.total_xp_earned >= 3000) shouldUnlock = true;
    if (legendary.name === 'Espeon' && appStats.total_xp_earned >= 4000) shouldUnlock = true;
    if (legendary.name === 'Dragonite' && appStats.total_xp_earned >= 5000) shouldUnlock = true;
    if (legendary.name === 'Suicune' && appStats.current_daily_streak >= 21) shouldUnlock = true;
    if (legendary.name === 'Raikou' && appStats.total_goals_completed >= 50) shouldUnlock = true;
    if (legendary.name === 'Entei' && appStats.current_daily_streak >= 30) shouldUnlock = true;
    if (legendary.name === 'Metagross' && appStats.total_goals_completed >= 150) shouldUnlock = true;
    if (legendary.name === 'Tyranitar' && appStats.current_daily_streak >= 60) shouldUnlock = true;
    if (legendary.name === 'Zapdos' && appStats.total_xp_earned >= 8000) shouldUnlock = true;
    if (legendary.name === 'Articuno' && appStats.total_xp_earned >= 8000 && appStats.current_daily_streak >= 30) shouldUnlock = true;
    if (legendary.name === 'Moltres' && appStats.current_daily_streak >= 45) shouldUnlock = true;
    if (legendary.name === 'Mewtwo' && appStats.total_xp_earned >= 10000) shouldUnlock = true;
    if (legendary.name === 'Rayquaza' && appStats.total_goals_completed >= 200) shouldUnlock = true;
    if (legendary.name === 'Lugia' && appStats.total_goals_completed >= 300) shouldUnlock = true;
    if (legendary.name === 'Ho-Oh' && appStats.best_daily_streak >= 365) shouldUnlock = true;
    if (legendary.name === 'Celebi' && appStats.best_daily_streak >= 365 && appStats.total_goals_completed >= 500) shouldUnlock = true;
    
    // New Legendaries & Mythicals & Ultra Beasts
    if (legendary.name === 'Mew' && appStats.total_goals_completed >= 15) shouldUnlock = true;
    if (legendary.name === 'Kyogre' && appStats.total_xp_earned >= 15000) shouldUnlock = true;
    if (legendary.name === 'Groudon' && appStats.total_xp_earned >= 15000) shouldUnlock = true;
    if (legendary.name === 'Jirachi' && appStats.total_goals_completed >= 75) shouldUnlock = true;
    if (legendary.name === 'Deoxys' && appStats.total_goals_completed >= 120) shouldUnlock = true;
    if (legendary.name === 'Dialga' && appStats.current_daily_streak >= 25) shouldUnlock = true;
    if (legendary.name === 'Palkia' && appStats.total_xp_earned >= 25000) shouldUnlock = true;
    if (legendary.name === 'Giratina' && appStats.total_xp_earned >= 30000 && appStats.current_daily_streak >= 15) shouldUnlock = true;
    if (legendary.name === 'Darkrai' && appStats.current_daily_streak >= 40) shouldUnlock = true;
    if (legendary.name === 'Nihilego' && appStats.total_goals_completed >= 80) shouldUnlock = true;
    if (legendary.name === 'Buzzwole' && appStats.total_xp_earned >= 20000) shouldUnlock = true;
    if (legendary.name === 'Necrozma' && appStats.total_xp_earned >= 35000) shouldUnlock = true;
    if (legendary.name === 'Arceus' && appStats.total_goals_completed >= 400 && appStats.best_daily_streak >= 100) shouldUnlock = true;

    if (shouldUnlock) {
      try {
        await supabase.from('unlocked_legendaries').insert({
          pokemon_id: legendary.id,
          pokemon_name: legendary.name,
        });
      } catch (err) {
        console.warn('Supabase unlocked_legendaries insert warning:', err);
      }
      newUnlocks.push(legendary);
    }
  }
  return newUnlocks;
}
