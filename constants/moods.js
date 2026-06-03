export const POKEMON_MOODS = {
  HAPPY: {
    key: 'happy',
    label: 'Happy!',
    color: '#4ade80',
    speechBubbles: [
      "You're on fire today! 🔥",
      "I knew you could do it!",
      "Let's keep this streak going!",
      "You make me so proud, Trainer!",
      "Nothing can stop us now!",
    ],
  },
  EXCITED: {
    key: 'excited',
    label: 'Excited!',
    color: '#fbbf24',
    speechBubbles: [
      "Almost at full XP! Evolve me!",
      "I can feel the power growing!",
      "One more goal and I evolve!",
      "This is our moment, Trainer!",
    ],
  },
  NEUTRAL: {
    key: 'neutral',
    label: 'Ready',
    color: '#60a5fa',
    speechBubbles: [
      "Ready when you are, Trainer.",
      "Let's tackle today's goals.",
      "I believe in you.",
      "What are we working on today?",
    ],
  },
  SAD: {
    key: 'sad',
    label: 'Sad...',
    color: '#94a3b8',
    speechBubbles: [
      "I missed you yesterday...",
      "Please don't forget about me.",
      "We can still turn today around.",
      "I'm waiting for you, Trainer...",
    ],
  },
  SLEEPING: {
    key: 'sleeping',
    label: 'Sleeping',
    color: '#a78bfa',
    speechBubbles: [
      "Zzz... wake me up with a goal...",
      "Zzz... I dream of evolution...",
    ],
  },
};

export function getMood(pokemon, goals, appStats) {
  const hour = new Date().getHours();
  if (hour >= 23 || hour < 6) return POKEMON_MOODS.SLEEPING;

  const myGoals = (goals || []).filter(g => 
    g && g.pokemon_type === pokemon.pokemon_type && 
    (!g.is_permanent_complete) &&
    ((['daily', 'weekly', 'longterm'].includes(g.repeat_type || g.type) ? (g.repeat_type || g.type) : 'daily') === pokemon.repeat_type)
  );
  const completed = myGoals.filter(g => g.is_complete).length;
  const total = myGoals.length;

  const line = require('./pokemon').POKEMON_LINES.find(l => l && l.type === pokemon.pokemon_type);
  const lineFreq = line ? (line[pokemon.repeat_type] || line.daily) : null;
  const stage = lineFreq?.stages[pokemon.evolution_stage];
  const xpPercent = stage && stage.xpRequired > 0 ? pokemon.current_xp / stage.xpRequired : 0;

  if (xpPercent >= 0.9 && pokemon.evolution_stage < (lineFreq?.stages?.length - 1)) return POKEMON_MOODS.EXCITED;
  const streak = appStats?.current_daily_streak ?? 0;
  const totalCompleted = appStats?.total_goals_completed ?? 0;
  if (streak === 0 && totalCompleted > 0) return POKEMON_MOODS.SAD;
  if (total > 0 && completed === total) return POKEMON_MOODS.HAPPY;
  return POKEMON_MOODS.NEUTRAL;
}
