export function generateDiaryEntry(pokemon, pokemonName, event, data) {
  const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  const templates = {
    goal_completed: [
      `${date} — Trainer completed "${data.goalTitle}" today. I felt a surge of power. +${data.xp} XP!`,
      `${date} — We did it! "${data.goalTitle}" is done. I can feel myself getting stronger.`,
      `${date} — Another goal down. Trainer is getting serious. ${data.xp} XP closer to evolution.`,
    ],
    streak_milestone: [
      `${date} — ${data.streak} days in a row! I've never seen Trainer this focused.`,
      `${date} — Day ${data.streak} of our streak. I won't let Trainer give up now.`,
    ],
    evolution: [
      `${date} — I EVOLVED TODAY! All those goals... they meant something. I am ${data.toName} now!`,
      `${date} — The moment came. All that hard work with Trainer paid off. Evolution complete.`,
    ],
    no_goals: [
      `${date} — Trainer didn't complete any goals today. I waited all day. Maybe tomorrow.`,
      `${date} — A quiet day. No XP earned. I miss when Trainer was on a streak...`,
    ],
    first_meeting: [
      `${date} — Today I met my Trainer. They chose me to help them grow. I won't let them down.`,
    ],
  };

  const options = templates[event] || templates.goal_completed;
  return options[Math.floor(Math.random() * options.length)];
}
