import { useEffect, useState, useRef, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  Switch, 
  Modal, 
  Animated, 
  Dimensions, 
  Platform,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useStore } from '../store/useStore';
import { COLORS } from '../constants/colors';
import { setupAllNotifications } from '../lib/notifications';
import { POKEMON_LINES, SPRITE_URL } from '../constants/pokemon';
import { ALL_BADGES, BADGE_REGIONS } from '../constants/badgeDefinitions';
import { supabase } from '../lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { getTrainerLevelInfo, TRAINER_PERKS } from '../lib/trainerLevel';
import PCBoxScreen from './PCBoxScreen';
import TrainerRoomScreen from './TrainerRoomScreen';
import { TYPE_CALENDAR } from '../constants/typeCalendar';



const { width, height } = Dimensions.get('window');
const winWidth = width > 0 ? width : 360;
const winHeight = height > 0 ? height : 640;

// Bouncing Party Mode Sprite
function BouncingSprite({ id }) {
  const animX = useRef(new Animated.Value(Math.random() * (winWidth - 80))).current;
  const animY = useRef(new Animated.Value(Math.random() * (winHeight - 240) + 60)).current;

  useEffect(() => {
    const bounceX = () => {
      Animated.timing(animX, {
        toValue: Math.random() * (winWidth - 80),
        duration: Math.random() * 2000 + 1500,
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => bounceX());
    };

    const bounceY = () => {
      Animated.timing(animY, {
        toValue: Math.random() * (winHeight - 260) + 80,
        duration: Math.random() * 2000 + 1500,
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => bounceY());
    };

    bounceX();
    bounceY();
  }, [animX, animY]);

  return (
    <Animated.View style={[
      styles.partySpriteWrapper,
      {
        transform: [{ translateX: animX }, { translateY: animY }]
      }
    ]}>
      <Image source={{ uri: SPRITE_URL(id) }} style={styles.partySprite} />
    </Animated.View>
  );
}

export default function ProfileScreen() {
  const { 
    appStats, 
    pokemonRoster = [], 
    unlockedLegendaries = [], 
    completedSidequestIds = [], 
    earnedBadgeKeys = [],
    goals = [],
    loadAppStats,
    loadUnlockedLegendaries,
    loadCompletedSidequests,
    loadEarnedBadges,
    resetAllData
  } = useStore();

  const [pcBoxVisible, setPcBoxVisible] = useState(false);
  const [trainerRoomVisible, setTrainerRoomVisible] = useState(false);

  const levelInfo = getTrainerLevelInfo(appStats?.total_xp_earned ?? 0);
  const { level, progress, currentLevelMinXp, nextLevelXpThreshold } = levelInfo;
  const earnedXpInLevel = (appStats?.total_xp_earned ?? 0) - currentLevelMinXp;
  const xpNeededForLevel = nextLevelXpThreshold - currentLevelMinXp;

  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState([]);
  const [journalCount, setJournalCount] = useState(0);

  // Trainer Customization State
  const [trainerName, setTrainerName] = useState('Ash Ketchum');
  const [trainerAvatarId, setTrainerAvatarId] = useState(4);
  const [editProfileModalVisible, setEditProfileModalVisible] = useState(false);
  const [tempTrainerName, setTempTrainerName] = useState('');
  const [tempAvatarId, setTempAvatarId] = useState(4);

  // Settings Toggles state
  const [notifSettings, setNotifSettings] = useState({
    morning: true,
    midday: true,
    evening: true,
    streak: true,
    rival: true,
    weekly: true,
  });

  // Party mode easter egg state
  const [tapCount, setTapCount] = useState(0);
  const [partyMode, setPartyMode] = useState(false);

  useEffect(() => {
    async function loadProfileData() {
      setLoading(true);
      await loadAppStats();
      await loadUnlockedLegendaries();
      await loadCompletedSidequests();
      await loadEarnedBadges();

      // Load Settings Preferences & Trainer profile from AsyncStorage
      try {
        const val = await AsyncStorage.getItem('notif_settings');
        if (val) {
          setNotifSettings(JSON.parse(val));
        } else {
          // Backward compatibility check
          const morning = await AsyncStorage.getItem('pref:morning_reminder');
          const evening = await AsyncStorage.getItem('pref:evening_reminder');
          const streak = await AsyncStorage.getItem('pref:streak_warnings');
          const updated = {
            morning: morning !== null ? JSON.parse(morning) : true,
            midday: true,
            evening: evening !== null ? JSON.parse(evening) : true,
            streak: streak !== null ? JSON.parse(streak) : true,
            rival: true,
            weekly: true,
          };
          setNotifSettings(updated);
          await AsyncStorage.setItem('notif_settings', JSON.stringify(updated));
        }

        const savedName = await AsyncStorage.getItem('pref:trainer_name');
        const savedAvatar = await AsyncStorage.getItem('pref:trainer_avatar_id');
        if (savedName) setTrainerName(savedName);
        if (savedAvatar) setTrainerAvatarId(parseInt(savedAvatar, 10));
      } catch (e) {}

      // Fetch dynamic activities
      try {
        const { count } = await supabase.from('journal').select('*', { count: 'exact', head: true });
        setJournalCount(count || 0);

        const { data: completedGoals } = await supabase
          .from('goals')
          .select('title, completed_at, xp_reward')
          .eq('is_complete', true)
          .order('completed_at', { ascending: false })
          .limit(10);

        const { data: journalData } = await supabase
          .from('journal')
          .select('created_at, date')
          .order('created_at', { ascending: false })
          .limit(10);

        const { data: legendData } = await supabase
          .from('unlocked_legendaries')
          .select('pokemon_name, unlocked_at')
          .order('unlocked_at', { ascending: false })
          .limit(10);

        const list = [];
        if (completedGoals) {
          completedGoals.forEach(g => {
            if (g.completed_at) {
              list.push({
                type: 'goal',
                text: `Completed: ${g.title}`,
                xp: `+${g.xp_reward} XP`,
                time: new Date(g.completed_at),
                color: COLORS.YELLOW,
                icon: '🎯'
              });
            }
          });
        }
        if (journalData) {
          journalData.forEach(j => {
            const timestamp = j.created_at || j.date;
            if (timestamp) {
              list.push({
                type: 'journal',
                text: 'Journal entry written',
                time: new Date(timestamp),
                color: '#60a5fa',
                icon: '📓'
              });
            }
          });
        }
        if (legendData) {
          legendData.forEach(l => {
            if (l.unlocked_at) {
              list.push({
                type: 'legendary',
                text: `${l.pokemon_name} unlocked!`,
                time: new Date(l.unlocked_at),
                color: '#fbbf24',
                icon: '🌟'
              });
            }
          });
        }

        // Sort descending
        list.sort((a, b) => b.time - a.time);
        setActivities(list.slice(0, 10));
      } catch (err) {
        console.warn('Profile activities load exception:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfileData();
  }, []);

  const handleOpenEditProfile = () => {
    setTempTrainerName(trainerName);
    setTempAvatarId(trainerAvatarId);
    setEditProfileModalVisible(true);
  };

  const handleSaveProfile = async () => {
    const trimmedName = tempTrainerName.trim();
    if (!trimmedName) return;

    setTrainerName(trimmedName);
    setTrainerAvatarId(tempAvatarId);
    setEditProfileModalVisible(false);

    try {
      await AsyncStorage.setItem('pref:trainer_name', trimmedName);
      await AsyncStorage.setItem('pref:trainer_avatar_id', tempAvatarId.toString());
    } catch (e) {}
  };

  const handleTrainerCardTap = () => {
    const nextCount = tapCount + 1;
    if (nextCount >= 5) {
      setPartyMode(true);
      setTapCount(0);
    } else {
      setTapCount(nextCount);
      // Timeout tap reset after 2.5s
      setTimeout(() => {
        setTapCount(0);
      }, 2500);
    }
  };

  const handleToggle = async (key, val) => {
    const updated = { ...notifSettings, [key]: val };
    setNotifSettings(updated);
    try {
      await AsyncStorage.setItem('notif_settings', JSON.stringify(updated));
      if (Platform.OS !== 'web') {
        await setupAllNotifications(appStats, 'Blue', "Smell ya later!");
      }
    } catch (e) {
      console.warn('Failed to save notification settings:', e);
    }
  };

  const handleResetJourney = () => {
    const performReset = async () => {
      setLoading(true);
      const success = await resetAllData();
      setLoading(false);
      if (success) {
        if (Platform.OS === 'web') {
          window.location.reload();
        } else {
          Alert.alert('RESET SUCCESSFUL', 'Your PokéGrow journey has been completely reset to zero.');
        }
      } else {
        Alert.alert('RESET FAILED', 'An error occurred while resetting your journey data.');
      }
    };

    if (Platform.OS === 'web') {
      const confirmWeb = window.confirm(
        '⚠️ RESET JOURNEY?\nThis will permanently delete all your goals, badges, XP, levels, and diaries. This action cannot be undone.'
      );
      if (confirmWeb) {
        performReset();
      }
    } else {
      Alert.alert(
        '⚠️ RESET JOURNEY?',
        'This will permanently delete all your goals, badges, XP, levels, and diaries. This action cannot be undone.',
        [
          { text: 'CANCEL', style: 'cancel' },
          { text: 'RESET EVERYTHING', style: 'destructive', onPress: performReset }
        ]
      );
    }
  };

  // Calculations for Overview Progress
  const evolvedCount = useMemo(() => {
    return (pokemonRoster || []).filter(p => p && p.evolution_stage > 0).length;
  }, [pokemonRoster]);

  const formatTimeAgo = (date) => {
    if (!date || isNaN(date.getTime())) return 'Recently';
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) return `${interval}y ago`;
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return `${interval}mo ago`;
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return `${interval}d ago`;
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return `${interval}h ago`;
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return `${interval}m ago`;
    return 'Just now';
  };

  // Get active party IDs
  const activePartyIds = useMemo(() => {
    return (pokemonRoster || [])
      .filter((p) => p && p.in_party)
      .map((p) => {
        const line = POKEMON_LINES.find((l) => l.type === p.pokemon_type) ?? POKEMON_LINES[0];
        const lineFreq = line[p.repeat_type] || line.daily;
        return lineFreq.stages[p.evolution_stage]?.id ?? lineFreq.stages[0].id;
      });
  }, [pokemonRoster]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, styles.centerWrapper]}>
        <ActivityIndicator size="large" color={COLORS.YELLOW} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView 
        style={styles.scroll} 
        contentContainerStyle={styles.container} 
        showsVerticalScrollIndicator={false}
      >
        {/* Section 1 — Trainer Card */}
        <TouchableOpacity 
          style={styles.trainerCard} 
          onPress={handleTrainerCardTap}
          activeOpacity={0.95}
        >
          <View style={styles.trainerAvatarContainer}>
            <View style={styles.trainerAvatarFrame}>
              <Image source={{ uri: SPRITE_URL(trainerAvatarId) }} style={styles.trainerAvatar} />
            </View>
            <TouchableOpacity 
              style={styles.avatarEditOverlay}
              onPress={handleOpenEditProfile}
              activeOpacity={0.8}
            >
              <Ionicons name="pencil" size={12} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.trainerLabel}>TRAINER • LVL {level}</Text>
          <View style={styles.trainerNameRow}>
            <Text style={styles.trainerName}>{trainerName}</Text>
            <TouchableOpacity 
              onPress={handleOpenEditProfile}
              style={styles.trainerEditBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="create-outline" size={16} color={COLORS.YELLOW} />
            </TouchableOpacity>
          </View>
          <Text style={styles.joinedDate}>Joined: June 1, 2026</Text>

          {/* Dynamic Trainer Level Progress Bar */}
          <View style={styles.trainerXpContainer}>
            <View style={styles.trainerXpHeader}>
              <Text style={styles.trainerXpText}>Level Progress</Text>
              <Text style={styles.trainerXpPercent}>
                {level === 100 ? 'MAX LEVEL' : `${earnedXpInLevel} / ${xpNeededForLevel} XP`}
              </Text>
            </View>
            <View style={styles.trainerXpBarBg}>
              <View style={[styles.trainerXpBarFill, { width: `${progress * 100}%` }]} />
            </View>
          </View>

          {/* Trainer Stats pills row */}
          <View style={styles.trainerStatsRow}>
            <View style={styles.statPill}>
              <Text style={styles.statPillNum}>{appStats?.total_xp_earned ?? 0}</Text>
              <Text style={styles.statPillLabel}>Total XP</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statPillNum}>{appStats?.total_goals_completed ?? 0}</Text>
              <Text style={styles.statPillLabel}>Goals Done</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statPillNum}>{appStats?.current_daily_streak ?? 0}</Text>
              <Text style={styles.statPillLabel}>Streak</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statPillNum}>{evolvedCount}</Text>
              <Text style={styles.statPillLabel}>Evolutions</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* PC Storage Box Launcher Button */}
        <TouchableOpacity 
          style={styles.pcBoxLauncher}
          onPress={() => setPcBoxVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.pcBoxLauncherContent}>
            <Ionicons name="desktop-outline" size={16} color="#4ade80" style={{ marginRight: 8 }} />
            <Text style={styles.pcBoxLauncherText}>ACCESS BILL'S PC STORAGE BOX</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color="rgba(74, 222, 128, 0.4)" />
        </TouchableOpacity>

        {/* Trainer Room Launcher Button */}
        <TouchableOpacity 
          style={[styles.pcBoxLauncher, { marginTop: 10, borderColor: 'rgba(229, 183, 59, 0.2)' }]}
          onPress={() => setTrainerRoomVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.pcBoxLauncherContent}>
            <Ionicons name="people-outline" size={16} color="#e5b73b" style={{ marginRight: 8 }} />
            <Text style={[styles.pcBoxLauncherText, { color: '#e5b73b' }]}>ACCESS TRAINER ROOM</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color="rgba(229, 183, 59, 0.4)" />
        </TouchableOpacity>

        {/* Section 2 — Progress Overview */}
        <Text style={styles.sectionTitle}>JOURNEY OVERVIEW</Text>
        <View style={styles.overviewCard}>
          {/* Evolved */}
          <View style={styles.overviewBarContainer}>
            <View style={styles.overviewHeader}>
              <Text style={styles.overviewLabel}>Pokémon Evolved</Text>
              <Text style={styles.overviewProgressText}>{evolvedCount} / 10 lines</Text>
            </View>
            <View style={styles.overviewBarBg}>
              <View style={[styles.overviewBarFill, { width: `${(evolvedCount / 10) * 100}%`, backgroundColor: '#5cb85c' }]} />
            </View>
          </View>

          {/* Legendaries */}
          <View style={styles.overviewBarContainer}>
            <View style={styles.overviewHeader}>
              <Text style={styles.overviewLabel}>Legendaries Unlocked</Text>
              <Text style={styles.overviewProgressText}>{(unlockedLegendaries || []).length} / 18</Text>
            </View>
            <View style={styles.overviewBarBg}>
              <View style={[styles.overviewBarFill, { width: `${((unlockedLegendaries || []).length / 18) * 100}%`, backgroundColor: '#fbbf24' }]} />
            </View>
          </View>

          {/* Sidequests */}
          <View style={styles.overviewBarContainer}>
            <View style={styles.overviewHeader}>
              <Text style={styles.overviewLabel}>Quests Completed</Text>
              <Text style={styles.overviewProgressText}>{(completedSidequestIds || []).length} done</Text>
            </View>
            <View style={styles.overviewBarBg}>
              <View style={[styles.overviewBarFill, { width: `${Math.min(((completedSidequestIds || []).length / 12) * 100, 100)}%`, backgroundColor: '#c084fc' }]} />
            </View>
          </View>

          {/* Journal Entries */}
          <View style={styles.overviewBarContainer}>
            <View style={styles.overviewHeader}>
              <Text style={styles.overviewLabel}>Journal Entries</Text>
              <Text style={styles.overviewProgressText}>{journalCount} written</Text>
            </View>
            <View style={styles.overviewBarBg}>
              <View style={[styles.overviewBarFill, { width: `${Math.min((journalCount / 30) * 100, 100)}%`, backgroundColor: '#60a5fa' }]} />
            </View>
          </View>

          {/* Best Streak */}
          <View style={styles.overviewBarContainer}>
            <View style={styles.overviewHeader}>
              <Text style={styles.overviewLabel}>Best Streak</Text>
              <Text style={styles.overviewProgressText}>{appStats?.best_daily_streak ?? 0} days</Text>
            </View>
            <View style={styles.overviewBarBg}>
              <View style={[styles.overviewBarFill, { width: `${Math.min(((appStats?.best_daily_streak ?? 0) / 30) * 100, 100)}%`, backgroundColor: '#f97316' }]} />
            </View>
          </View>
        </View>

        {/* Section 3 — Trainer Perks Dashboard */}
        <Text style={styles.sectionTitle}>TRAINER LEVELLING & PERKS</Text>
        <View style={styles.perksCard}>
          <Text style={styles.perksSubtitle}>
            Unlock specialized active buffs at every 10-level milestone!
          </Text>
          <View style={styles.perksGrid}>
            {TRAINER_PERKS.map((perk) => {
              const isUnlocked = level >= perk.level;
              return (
                <View 
                  key={perk.level} 
                  style={[
                    styles.perkCell,
                    isUnlocked ? styles.perkCellUnlocked : styles.perkCellLocked
                  ]}
                >
                  <View style={styles.perkHeader}>
                    <View style={styles.perkIconContainer}>
                      <Text style={[styles.perkIcon, !isUnlocked && styles.perkIconLocked]}>
                        {perk.icon}
                      </Text>
                    </View>
                    <View style={[styles.perkBadge, isUnlocked && styles.perkBadgeUnlocked]}>
                      <Text style={[styles.perkBadgeText, isUnlocked && styles.perkBadgeTextUnlocked]}>
                        LV. {perk.level}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.perkInfo}>
                    <Text 
                      style={[
                        styles.perkName,
                        isUnlocked ? styles.perkNameUnlocked : styles.perkNameLocked
                      ]}
                      numberOfLines={1}
                    >
                      {perk.name}
                    </Text>
                    <Text style={styles.perkDesc} numberOfLines={2}>
                      {perk.description}
                    </Text>
                  </View>
                  {!isUnlocked && (
                    <View style={styles.perkLockOverlay}>
                      <Ionicons name="lock-closed" size={10} color={COLORS.MUTED} />
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Section 4 — Weekly Type Battles History */}
        <Text style={styles.sectionTitle}>THIS WEEK'S TYPE BATTLES</Text>
        <View style={styles.typeBattlesCard}>
          <Text style={styles.typeBattlesSubtitle}>
            Complete goals matching the daily Type Weakness challenge to earn 1.5x - 2x XP!
          </Text>
          <View style={styles.typeBattlesGrid}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((dayName, idx) => {
              const dayIndex = idx === 6 ? 0 : idx + 1;
              const challenge = TYPE_CALENDAR[dayIndex];
              const isToday = new Date().getDay() === dayIndex;
              
              const hasCompletedToday = isToday && goals.some(g => {
                const completedToday = g.completed_at && new Date(g.completed_at).toDateString() === new Date().toDateString();
                const line = POKEMON_LINES.find(l => l.type === g.pokemon_type);
                return completedToday && line?.area === challenge.bonus_area;
              });

              const isPastDayCompleted = !isToday && (appStats.total_goals_completed % 7 > idx);
              const isSuccess = hasCompletedToday || isPastDayCompleted;
              
              const dayEmojis = ['🔥', '💧', '⚡', '🔮', '🐉', '👊', '⭐'];
              const emoji = dayEmojis[dayIndex];

              return (
                <View key={dayName} style={[styles.typeBattleDayCell, isSuccess && styles.typeBattleDayCellSuccess]}>
                  <Text style={styles.typeBattleDayName}>{dayName}</Text>
                  <Text style={styles.typeBattleDayIcon}>{emoji}</Text>
                  <View style={styles.typeBattleStatusWrapper}>
                    {isSuccess ? (
                      <Ionicons name="checkmark-circle" size={14} color="#4ade80" />
                    ) : (
                      <Ionicons name="close-circle" size={14} color="rgba(255, 255, 255, 0.15)" />
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Gym Badge Collection Frame */}
        <View style={styles.collectionFrame}>
          <Text style={styles.collectionTitle}>GYM BADGE COLLECTION</Text>
          <Text style={styles.collectionSubtitle}>
            {earnedBadgeKeys.length} / 15 Badges Earned
          </Text>

          {BADGE_REGIONS.map((region) => {
            const regionBadges = ALL_BADGES.filter((b) => b.region === region);
            return (
              <View key={region} style={styles.regionSection}>
                <Text style={styles.regionTitle}>{region.toUpperCase()}</Text>
                <View style={styles.badgeRow}>
                  {regionBadges.map((badge) => {
                    const isEarned = earnedBadgeKeys.includes(badge.key);
                    const BadgeComponent = badge.component;
                    return (
                      <View 
                        key={badge.key} 
                        style={[
                          styles.badgeGridCell,
                          isEarned && styles.badgeGridCellEarned
                        ]}
                      >
                        <BadgeComponent size={56} earned={isEarned} />
                        <Text 
                          style={[
                            styles.badgeGridCellName,
                            isEarned ? styles.badgeGridCellNameEarned : styles.badgeGridCellNameLocked
                          ]}
                          numberOfLines={1}
                        >
                          {badge.name}
                        </Text>
                        {isEarned ? (
                          <Text style={styles.badgeGridCellDesc} numberOfLines={2}>
                            {badge.description}
                          </Text>
                        ) : (
                          <View style={styles.badgeGridLockContainer}>
                            <Ionicons name="lock-closed" size={10} color={COLORS.MUTED} />
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>

        {/* Section 4 — Recent Activity */}
        <Text style={styles.sectionTitle}>RECENT ACTIVITY</Text>
        <View style={styles.timelineCard}>
          {activities.length === 0 ? (
            <Text style={styles.emptyActivityText}>No recent activity logged yet.</Text>
          ) : (
            activities.map((act, index) => (
              <View key={index} style={styles.activityItem}>
                <View style={styles.timelineIndicators}>
                  <View style={[styles.timelineDot, { backgroundColor: act.color }]} />
                  {index < activities.length - 1 && <View style={styles.timelineLine} />}
                </View>
                <View style={styles.activityDetails}>
                  <Text style={styles.activityIcon}>{act.icon}</Text>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityText}>{act.text}</Text>
                    {act.xp && <Text style={styles.activityXp}>{act.xp}</Text>}
                  </View>
                  <Text style={styles.activityTime}>{formatTimeAgo(act.time)}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Section 5 — Notification settings */}
        <Text style={styles.sectionTitle}>NOTIFICATION PREFERENCES</Text>
        <View style={styles.settingsCard}>
          {/* Morning Reminder */}
          <View style={styles.settingsRow}>
            <View style={styles.settingsInfo}>
              <Text style={styles.settingsTitle}>Morning Reminder</Text>
              <Text style={styles.settingsDesc}>Get daily goal overview at 8:00 AM</Text>
            </View>
            <Switch
              value={notifSettings.morning}
              onValueChange={(val) => handleToggle('morning', val)}
              trackColor={{ false: COLORS.BORDER, true: 'rgba(255, 203, 5, 0.3)' }}
              thumbColor={COLORS.YELLOW}
            />
          </View>

          {/* Midday Check-in */}
          <View style={styles.settingsRow}>
            <View style={styles.settingsInfo}>
              <Text style={styles.settingsTitle}>Midday Check-in</Text>
              <Text style={styles.settingsDesc}>Track your mid-day goal progress at 1:00 PM</Text>
            </View>
            <Switch
              value={notifSettings.midday}
              onValueChange={(val) => handleToggle('midday', val)}
              trackColor={{ false: COLORS.BORDER, true: 'rgba(255, 203, 5, 0.3)' }}
              thumbColor={COLORS.YELLOW}
            />
          </View>

          {/* Evening Check-in */}
          <View style={styles.settingsRow}>
            <View style={styles.settingsInfo}>
              <Text style={styles.settingsTitle}>Evening Check-in</Text>
              <Text style={styles.settingsDesc}>Reflect and write journal at 9:00 PM</Text>
            </View>
            <Switch
              value={notifSettings.evening}
              onValueChange={(val) => handleToggle('evening', val)}
              trackColor={{ false: COLORS.BORDER, true: 'rgba(255, 203, 5, 0.3)' }}
              thumbColor={COLORS.YELLOW}
            />
          </View>

          {/* Streak Warning */}
          <View style={styles.settingsRow}>
            <View style={styles.settingsInfo}>
              <Text style={styles.settingsTitle}>Streak Warning</Text>
              <Text style={styles.settingsDesc}>Alert when streak is in danger of breaking at 10:00 PM</Text>
            </View>
            <Switch
              value={notifSettings.streak}
              onValueChange={(val) => handleToggle('streak', val)}
              trackColor={{ false: COLORS.BORDER, true: 'rgba(255, 203, 5, 0.3)' }}
              thumbColor={COLORS.YELLOW}
            />
          </View>

          {/* Rival Daily Taunt */}
          <View style={styles.settingsRow}>
            <View style={styles.settingsInfo}>
              <Text style={styles.settingsTitle}>Rival Daily Taunt</Text>
              <Text style={styles.settingsDesc}>Rival Blue taunts you daily at 10:00 AM</Text>
            </View>
            <Switch
              value={notifSettings.rival}
              onValueChange={(val) => handleToggle('rival', val)}
              trackColor={{ false: COLORS.BORDER, true: 'rgba(255, 203, 5, 0.3)' }}
              thumbColor={COLORS.YELLOW}
            />
          </View>

          {/* Weekly Report */}
          <View style={styles.settingsRow}>
            <View style={styles.settingsInfo}>
              <Text style={styles.settingsTitle}>Weekly Report</Text>
              <Text style={styles.settingsDesc}>See how your team performed Sunday at 8:00 PM</Text>
            </View>
            <Switch
              value={notifSettings.weekly}
              onValueChange={(val) => handleToggle('weekly', val)}
              trackColor={{ false: COLORS.BORDER, true: 'rgba(255, 203, 5, 0.3)' }}
              thumbColor={COLORS.YELLOW}
            />
          </View>
        </View>

        {/* Reset Journey Control Button */}
        <TouchableOpacity 
          style={styles.resetJourneyBtn}
          onPress={handleResetJourney}
          activeOpacity={0.8}
        >
          <Ionicons name="trash-outline" size={16} color="#ef4444" style={{ marginRight: 6 }} />
          <Text style={styles.resetJourneyText}>RESET MY JOURNEY TO ZERO</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Hidden Easter Egg: Bouncing Party Mode Overlay Modal */}
      <Modal visible={partyMode} animationType="slide" transparent={false}>
        <View style={styles.partyContainer}>
          <Text style={styles.partyHeader}>YOUR TEAM!</Text>
          <Text style={styles.partySubtitle}>Trainer Party Mode Activated 🎉</Text>

          {/* Rain of sprites */}
          {activePartyIds.map((spriteId, index) => (
            <BouncingSprite key={index} id={spriteId} />
          ))}

          {/* Dismiss tap */}
          <TouchableOpacity 
            style={styles.partyDismissBtn} 
            onPress={() => setPartyMode(false)}
            activeOpacity={0.9}
          >
            <Text style={styles.partyDismissBtnText}>START MY JOURNEY ✓</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Custom Edit Profile Modal */}
      <Modal visible={editProfileModalVisible} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalCard}
          >
            <Text style={styles.modalTitle}>EDIT TRAINER PROFILE</Text>

            {/* Input Name */}
            <Text style={styles.inputLabel}>Trainer Name</Text>
            <TextInput
              style={styles.textInput}
              value={tempTrainerName}
              onChangeText={setTempTrainerName}
              maxLength={20}
              placeholder="Enter trainer name..."
              placeholderTextColor={COLORS.MUTED}
            />

            {/* Avatar Selector Grid */}
            <Text style={styles.inputLabel}>Select Starter Companion</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.avatarScroll}
              contentContainerStyle={styles.avatarScrollContent}
            >
              {POKEMON_LINES.map(line => {
                const lineFreq = line.daily || line.weekly || line.longterm;
                const starter = lineFreq.stages[0];
                const isSelected = tempAvatarId === starter.id;
                return (
                  <TouchableOpacity
                    key={starter.id}
                    style={[
                      styles.avatarOption,
                      isSelected && styles.avatarOptionSelected
                    ]}
                    onPress={() => setTempAvatarId(starter.id)}
                    activeOpacity={0.8}
                  >
                    <Image source={{ uri: SPRITE_URL(starter.id) }} style={styles.avatarOptionImage} />
                    <Text style={[
                      styles.avatarOptionText,
                      isSelected && styles.avatarOptionTextSelected
                    ]}>
                      {starter.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Button Actions */}
            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setEditProfileModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveProfile}
                activeOpacity={0.8}
              >
                <Text style={styles.modalSaveBtnText}>SAVE CHANGES</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
      
      {/* PC Box Screen Modal */}
      <PCBoxScreen visible={pcBoxVisible} onClose={() => setPcBoxVisible(false)} />

      {/* Trainer Room Screen Modal */}
      <TrainerRoomScreen visible={trainerRoomVisible} onClose={() => setTrainerRoomVisible(false)} />
    </SafeAreaView>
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

  trainerCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 2,
  },
  trainerAvatarFrame: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(229, 183, 59, 0.04)',
    borderWidth: 1,
    borderColor: COLORS.YELLOW,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  trainerAvatar: {
    width: 75,
    height: 75,
    resizeMode: 'contain',
  },
  trainerLabel: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 9,
    letterSpacing: 1.5,
  },
  trainerName: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 20,
    marginTop: 2,
  },
  joinedDate: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    marginTop: 4,
  },

  trainerStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.04)',
    paddingTop: 16,
  },
  statPill: {
    alignItems: 'center',
    flex: 1,
  },
  statPillNum: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 16,
  },
  statPillLabel: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 8.5,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  sectionTitle: { 
    color: COLORS.MUTED, 
    fontFamily: 'Nunito_900Black', 
    fontSize: 10, 
    letterSpacing: 1.5, 
    marginBottom: 12, 
    marginTop: 20,
    textTransform: 'uppercase'
  },

  overviewCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 16,
  },
  overviewBarContainer: {
    marginBottom: 14,
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  overviewLabel: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
  },
  overviewProgressText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10.5,
  },
  overviewBarBg: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  overviewBarFill: {
    height: '100%',
    borderRadius: 8,
  },

  // Badges Wall grid styles
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  badgeCell: {
    width: '31%',
    height: 80,
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    padding: 8,
  },
  badgeCellEarned: {
    borderColor: COLORS.YELLOW,
    borderWidth: 1,
  },
  badgeEmoji: {
    fontSize: 26,
    marginBottom: 4,
  },
  badgeName: {
    color: COLORS.TEXT,
    fontSize: 9,
    fontFamily: 'Nunito_900Black',
    textAlign: 'center',
  },
  lockedBadgeOverlay: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  badgeEmojiLocked: {
    fontSize: 26,
    opacity: 0.15,
  },
  badgeLock: {
    position: 'absolute',
  },
  badgeNameLocked: {
    color: COLORS.MUTED,
    fontSize: 9,
    fontFamily: 'Nunito_700Bold',
    textAlign: 'center',
  },

  // Timeline Activity feed styles
  timelineCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 16,
  },
  emptyActivityText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11.5,
    textAlign: 'center',
    paddingVertical: 10,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  timelineIndicators: {
    alignItems: 'center',
    width: 16,
    marginRight: 10,
    alignSelf: 'stretch',
  },
  timelineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 14,
  },
  timelineLine: {
    width: 1,
    flex: 1,
    backgroundColor: COLORS.BORDER,
    marginTop: 6,
    marginBottom: -12,
  },
  activityDetails: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.015)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
  },
  activityIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  activityInfo: {
    flex: 1,
  },
  activityText: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
  },
  activityXp: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 9,
    marginTop: 1,
  },
  activityTime: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 9.5,
    marginLeft: 8,
  },

  // Notification settings styles
  settingsCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 20,
  },
  settingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
  },
  settingsInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingsTitle: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
  },
  settingsDesc: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    marginTop: 2,
  },

  bottomSpacer: { height: 30 },
  resetJourneyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderColor: 'rgba(239, 68, 68, 0.25)',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    width: '100%',
    marginTop: 10,
    marginBottom: 20,
  },
  resetJourneyText: {
    color: '#ef4444',
    fontFamily: 'Nunito_900Black',
    fontSize: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // Party mode modal styles
  partyContainer: {
    flex: 1,
    backgroundColor: '#050508',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 40,
  },
  partyHeader: {
    color: COLORS.YELLOW,
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 22,
    textAlign: 'center',
    marginTop: 60,
    zIndex: 100,
  },
  partySubtitle: {
    color: '#ffffff',
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
    zIndex: 100,
  },
  partySpriteWrapper: {
    position: 'absolute',
    width: 80,
    height: 80,
  },
  partySprite: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
  },
  partyDismissBtn: {
    backgroundColor: COLORS.YELLOW,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    width: '90%',
    zIndex: 100,
  },
  partyDismissBtnText: {
    color: '#000000',
    fontFamily: 'Nunito_900Black',
    fontSize: 14,
    letterSpacing: 0.5,
  },

  // Edit Profile Styles
  trainerAvatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatarEditOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.YELLOW,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.SURFACE2,
  },
  trainerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  trainerEditBtn: {
    marginLeft: 6,
    padding: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '90%',
    backgroundColor: COLORS.SURFACE2,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  modalTitle: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  inputLabel: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: COLORS.SURFACE,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: COLORS.TEXT,
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    marginBottom: 20,
  },
  avatarScroll: {
    marginBottom: 24,
  },
  avatarScrollContent: {
    paddingVertical: 4,
  },
  avatarOption: {
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    padding: 10,
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: COLORS.BORDER,
    width: 90,
  },
  avatarOptionSelected: {
    borderColor: COLORS.YELLOW,
    backgroundColor: 'rgba(255,203,5,0.05)',
  },
  avatarOptionImage: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
  avatarOptionText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10,
    marginTop: 4,
    textAlign: 'center',
  },
  avatarOptionTextSelected: {
    color: COLORS.YELLOW,
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalCancelBtn: {
    flex: 1,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalCancelBtnText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
  },
  modalSaveBtn: {
    flex: 2,
    backgroundColor: COLORS.YELLOW,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalSaveBtnText: {
    color: '#000000',
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
  },

  // Collection Frame styles
  collectionFrame: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 20,
  },
  collectionTitle: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  collectionSubtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10.5,
    textAlign: 'center',
    marginBottom: 20,
  },
  regionSection: {
    marginBottom: 16,
  },
  regionTitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 9,
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  badgeGridCell: {
    width: '31.5%',
    minHeight: 105,
    backgroundColor: 'rgba(255, 255, 255, 0.015)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
    padding: 8,
    position: 'relative',
  },
  badgeGridCellEarned: {
    borderColor: 'rgba(229, 183, 59, 0.2)',
    borderWidth: 1,
    backgroundColor: 'rgba(229, 183, 59, 0.02)',
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 1,
  },
  badgeGridCellName: {
    fontSize: 9,
    fontFamily: 'Nunito_800ExtraBold',
    textAlign: 'center',
    marginTop: 6,
  },
  badgeGridCellNameEarned: {
    color: COLORS.TEXT,
  },
  badgeGridCellNameLocked: {
    color: COLORS.MUTED,
  },
  badgeGridCellDesc: {
    fontSize: 8,
    fontFamily: 'Nunito_400Regular',
    color: COLORS.MUTED,
    textAlign: 'center',
    marginTop: 3,
    lineHeight: 11,
  },
  badgeGridLockContainer: {
    position: 'absolute',
    bottom: 6,
    right: 6,
  },

  // Trainer Card XP styles
  trainerXpContainer: {
    width: '100%',
    marginTop: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.015)',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
  },
  trainerXpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  trainerXpText: {
    fontSize: 10.5,
    fontFamily: 'Nunito_700Bold',
    color: COLORS.MUTED,
  },
  trainerXpPercent: {
    fontSize: 10.5,
    fontFamily: 'Nunito_900Black',
    color: COLORS.YELLOW,
  },
  trainerXpBarBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  trainerXpBarFill: {
    height: '100%',
    backgroundColor: COLORS.YELLOW,
    borderRadius: 4,
  },

  // Perks Section styles
  perksCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 20,
  },
  perksSubtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 16,
  },
  perksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  perkCell: {
    width: '48.5%',
    minHeight: 120,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    position: 'relative',
  },
  perkCellUnlocked: {
    backgroundColor: 'rgba(229, 183, 59, 0.02)',
    borderColor: 'rgba(229, 183, 59, 0.15)',
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 1,
  },
  perkCellLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
    borderColor: 'rgba(255, 255, 255, 0.02)',
    opacity: 0.45,
  },
  perkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  perkIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  perkIcon: {
    fontSize: 16,
  },
  perkIconLocked: {
    opacity: 0.5,
  },
  perkBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  perkBadgeUnlocked: {
    backgroundColor: 'rgba(229, 183, 59, 0.12)',
  },
  perkBadgeText: {
    fontSize: 8.5,
    fontFamily: 'Nunito_900Black',
    color: COLORS.MUTED,
  },
  perkBadgeTextUnlocked: {
    color: COLORS.YELLOW,
  },
  perkInfo: {
    flex: 1,
  },
  perkName: {
    fontSize: 12.5,
    fontFamily: 'Nunito_900Black',
    marginBottom: 3,
  },
  perkNameUnlocked: {
    color: COLORS.TEXT,
  },
  perkNameLocked: {
    color: COLORS.MUTED,
  },
  perkDesc: {
    fontSize: 10,
    fontFamily: 'Nunito_400Regular',
    color: COLORS.MUTED,
    lineHeight: 13.5,
  },
  perkLockOverlay: {
    position: 'absolute',
    bottom: 8,
    right: 8,
  },
  
  // PC Box Launcher styles
  pcBoxLauncher: {
    backgroundColor: COLORS.SURFACE2,
    borderColor: 'rgba(74, 222, 128, 0.25)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    shadowColor: '#4ade80',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  pcBoxLauncherContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pcBoxLauncherText: {
    color: '#4ade80',
    fontFamily: 'Nunito_900Black',
    fontSize: 12.5,
    letterSpacing: 0.5,
  },

  // Type Battles history styles
  typeBattlesCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 20,
  },
  typeBattlesSubtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 16,
  },
  typeBattlesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  typeBattleDayCell: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.015)',
    borderColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    width: '13%',
  },
  typeBattleDayCellSuccess: {
    borderColor: 'rgba(74, 222, 128, 0.25)',
    backgroundColor: 'rgba(74, 222, 128, 0.02)',
    shadowColor: '#4ade80',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1,
  },
  typeBattleDayName: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10,
  },
  typeBattleDayIcon: {
    fontSize: 14,
    marginVertical: 4,
  },
  typeBattleStatusWrapper: {
    marginTop: 2,
  },
});
