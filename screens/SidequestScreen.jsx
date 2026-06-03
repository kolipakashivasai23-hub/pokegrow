import { useEffect, useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store/useStore';
import { COLORS } from '../constants/colors';
import { DAILY_SIDEQUESTS, SPECIAL_SIDEQUESTS, SIDEQUEST_CATEGORIES } from '../constants/sidequests';
import { SPRITE_URL } from '../constants/pokemon';
import { supabase } from '../lib/supabase';

const WEEKLY_SIDEQUESTS = [
  { id: 'weekly_1', title: 'Rare Candy Grind', description: 'Earn 300 total XP this week', reward_xp: 250, emoji: '🍬', difficulty: 'medium', target: 300, type: 'xp' },
  { id: 'weekly_2', title: 'Professor Oak\'s Journal', description: 'Write 4 journal entries this week', reward_xp: 200, emoji: '📓', difficulty: 'medium', target: 4, type: 'journal' },
  { id: 'weekly_3', title: 'Gym Leader Challenge', description: 'Complete 10 total goals this week', reward_xp: 400, emoji: '🏆', difficulty: 'hard', target: 10, type: 'goals' },
];

export default function SidequestScreen() {
  const { completedSidequestIds = [], appStats, goals = [], earnedBadgeKeys = [] } = useStore();
  const [activeTab, setActiveTab] = useState('daily');
  const [dailyCountdown, setDailyCountdown] = useState('');
  const [weeklyCountdown, setWeeklyCountdown] = useState('');
  const [journalCount, setJournalCount] = useState(0);

  useEffect(() => {
    const updateCountdowns = () => {
      const now = new Date();

      // Daily Reset (Midnight)
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      const dailyDiff = midnight - now;
      const dHours = Math.floor(dailyDiff / (1000 * 60 * 60));
      const dMinutes = Math.floor((dailyDiff % (1000 * 60 * 60)) / (1000 * 60));
      const dSeconds = Math.floor((dailyDiff % (1000 * 60)) / 1000);
      setDailyCountdown(`Resets in ${dHours}h ${dMinutes}m ${dSeconds}s`);

      // Weekly Reset (Next Monday 00:00:00 / Sunday Midnight)
      const nextMonday = new Date();
      const currentDay = nextMonday.getDay(); // 0 = Sunday, 1 = Monday...
      const daysToNextMonday = currentDay === 0 ? 1 : 8 - currentDay;
      nextMonday.setDate(nextMonday.getDate() + daysToNextMonday);
      nextMonday.setHours(0, 0, 0, 0);

      const weeklyDiff = nextMonday - now;
      const wDays = Math.floor(weeklyDiff / (1000 * 60 * 60 * 24));
      const wHours = Math.floor((weeklyDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const wMinutes = Math.floor((weeklyDiff % (1000 * 60 * 60)) / (1000 * 60));
      const wSeconds = Math.floor((weeklyDiff % (1000 * 60)) / 1000);

      setWeeklyCountdown(`Resets in ${wDays}d ${wHours}h ${wMinutes}m ${wSeconds}s`);
    };

    updateCountdowns();
    const interval = setInterval(updateCountdowns, 1000);

    async function loadJournalCount() {
      try {
        const { count } = await supabase.from('journal').select('*', { count: 'exact', head: true });
        setJournalCount(count || 0);
      } catch (e) {}
    }
    loadJournalCount();

    return () => clearInterval(interval);
  }, []);

  // Stats values
  const today = new Date().toDateString();
  const questsDoneTodayCount = useMemo(() => {
    return DAILY_SIDEQUESTS.filter(q => completedSidequestIds.includes(q.id)).length;
  }, [completedSidequestIds]);

  const weeklyQuestsProgressCount = useMemo(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weeklyCompletedCount = goals.filter(
      (g) => g.is_complete && g.completed_at && new Date(g.completed_at) >= oneWeekAgo
    ).length;
    return Math.min(weeklyCompletedCount, 10);
  }, [goals]);

  // Difficulty badge colors
  const getDifficultyColor = (diff) => {
    if (diff === 'easy') return '#4caf50';
    if (diff === 'medium') return '#ff9800';
    if (diff === 'hard') return '#f44336';
    return '#a78bfa'; // legendary/mythic
  };

  // Helper to render dynamic sidequest cards
  const renderQuestCard = (quest, type) => {
    const isCompleted = completedSidequestIds.includes(quest.id) || 
      (quest.reward_badge && earnedBadgeKeys.includes(quest.reward_badge));
    const diffColor = getDifficultyColor(quest.difficulty);

    // Calculate progress bars for quests that support it
    let progress = null;
    if (quest.id === 'special_3') {
      progress = { current: appStats.total_goals_completed ?? 0, target: 100 };
    } else if (quest.id === 'special_4') {
      progress = { current: journalCount, target: 30 };
    } else if (quest.id === 'special_6') {
      progress = { current: appStats.best_daily_streak ?? 0, target: 30 };
    } else if (type === 'weekly') {
      if (quest.type === 'xp') {
        progress = { current: appStats.total_xp_earned ?? 0, target: quest.target };
      } else if (quest.type === 'goals') {
        progress = { current: weeklyQuestsProgressCount, target: quest.target };
      } else if (quest.type === 'journal') {
        progress = { current: journalCount, target: quest.target };
      }
    }

    const percent = progress ? Math.min(progress.current / progress.target, 1) : 0;

    return (
      <View 
        key={quest.id} 
        style={[
          styles.questCard,
          { borderLeftWidth: 3.5, borderLeftColor: diffColor },
          isCompleted && styles.questCardCompleted
        ]}
      >
        {/* Top Card Row */}
        <View style={styles.cardHeader}>
          <View style={[styles.emojiHalo, { backgroundColor: diffColor + '0d', shadowColor: diffColor, borderColor: diffColor + '20' }]}>
            <Text style={styles.questEmoji}>{quest.emoji}</Text>
          </View>
          {isCompleted ? (
            <View style={styles.completedBadge}>
              <Text style={styles.completedBadgeText}>COMPLETED ✓</Text>
            </View>
          ) : (
            <View style={[styles.difficultyBadge, { backgroundColor: diffColor + '15', borderColor: diffColor }]}>
              <Text style={[styles.difficultyBadgeText, { color: diffColor }]}>
                {quest.difficulty.toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        {/* Title & Description */}
        <Text style={styles.questTitle}>{quest.title}</Text>
        <Text style={styles.questDescription}>{quest.description}</Text>

        {/* Progress Bar (if available) */}
        {progress && (
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressText}>Progress: {progress.current} / {progress.target}</Text>
              <Text style={styles.progressText}>{Math.round(percent * 100)}%</Text>
            </View>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBarFill, { width: `${percent * 100}%`, backgroundColor: diffColor }]} />
            </View>
          </View>
        )}

        {/* Reward Bottom Row */}
        <View style={styles.rewardRow}>
          {quest.reward_badge ? (
            <View style={styles.badgePill}>
              <Text style={styles.badgePillText}>🏅 Badge: {quest.reward_badge.replace('_', ' ').toUpperCase()}</Text>
            </View>
          ) : quest.id.startsWith('special') ? (
            <View style={styles.goldPill}>
              <Text style={styles.goldPillText}>⭐ Legendary Hint</Text>
            </View>
          ) : (
            <View style={styles.xpPill}>
              <Text style={styles.xpPillText}>+{quest.reward_xp} XP</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView 
        style={styles.scroll} 
        contentContainerStyle={styles.container} 
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>SIDE QUESTS</Text>
          <Text style={styles.headerSubtitle}>
            Complete quests for bonus XP and rare rewards
          </Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{questsDoneTodayCount}</Text>
            <Text style={styles.statLabel}>Quests Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{weeklyQuestsProgressCount}/10</Text>
            <Text style={styles.statLabel}>Weekly Goals</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{earnedBadgeKeys.length}</Text>
            <Text style={styles.statLabel}>Badges Earned</Text>
          </View>
        </View>

        {/* Tab switch bar */}
        <View style={styles.tabBar}>
          {SIDEQUEST_CATEGORIES.map((cat) => {
            const active = activeTab === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[
                  styles.tabButton,
                  active && { borderBottomWidth: 2, borderBottomColor: cat.color }
                ]}
                onPress={() => setActiveTab(cat.key)}
                activeOpacity={0.8}
              >
                <Text style={[
                  styles.tabText,
                  active && styles.tabTextActive
                ]}>
                  {cat.emoji} {cat.label.split(' ')[0]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>


        {/* Countdown header */}
        <View style={styles.countdownContainer}>
          {activeTab === 'daily' && (
            <Text style={styles.countdownText}>⚡ {dailyCountdown}</Text>
          )}
          {activeTab === 'weekly' && (
            <Text style={styles.countdownText}>🗺️ {weeklyCountdown}</Text>
          )}
          {activeTab === 'special' && (
            <Text style={styles.countdownText}>💎 Permanent Challenges</Text>
          )}
        </View>

        {/* Quest Lists Section */}
        <View style={styles.listSection}>
          {activeTab === 'daily' && DAILY_SIDEQUESTS.map(q => renderQuestCard(q, 'daily'))}
          {activeTab === 'weekly' && WEEKLY_SIDEQUESTS.map(q => renderQuestCard(q, 'weekly'))}
          {activeTab === 'special' && SPECIAL_SIDEQUESTS.map(q => renderQuestCard(q, 'special'))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.BG },
  scroll: { flex: 1 },
  container: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 40 },

  header: { marginBottom: 20 },
  headerTitle: { color: COLORS.YELLOW, fontFamily: 'PressStart2P_400Regular', fontSize: 16, letterSpacing: 0.5 },
  headerSubtitle: { color: COLORS.MUTED, fontFamily: 'Nunito_700Bold', fontSize: 12, marginTop: 6, lineHeight: 18 },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statCard: { 
    flex: 1, 
    backgroundColor: COLORS.SURFACE, 
    borderRadius: 16, 
    padding: 14, 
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
  statNum: { fontSize: 18, fontFamily: 'Nunito_900Black', color: COLORS.YELLOW },
  statLabel: { fontSize: 8.5, color: COLORS.MUTED, fontFamily: 'Nunito_700Bold', marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },

  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
    paddingBottom: 0,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 12.5,
    color: COLORS.MUTED,
  },
  tabTextActive: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
  },

  countdownContainer: {
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  countdownText: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 11,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  listSection: {
    gap: 10,
  },
  questCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    padding: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 2,
  },
  questCardCompleted: {
    borderColor: 'rgba(16, 185, 129, 0.15)',
    backgroundColor: 'rgba(16, 185, 129, 0.01)',
    opacity: 0.55,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  emojiHalo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  questEmoji: {
    fontSize: 24,
    lineHeight: 24,
  },
  difficultyBadge: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  difficultyBadgeText: {
    fontSize: 8.5,
    fontFamily: 'Nunito_900Black',
  },
  completedBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderWidth: 1,
    borderColor: COLORS.GREEN,
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  completedBadgeText: {
    color: COLORS.GREEN,
    fontSize: 8.5,
    fontFamily: 'Nunito_900Black',
  },
  questTitle: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 15,
  },
  questDescription: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },

  // Progress Bar styles
  progressContainer: {
    marginTop: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10,
  },
  progressBarBackground: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 10,
  },

  rewardRow: {
    flexDirection: 'row',
    marginTop: 14,
  },
  xpPill: {
    backgroundColor: 'rgba(255,203,5,0.06)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(229,183,59,0.15)',
  },
  xpPillText: {
    fontSize: 10,
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
  },
  badgePill: {
    backgroundColor: 'rgba(167,139,250,0.06)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.15)',
  },
  badgePillText: {
    fontSize: 10,
    color: '#a78bfa',
    fontFamily: 'Nunito_900Black',
  },
  goldPill: {
    backgroundColor: 'rgba(251,191,36,0.06)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.15)',
  },
  goldPillText: {
    fontSize: 10,
    color: '#fbbf24',
    fontFamily: 'Nunito_900Black',
  },
});
