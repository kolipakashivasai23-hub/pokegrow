export const RIVAL = {
  name: 'Gary',
  sprite_pokemon_id: 6,
  catchphrase: "Smell ya later!",
  taunts: [
    "I've already completed 3 goals today. You?",
    "My Blastoise is almost ready to evolve. Where's yours?",
    "Still working on that streak? I'm at 12 days.",
    "You call that a goal? Try harder.",
    "My journal has 20 entries. Bet you don't.",
    "I unlocked Raikou last week. Have you?",
    "Speed is key, Trainer. Don't fall behind.",
  ],
  encouragements: [
    "Not bad... for a beginner.",
    "You might actually beat me someday.",
    "Okay I'll admit that was impressive.",
    "Keep it up and maybe we'll have a real battle.",
  ],
};

export function getRivalStats(appStats) {
  const multiplier = 1.15;
  return {
    total_goals: Math.floor((appStats?.total_goals_completed ?? 0) * multiplier) + 3,
    streak: (appStats?.current_daily_streak ?? 0) + 2,
    xp: Math.floor((appStats?.total_xp_earned ?? 0) * multiplier) + 150,
    pokemon_stage: 1,
  };
}
