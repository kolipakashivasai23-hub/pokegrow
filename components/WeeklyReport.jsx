import { useEffect, useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  Image, 
  Dimensions, 
  ScrollView 
} from 'react-native';
import { COLORS } from '../constants/colors';
import { POKEMON_LINES, SPRITE_URL } from '../constants/pokemon';
import { useStore } from '../store/useStore';
import { supabase } from '../lib/supabase';

const { width } = Dimensions.get('window');

export default function WeeklyReport({ visible, onClose }) {
  const { goals = [], appStats, completedSidequestIds = [] } = useStore();
  const [journalCount, setJournalCount] = useState(0);

  useEffect(() => {
    async function loadJournalCount() {
      try {
        const { count } = await supabase.from('journal').select('*', { count: 'exact', head: true });
        setJournalCount(count || 0);
      } catch (e) {}
    }
    if (visible) {
      loadJournalCount();
    }
  }, [visible]);

  // Analytical calculations
  const oneWeekAgo = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return date;
  }, []);

  const weeklyGoals = useMemo(() => {
    return goals.filter(
      (g) => g.is_complete && g.completed_at && new Date(g.completed_at) >= oneWeekAgo
    );
  }, [goals, oneWeekAgo]);

  const weeklyXP = useMemo(() => {
    return weeklyGoals.reduce((sum, g) => sum + (g.xp_reward || 0), 0);
  }, [weeklyGoals]);

  const highlightGoal = useMemo(() => {
    if (weeklyGoals.length === 0) return null;
    return weeklyGoals.reduce((max, g) => (g.xp_reward || 0) > (max.xp_reward || 0) ? g : max, weeklyGoals[0]);
  }, [weeklyGoals]);

  // Pokémon that gained the most XP this week
  const topPokemon = useMemo(() => {
    if (weeklyGoals.length === 0) return null;
    const typeMap = {};
    weeklyGoals.forEach((g) => {
      typeMap[g.pokemon_type] = (typeMap[g.pokemon_type] || 0) + (g.xp_reward || 0);
    });

    let topType = null;
    let topXP = 0;
    Object.keys(typeMap).forEach((type) => {
      if (typeMap[type] > topXP) {
        topXP = typeMap[type];
        topType = type;
      }
    });

    if (!topType) return null;
    const line = POKEMON_LINES.find((l) => l.type === topType);
    return line ? { ...(line.daily || line.weekly || line.longterm).stages[0], totalXP: topXP } : null;
  }, [weeklyGoals]);

  const motivationalMessage = useMemo(() => {
    if (weeklyXP <= 50) return 'Every journey starts somewhere. Show up tomorrow 💪';
    if (weeklyXP <= 200) return 'Solid week Trainer. Keep building the habit 🔥';
    if (weeklyXP <= 500) return 'Impressive week! Your team is growing strong ⚡';
    return 'LEGENDARY WEEK! You are built different 🌟';
  }, [weeklyXP]);

  const weekDateRange = useMemo(() => {
    const today = new Date();
    const lastMonday = new Date(today);
    lastMonday.setDate(today.getDate() - 6);
    
    const format = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${format(lastMonday)} — ${format(today)}`;
  }, []);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <Text style={styles.header}>WEEKLY REPORT</Text>
            <Text style={styles.dateRange}>{weekDateRange}</Text>

            {/* Total XP massive number */}
            <View style={styles.xpCard}>
              <Text style={styles.xpNum}>+{weeklyXP}</Text>
              <Text style={styles.xpLabel}>XP Earned This Week</Text>
            </View>

            {/* 4 grid stats */}
            <View style={styles.statsGrid}>
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{weeklyGoals.length}</Text>
                <Text style={styles.statLabelText}>Goals Done</Text>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{appStats.current_daily_streak ?? 0}</Text>
                <Text style={styles.statLabelText}>Streak Days</Text>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{completedSidequestIds.length}</Text>
                <Text style={styles.statLabelText}>Quests Done</Text>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{journalCount}</Text>
                <Text style={styles.statLabelText}>Journal Entries</Text>
              </View>
            </View>

            {/* Highlight card */}
            {highlightGoal && (
              <View style={styles.sectionCard}>
                <Text style={styles.sectionLabel}>HIGHLIGHT OF THE WEEK</Text>
                <Text style={styles.sectionTitle}>{highlightGoal.title}</Text>
                <Text style={styles.sectionDesc}>Earned +{highlightGoal.xp_reward} XP</Text>
              </View>
            )}

            {/* Top Pokemon progress */}
            {topPokemon && (
              <View style={styles.pokemonProgressCard}>
                <Text style={styles.sectionLabel}>TOP POKÉMON PROGRESS</Text>
                <View style={styles.pokemonRow}>
                  <Image source={{ uri: SPRITE_URL(topPokemon.id) }} style={styles.sprite} />
                  <View style={styles.pokemonInfo}>
                    <Text style={styles.pokemonName}>{topPokemon.name}</Text>
                    <Text style={styles.pokemonDesc}>Gained +{topPokemon.totalXP} XP this week!</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Motivational statement */}
            <View style={styles.motivationalCard}>
              <Text style={styles.motivationalText}>{motivationalMessage}</Text>
            </View>

            {/* Start New Week button */}
            <TouchableOpacity 
              style={styles.closeBtn} 
              onPress={onClose}
              activeOpacity={0.9}
            >
              <Text style={styles.closeBtnText}>START NEW WEEK ✓</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  container: {
    backgroundColor: COLORS.BG,
    borderRadius: 24,
    width: '100%',
    maxHeight: '92%',
    borderWidth: 2,
    borderColor: COLORS.BORDER,
    overflow: 'hidden',
  },
  scrollContent: {
    padding: 22,
    alignItems: 'center',
  },
  header: {
    color: COLORS.YELLOW,
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 8,
    marginTop: 6,
  },
  dateRange: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    marginBottom: 20,
  },

  xpCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    paddingVertical: 18,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 16,
  },
  xpNum: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 34,
  },
  xpLabel: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    marginTop: 4,
    textTransform: 'uppercase',
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
  },
  statCell: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 14,
    width: '48%',
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 10,
  },
  statVal: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 18,
  },
  statLabelText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 9,
    marginTop: 4,
    textTransform: 'uppercase',
  },

  sectionCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    padding: 14,
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 16,
  },
  sectionLabel: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 9,
    letterSpacing: 1,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
  },
  sectionDesc: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    marginTop: 4,
  },

  pokemonProgressCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    padding: 14,
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 20,
  },
  pokemonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  sprite: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  pokemonInfo: {
    marginLeft: 12,
    flex: 1,
  },
  pokemonName: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
  },
  pokemonDesc: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    marginTop: 2,
  },

  motivationalCard: {
    width: '100%',
    paddingHorizontal: 8,
    marginBottom: 24,
  },
  motivationalText: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontStyle: 'italic',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },

  closeBtn: {
    backgroundColor: COLORS.YELLOW,
    borderRadius: 16,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  closeBtnText: {
    color: '#000000',
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
  },
});
