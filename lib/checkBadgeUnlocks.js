import { ALL_BADGES } from '../constants/badgeDefinitions';
import { supabase } from './supabase';

export async function checkBadgeUnlocks(appStats, goals, journalCount, earnedKeys) {
  const newBadges = [];
  const todayGoals = goals.filter(g => {
    const today = new Date().toDateString();
    return g.is_complete && g.completed_at && new Date(g.completed_at).toDateString() === today;
  });

  for (const badge of ALL_BADGES) {
    if (earnedKeys.includes(badge.key)) continue;
    let earned = false;

    if (badge.trigger === 'first_goal' && appStats.total_goals_completed >= 1) earned = true;
    if (badge.trigger === 'streak_7' && appStats.current_daily_streak >= 7) earned = true;
    if (badge.trigger === 'streak_14' && appStats.current_daily_streak >= 14) earned = true;
    if (badge.trigger === 'streak_30' && appStats.current_daily_streak >= 30) earned = true;
    if (badge.trigger === 'goals_day_10' && todayGoals.length >= 10) earned = true;
    if (badge.trigger === 'goals_total_50' && appStats.total_goals_completed >= 50) earned = true;
    if (badge.trigger === 'goals_total_100' && appStats.total_goals_completed >= 100) earned = true;
    if (badge.trigger === 'journal_10' && journalCount >= 10) earned = true;
    if (badge.trigger === 'journal_30' && journalCount >= 30) earned = true;
    if (badge.trigger === 'first_evolution' && appStats.evolutions_count >= 1) earned = true;
    if (badge.trigger === 'first_legendary' && appStats.legendaries_unlocked >= 1) earned = true;
    if (badge.trigger === 'all_areas') {
      const areas = new Set(goals.filter(g => g.is_complete).map(g => g.pokemon_type));
      if (areas.size >= 8) earned = true;
    }

    if (earned) {
      try {
        await supabase.from('badges').insert({
          badge_key: badge.key,
          badge_name: badge.name,
          badge_emoji: '🏅',
          badge_description: badge.description,
        });
      } catch (err) {
        console.warn('Supabase badge insert failed:', err);
      }
      newBadges.push(badge);
    }
  }
  return newBadges;
}
