export const SIDEQUEST_CATEGORIES = [
  { key: 'daily', label: 'Daily Quests', emoji: '⚡', color: '#fbbf24' },
  { key: 'weekly', label: 'Weekly Quests', emoji: '🗺️', color: '#60a5fa' },
  { key: 'special', label: 'Special Quests', emoji: '💎', color: '#c084fc' },
];

export const DAILY_SIDEQUESTS = [
  { id: 'daily_1', title: 'Quick Attack', description: 'Complete your very first goal today', reward_xp: 30, emoji: '⚡', difficulty: 'easy', trigger: 'first_goal_today' },
  { id: 'daily_2', title: 'Double Team', description: 'Complete 3 goals in one day', reward_xp: 75, emoji: '🎩', difficulty: 'medium', trigger: 'goals_today_3' },
  { id: 'daily_3', title: 'Overgrow', description: 'Complete ALL your daily goals today', reward_xp: 150, emoji: '🔥', difficulty: 'hard', trigger: 'all_daily_complete' },
  { id: 'daily_4', title: 'Research Entry', description: 'Write in your journal today', reward_xp: 30, emoji: '📝', difficulty: 'easy', trigger: 'journal_today' },
  { id: 'daily_5', title: 'Dual-Type Training', description: 'Complete goals from 2 different life areas today', reward_xp: 60, emoji: '⚖️', difficulty: 'medium', trigger: 'two_areas_today' },
  { id: 'daily_6', title: 'Hyper Beam', description: 'Complete a Hard difficulty goal today', reward_xp: 80, emoji: '💪', difficulty: 'hard', trigger: 'hard_goal_today' },
];

export const SPECIAL_SIDEQUESTS = [
  { id: 'special_1', title: 'Evolutionary Spark', description: 'Evolve any Pokémon for the first time', reward_xp: 500, emoji: '✨', difficulty: 'medium', reward_badge: 'volcano' },
  { id: 'special_2', title: 'Master Ball Expedition', description: 'Unlock your first legendary Pokémon', reward_xp: 1000, emoji: '🌟', difficulty: 'hard', reward_badge: 'legend' },
  { id: 'special_3', title: 'Indigo Plateau Champion', description: 'Complete 100 total goals', reward_xp: 2000, emoji: '💯', difficulty: 'hard', reward_badge: 'centurion' },
  { id: 'special_4', title: 'Ancient Ruin Inscription', description: 'Write 30 journal entries', reward_xp: 800, emoji: '📖', difficulty: 'medium', reward_badge: 'journal' },
  { id: 'special_5', title: 'Full Party Sync', description: 'Complete goals in all life areas to balance your roster', reward_xp: 500, emoji: '🎮', difficulty: 'medium', reward_badge: 'rainbow' },
  { id: 'special_6', title: 'Eternal Champion\'s Honor', description: 'Maintain a 30 day streak', reward_xp: 3000, emoji: '🏆', difficulty: 'legendary', reward_badge: 'iron_will' },
];

export const BADGE_DEFINITIONS = [
  { key: 'first_evolution', name: 'Evolution!', emoji: '✨', description: 'Evolved your first Pokémon' },
  { key: 'legend_hunter', name: 'Legend Hunter', emoji: '🌟', description: 'Unlocked a legendary Pokémon' },
  { key: 'centurion', name: 'Centurion', emoji: '💯', description: 'Completed 100 goals' },
  { key: 'lorekeeper', name: 'Lorekeeper', emoji: '📖', description: 'Wrote 30 journal entries' },
  { key: 'full_roster', name: 'Full Roster', emoji: '🎮', description: 'Used all 10 Pokémon lines' },
  { key: 'iron_will', name: 'Iron Will', emoji: '🏆', description: '30 day streak achieved' },
  { key: 'night_owl', name: 'Night Owl', emoji: '🦉', description: 'Journaled at night 3 days' },
  { key: 'first_blood', name: 'First Blood', emoji: '⚡', description: 'Completed your very first goal' },
  { key: 'grind_mode', name: 'Grind Mode', emoji: '😤', description: 'Completed 10 goals in one day' },
];
