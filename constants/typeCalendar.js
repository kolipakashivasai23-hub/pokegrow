export const TYPE_CALENDAR = [
  { day: 0, type: 'Fire', weakness: 'water', bonus_area: 'Study & Learning', bonus_multiplier: 1.5, message: "Fire beats Grass — hit your Study goals hard today!" },
  { day: 1, type: 'Water', weakness: 'grass', bonus_area: 'Health & Fitness', bonus_multiplier: 1.5, message: "Water beats Fire — fitness goals give 1.5x XP today!" },
  { day: 2, type: 'Electric', weakness: 'ground', bonus_area: 'Coding & Projects', bonus_multiplier: 2.0, message: "Electric surge — double XP for coding goals today!" },
  { day: 3, type: 'Psychic', weakness: 'dark', bonus_area: 'Mental Wellness', bonus_multiplier: 1.5, message: "Psychic focus — wellness goals supercharged today!" },
  { day: 4, type: 'Dragon', weakness: 'ice', bonus_area: 'Discipline & Habits', bonus_multiplier: 1.5, message: "Dragon stamina — habit goals give bonus XP today!" },
  { day: 5, type: 'Fighting', weakness: 'flying', bonus_area: 'Personal Goals', bonus_multiplier: 2.0, message: "FRIDAY FIGHT — double XP on all personal goals!" },
  { day: 6, type: 'Normal', weakness: 'none', bonus_area: 'ALL', bonus_multiplier: 1.25, message: "Sunday rest — all goals give 1.25x XP. Recover well!" },
];

export function getTodayTypeChallenge() {
  const day = new Date().getDay();
  return TYPE_CALENDAR[day];
}

export function getBonusXP(goal, typeChallenge) {
  if (!typeChallenge) return goal.xp_reward;
  if (typeChallenge.bonus_area === 'ALL') {
    return Math.floor(goal.xp_reward * typeChallenge.bonus_multiplier);
  }
  const line = require('./pokemon').POKEMON_LINES.find(l => l.type === goal.pokemon_type);
  if (line?.area === typeChallenge.bonus_area) {
    return Math.floor(goal.xp_reward * typeChallenge.bonus_multiplier);
  }
  return goal.xp_reward;
}
