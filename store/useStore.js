import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { POKEMON_LINES, SPECIAL_SIDEQUESTS } from '../constants/pokemon';
import { supabase } from '../lib/supabase';
import { checkLegendaryUnlocks } from '../lib/checkLegendaryUnlocks';
import { checkDailySidequests } from '../lib/checkSidequests';
import { checkBadgeUnlocks } from '../lib/checkBadgeUnlocks';
import { getTodayTypeChallenge, getBonusXP } from '../constants/typeCalendar';
import { generateDiaryEntry } from '../lib/generateDiaryEntry';
import { RIVAL_TRAINERS } from '../constants/trainers';


const STORAGE_KEY = 'pokegrow:store:v2';
const isUuid = (value) => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export const useStore = create((set, get) => ({
  goals: [],
  pokemonRoster: POKEMON_LINES.flatMap((p, index) => {
    const isParty = index < 6;
    return [
      { pokemon_type: p.type, repeat_type: 'daily', current_xp: 0, evolution_stage: 0, in_party: isParty, box_slot: isParty ? null : (index - 6) * 3 },
      { pokemon_type: p.type, repeat_type: 'weekly', current_xp: 0, evolution_stage: 0, in_party: false, box_slot: index * 3 + 1 },
      { pokemon_type: p.type, repeat_type: 'longterm', current_xp: 0, evolution_stage: 0, in_party: false, box_slot: index * 3 + 2 },
    ];
  }),
  pendingEvolution: null,
  todayXP: 0,

  // Stats state
  appStats: {
    total_goals_completed: 0,
    total_xp_earned: 0,
    current_daily_streak: 0,
    best_daily_streak: 0,
    last_active_date: null,
  },

  // Legendaries unlock state
  unlockedLegendaries: [],
  pendingLegendaryUnlock: null,

  // Sidequests, Badges, Toasts & Nicknames state
  completedSidequestIds: [],
  earnedBadgeKeys: [],
  pendingToast: null,
  pendingBadge: null,
  pokemonNicknames: {},
  pokemonDiary: [],
  unlockedTrainerIds: ['blue'],
  activeChallenge: null,

  setGoals: (goals) => {
    const today = new Date().toDateString();
    
    // 1. Calculate local corrected states to ensure the UI is immediately correct
    const processedGoals = (goals || []).map((g) => {
      if (g.is_permanent_complete) return g;
      const lastDate = g.last_completed_date
        ? new Date(g.last_completed_date).toDateString()
        : null;
      
      let isComplete = g.is_complete;
      if (g.repeat_type === 'daily' || g.type === 'daily') {
        isComplete = lastDate === today;
      } else if (g.repeat_type === 'weekly' || g.type === 'weekly') {
        const daysSince = g.last_completed_date
          ? (new Date() - new Date(g.last_completed_date)) / (1000 * 60 * 60 * 24)
          : 99;
        isComplete = daysSince < 7;
      } else if (g.repeat_type === 'monthly' || g.type === 'monthly' || g.repeat_type === 'longterm' || g.type === 'longterm') {
        const daysSince = g.last_completed_date
          ? (new Date() - new Date(g.last_completed_date)) / (1000 * 60 * 60 * 24)
          : 99;
        isComplete = daysSince < 30;
      }
      return { ...g, is_complete: isComplete };
    });
    
    set({ goals: processedGoals });

    // 2. Perform background batch uncheck in Supabase for all expired recurring goals
    const expiredIds = (goals || [])
      .filter((g) => {
        if (g.is_permanent_complete || !g.is_complete) return false;
        const lastDate = g.last_completed_date
          ? new Date(g.last_completed_date).toDateString()
          : null;
        
        const isDaily = g.repeat_type === 'daily' || g.type === 'daily';
        if (isDaily && lastDate !== today) return true;
        
        const isWeekly = g.repeat_type === 'weekly' || g.type === 'weekly';
        if (isWeekly) {
          const daysSince = g.last_completed_date
            ? (new Date() - new Date(g.last_completed_date)) / (1000 * 60 * 60 * 24)
            : 99;
          if (daysSince >= 7) return true;
        }
        
        const isMonthly = g.repeat_type === 'monthly' || g.type === 'monthly' || g.repeat_type === 'longterm' || g.type === 'longterm';
        if (isMonthly) {
          const daysSince = g.last_completed_date
            ? (new Date() - new Date(g.last_completed_date)) / (1000 * 60 * 60 * 24)
            : 99;
          if (daysSince >= 30) return true;
        }
        
        return false;
      })
      .map((g) => g.id);

    if (expiredIds.length > 0) {
      // Fire and forget batch reset in background
      supabase
        .from('goals')
        .update({ is_complete: false })
        .in('id', expiredIds)
        .then(({ error }) => {
          if (error) {
            console.warn('Supabase background goals reset failed:', error);
          }
        });
    }
  },
  addGoal: (goal) => set((state) => ({ goals: [...state.goals, goal] })),

  loadAppStats: async () => {
    try {
      const { data, error } = await supabase.from('app_stats').select('*');
      if (!error && data && data.length > 0) {
        set({ appStats: data[0] });
      } else {
        const defaultStats = {
          total_goals_completed: 0,
          total_xp_earned: 0,
          current_daily_streak: 0,
          best_daily_streak: 0,
          last_active_date: null,
        };
        const { data: inserted, error: insertError } = await supabase
          .from('app_stats')
          .insert([defaultStats])
          .select('*');
        if (!insertError && inserted && inserted.length > 0) {
          set({ appStats: inserted[0] });
        }
      }
    } catch (e) {
      console.warn('loadAppStats exception:', e);
    }
  },

  updateAppStats: async (xpReward) => {
    try {
      const { appStats } = get();
      const todayStr = new Date().toISOString().split('T')[0];
      
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      let newStreak = appStats.current_daily_streak;
      if (appStats.last_active_date === yesterdayStr) {
        newStreak += 1;
      } else if (appStats.last_active_date === todayStr) {
        // Streak remains same
      } else {
        newStreak = 1;
      }

      const newBest = Math.max(newStreak, appStats.best_daily_streak ?? 0);

      const updatedStats = {
        ...appStats,
        total_goals_completed: (appStats.total_goals_completed ?? 0) + 1,
        total_xp_earned: (appStats.total_xp_earned ?? 0) + xpReward,
        current_daily_streak: newStreak,
        best_daily_streak: newBest,
        last_active_date: todayStr,
      };

      set({ appStats: updatedStats });

      // Save to Supabase
      if (appStats.id) {
        await supabase
          .from('app_stats')
          .update({
            total_goals_completed: updatedStats.total_goals_completed,
            total_xp_earned: updatedStats.total_xp_earned,
            current_daily_streak: updatedStats.current_daily_streak,
            best_daily_streak: updatedStats.best_daily_streak,
            last_active_date: updatedStats.last_active_date,
          })
          .eq('id', appStats.id);
      } else {
        const { data, error } = await supabase
          .from('app_stats')
          .insert([
            {
              total_goals_completed: updatedStats.total_goals_completed,
              total_xp_earned: updatedStats.total_xp_earned,
              current_daily_streak: updatedStats.current_daily_streak,
              best_daily_streak: updatedStats.best_daily_streak,
              last_active_date: updatedStats.last_active_date,
            }
          ])
          .select('*');
        if (!error && data && data[0]) {
          set({ appStats: data[0] });
        }
      }
    } catch (e) {
      console.warn('updateAppStats exception:', e);
    }
    await get().checkTrainerUnlocks();
  },

  loadUnlockedLegendaries: async () => {
    try {
      const { data, error } = await supabase.from('unlocked_legendaries').select('*');
      if (!error && data) {
        set({ unlockedLegendaries: data });
      }
    } catch (e) {
      console.warn('loadUnlockedLegendaries exception:', e);
    }
  },

  loadCompletedSidequests: async () => {
    try {
      const { data, error } = await supabase.from('completed_sidequests').select('*');
      if (!error && data) {
        set({ completedSidequestIds: data.map(q => q.quest_id) });
      }
    } catch (e) {
      console.warn('loadCompletedSidequests failed:', e);
    }
  },

  completeSidequest: async (quest) => {
    const { completedSidequestIds, updateAppStats } = get();
    if (completedSidequestIds.includes(quest.id)) return;

    set({ completedSidequestIds: [...completedSidequestIds, quest.id] });

    try {
      await supabase.from('completed_sidequests').insert([{ quest_id: quest.id }]);
    } catch (e) {
      console.warn('Supabase save completed sidequest failed:', e);
    }

    await updateAppStats(quest.reward_xp);

    // Show sidequest gold toast alert
    set({
      pendingToast: {
        title: 'Sidequest Complete! 🎉',
        subtitle: quest.title,
        xpReward: quest.reward_xp,
        isSidequest: true,
      }
    });
  },

  loadEarnedBadges: async () => {
    try {
      const { data, error } = await supabase.from('badges').select('*');
      if (!error && data) {
        set({ earnedBadgeKeys: data.map(b => b.badge_key) });
      }
    } catch (e) {
      console.warn('loadEarnedBadges failed:', e);
    }
  },

  awardBadge: async (badgeKey) => {
    const { earnedBadgeKeys } = get();
    if (earnedBadgeKeys.includes(badgeKey)) return;

    set({ earnedBadgeKeys: [...earnedBadgeKeys, badgeKey] });

    try {
      await supabase.from('badges').insert([{ badge_key: badgeKey }]);
    } catch (e) {
      console.warn('Supabase awardBadge failed:', e);
    }
  },

  loadPokemonNicknames: async () => {
    try {
      const { data, error } = await supabase.from('pokemon_roster').select('pokemon_type, nickname');
      if (!error && data) {
        const nicknames = {};
        data.forEach(row => {
          if (row.nickname) {
            nicknames[row.pokemon_type] = row.nickname;
          }
        });
        set({ pokemonNicknames: nicknames });
      }
    } catch (e) {
      console.warn('loadPokemonNicknames failed:', e);
    }
  },

  updatePokemonNickname: async (pokemonType, nickname) => {
    const { pokemonNicknames } = get();
    set({
      pokemonNicknames: {
        ...pokemonNicknames,
        [pokemonType]: nickname
      }
    });

    try {
      await supabase
        .from('pokemon_roster')
        .update({ nickname })
        .eq('pokemon_type', pokemonType);
    } catch (e) {
      console.warn('Supabase update nickname failed:', e);
    }
  },

  loadPokemonDiary: async () => {
    try {
      const { data, error } = await supabase.from('pokemon_diary').select('*').order('created_at', { ascending: true });
      if (!error && data) {
        set({ pokemonDiary: data });
      }
    } catch (e) {
      console.warn('loadPokemonDiary failed:', e);
    }
  },

  addDiaryEntry: async (pokemonType, eventType, entryText) => {
    const { pokemonDiary } = get();
    const newEntry = {
      id: Math.random().toString(),
      pokemon_type: pokemonType,
      entry: entryText,
      event_type: eventType,
      created_at: new Date().toISOString(),
    };
    set({ pokemonDiary: [...pokemonDiary, newEntry] });

    try {
      await supabase.from('pokemon_diary').insert([{
        pokemon_type: pokemonType,
        entry: entryText,
        event_type: eventType,
      }]);
    } catch (e) {
      console.warn('Supabase save diary entry failed:', e);
    }
  },

  sendToPCBox: async (pokemonType, repeatType) => {
    const { pokemonRoster } = get();
    const partyCount = pokemonRoster.filter(p => p.in_party).length;
    if (partyCount <= 1) return false; // Enforce at least 1 in party

    // Find first empty box slot (0, 1, 2...)
    const usedSlots = pokemonRoster.filter(p => !p.in_party).map(p => p.box_slot ?? 0);
    let nextSlot = 0;
    while (usedSlots.includes(nextSlot)) {
      nextSlot++;
    }

    const nextRoster = pokemonRoster.map(p => {
      if (p.pokemon_type === pokemonType && p.repeat_type === repeatType) {
        return { ...p, in_party: false, box_slot: nextSlot };
      }
      return p;
    });

    set({ pokemonRoster: nextRoster });

    try {
      await supabase
        .from('pokemon_roster')
        .update({ in_party: false, box_slot: nextSlot })
        .eq('pokemon_type', pokemonType)
        .eq('repeat_type', repeatType);
    } catch (e) {}
    return true;
  },

  takeFromPCBox: async (pokemonType, repeatType) => {
    const { pokemonRoster } = get();
    const partyCount = pokemonRoster.filter(p => p.in_party).length;
    if (partyCount >= 6) return false; // Enforce party cap of 6!

    const nextRoster = pokemonRoster.map(p => {
      if (p.pokemon_type === pokemonType && p.repeat_type === repeatType) {
        return { ...p, in_party: true, box_slot: null };
      }
      return p;
    });

    set({ pokemonRoster: nextRoster });

    try {
      await supabase
        .from('pokemon_roster')
        .update({ in_party: true, box_slot: null })
        .eq('pokemon_type', pokemonType)
        .eq('repeat_type', repeatType);
    } catch (e) {}
    return true;
  },

  updateRosterXp: async (pokemonType, repeatType, xpToAdd) => {
    const { updatePokemonXP, updateAppStats } = get();
    updatePokemonXP(pokemonType, repeatType, xpToAdd);
    await updateAppStats(xpToAdd);
    await get().checkBadges();
  },

  setPendingToast: (toast) => {
    set({ pendingToast: toast });
  },

  setPendingBadge: (badge) => {
    set({ pendingBadge: badge });
  },

  checkBadges: async () => {
    const stats = get().appStats;
    const roster = get().pokemonRoster;
    const goalsList = get().goals;
    const badgeKeys = get().earnedBadgeKeys;
    const unlockedLegendaries = get().unlockedLegendaries;

    try {
      const { count: journalCount } = await supabase.from('journal').select('*', { count: 'exact', head: true });
      const evolutionsCount = roster.filter(p => p && p.evolution_stage > 0).length;
      const legendariesUnlocked = unlockedLegendaries.length;

      const dynamicStats = {
        ...stats,
        evolutions_count: evolutionsCount,
        legendaries_unlocked: legendariesUnlocked,
      };

      const newBadges = await checkBadgeUnlocks(dynamicStats, goalsList, journalCount || 0, badgeKeys);
      if (newBadges && newBadges.length > 0) {
        // Add new badges to earned keys
        const nextKeys = [...badgeKeys, ...newBadges.map(b => b.key)];
        set({ earnedBadgeKeys: nextKeys });

        // Show badge unlock celebration toast for the first new badge
        set({ pendingBadge: newBadges[0] });
      }
    } catch (err) {
      console.warn('checkBadges failed:', err);
    }
  },

  completeGoal: async (goalId) => {
    const { goals, updatePokemonXP, updateAppStats, unlockedLegendaries, pokemonRoster, evaluateBadges } = get();
    const goal = (goals || []).find((g) => g && g.id === goalId);
    if (!goal) return;

    const todayKey = new Date().toDateString();
    const completedToday = goal.completed_at && new Date(goal.completed_at).toDateString() === todayKey;
    if (completedToday) return;

    const completedAt = new Date().toISOString();
    const today = new Date().toDateString();

    const currentStreak = (goal.current_streak ?? 0) + 1;
    const bestStreak = Math.max(currentStreak, goal.best_streak ?? 0);

    // Calculate Type Weakness Matchup Bonus XP
    const todayChallenge = getTodayTypeChallenge();
    const actualXpReward = getBonusXP(goal, todayChallenge);
    const hasBonus = actualXpReward > goal.xp_reward;

    // Calculate evolution incoming flags before update
    const line = POKEMON_LINES.find((l) => l && l.type === goal.pokemon_type) ?? POKEMON_LINES[0];
    const goalRepeatType = ['daily', 'weekly', 'longterm'].includes(goal.repeat_type || goal.type) ? (goal.repeat_type || goal.type) : 'daily';
    const lineFreq = line[goalRepeatType] || line.daily;
    
    const rosterItem = pokemonRoster.find((p) => p.pokemon_type === goal.pokemon_type && p.repeat_type === goalRepeatType);
    const currentXP = rosterItem ? rosterItem.current_xp : 0;
    const currentStageIdx = rosterItem ? rosterItem.evolution_stage : 0;
    const currentStage = lineFreq.stages[currentStageIdx];
    
    const evolutionIncoming = (currentXP + actualXpReward) >= currentStage.xpRequired &&
                              currentStageIdx < lineFreq.stages.length - 1;

    // Trigger sliding toast overlay with matchup bonus info
    set({
      pendingToast: {
        title: 'Goal Complete!',
        subtitle: goal.title,
        xpReward: actualXpReward,
        hasBonus: hasBonus,
        bonusMultiplier: hasBonus ? (actualXpReward / goal.xp_reward) : 1,
        pokemonName: get().pokemonNicknames[`${goal.pokemon_type}:${goalRepeatType}`] || get().pokemonNicknames[goal.pokemon_type] || currentStage.name,
        pokemonId: currentStage.id,
        evolutionIncoming: evolutionIncoming,
      }
    });

    // 1. Save to Supabase (streaks, complete status)
    if (isUuid(goalId)) {
      try {
        await supabase
          .from('goals')
          .update({
            is_complete: true,
            completed_at: completedAt,
            last_completed_date: today,
            current_streak: currentStreak,
            best_streak: bestStreak,
          })
          .eq('id', goalId);
      } catch (err) {
        console.warn('Supabase goals complete update exception:', err);
      }
    }

    // 2. Update local state
    set((state) => ({
      goals: state.goals.map((g) =>
        g.id === goalId 
          ? { 
              ...g, 
              is_complete: true, 
              completed_at: completedAt, 
              last_completed_date: today,
              current_streak: currentStreak,
              best_streak: bestStreak
            } 
          : g
      ),
      todayXP: state.todayXP + actualXpReward,
    }));

    // 3. Add XP to corresponding Pokemon
    const goalRepeatTypeForXp = ['daily', 'weekly', 'longterm'].includes(goal.repeat_type || goal.type) ? (goal.repeat_type || goal.type) : 'daily';
    updatePokemonXP(goal.pokemon_type, goalRepeatTypeForXp, actualXpReward);

    // Auto-generate companion diary logs
    const currentName = get().pokemonNicknames[`${goal.pokemon_type}:${goalRepeatType}`] || get().pokemonNicknames[goal.pokemon_type] || currentStage.name;
    const entryText = generateDiaryEntry(rosterItem, currentName, 'goal_completed', {
      goalTitle: goal.title,
      xp: actualXpReward,
    });
    await get().addDiaryEntry(goal.pokemon_type, 'goal_completed', entryText);

    // Auto-generate streak milestone logs if appropriate
    if ([7, 14, 30].includes(currentStreak)) {
      const streakText = generateDiaryEntry(rosterItem, currentName, 'streak_milestone', {
        streak: currentStreak,
      });
      await get().addDiaryEntry(goal.pokemon_type, 'streak_milestone', streakText);
    }

    // 4. Update daily stats & persistence
    await updateAppStats(actualXpReward);
    await get().updateChallengeProgress(1);

    // 5. Evaluate Legendary Unlocks
    const currentStats = get().appStats;
    const currentRoster = get().pokemonRoster;
    const unlockedIds = get().unlockedLegendaries.map((item) =>
      typeof item === 'object' ? item.pokemon_id : item
    );

    try {
      const newUnlocks = await checkLegendaryUnlocks(currentStats, currentRoster, unlockedIds);
      if (newUnlocks && newUnlocks.length > 0) {
        set({
          pendingLegendaryUnlock: newUnlocks[0],
          unlockedLegendaries: [...unlockedLegendaries, ...newUnlocks.map((u) => ({
            pokemon_id: u.id,
            pokemon_name: u.name,
            unlocked_at: new Date().toISOString()
          }))],
        });
      }
    } catch (err) {
      console.warn('Check legendary unlocks exception:', err);
    }

    // 6. Evaluate daily sidequests completions
    try {
      const { data: journalData } = await supabase.from('journal').select('*');
      const completedQuests = get().completedSidequestIds;
      const latestStats = get().appStats;
      const latestGoals = get().goals;
      const newQuests = checkDailySidequests(latestStats, latestGoals, journalData || [], completedQuests);
      for (const quest of newQuests) {
        await get().completeSidequest(quest);
      }
    } catch (err) {
      console.warn('Check daily sidequests exception:', err);
    }

    // 7. Evaluate earned badges
    await get().checkBadges();
  },

  resetDailyGoals: () => {
    const today = new Date().toDateString();
    set((state) => ({
      goals: state.goals.map((g) => {
        if (g.is_permanent_complete) return g;
        const lastDate = g.last_completed_date
          ? new Date(g.last_completed_date).toDateString()
          : null;
        if (g.repeat_type === 'daily' && lastDate !== today) {
          return { ...g, is_complete: false };
        }
        if (g.repeat_type === 'weekly') {
          const daysSince = g.last_completed_date
            ? (new Date() - new Date(g.last_completed_date)) / (1000 * 60 * 60 * 24)
            : 99;
          if (daysSince >= 7) return { ...g, is_complete: false };
        }
        if (g.repeat_type === 'monthly' || g.repeat_type === 'longterm') {
          const daysSince = g.last_completed_date
            ? (new Date() - new Date(g.last_completed_date)) / (1000 * 60 * 60 * 24)
            : 99;
          if (daysSince >= 30) return { ...g, is_complete: false };
        }
        return g;
      }),
    }));
  },

  updatePokemonXP: (pokemonType, repeatType, xpToAdd) => {
    const { pokemonRoster } = get();
    const normalizedRepeat = ['daily', 'weekly', 'longterm'].includes(repeatType) ? repeatType : 'daily';
    
    const pokemon = pokemonRoster.find((p) => p.pokemon_type === pokemonType && p.repeat_type === normalizedRepeat);
    if (!pokemon) return;
    
    const line = POKEMON_LINES.find((l) => l.type === pokemonType);
    const lineFreq = line[normalizedRepeat];
    const newXP = pokemon.current_xp + xpToAdd;
    const currentStage = lineFreq.stages[pokemon.evolution_stage];
    
    const shouldEvolve = newXP >= currentStage.xpRequired &&
      pokemon.evolution_stage < lineFreq.stages.length - 1;
      
    set((state) => ({
      pokemonRoster: state.pokemonRoster.map((p) =>
        p.pokemon_type === pokemonType && p.repeat_type === normalizedRepeat
          ? { ...p, current_xp: newXP } 
          : p
      ),
      pendingEvolution: shouldEvolve ? {
        pokemonType,
        repeatType: normalizedRepeat,
        fromStage: pokemon.evolution_stage,
        toStage: pokemon.evolution_stage + 1,
        fromName: lineFreq.stages[pokemon.evolution_stage].name,
        toName: lineFreq.stages[pokemon.evolution_stage + 1].name,
        fromId: lineFreq.stages[pokemon.evolution_stage].id,
        toId: lineFreq.stages[pokemon.evolution_stage + 1].id,
      } : null,
    }));
  },

  confirmEvolution: async () => {
    const { pendingEvolution, pokemonRoster, addDiaryEntry } = get();
    if (!pendingEvolution) return;

    // Generate evolution diary entry
    const evolvedName = pendingEvolution.toName;
    const rosterItem = pokemonRoster.find(p => p.pokemon_type === pendingEvolution.pokemonType && p.repeat_type === pendingEvolution.repeatType);
    const entryText = generateDiaryEntry(rosterItem, evolvedName, 'evolution', {
      toName: evolvedName,
    });

    set((state) => ({
      pokemonRoster: state.pokemonRoster.map((p) =>
        p.pokemon_type === pendingEvolution.pokemonType && p.repeat_type === pendingEvolution.repeatType
          ? { ...p, evolution_stage: pendingEvolution.toStage, current_xp: 0 }
          : p),
      pendingEvolution: null,
    }));

    await addDiaryEntry(pendingEvolution.pokemonType, 'evolution', entryText);
    await get().checkBadges();
  },

  closeLegendaryUnlock: () => {
    set({ pendingLegendaryUnlock: null });
  },

  loadTrainerData: async () => {
    try {
      // 1. Fetch unlocked trainers
      const { data: utData, error: utError } = await supabase.from('unlocked_trainers').select('*');
      if (!utError && utData && utData.length > 0) {
        set({ unlockedTrainerIds: utData.map(t => t.trainer_id) });
      } else {
        const totalGoals = get().appStats?.total_goals_completed ?? 0;
        const localUnlocked = RIVAL_TRAINERS.filter(r => totalGoals >= r.unlock_goals).map(r => r.id);
        set({ unlockedTrainerIds: localUnlocked.length > 0 ? localUnlocked : ['blue'] });
      }

      // 2. Fetch active challenge
      const { data: tcData, error: tcError } = await supabase
        .from('trainer_challenges')
        .select('*')
        .eq('is_completed', false)
        .order('created_at', { ascending: false });
      
      if (!tcError && tcData && tcData.length > 0) {
        const active = tcData[0];
        const daysDiff = (new Date() - new Date(active.week_start)) / (1000 * 60 * 60 * 24);
        if (daysDiff < 7) {
          set({ activeChallenge: active });
        } else {
          set({ activeChallenge: null });
        }
      } else {
        set({ activeChallenge: null });
      }
    } catch (e) {
      console.warn('loadTrainerData exception:', e);
      const totalGoals = get().appStats?.total_goals_completed ?? 0;
      const localUnlocked = RIVAL_TRAINERS.filter(r => totalGoals >= r.unlock_goals).map(r => r.id);
      set({ unlockedTrainerIds: localUnlocked.length > 0 ? localUnlocked : ['blue'], activeChallenge: null });
    }
  },

  acceptTrainerChallenge: async (trainerId, challengeDescription, targetValue, bonusXp) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newChallenge = {
      id: Math.random().toString(),
      trainer_id: trainerId,
      challenge_description: challengeDescription,
      target_value: targetValue,
      current_value: 0,
      is_completed: false,
      week_start: todayStr,
      bonus_xp_earned: bonusXp,
      created_at: new Date().toISOString(),
    };

    set({ activeChallenge: newChallenge });

    try {
      const { data, error } = await supabase
        .from('trainer_challenges')
        .insert([{
          trainer_id: trainerId,
          challenge_description: challengeDescription,
          target_value: targetValue,
          current_value: 0,
          is_completed: false,
          week_start: todayStr,
          bonus_xp_earned: bonusXp,
        }])
        .select('*');
      if (!error && data && data.length > 0) {
        set({ activeChallenge: data[0] });
      }
    } catch (e) {
      console.warn('Supabase acceptTrainerChallenge failed:', e);
    }
  },

  updateChallengeProgress: async (increment = 1) => {
    const { activeChallenge, updateRosterXp, pokemonRoster } = get();
    if (!activeChallenge) return;

    // Check if challenge is expired (week_start > 7 days ago)
    const daysDiff = (new Date() - new Date(activeChallenge.week_start)) / (1000 * 60 * 60 * 24);
    if (daysDiff >= 7) {
      set({ activeChallenge: null });
      return;
    }

    const nextVal = (activeChallenge.current_value ?? 0) + increment;
    const isCompleted = nextVal >= activeChallenge.target_value;

    const updated = {
      ...activeChallenge,
      current_value: nextVal,
      is_completed: isCompleted,
    };

    if (isCompleted) {
      const activeCompanion = pokemonRoster.find(p => p.in_party) || pokemonRoster[0];
      if (activeCompanion) {
        await updateRosterXp(activeCompanion.pokemon_type, activeCompanion.repeat_type, activeChallenge.bonus_xp_earned ?? 100);
      }
      
      set({
        activeChallenge: null,
        pendingToast: {
          title: 'RIVAL CHALLENGE COMPLETED! 🏆',
          subtitle: `Defeated rival's challenge: "${activeChallenge.challenge_description}"`,
          xpReward: activeChallenge.bonus_xp_earned ?? 100,
          isRivalChallenge: true,
        }
      });
    } else {
      set({ activeChallenge: updated });
    }

    try {
      if (isCompleted) {
        if (isUuid(activeChallenge.id)) {
          await supabase
            .from('trainer_challenges')
            .update({ current_value: nextVal, is_completed: true })
            .eq('id', activeChallenge.id);
        } else {
          await supabase
            .from('trainer_challenges')
            .update({ current_value: nextVal, is_completed: true })
            .eq('challenge_description', activeChallenge.challenge_description);
        }
      } else {
        if (isUuid(activeChallenge.id)) {
          await supabase
            .from('trainer_challenges')
            .update({ current_value: nextVal })
            .eq('id', activeChallenge.id);
        } else {
          await supabase
            .from('trainer_challenges')
            .update({ current_value: nextVal })
            .eq('challenge_description', activeChallenge.challenge_description);
        }
      }
    } catch (e) {
      console.warn('Supabase updateChallengeProgress failed:', e);
    }
  },

  checkTrainerUnlocks: async () => {
    const { appStats, unlockedTrainerIds } = get();
    const totalGoals = appStats?.total_goals_completed ?? 0;

    const newlyUnlocked = [];
    RIVAL_TRAINERS.forEach(r => {
      if (totalGoals >= r.unlock_goals && !unlockedTrainerIds.includes(r.id)) {
        newlyUnlocked.push(r);
      }
    });

    if (newlyUnlocked.length > 0) {
      const nextIds = [...unlockedTrainerIds, ...newlyUnlocked.map(r => r.id)];
      set({ unlockedTrainerIds: nextIds });

      for (const trainer of newlyUnlocked) {
        try {
          await supabase.from('unlocked_trainers').insert([{
            trainer_id: trainer.id,
            trainer_type: 'rival'
          }]);
        } catch (e) {
          console.warn('Supabase save unlocked trainer failed:', e);
        }
      }

      const latest = newlyUnlocked[newlyUnlocked.length - 1];
      set({
        pendingToast: {
          title: 'New Rival Appeared! ⚔️',
          subtitle: `${latest.name} wants to battle! "${latest.catchphrase}"`,
          isRivalUnlock: true,
          rivalSprite: latest.signature_pokemon_id,
        }
      });
    }
  },

  resetAllData: async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      
      try {
        await Promise.all([
          supabase.from('goals').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
          supabase.from('app_stats').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
          supabase.from('pokemon_roster').delete().neq('pokemon_type', ''),
          supabase.from('badges').delete().neq('badge_key', ''),
          supabase.from('completed_sidequests').delete().neq('quest_id', ''),
          supabase.from('journal').delete().neq('id', '00000000-0000-0000-0000-000000000000')
        ]);
      } catch (e) {
        console.warn('Supabase delete tables failed:', e);
      }

      set({
        goals: [],
        pokemonRoster: POKEMON_LINES.flatMap((p, index) => {
          const isParty = index < 6;
          return [
            { pokemon_type: p.type, repeat_type: 'daily', current_xp: 0, evolution_stage: 0, in_party: isParty, box_slot: isParty ? null : (index - 6) * 3 },
            { pokemon_type: p.type, repeat_type: 'weekly', current_xp: 0, evolution_stage: 0, in_party: false, box_slot: index * 3 + 1 },
            { pokemon_type: p.type, repeat_type: 'longterm', current_xp: 0, evolution_stage: 0, in_party: false, box_slot: index * 3 + 2 },
          ];
        }),
        todayXP: 0,
        appStats: {
          total_goals_completed: 0,
          total_xp_earned: 0,
          current_daily_streak: 0,
          best_daily_streak: 0,
          last_active_date: null,
        },
        unlockedLegendaries: [],
        pendingLegendaryUnlock: null,
        completedSidequestIds: [],
        earnedBadgeKeys: [],
        pendingToast: null,
        pendingBadge: null,
        pokemonNicknames: {},
        pokemonDiary: [],
        unlockedTrainerIds: ['blue'],
        activeChallenge: null,
      });

      const defaultStats = {
        total_goals_completed: 0,
        total_xp_earned: 0,
        current_daily_streak: 0,
        best_daily_streak: 0,
        last_active_date: null,
      };
      const { data: inserted, error: insertError } = await supabase
        .from('app_stats')
        .insert([defaultStats])
        .select('*');
      if (!insertError && inserted && inserted.length > 0) {
        set({ appStats: inserted[0] });
      }
      return true;
    } catch (err) {
      console.error('Failed to reset data:', err);
      return false;
    }
  },
}));

// Hydrate store from AsyncStorage
(async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      useStore.setState({
        goals: data.goals ?? useStore.getState().goals,
        pokemonRoster: data.pokemonRoster ?? useStore.getState().pokemonRoster,
        todayXP: data.todayXP ?? useStore.getState().todayXP,
        appStats: data.appStats ?? useStore.getState().appStats,
        unlockedLegendaries: data.unlockedLegendaries ?? useStore.getState().unlockedLegendaries,
        completedSidequestIds: data.completedSidequestIds ?? useStore.getState().completedSidequestIds,
        earnedBadgeKeys: data.earnedBadgeKeys ?? useStore.getState().earnedBadgeKeys,
        pokemonNicknames: data.pokemonNicknames ?? useStore.getState().pokemonNicknames,
        pokemonDiary: data.pokemonDiary ?? useStore.getState().pokemonDiary,
        unlockedTrainerIds: data.unlockedTrainerIds ?? useStore.getState().unlockedTrainerIds,
        activeChallenge: data.activeChallenge ?? useStore.getState().activeChallenge,
      });
    }
  } catch (e) {}

  // Sync diary records and trainer states from Supabase
  try {
    await useStore.getState().loadPokemonDiary();
  } catch (err) {}
  try {
    await useStore.getState().loadTrainerData();
  } catch (err) {}
})();

// Subscribe to store changes and persist selected slices
useStore.subscribe(
  async (state) => {
    try {
      const slice = {
        goals: state.goals,
        pokemonRoster: state.pokemonRoster,
        todayXP: state.todayXP,
        appStats: state.appStats,
        unlockedLegendaries: state.unlockedLegendaries,
        completedSidequestIds: state.completedSidequestIds,
        earnedBadgeKeys: state.earnedBadgeKeys,
        pokemonNicknames: state.pokemonNicknames,
        pokemonDiary: state.pokemonDiary,
        unlockedTrainerIds: state.unlockedTrainerIds,
        activeChallenge: state.activeChallenge,
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
    } catch (e) {}
  }
);
