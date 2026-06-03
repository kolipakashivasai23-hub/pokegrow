import { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  Modal, 
  Dimensions,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store/useStore';
import { COLORS } from '../constants/colors';
import { RIVAL_TRAINERS, COMPANION_TRAINERS } from '../constants/trainers';
import { POKEMON_LINES, SPRITE_URL } from '../constants/pokemon';

const { width } = Dimensions.get('window');

export default function TrainerRoomScreen({ visible, onClose }) {
  const { 
    appStats, 
    goals = [], 
    pokemonRoster = [], 
    unlockedTrainerIds = ['blue'], 
    activeChallenge,
    acceptTrainerChallenge 
  } = useStore();

  const [activeTab, setActiveTab] = useState('rivals'); // 'rivals' or 'companions'
  
  // Battle Modal state
  const [battleModalVisible, setBattleModalVisible] = useState(false);
  const [selectedRival, setSelectedRival] = useState(null);

  // Journal entries count fallback
  const [journalCount, setJournalCount] = useState(0);
  useState(() => {
    useStore.getState().loadPokemonDiary().then(() => {
      const count = useStore.getState().pokemonDiary.length;
      setJournalCount(count);
    });
  }, []);

  const totalGoalsCompleted = appStats?.total_goals_completed ?? 0;

  // Calculate unlock progresses
  const getRivalProgress = (rival) => {
    if (unlockedTrainerIds.includes(rival.id)) return 1.0;
    
    if (rival.id === 'steven') {
      const currentStreak = appStats?.current_daily_streak ?? 0;
      return Math.min(currentStreak / 14, 1.0);
    }
    if (rival.id === 'cynthia') {
      // goals in all 10 areas
      const uniqueAreas = new Set(goals.filter(g => g.is_complete || g.completed_at).map(g => {
        const line = POKEMON_LINES.find(l => l.type === g.pokemon_type);
        return line?.area;
      }).filter(Boolean));
      return Math.min(uniqueAreas.size / 10, 1.0);
    }
    if (rival.id === 'diantha') {
      return Math.min(journalCount / 20, 1.0);
    }

    return Math.min(totalGoalsCompleted / rival.unlock_goals, 1.0);
  };

  const getRivalProgressText = (rival) => {
    if (unlockedTrainerIds.includes(rival.id)) return 'UNLOCKED';

    if (rival.id === 'steven') {
      const currentStreak = appStats?.current_daily_streak ?? 0;
      return `${currentStreak} / 14 day streak`;
    }
    if (rival.id === 'cynthia') {
      const uniqueAreas = new Set(goals.filter(g => g.is_complete || g.completed_at).map(g => {
        const line = POKEMON_LINES.find(l => l.type === g.pokemon_type);
        return line?.area;
      }).filter(Boolean));
      return `${uniqueAreas.size} / 10 areas completed`;
    }
    if (rival.id === 'diantha') {
      return `${journalCount} / 20 entries`;
    }

    return `${totalGoalsCompleted} / ${rival.unlock_goals} goals`;
  };

  const getCompanionProgress = (companion) => {
    if (companion.id === 'misty') {
      const psychicCount = goals.filter(g => g.pokemon_type === 'psychic' && (g.is_complete || g.completed_at)).length;
      return Math.min(psychicCount / companion.unlock_goals, 1.0);
    }
    if (companion.id === 'brock') {
      const fightingCount = goals.filter(g => g.pokemon_type === 'fighting' && (g.is_complete || g.completed_at)).length;
      return Math.min(fightingCount / companion.unlock_goals, 1.0);
    }
    if (companion.id === 'may') {
      const ghostCount = goals.filter(g => g.pokemon_type === 'ghost' && (g.is_complete || g.completed_at)).length;
      return Math.min(ghostCount / companion.unlock_goals, 1.0);
    }
    if (companion.id === 'serena') {
      return Math.min(journalCount / companion.unlock_goals, 1.0);
    }
    if (companion.id === 'hau') {
      const socialCount = goals.filter(g => g.pokemon_type === 'normal' && (g.is_complete || g.completed_at)).length;
      return Math.min(socialCount / companion.unlock_goals, 1.0);
    }
    return 0.0;
  };

  const getCompanionProgressText = (companion) => {
    if (companion.id === 'misty') {
      const psychicCount = goals.filter(g => g.pokemon_type === 'psychic' && (g.is_complete || g.completed_at)).length;
      return `${psychicCount} / ${companion.unlock_goals} wellness goals`;
    }
    if (companion.id === 'brock') {
      const fightingCount = goals.filter(g => g.pokemon_type === 'fighting' && (g.is_complete || g.completed_at)).length;
      return `${fightingCount} / ${companion.unlock_goals} fitness goals`;
    }
    if (companion.id === 'may') {
      const ghostCount = goals.filter(g => g.pokemon_type === 'ghost' && (g.is_complete || g.completed_at)).length;
      return `${ghostCount} / ${companion.unlock_goals} creativity goals`;
    }
    if (companion.id === 'serena') {
      return `${journalCount} / ${companion.unlock_goals} diary entries`;
    }
    if (companion.id === 'hau') {
      const socialCount = goals.filter(g => g.pokemon_type === 'normal' && (g.is_complete || g.completed_at)).length;
      return `${socialCount} / ${companion.unlock_goals} social goals`;
    }
    return '';
  };

  // Best companion (highest evolution stage)
  const getBestPokemon = () => {
    const party = pokemonRoster.filter(p => p.in_party);
    if (party.length === 0) return null;
    const sorted = [...party].sort((a, b) => {
      if (b.evolution_stage !== a.evolution_stage) {
        return b.evolution_stage - a.evolution_stage;
      }
      return b.current_xp - a.current_xp;
    });
    const best = sorted[0];
    const line = POKEMON_LINES.find(l => l.type === best.pokemon_type) ?? POKEMON_LINES[0];
    const lineFreq = line[best.repeat_type] || line.daily;
    const stage = lineFreq.stages[best.evolution_stage] ?? lineFreq.stages[0];
    return {
      ...best,
      stage,
    };
  };

  const bestPokemon = getBestPokemon();

  // Dynamic weekly challenge generator
  const getChallengeDetails = (rivalId) => {
    const totalGoalsThisWeek = goals.filter(g => {
      if (!g.completed_at) return false;
      const daysDiff = (new Date() - new Date(g.completed_at)) / (1000 * 60 * 60 * 24);
      return daysDiff < 7;
    }).length;

    const dailyCounts = {};
    goals.forEach(g => {
      if (g.completed_at) {
        const dateKey = new Date(g.completed_at).toDateString();
        dailyCounts[dateKey] = (dailyCounts[dateKey] ?? 0) + 1;
      }
    });
    const bestDaily = Math.max(0, ...Object.values(dailyCounts));

    switch(rivalId) {
      case 'red':
        return {
          desc: "Complete more goals than Red's legendary standard (50 this week)",
          target: 50,
          current: totalGoalsThisWeek,
        };
      case 'cynthia':
        const completedAreasThisWeek = new Set(goals.filter(g => {
          if (!g.completed_at) return false;
          const daysDiff = (new Date() - new Date(g.completed_at)) / (1000 * 60 * 60 * 24);
          return daysDiff < 7;
        }).map(g => {
          const line = POKEMON_LINES.find(l => l.type === g.pokemon_type);
          return line?.area;
        }).filter(Boolean));
        return {
          desc: "Complete goals in at least 6 different life areas this week",
          target: 6,
          current: completedAreasThisWeek.size,
        };
      case 'blue':
        const targetBlue = totalGoalsThisWeek + 3;
        return {
          desc: `Beat Blue's weekly count: ${targetBlue} goals this week`,
          target: targetBlue,
          current: totalGoalsThisWeek,
        };
      case 'leon':
        const targetLeon = Math.max(6, bestDaily * 2);
        const todayKey = new Date().toDateString();
        const doneToday = goals.filter(g => g.completed_at && new Date(g.completed_at).toDateString() === todayKey).length;
        return {
          desc: `Hit ${targetLeon} goals in a single day`,
          target: targetLeon,
          current: doneToday,
        };
      case 'steven':
        return {
          desc: "Complete 20 weekly or long-term goals this week",
          target: 20,
          current: goals.filter(g => {
            if (!g.completed_at) return false;
            const daysDiff = (new Date() - new Date(g.completed_at)) / (1000 * 60 * 60 * 24);
            const freq = g.repeat_type || g.type;
            return daysDiff < 7 && (freq === 'weekly' || freq === 'longterm');
          }).length,
        };
      case 'lance':
        return {
          desc: "Complete 15 discipline/habit or Dragon-type goals this week",
          target: 15,
          current: goals.filter(g => {
            if (!g.completed_at) return false;
            const daysDiff = (new Date() - new Date(g.completed_at)) / (1000 * 60 * 60 * 24);
            return daysDiff < 7 && (g.pokemon_type === 'dragon' || g.pokemon_type === 'fighting');
          }).length,
        };
      default:
        return {
          desc: `Complete ${rivalId === 'raihan' ? 12 : 15} goals this week`,
          target: rivalId === 'raihan' ? 12 : 15,
          current: totalGoalsThisWeek,
        };
    }
  };

  const activeChallengeDetails = selectedRival ? getChallengeDetails(selectedRival.id) : null;
  const isBeatingRival = activeChallengeDetails ? activeChallengeDetails.current >= activeChallengeDetails.target : false;

  const handleOpenBattle = (rival) => {
    if (!unlockedTrainerIds.includes(rival.id)) {
      Alert.alert('RIVAL LOCKED', `You must satisfy: ${rival.unlock_requirement}`);
      return;
    }
    setSelectedRival(rival);
    setBattleModalVisible(true);
  };

  const handleAcceptChallenge = () => {
    if (!selectedRival || !activeChallengeDetails) return;
    
    const bonusXp = Math.round(150 * selectedRival.xp_multiplier);
    acceptTrainerChallenge(
      selectedRival.id, 
      activeChallengeDetails.desc, 
      activeChallengeDetails.target, 
      bonusXp
    );
    
    setBattleModalVisible(false);
    Alert.alert('CHALLENGE ACCEPTED!', `${selectedRival.name}'s challenge is now active! Complete it before the 7-day expiration!`);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.safe}>
        {/* Header Row */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={COLORS.YELLOW} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>TRAINER ROOM</Text>
            <Text style={styles.subtitle}>Your rivals and companions</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        {/* Tab switcher */}
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'rivals' && styles.activeTab]}
            onPress={() => setActiveTab('rivals')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, activeTab === 'rivals' && styles.activeTabText]}>
              ⚔️ RIVAL CHAMPIONS
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'companions' && styles.activeTab]}
            onPress={() => setActiveTab('companions')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, activeTab === 'companions' && styles.activeTabText]}>
              🤝 COMPANIONS
            </Text>
          </TouchableOpacity>
        </View>

        {/* List Content */}
        <ScrollView 
          style={styles.scroll} 
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'rivals' ? (
            RIVAL_TRAINERS.map((rival) => {
              const isUnlocked = unlockedTrainerIds.includes(rival.id);
              const progress = getRivalProgress(rival);
              const progressText = getRivalProgressText(rival);

              return (
                <TouchableOpacity
                  key={rival.id}
                  style={[
                    styles.rivalCard,
                    !isUnlocked && styles.lockedCard
                  ]}
                  onPress={() => handleOpenBattle(rival)}
                  activeOpacity={isUnlocked ? 0.85 : 1}
                >
                  {/* Top line details */}
                  <View style={styles.cardHeader}>
                    <View>
                      <Text style={styles.rivalName}>{rival.name.toUpperCase()}</Text>
                      <Text style={styles.rivalTitleText}>{rival.title}</Text>
                    </View>
                    <View style={[styles.diffBadge, { backgroundColor: rival.difficulty_color + '18', borderColor: rival.difficulty_color }]}>
                      <Text style={[styles.diffBadgeText, { color: rival.difficulty_color }]}>
                        {rival.difficulty}
                      </Text>
                    </View>
                  </View>

                  {/* Middle specs */}
                  <View style={styles.cardMiddle}>
                    <Image source={{ uri: SPRITE_URL(rival.sprite_pokemon_id) }} style={styles.cardSprite} />
                    <View style={styles.descContainer}>
                      <Text style={styles.rivalDesc}>{rival.description}</Text>
                      <Text style={styles.catchphrase}>"{rival.catchphrase}"</Text>
                    </View>
                  </View>

                  {/* Locked status vs Unlocked perks */}
                  <View style={styles.cardBottom}>
                    {!isUnlocked ? (
                      <View style={styles.lockRow}>
                        <View style={styles.lockInfo}>
                          <Text style={styles.lockText}>🔒 REQUIRES: {rival.unlock_requirement}</Text>
                          <View style={styles.progressTrackBg}>
                            <View style={[styles.progressTrackFill, { width: `${progress * 100}%`, backgroundColor: rival.color }]} />
                          </View>
                        </View>
                        <Text style={styles.progressPctText}>{progressText}</Text>
                      </View>
                    ) : (
                      <View style={styles.unlockedRow}>
                        <View style={styles.unlockedBadge}>
                          <Ionicons name="checkmark-circle" size={14} color="#4ade80" style={{ marginRight: 4 }} />
                          <Text style={styles.unlockedBadgeText}>UNLOCKED</Text>
                        </View>
                        <View style={styles.xpBonusBadge}>
                          <Text style={styles.xpBonusBadgeText}>x{rival.xp_multiplier} XP BONUS</Text>
                        </View>
                      </View>
                    )}
                  </View>

                  {!isUnlocked && (
                    <View style={styles.absoluteLock}>
                      <Ionicons name="lock-closed" size={24} color="rgba(255,255,255,0.2)" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })
          ) : (
            COMPANION_TRAINERS.map((comp) => {
              const progress = getCompanionProgress(comp);
              const progressText = getCompanionProgressText(comp);
              const isUnlocked = progress >= 1.0;

              // Generate static message of the day
              const msgSeed = (new Date().getDate() + comp.name.length) % comp.support_messages.length;
              const supportMsg = comp.support_messages[msgSeed];

              return (
                <View
                  key={comp.id}
                  style={[
                    styles.companionCard,
                    { borderLeftColor: comp.color },
                    !isUnlocked && styles.lockedCard
                  ]}
                >
                  <View style={styles.companionHeader}>
                    <View style={styles.compAvatarFrame}>
                      <Image source={{ uri: SPRITE_URL(comp.signature_pokemon_id) }} style={styles.compSprite} />
                    </View>
                    <View style={styles.compInfo}>
                      <Text style={styles.compName}>{comp.name.toUpperCase()}</Text>
                      <Text style={styles.compTitle}>{comp.title} · {comp.region}</Text>
                      <Text style={styles.compDesc}>{comp.description}</Text>
                    </View>
                  </View>

                  {isUnlocked ? (
                    <View style={styles.unlockedCompContent}>
                      <View style={styles.supportBubble}>
                        <View style={styles.supportBubbleArrow} />
                        <Text style={styles.supportText}>"{supportMsg}"</Text>
                      </View>
                      
                      <View style={styles.buffBadge}>
                        <Text style={styles.buffBadgeText}>
                          💪 ACTIVE BUFF: +15 XP bonus on <Text style={{ color: COLORS.YELLOW }}>{comp.bonus_area}</Text> goals
                        </Text>
                      </View>

                      <View style={styles.activeCompBadge}>
                        <Ionicons name="shield-checkmark" size={12} color="#4ade80" style={{ marginRight: 4 }} />
                        <Text style={styles.activeCompBadgeText}>ACTIVE COMPANION ✓</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.lockedCompContent}>
                      <Text style={styles.lockText}>🔒 LOCK STATUS: Complete {comp.unlock_requirement}</Text>
                      <View style={styles.compProgressRow}>
                        <View style={styles.progressTrackBg}>
                          <View style={[styles.progressTrackFill, { width: `${progress * 100}%`, backgroundColor: comp.color }]} />
                        </View>
                        <Text style={styles.compProgressPct}>{progressText}</Text>
                      </View>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </ScrollView>

        {/* Rival Battle Modal */}
        {selectedRival && activeChallengeDetails && (
          <Modal visible={battleModalVisible} transparent animationType="fade">
            <View style={styles.modalBackdrop}>
              <View style={styles.battlePanel}>
                {/* Battle Header */}
                <View style={styles.battleHeader}>
                  <Text style={styles.battleTitle}>RIVAL BATTLE MODAL</Text>
                  <Text style={styles.battleSubtitle}>{selectedRival.title.toUpperCase()} CHALLENGE</Text>
                </View>

                {/* VS Fighter Showcase */}
                <View style={styles.vsContainer}>
                  {bestPokemon ? (
                    <View style={styles.fighter}>
                      <Image source={{ uri: SPRITE_URL(bestPokemon.stage.id) }} style={styles.fighterSprite} />
                      <Text style={styles.fighterName}>{bestPokemon.stage.name.toUpperCase()}</Text>
                      <Text style={styles.fighterLevel}>YOUR BEST</Text>
                    </View>
                  ) : (
                    <View style={styles.fighter}>
                      <Image source={{ uri: SPRITE_URL(4) }} style={styles.fighterSprite} />
                      <Text style={styles.fighterName}>CHARMANDER</Text>
                      <Text style={styles.fighterLevel}>STAGE 1</Text>
                    </View>
                  )}

                  <Text style={styles.vsText}>VS</Text>

                  <View style={styles.fighter}>
                    <Image source={{ uri: SPRITE_URL(selectedRival.signature_pokemon_id) }} style={styles.fighterSprite} />
                    <Text style={[styles.fighterName, { color: selectedRival.color }]}>
                      {selectedRival.signature_pokemon_name.toUpperCase()}
                    </Text>
                    <Text style={styles.fighterLevel}>{selectedRival.name.toUpperCase()}</Text>
                  </View>
                </View>

                {/* Dynamic Weekly Challenge State Card */}
                <View style={[
                  styles.challengeStatusCard,
                  isBeatingRival ? styles.beatingBorder : styles.losingBorder
                ]}>
                  <Text style={styles.challengeStatusTitle}>
                    {isBeatingRival ? '🔥 BEATING RIVAL!' : '😰 Gaining Ground...'}
                  </Text>
                  <Text style={styles.challengeStatusDesc}>"{activeChallengeDetails.desc}"</Text>
                  
                  {/* Progress comparisons */}
                  <View style={styles.comparisonProgress}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text style={styles.comparisonLabel}>Your current progress</Text>
                      <Text style={styles.comparisonValue}>{activeChallengeDetails.current} / {activeChallengeDetails.target}</Text>
                    </View>
                    <View style={styles.progressTrackBg}>
                      <View style={[
                        styles.progressTrackFill, 
                        { 
                          width: `${activeChallengeDetails.target > 0 ? Math.min(((activeChallengeDetails.current ?? 0) / activeChallengeDetails.target) * 100, 100) : 0}%`,
                          backgroundColor: isBeatingRival ? '#4ade80' : selectedRival.color
                        }
                      ]} />
                    </View>
                  </View>

                  <Text style={styles.coachQuote}>
                    {isBeatingRival 
                      ? `"${selectedRival.encouragements[0]}"` 
                      : `"${selectedRival.taunts[0]}"`
                    }
                  </Text>
                </View>

                {/* Accept Actions */}
                <View style={styles.battleActions}>
                  <TouchableOpacity 
                    onPress={() => setBattleModalVisible(false)} 
                    style={styles.battleCancelBtn} 
                    activeOpacity={0.8}
                  >
                    <Text style={styles.battleCancelText}>RETREAT</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    onPress={handleAcceptChallenge} 
                    style={[styles.battleAcceptBtn, { backgroundColor: COLORS.YELLOW }]} 
                    activeOpacity={0.8}
                  >
                    <Text style={styles.battleAcceptText}>ACCEPT CHALLENGE</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.BG },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  title: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 18,
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginVertical: 14,
    gap: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
    backgroundColor: 'rgba(255,255,255,0.01)',
  },
  activeTab: {
    borderColor: 'rgba(229,183,59,0.2)',
    backgroundColor: 'rgba(229,183,59,0.05)',
  },
  tabText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 11.5,
  },
  activeTabText: {
    color: COLORS.YELLOW,
  },
  scroll: { flex: 1 },
  container: { paddingHorizontal: 16, paddingBottom: 40 },
  
  // Rival card styles
  rivalCard: {
    backgroundColor: COLORS.SURFACE2,
    borderColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    position: 'relative',
  },
  lockedCard: {
    opacity: 0.5,
  },
  absoluteLock: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
    zIndex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  rivalName: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 15,
  },
  rivalTitleText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10.5,
  },
  diffBadge: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  diffBadgeText: {
    fontSize: 9,
    fontFamily: 'Nunito_900Black',
  },
  cardMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardSprite: {
    width: 56,
    height: 56,
    resizeMode: 'contain',
  },
  descContainer: {
    flex: 1,
    marginLeft: 12,
  },
  rivalDesc: {
    color: COLORS.TEXT,
    fontSize: 12,
    fontFamily: 'Nunito_500Medium',
    lineHeight: 16,
  },
  catchphrase: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_700Bold_Italic',
    fontSize: 11,
    marginTop: 4,
  },
  cardBottom: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.03)',
    paddingTop: 12,
  },
  lockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lockInfo: {
    flex: 1,
    marginRight: 16,
  },
  lockText: {
    color: COLORS.MUTED,
    fontFamily: 'monospace',
    fontSize: 9,
    marginBottom: 6,
  },
  progressTrackBg: {
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressTrackFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressPctText: {
    color: COLORS.MUTED,
    fontFamily: 'monospace',
    fontSize: 9,
  },
  unlockedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  unlockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 222, 128, 0.08)',
    borderColor: 'rgba(74, 222, 128, 0.25)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  unlockedBadgeText: {
    color: '#4ade80',
    fontFamily: 'Nunito_900Black',
    fontSize: 9,
  },
  xpBonusBadge: {
    backgroundColor: 'rgba(229,183,59,0.08)',
    borderColor: 'rgba(229,183,59,0.25)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  xpBonusBadgeText: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 9,
  },

  // Companion styles
  companionCard: {
    backgroundColor: COLORS.SURFACE2,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
    borderLeftWidth: 4,
    padding: 16,
    marginBottom: 14,
  },
  companionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  compAvatarFrame: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  compSprite: {
    width: 48,
    height: 48,
    resizeMode: 'contain',
  },
  compInfo: {
    flex: 1,
    marginLeft: 14,
  },
  compName: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 14.5,
  },
  compTitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10,
    marginTop: 2,
  },
  compDesc: {
    color: COLORS.MUTED,
    fontSize: 11,
    fontFamily: 'Nunito_500Medium',
    marginTop: 4,
  },
  unlockedCompContent: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.03)',
    paddingTop: 12,
  },
  supportBubble: {
    backgroundColor: COLORS.SURFACE,
    borderColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    position: 'relative',
    marginBottom: 12,
  },
  supportBubbleArrow: {
    position: 'absolute',
    left: 20,
    top: -6,
    width: 10,
    height: 10,
    backgroundColor: COLORS.SURFACE,
    borderLeftWidth: 1,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.02)',
    transform: [{ rotate: '45deg' }],
  },
  supportText: {
    color: COLORS.TEXT,
    fontSize: 12,
    fontFamily: 'Nunito_700Bold_Italic',
    lineHeight: 17,
  },
  buffBadge: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  buffBadgeText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10.5,
  },
  activeCompBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  activeCompBadgeText: {
    color: '#4ade80',
    fontFamily: 'Nunito_900Black',
    fontSize: 10,
  },
  lockedCompContent: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.03)',
    paddingTop: 12,
  },
  compProgressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  compProgressPct: {
    color: COLORS.MUTED,
    fontFamily: 'monospace',
    fontSize: 9,
    marginLeft: 12,
  },

  // Battle Modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  battlePanel: {
    width: '95%',
    backgroundColor: COLORS.SURFACE2,
    borderColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
  },
  battleHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  battleTitle: {
    color: COLORS.YELLOW,
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 13,
  },
  battleSubtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 11,
    marginTop: 6,
    letterSpacing: 0.5,
  },
  vsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 14,
  },
  fighter: {
    alignItems: 'center',
    width: '40%',
  },
  fighterSprite: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
  },
  fighterName: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },
  fighterLevel: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 9.5,
    marginTop: 2,
  },
  vsText: {
    color: '#ef4444',
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 22,
  },
  challengeStatusCard: {
    width: '100%',
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    marginVertical: 14,
  },
  beatingBorder: {
    borderColor: 'rgba(74, 222, 128, 0.4)',
  },
  losingBorder: {
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  challengeStatusTitle: {
    fontFamily: 'Nunito_900Black',
    fontSize: 13.5,
    marginBottom: 4,
    color: COLORS.TEXT,
  },
  challengeStatusDesc: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold_Italic',
    fontSize: 12.5,
    marginBottom: 12,
  },
  comparisonProgress: {
    marginBottom: 12,
  },
  comparisonLabel: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10,
  },
  comparisonValue: {
    color: COLORS.TEXT,
    fontFamily: 'monospace',
    fontSize: 10,
    fontWeight: 'bold',
  },
  coachQuote: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_700Bold_Italic',
    fontSize: 11.5,
    textAlign: 'center',
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.03)',
    paddingTop: 10,
  },
  battleActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
    marginTop: 8,
  },
  battleCancelBtn: {
    flex: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  battleCancelText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 12.5,
  },
  battleAcceptBtn: {
    flex: 2,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  battleAcceptText: {
    color: '#000',
    fontFamily: 'Nunito_900Black',
    fontSize: 12.5,
  },
});
