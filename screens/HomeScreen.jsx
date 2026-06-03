import { useEffect, useState, useRef, useMemo } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  Animated,
  Modal,
  Alert,
  Platform,
  Linking
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useStore } from '../store/useStore';
import { COLORS } from '../constants/colors';
import { POKEMON_LINES, SPRITE_URL } from '../constants/pokemon';
import { supabase } from '../lib/supabase';
import PokemonSprite from '../components/PokemonSprite';
import { DAILY_QUOTES } from '../constants/quotes';
import { sendStreakWarning, sendEvolutionReady } from '../lib/notifications';
import { getTrainerLevelInfo } from '../lib/trainerLevel';
import { getMood, POKEMON_MOODS } from '../constants/moods';
import { getTodayTypeChallenge } from '../constants/typeCalendar';
import { RIVAL_TRAINERS, COMPANION_TRAINERS, getActiveRival, getActiveCompanions } from '../constants/trainers';
import TrainerRoomScreen from './TrainerRoomScreen';
import BattleScreen from './BattleScreen';



// Stat Count Up component for premium feel
function CountUp({ value, prefix = '' }) {
  const [displayVal, setDisplayVal] = useState(0);

  useEffect(() => {
    let start = displayVal;
    const end = parseInt(value, 10) || 0;
    if (start === end) {
      setDisplayVal(end);
      return;
    }

    const duration = 800; // 800ms count-up
    const range = end - start;
    let currentStep = 0;
    const steps = 25;
    const stepTime = Math.max(Math.floor(duration / steps), 15);

    const timer = setInterval(() => {
      currentStep++;
      const nextVal = Math.round(start + (range * (currentStep / steps)));
      if (currentStep >= steps) {
        setDisplayVal(end);
        clearInterval(timer);
      } else {
        setDisplayVal(nextVal);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [value]);

  return <Text style={styles.statNum}>{prefix}{displayVal}</Text>;
}

// Timing-interpolated Animated XP Bar
function XPBar({ progress }) {
  const safeProgress = isNaN(progress) ? 0 : Math.min(Math.max(progress, 0), 1);
  const animatedWidth = useRef(new Animated.Value(safeProgress)).current;

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: safeProgress,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [safeProgress]);

  const widthPercent = animatedWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.xpBg}>
      <Animated.View style={[styles.xpFill, { width: widthPercent }]} />
    </View>
  );
}

// Custom GoalItem component with spring-scale animations
function GoalItem({ goal, onComplete, getRepeatColor, getRepeatLabel, dateKey }) {
  const scaleVal = useRef(new Animated.Value(1)).current;
  const completedToday = goal.completed_at && new Date(goal.completed_at).toDateString() === dateKey;

  const handlePress = () => {
    if (completedToday) return;

    // Trigger checkbox pop animation
    Animated.sequence([
      Animated.timing(scaleVal, { toValue: 1.3, duration: 150, useNativeDriver: true }),
      Animated.timing(scaleVal, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      onComplete(goal.id);
    });
  };

  return (
    <TouchableOpacity
      style={[styles.taskItem, completedToday && styles.taskItemDone]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <Animated.View style={[
        styles.checkbox, 
        completedToday && styles.checkboxDone,
        { transform: [{ scale: scaleVal }] }
      ]}>
        {completedToday && <Text style={styles.checkmark}>✓</Text>}
      </Animated.View>
      
      <View style={styles.taskInfo}>
        <Text style={[styles.taskTitle, completedToday && styles.strikethrough]} numberOfLines={1}>
          {goal.title}
        </Text>
        {goal.task_description ? (
          <Text style={styles.taskDescription} numberOfLines={1}>
            {goal.task_description}
          </Text>
        ) : goal.description ? (
          <Text style={styles.taskDescription} numberOfLines={1}>
            {goal.description}
          </Text>
        ) : null}
      </View>

      {/* Goal Streak fire badge */}
      {goal.current_streak > 0 && (
        <Text style={styles.streakBadge}>🔥 {goal.current_streak}</Text>
      )}

      <View style={styles.taskRight}>
        <View style={[styles.repeatBadge, { backgroundColor: getRepeatColor(goal.repeat_type) + '22' }]}>
          <Text style={[styles.repeatBadgeText, { color: getRepeatColor(goal.repeat_type) }]}>
            {getRepeatLabel(goal.repeat_type || goal.type)}
          </Text>
        </View>
        <View style={styles.xpPill}>
          <Text style={styles.xpPillText}>+{goal.xp_reward} XP</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// Custom Roster companion card managing its own local dynamic mood states and animations
function PokeCompanionCard({ entry, pokemonNicknames, goals, appStats, completeGoal, getRepeatColor, getRepeatLabel, dateKey }) {
  const nickKey = `${entry.pokemon_type}:${entry.repeat_type}`;
  const displayName = pokemonNicknames[nickKey] || pokemonNicknames[entry.pokemon_type] || entry.stage?.name || 'Pokémon';

  const mood = getMood(entry, goals, appStats) || POKEMON_MOODS.NEUTRAL;
  const speechBubbles = mood?.speechBubbles ?? ["Let's do our best!"];
  const goalsCount = (goals || []).length;
  const bubbleText = speechBubbles.length > 0
    ? speechBubbles[goalsCount % speechBubbles.length]
    : "Let's do our best!";

  // Animation values
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    bounceAnim.setValue(0);
    pulseAnim.setValue(1);

    if (mood.key === 'happy') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(bounceAnim, { toValue: -8, duration: 500, useNativeDriver: true }),
          Animated.timing(bounceAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else if (mood.key === 'excited') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.1, duration: 300, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [mood.key]);

  const spriteStyle = [
    styles.sprite,
    mood.key === 'happy' && { transform: [{ translateY: bounceAnim }] },
    mood.key === 'excited' && { transform: [{ scale: pulseAnim }] },
    mood.key === 'sad' && { transform: [{ rotate: '-5deg' }] },
    mood.key === 'sleeping' && { opacity: 0.7 },
  ];

  return (
    <View style={styles.pokeCardContainer}>
      {/* Pokemon Header */}
      <View style={styles.pokeCard}>
        {/* Mood indicator pill top right */}
        <View style={[styles.moodPill, { backgroundColor: mood.color + '26', borderColor: mood.color }]}>
          <View style={[styles.moodDot, { backgroundColor: mood.color }]} />
          <Text style={[styles.moodText, { color: mood.color }]}>{mood.label}</Text>
        </View>

        <View style={styles.pokeCardHeader}>
          {/* Sprite and Speech bubble */}
          <View style={styles.spriteWithBubble}>
            <View style={styles.bubbleContainer}>
              <View style={styles.speechBubble}>
                <Text style={styles.bubbleText}>"{bubbleText}"</Text>
              </View>
              <View style={styles.bubbleArrow} />
            </View>
            <View style={styles.spriteContainer}>
              {mood.key === 'sleeping' && <Text style={styles.zzzText}>Zzz...</Text>}
              <Animated.View style={spriteStyle}>
                <PokemonSprite pokemonId={entry.stage?.id ?? 4} size={70} />
              </Animated.View>
            </View>
          </View>

          <View style={styles.pokeInfo}>
            <Text style={styles.pokeName}>{displayName}</Text>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
              <View style={styles.areaTag}>
                <Text style={styles.areaTagText}>{entry.line.emoji} {entry.line.area}</Text>
              </View>
              <View style={[
                styles.freqTag,
                { 
                  backgroundColor: entry.repeat_type === 'daily' 
                    ? 'rgba(229,183,59,0.06)' 
                    : entry.repeat_type === 'weekly' 
                      ? 'rgba(77,195,255,0.06)' 
                      : 'rgba(236,72,153,0.06)' 
                }
              ]}>
                <Text style={[
                  styles.freqTagText, 
                  { 
                    color: entry.repeat_type === 'daily' 
                      ? COLORS.YELLOW 
                      : entry.repeat_type === 'weekly' 
                        ? COLORS.WATER 
                        : COLORS.FAIRY 
                  }
                ]}>
                  {entry.repeat_type === 'daily' ? '🕒 Daily' : entry.repeat_type === 'weekly' ? '📅 Weekly' : '🏆 Long Term'}
                </Text>
              </View>
            </View>
            <Text style={styles.stageText}>Stage {entry.evolution_stage + 1}</Text>
          </View>
        </View>

        <View style={styles.xpRow}>
          <Text style={styles.xpLabel}>{entry.current_xp} / {entry.xpRequired} XP</Text>
          <Text style={styles.xpLabel}>{Math.round(entry.xpPercent * 100)}%</Text>
        </View>
        {/* Custom Timed XP Bar */}
        <XPBar progress={entry.xpPercent} />
      </View>

      {/* Active Tasks Section */}
      <View style={styles.tasksSection}>
        <Text style={styles.tasksTitle}>ACTIVE TASKS</Text>
        {entry.goals.map((goal) => (
          <GoalItem
            key={goal.id}
            goal={goal}
            onComplete={completeGoal}
            getRepeatColor={getRepeatColor}
            getRepeatLabel={getRepeatLabel}
            dateKey={dateKey}
          />
        ))}
      </View>
    </View>
  );
}


export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { 
    goals = [], 
    pokemonRoster = [], 
    completeGoal, 
    setGoals, 
    appStats,
    loadAppStats,
    loadUnlockedLegendaries,
    pokemonNicknames = {},
    loadPokemonNicknames,
    activeChallenge,
    loadTrainerData
  } = useStore();

  const { level: trainerLevel } = getTrainerLevelInfo(appStats?.total_xp_earned ?? 0);

  // Core Expansion states
  const [battleScreenVisible, setBattleScreenVisible] = useState(false);
  const [typeChallengeModalVisible, setTypeChallengeModalVisible] = useState(false);
  const [trainerRoomVisible, setTrainerRoomVisible] = useState(false);

  const activeRival = getActiveRival(appStats) ?? RIVAL_TRAINERS.find(r => r.id === 'blue') ?? RIVAL_TRAINERS[0];
  const todayTypeChallenge = getTodayTypeChallenge() ?? { type: 'Normal', weakness: 'none', bonus_area: 'ALL', bonus_multiplier: 1.0, message: '' };
  const todayType = todayTypeChallenge?.type ?? 'Normal';
  
  const rivalTauntsList = activeRival?.taunts ?? ["..."];
  const rivalTaunt = rivalTauntsList[new Date().getDay() % rivalTauntsList.length];

  const [loading, setLoading] = useState(true);
  const [trainerName, setTrainerName] = useState('Trainer');

  // Subtle loop scale pulse on pokemon container
  const pulseVal = useRef(new Animated.Value(1)).current;

  const getMascotSpeech = () => {
    const streak = appStats?.current_daily_streak ?? 0;
    const currentHour = new Date().getHours();
    
    // Check if daily goals are completed
    const dailyGoals = (goals || []).filter(g => g && !g.is_permanent_complete && (g.repeat_type === 'daily' || g.type === 'daily'));
    const allDailyDone = dailyGoals.length > 0 && dailyGoals.every(g => g && g.completed_at && new Date(g.completed_at).toDateString() === dateKey);

    if (allDailyDone) {
      return `Hoo! You finished all your daily goals today, ${trainerName}! Rowlet is so proud of you! 🎉`;
    }
    if (streak > 0 && currentHour >= 21) {
      return `Oh no! Your ${streak} day streak is in danger, ${trainerName}! Complete a daily goal before midnight to keep it burning! 😰`;
    }
    if (streak >= 5) {
      return `Hoo! A ${streak} day streak, ${trainerName}? That's incredible! You are building an unbreakable habit! 🦉🔥`;
    }
    if (currentHour < 12) {
      return `Good morning, ${trainerName}! Start your day strong. Which goal are we checking off first? 📚`;
    }
    if (todayQuote) {
      return `"${todayQuote.quote}" — ${todayQuote.pokemon} says this to inspire you today! 💚`;
    }
    return `Every single step counts, no matter how small. Rowlet is cheering you on, ${trainerName}! 🦉💚`;
  };

  const activeCompanionsList = useMemo(() => {
    return getActiveCompanions(appStats, goals || [], (useStore.getState().pokemonDiary || []).length);
  }, [appStats, goals]);

  const companionMessage = useMemo(() => {
    if (!activeCompanionsList || activeCompanionsList.length === 0) return null;
    const dayIndex = new Date().getDate();
    const companion = activeCompanionsList[dayIndex % activeCompanionsList.length];
    if (!companion) return null;
    
    const companionNameLen = companion.name?.length ?? 0;
    const msgLen = companion.support_messages?.length ?? 0;
    if (msgLen === 0) return null;
    
    const msgSeed = (new Date().getDate() + companionNameLen) % msgLen;
    const supportMsg = companion.support_messages[msgSeed];
    
    return {
      companion,
      message: supportMsg,
    };
  }, [activeCompanionsList]);

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true);
      await loadAppStats();
      await loadUnlockedLegendaries();
      await loadPokemonNicknames();
      await loadTrainerData();
      try {
        const savedName = await AsyncStorage.getItem('pref:trainer_name');
        if (savedName) setTrainerName(savedName);
      } catch (e) {}
      try {
        const { data, error } = await supabase.from('goals').select('*').order('created_at', { ascending: false });
        if (!error && data) {
          setGoals(data);
        }
      } catch (err) {
        console.warn('Supabase fetch goals exception:', err);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();

    // Check battery optimization for reliable notifications on Android
    async function checkBatteryOptimisation() {
      if (Platform.OS === 'android') {
        try {
          const shown = await AsyncStorage.getItem('battery_prompt_shown');
          if (shown) return;

          await AsyncStorage.setItem('battery_prompt_shown', 'true');

          Alert.alert(
            '🔋 Enable Reliable Notifications',
            'To receive PokéGrow notifications on time, please disable battery optimisation for this app.\n\nSettings → Apps → PokéGrow → Battery → Unrestricted',
            [
              {
                text: 'Open Settings',
                onPress: () => Linking.openSettings(),
              },
              {
                text: 'Later',
                style: 'cancel',
              },
            ]
          );
        } catch (e) {
          console.warn('Battery optimisation check error:', e);
        }
      }
    }
    checkBatteryOptimisation();
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseVal, { toValue: 1.02, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseVal, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, [pulseVal]);

  const dateFull = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const dateKey = new Date().toDateString();

  // Alert triggers on loading finished
  useEffect(() => {
    if (loading) return;

    const triggerAlerts = async () => {
      // 1. Streak warning: past 9 PM, streak > 0, daily goals incomplete
      const currentHour = new Date().getHours();
      const streak = appStats?.current_daily_streak ?? 0;
      
      const incompleteDailyGoals = (goals || []).some((g) => {
        if (!g) return false;
        const completedToday = g.completed_at && new Date(g.completed_at).toDateString() === dateKey;
        return !completedToday && !g.is_permanent_complete && (g.repeat_type === 'daily' || g.type === 'daily');
      });

      if (streak > 0 && currentHour >= 21 && incompleteDailyGoals) {
        sendStreakWarning(streak);
      }

      // 2. Evolution alert: within 50 XP of next threshold
      (pokemonRoster || []).forEach((entry) => {
        if (!entry) return;
        const line = POKEMON_LINES.find((item) => item.type === entry.pokemon_type);
        if (!line) return;
        const lineFreq = line[entry.repeat_type] || line.daily;
        const stagesList = lineFreq?.stages ?? [];
        const currentStageIdx = entry.evolution_stage ?? 0;
        if (stagesList.length === 0 || currentStageIdx >= stagesList.length - 1) return;
        const currentStage = stagesList[currentStageIdx];
        if (!currentStage) return;
        const xpThreshold = currentStage.xpRequired;
        const xpRemaining = xpThreshold - (entry.current_xp ?? 0);
        if (xpRemaining > 0 && xpRemaining <= 50) {
          const nickKey = `${entry.pokemon_type}:${entry.repeat_type}`;
          const nickname = pokemonNicknames[nickKey] || pokemonNicknames[entry.pokemon_type] || currentStage.name;
          sendEvolutionReady(nickname);
        }
      });
    };

    triggerAlerts();
  }, [loading, goals, pokemonRoster, appStats, pokemonNicknames]);

  const getRepeatLabel = (repeatType) => {
    if (repeatType === 'daily') return 'Daily';
    if (repeatType === 'weekly') return 'Weekly';
    if (repeatType === 'longterm') return 'Long Term';
    return 'Daily';
  };

  const getRepeatColor = (repeatType) => {
    if (repeatType === 'daily') return '#60a5fa';
    if (repeatType === 'weekly') return '#a78bfa';
    if (repeatType === 'longterm') return '#f472b6';
    return '#60a5fa';
  };

  const getDayOfYear = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  };

  const dayOfYear = getDayOfYear();
  const todayQuote = DAILY_QUOTES[dayOfYear % 15];

  const rosterCards = (pokemonRoster || [])
    .filter((entry) => entry && entry.in_party)
    .map((entry) => {
      const line = POKEMON_LINES.find((item) => item.type === entry.pokemon_type) ?? POKEMON_LINES[0];
      const lineFreq = line[entry.repeat_type] || line.daily;
      const stagesList = lineFreq?.stages ?? [];
      const stageIndex = Math.min(entry.evolution_stage ?? 0, stagesList.length - 1);
      const stage = stagesList[stageIndex] ?? stagesList[0] ?? { id: 4, name: 'Pokémon', xpRequired: 100 };
      const xpRequired = stage.xpRequired || 100;
      const currentXp = entry.current_xp ?? 0;
      const xpPercent = isNaN(currentXp / xpRequired) ? 0 : Math.min(currentXp / xpRequired, 1);

      const pokemonGoals = (goals || []).filter((g) => {
        if (!g) return false;
        const goalRepeatType = ['daily', 'weekly', 'longterm'].includes(g.repeat_type || g.type) ? (g.repeat_type || g.type) : 'daily';
        return g.pokemon_type === entry.pokemon_type && goalRepeatType === entry.repeat_type;
      });

      return {
        ...entry,
        line,
        stage,
        xpRequired,
        xpPercent,
        goals: pokemonGoals,
      };
    })
    .filter((card) => card.goals && card.goals.length > 0);

  if (loading) {
    return (
      <View style={[styles.safe, styles.centerWrapper, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={COLORS.YELLOW} />
      </View>
    );
  }

  return (
    <View style={[styles.safe, { paddingTop: insets.top }]}>
      <ScrollView 
        style={styles.scroll} 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.container} 
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.date}>{dateFull.toUpperCase()}</Text>
            <Text style={styles.greeting}>Hey, {trainerName} 👋</Text>
          </View>
          <View style={styles.levelBadge}>
            <Text style={styles.levelLabel}>LVL</Text>
            <Text style={styles.levelNumber}>{trainerLevel}</Text>
          </View>
        </View>

        {/* Today's Type Matchup Challenge Banner */}
        <TouchableOpacity 
          style={[
            styles.typeChallengeBanner,
            { 
              borderColor: todayType === 'Fire' ? 'rgba(239, 68, 68, 0.4)' : 
                           todayType === 'Water' ? 'rgba(59, 130, 246, 0.4)' : 
                           todayType === 'Electric' ? 'rgba(245, 158, 11, 0.4)' : 
                           todayType === 'Psychic' ? 'rgba(168, 85, 247, 0.4)' : 
                           todayType === 'Dragon' ? 'rgba(99, 102, 241, 0.4)' : 
                           todayType === 'Fighting' ? 'rgba(220, 38, 38, 0.4)' : 'rgba(107, 114, 128, 0.4)'
            }
          ]}
          onPress={() => setTypeChallengeModalVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.typeBannerLeft}>
            <Text style={styles.typeBannerEmoji}>
              {todayType === 'Fire' ? '🔥' : 
               todayType === 'Water' ? '💧' : 
               todayType === 'Electric' ? '⚡' : 
               todayType === 'Psychic' ? '🔮' : 
               todayType === 'Dragon' ? '🐉' : 
               todayType === 'Fighting' ? '👊' : '⭐'}
            </Text>
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.typeBannerTitle}>TODAY'S TYPE CHALLENGE</Text>
              <Text style={styles.typeBannerValue}>{todayType.toUpperCase()} MATCHUP</Text>
              <Text style={styles.typeBannerBonus}>{todayTypeChallenge?.bonus_multiplier ?? 1.0}x XP Reward → {todayTypeChallenge?.bonus_area ?? 'All'} Goals</Text>
            </View>
          </View>
          <Ionicons name="information-circle-outline" size={18} color={COLORS.MUTED} />
        </TouchableOpacity>

        {/* Floating Minimalist Mascot Card */}
        <View style={styles.mascotCard}>
          <PokemonSprite pokemonId={722} size={65} />
          <View style={styles.speechBubble}>
            <View style={styles.speechArrow} />
            <Text style={styles.mascotTitle}>ROWLET</Text>
            <Text style={styles.mascotSpeech}>
              {getMascotSpeech()}
            </Text>
          </View>
        </View>

        {companionMessage && companionMessage.companion && (
          <TouchableOpacity 
            style={styles.companionSupportCard}
            onPress={() => setTrainerRoomVisible(true)}
            activeOpacity={0.8}
          >
            <PokemonSprite 
              pokemonId={companionMessage.companion?.signature_pokemon_id ?? 4} 
              size={36} 
            />
            <View style={styles.companionSupportDetails}>
              <Text style={styles.companionSupportHeader}>
                📢 {(companionMessage.companion?.name ?? 'COMPANION').toUpperCase()}'S SUPPORT
              </Text>
              <Text style={styles.companionSupportText}>
                "{companionMessage.message ?? 'Let\'s keep grinding!'}"
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Glassmorphic Stats Row with Animated CountUps */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <CountUp value={appStats.total_goals_completed} />
            <Text style={styles.statLabel}>Goals Done</Text>
          </View>
          <View style={styles.statCard}>
            <CountUp value={appStats.current_daily_streak} />
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statCard}>
            <CountUp value={appStats.total_xp_earned} prefix="+" />
            <Text style={styles.statLabel}>XP Earned</Text>
          </View>
        </View>

        {/* Dynamic Active Rival Card */}
        <TouchableOpacity 
          style={styles.rivalCard}
          onPress={() => setTrainerRoomVisible(true)}
          activeOpacity={0.8}
        >
          <PokemonSprite pokemonId={activeRival?.sprite_pokemon_id ?? 9} size={60} />
          <View style={styles.rivalInfo}>
            <View style={styles.rivalHeader}>
              <Text style={styles.rivalTitle}>RIVAL: {(activeRival?.name ?? 'BLUE').toUpperCase()}</Text>
              {activeChallenge && activeChallenge.trainer_id === activeRival?.id && (
                <View style={styles.challengeBadge}>
                  <Text style={styles.challengeBadgeText}>ACTIVE CHALLENGE</Text>
                </View>
              )}
            </View>
            
            {activeChallenge && activeChallenge.trainer_id === activeRival?.id ? (
              <View style={{ marginTop: 6 }}>
                <Text style={styles.activeChallengeDesc} numberOfLines={2}>
                  "{activeChallenge.challenge_description || 'Beat your rival!'}"
                </Text>
                <View style={[styles.progressTrackBg, { marginTop: 8 }]}>
                  <View style={[
                    styles.progressTrackFill, 
                    { 
                      width: `${activeChallenge.target_value > 0 ? Math.min(((activeChallenge.current_value ?? 0) / activeChallenge.target_value) * 100, 100) : 0}%`,
                      backgroundColor: '#ef4444' 
                    }
                  ]} />
                </View>
                <Text style={styles.challengeProgressText}>
                  Progress: {activeChallenge.current_value ?? 0} / {activeChallenge.target_value ?? 0} completed
                </Text>
              </View>
            ) : (
              <View>
                <Text style={styles.rivalQuote}>"{rivalTaunt || '...'}"</Text>
                <Text style={styles.rivalActionHint}>⚔️ Tap to accept weekly challenge!</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>YOUR POKÉMON</Text>

        {rosterCards.length === 0 ? (
          /* Illustrated empty state */
          <View style={styles.emptyContainer}>
            <PokemonSprite pokemonId={4} size={80} />
            <Text style={styles.emptyTitle}>Your team is waiting!</Text>
            <Text style={styles.emptySubtitle}>Add your first goal 🎯</Text>
          </View>
        ) : (
          rosterCards.map((entry) => (
            <PokeCompanionCard
              key={`${entry.pokemon_type}:${entry.repeat_type}`}
              entry={entry}
              pokemonNicknames={pokemonNicknames}
              goals={goals}
              appStats={appStats}
              completeGoal={completeGoal}
              getRepeatColor={getRepeatColor}
              getRepeatLabel={getRepeatLabel}
              dateKey={dateKey}
            />
          ))
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Floating focused Battle Screen launcher button */}
      <TouchableOpacity 
        style={styles.floatingBattleBtn}
        onPress={() => setBattleScreenVisible(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.floatingBattleIcon}>⚔️</Text>
      </TouchableOpacity>

      {/* Today's Type Challenge details Modal */}
      <Modal visible={typeChallengeModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>DAILY TYPE BATTLE</Text>
            <Text style={styles.modalSubtitle}>Today's matchup weakness details</Text>
            
            <View style={styles.typeDetailsCard}>
              <Text style={styles.typeDetailsEmoji}>
                {todayType === 'Fire' ? '🔥' : 
                 todayType === 'Water' ? '💧' : 
                 todayType === 'Electric' ? '⚡' : 
                 todayType === 'Psychic' ? '🔮' : 
                 todayType === 'Dragon' ? '🐉' : 
                 todayType === 'Fighting' ? '👊' : '⭐'}
              </Text>
              <Text style={styles.typeDetailsName}>{todayType.toUpperCase()} CHALLENGE</Text>
              <Text style={styles.typeDetailsMsg}>{todayTypeChallenge?.message ?? ''}</Text>
              <View style={styles.typeDetailsDivider} />
              <Text style={styles.typeDetailsXP}>XP MULTIPLIER: {todayTypeChallenge?.bonus_multiplier ?? 1.0}x</Text>
              <Text style={styles.typeDetailsArea}>TARGET AREA: {todayTypeChallenge?.bonus_area ?? 'All'}</Text>
            </View>

            <TouchableOpacity onPress={() => setTypeChallengeModalVisible(false)} style={styles.modalCloseBtn} activeOpacity={0.8}>
              <Text style={styles.modalCloseBtnText}>CLOSE ✓</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Trainer Room Screen Modal */}
      <TrainerRoomScreen visible={trainerRoomVisible} onClose={() => setTrainerRoomVisible(false)} />

      {/* Battle/Focus Screen Modal */}
      <BattleScreen visible={battleScreenVisible} onClose={() => setBattleScreenVisible(false)} />
      </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.BG },
  scroll: { flex: 1 },
  container: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 40 },
  centerWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  date: { fontSize: 9, color: COLORS.MUTED, marginBottom: 4, fontFamily: 'Nunito_900Black', letterSpacing: 1.5 },
  greeting: { fontSize: 26, fontFamily: 'Nunito_900Black', color: COLORS.TEXT, letterSpacing: -0.5 },
  levelBadge: {
    backgroundColor: COLORS.SURFACE,
    borderColor: 'rgba(229, 183, 59, 0.25)',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 4,
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  levelLabel: {
    fontSize: 9,
    fontFamily: 'Nunito_900Black',
    color: COLORS.MUTED,
    letterSpacing: 0.5,
  },
  levelNumber: {
    fontSize: 16,
    fontFamily: 'Nunito_900Black',
    color: COLORS.YELLOW,
  },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  statCard: { 
    flex: 1, 
    backgroundColor: COLORS.SURFACE, 
    borderRadius: 16, 
    paddingVertical: 14, 
    paddingHorizontal: 8, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: COLORS.BORDER, 
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 2,
  },
  statNum: { fontSize: 20, fontFamily: 'Nunito_900Black', color: COLORS.YELLOW },
  statLabel: { fontSize: 9, color: COLORS.MUTED, fontFamily: 'Nunito_700Bold', marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  sectionTitle: { fontSize: 10, color: COLORS.MUTED, fontFamily: 'Nunito_900Black', letterSpacing: 1.5, marginTop: 24, marginBottom: 12, textTransform: 'uppercase' },
  pokeCardContainer: { 
    marginBottom: 20, 
    borderRadius: 20, 
    overflow: 'hidden', 
    borderWidth: 1, 
    borderColor: COLORS.BORDER,
    backgroundColor: COLORS.SURFACE2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  pokeCard: { 
    backgroundColor: COLORS.SURFACE2, 
    padding: 18, 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(255, 255, 255, 0.04)' 
  },
  pokeCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sprite: { width: 70, height: 70 },
  pokeInfo: { flex: 1, marginLeft: 12 },
  pokeName: { fontSize: 17, fontFamily: 'Nunito_900Black', color: COLORS.TEXT },
  areaTag: { backgroundColor: 'rgba(255, 255, 255, 0.03)', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginTop: 6, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' },
  areaTagText: { fontSize: 10, color: COLORS.FIRE, fontFamily: 'Nunito_700Bold' },
  stageText: { fontSize: 10, color: COLORS.MUTED, fontFamily: 'Nunito_700Bold', marginTop: 6 },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  xpLabel: { fontSize: 10, color: COLORS.MUTED, fontFamily: 'Nunito_700Bold' },
  xpBg: { height: 6, backgroundColor: 'rgba(255, 255, 255, 0.04)', borderRadius: 10, overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: COLORS.FIRE, borderRadius: 10 },
  tasksSection: { backgroundColor: COLORS.SURFACE, padding: 18 },
  tasksTitle: { fontSize: 10, color: COLORS.MUTED, fontFamily: 'Nunito_900Black', letterSpacing: 1, marginBottom: 14, textTransform: 'uppercase' },
  taskItem: { 
    backgroundColor: 'rgba(255, 255, 255, 0.015)', 
    borderRadius: 14, 
    padding: 14, 
    marginBottom: 10, 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: COLORS.BORDER,
  },
  taskItemDone: { opacity: 0.4 },
  checkbox: { 
    width: 20, 
    height: 20, 
    borderRadius: 10, 
    borderWidth: 1, 
    borderColor: COLORS.MUTED, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: 12, 
    flexShrink: 0 
  },
  checkboxDone: { backgroundColor: COLORS.YELLOW, borderColor: COLORS.YELLOW },
  checkmark: { color: '#000', fontSize: 11, fontFamily: 'Nunito_900Black' },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 13, fontFamily: 'Nunito_700Bold', color: COLORS.TEXT },
  taskDescription: { fontSize: 10, color: COLORS.MUTED, fontFamily: 'Nunito_400Regular', marginTop: 2 },
  strikethrough: { textDecorationLine: 'line-through' },
  taskRight: { marginLeft: 8, flexShrink: 0, alignItems: 'flex-end', gap: 6 },
  repeatBadge: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' },
  repeatBadgeText: { fontSize: 9, fontFamily: 'Nunito_700Bold' },
  xpPill: { backgroundColor: 'rgba(255,203,5,0.06)', borderRadius: 16, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: 'rgba(229,183,59,0.15)' },
  xpPillText: { fontSize: 10, color: COLORS.YELLOW, fontFamily: 'Nunito_900Black' },
  bottomSpacer: { height: 30 },
  freqTag: { 
    borderRadius: 16, 
    paddingHorizontal: 8, 
    paddingVertical: 3, 
    alignSelf: 'flex-start', 
    borderWidth: 1, 
    borderColor: 'rgba(255, 255, 255, 0.03)' 
  },
  freqTagText: { 
    fontSize: 9.5, 
    fontFamily: 'Nunito_700Bold' 
  },
  mascotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.YELLOW,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 2,
  },
  mascotSprite: {
    width: 65,
    height: 65,
    resizeMode: 'contain',
  },
  speechBubble: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginLeft: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
    position: 'relative',
  },
  speechArrow: {
    position: 'absolute',
    left: -6,
    top: 22,
    width: 10,
    height: 10,
    backgroundColor: COLORS.SURFACE,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
    transform: [{ rotate: '45deg' }],
  },
  mascotTitle: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 9,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  mascotSpeech: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12.5,
    lineHeight: 18,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  emptySprite: {
    width: 80,
    height: 80,
    opacity: 0.5,
  },
  emptyTitle: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 15,
    marginTop: 12,
  },
  emptySubtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    marginTop: 4,
  },

  // Mood and speech bubble styles inside the cards
  moodPill: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 10,
  },
  moodDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  moodText: {
    fontSize: 9.5,
    fontFamily: 'Nunito_900Black',
    textTransform: 'uppercase',
  },
  spriteWithBubble: {
    alignItems: 'center',
    marginRight: 12,
  },
  bubbleContainer: {
    alignItems: 'center',
    marginBottom: 6,
    width: 90,
  },
  speechBubble: {
    backgroundColor: COLORS.SURFACE,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
    width: '100%',
  },
  bubbleText: {
    color: COLORS.TEXT,
    fontSize: 9.5,
    fontFamily: 'Nunito_700Bold',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  bubbleArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: COLORS.SURFACE,
  },
  spriteContainer: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  zzzText: {
    position: 'absolute',
    top: -2,
    right: 0,
    color: '#a78bfa',
    fontFamily: 'Nunito_900Black',
    fontSize: 10,
    transform: [{ rotate: '15deg' }],
  },

  // Floating Battle Screen button styles
  floatingBattleBtn: {
    position: 'absolute',
    bottom: 80,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.YELLOW,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  floatingBattleIcon: {
    fontSize: 24,
  },

  // Type Challenge Banner styles
  typeChallengeBanner: {
    backgroundColor: COLORS.SURFACE,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 2,
  },
  typeBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  typeBannerEmoji: {
    fontSize: 24,
  },
  typeBannerTitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 9,
    letterSpacing: 1,
  },
  typeBannerValue: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 14,
    marginTop: 2,
  },
  typeBannerBonus: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10,
    marginTop: 4,
  },

  // Gary Rival Card styles
  rivalCard: {
    backgroundColor: COLORS.SURFACE,
    borderColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  rivalSprite: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  rivalInfo: {
    flex: 1,
    marginLeft: 14,
  },
  rivalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rivalTitle: {
    color: '#ef4444',
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  challengeBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: '#ef4444',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  challengeBadgeText: {
    fontSize: 7.5,
    fontFamily: 'Nunito_900Black',
    color: '#ef4444',
  },
  rivalQuote: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12.5,
    fontStyle: 'italic',
    marginTop: 2,
  },
  rivalStatsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.03)',
    paddingTop: 6,
  },
  rivalStatText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 9.5,
  },
  rivalStatValue: {
    color: '#ef4444',
    fontFamily: 'Nunito_900Black',
  },

  // Modal styling shared across expansion elements
  modalCard: {
    width: '90%',
    backgroundColor: COLORS.SURFACE2,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    alignItems: 'center',
  },
  modalTitle: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 18,
    letterSpacing: 0.5,
  },
  modalSubtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    marginTop: 4,
  },
  modalCloseBtn: {
    backgroundColor: COLORS.YELLOW,
    borderRadius: 12,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },
  modalCloseBtnText: {
    color: '#000',
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
  },

  // Daily Challenge details Modal styles
  typeDetailsCard: {
    backgroundColor: COLORS.SURFACE,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    width: '100%',
    alignItems: 'center',
    marginVertical: 20,
  },
  typeDetailsEmoji: {
    fontSize: 48,
  },
  typeDetailsName: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 15,
    marginTop: 10,
  },
  typeDetailsMsg: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12.5,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
  },
  typeDetailsDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    width: '100%',
    marginVertical: 14,
  },
  typeDetailsXP: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 14,
  },
  typeDetailsArea: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    marginTop: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Rival Challenge Modal styles
  rivalModalTitle: {
    color: '#ef4444',
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  rivalModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  rivalModalSprite: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },
  rivalSpeechBubble: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginLeft: 12,
  },
  rivalSpeechText: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  rivalChallengeContainer: {
    width: '100%',
    backgroundColor: COLORS.SURFACE,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    marginVertical: 14,
  },
  rivalChallengeLabel: {
    color: '#ef4444',
    fontFamily: 'Nunito_900Black',
    fontSize: 10.5,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  rivalChallengeDesc: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 14,
  },
  rivalBarRow: {
    marginBottom: 10,
  },
  rivalBarLabel: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 9.5,
    marginBottom: 4,
  },
  rivalBarBg: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  rivalBarFillGary: {
    height: '100%',
    backgroundColor: '#dc2626',
    borderRadius: 4,
  },
  rivalBarFillYou: {
    height: '100%',
    backgroundColor: COLORS.YELLOW,
    borderRadius: 4,
  },
  rivalModalActions: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
    marginTop: 10,
  },
  rivalAcceptBtn: {
    flex: 2,
    backgroundColor: COLORS.YELLOW,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  rivalAcceptBtnText: {
    color: '#000',
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
  },
  rivalCloseBtn: {
    flex: 1,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  rivalCloseBtnText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
  },
  activeChallengeDesc: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold_Italic',
    fontSize: 12.5,
  },
  challengeProgressText: {
    color: COLORS.MUTED,
    fontFamily: 'monospace',
    fontSize: 9.5,
    marginTop: 4,
  },
  rivalActionHint: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 10.5,
    marginTop: 6,
  },
  companionSupportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  companionSupportSprite: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
  },
  companionSupportDetails: {
    flex: 1,
    marginLeft: 12,
  },
  companionSupportHeader: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 9,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  companionSupportText: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold_Italic',
    fontSize: 11.5,
    lineHeight: 16,
  },
  progressTrackBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressTrackFill: {
    height: '100%',
    borderRadius: 4,
  },
});

