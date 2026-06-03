export const TRAINER_PERKS = [
  { level: 10, name: 'Quick Claw', description: '+10% daily XP bonus', icon: '💅' },
  { level: 20, name: 'Amulet Coin', description: 'Unlock custom neon color themes', icon: '🪙' },
  { level: 30, name: 'Exp. Share', description: 'Double companion sub-level passive gains', icon: '📡' },
  { level: 40, name: 'Shiny Charm', description: 'Unlock holographic sparkling task frames', icon: '✨' },
  { level: 50, name: 'Lucky Egg', description: '+25% XP reward from Hard goals', icon: '🥚' },
  { level: 60, name: 'Silph Scope', description: 'Advanced weekly progress report statistics', icon: '🔍' },
  { level: 70, name: 'Master Ball', description: 'Unlock companion custom glyphs and titles', icon: '🔮' },
  { level: 80, name: 'Sacred Ash', description: 'Auto-revive streaks once per month', icon: '🏺' },
  { level: 90, name: 'Soul Dew', description: 'Unlock ambient background neon lighting', icon: '💧' },
  { level: 100, name: 'Legendary Crown', description: 'Master aura with gold avatar outline', icon: '👑' },
];

export function getTrainerLevelInfo(totalXp) {
  const currentXp = parseInt(totalXp, 10) || 0;
  let level = 1;
  while (level < 100) {
    // RPG Quadratic progression curve: 50 * level * (level + 1)
    const nextLevelXp = 50 * level * (level + 1);
    if (currentXp >= nextLevelXp) {
      level++;
    } else {
      break;
    }
  }

  const currentLevelMinXp = 50 * (level - 1) * level;
  const nextLevelXpThreshold = 50 * level * (level + 1);
  
  let progress = 0;
  if (level < 100) {
    const range = nextLevelXpThreshold - currentLevelMinXp;
    const earnedInRange = currentXp - currentLevelMinXp;
    progress = Math.min(Math.max(earnedInRange / range, 0), 1);
  } else {
    progress = 1; // max level
  }

  return {
    level,
    currentLevelMinXp,
    nextLevelXpThreshold,
    progress,
  };
}
