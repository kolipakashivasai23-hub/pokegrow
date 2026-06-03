import { DAILY_SIDEQUESTS } from '../constants/sidequests';

export function checkDailySidequests(appStats, goals, journalEntries, completedQuestIds) {
  const today = new Date().toDateString();
  const todayGoals = goals.filter(g =>
    g.is_complete &&
    new Date(g.completed_at).toDateString() === today
  );
  const results = [];

  for (const quest of DAILY_SIDEQUESTS) {
    if (completedQuestIds.includes(quest.id)) continue;
    let completed = false;

    if (quest.trigger === 'first_goal_today' && todayGoals.length >= 1) completed = true;
    if (quest.trigger === 'goals_today_3' && todayGoals.length >= 3) completed = true;
    if (quest.trigger === 'all_daily_complete') {
      const dailyGoals = goals.filter(g => g.repeat_type === 'daily');
      if (dailyGoals.length > 0 && dailyGoals.every(g => g.is_complete)) completed = true;
    }
    if (quest.trigger === 'hard_goal_today' && todayGoals.some(g => g.difficulty === 'hard')) completed = true;
    if (quest.trigger === 'two_areas_today') {
      const areas = new Set(todayGoals.map(g => g.pokemon_type));
      if (areas.size >= 2) completed = true;
    }
    if (quest.trigger === 'journal_today') {
      const hasJournalToday = journalEntries.some(e => {
        if (!e.date) return false;
        // date can be YYYY-MM-DD or full timestamp
        const entryDateStr = new Date(e.date).toDateString();
        return entryDateStr === today;
      });
      if (hasJournalToday) completed = true;
    }

    if (completed) results.push(quest);
  }
  return results;
}
