import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, ScrollView, Image, TouchableOpacity, TextInput, Dimensions, Animated, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Svg, Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { useStore } from '../store/useStore';
import { COLORS } from '../constants/colors';
import { POKEMON_LINES, SPRITE_URL } from '../constants/pokemon';

const { width } = Dimensions.get('window');
const TIMER_SIZE = Math.min(220, width * 0.55);
const STROKE_WIDTH = 8;
const RADIUS = (TIMER_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const OPPONENTS = [
  { name: 'Distraction', sprite: 39, duration: 25, bonus_xp: 50, description: '25 min focus session', color: '#f97316' },
  { name: 'Procrastination', sprite: 143, duration: 45, bonus_xp: 100, description: '45 min deep work', color: '#8b5cf6' },
  { name: 'Laziness', sprite: 94, duration: 60, bonus_xp: 150, description: '1 hour grind session', color: '#dc2626' },
  { name: 'Self Doubt', sprite: 150, duration: 90, bonus_xp: 250, description: '90 min legendary focus', color: '#fbbf24' },
];

export default function BattleScreen({ visible, onClose }) {
  const { pokemonRoster = [], updateRosterXp } = useStore();

  const [step, setStep] = useState('select'); // 'select', 'prep', 'battle', 'victory', 'abandon'
  const [selectedOpponent, setSelectedOpponent] = useState(null);
  const [focusTask, setFocusTask] = useState('');
  
  // Timer States
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // Animation values
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const confettiAnims = useRef(Array(25).fill(0).map(() => new Animated.ValueXY({ x: width / 2 - 10, y: 150 }))).current;

  // Track active companion details (Fire daily starter)
  const activeCompanion = pokemonRoster.find(p => p.pokemon_type === 'fire' && p.repeat_type === 'daily') || pokemonRoster[0];
  const activeLine = POKEMON_LINES.find(l => l.type === activeCompanion?.pokemon_type) ?? POKEMON_LINES[0];
  const activeStage = activeLine.daily.stages[activeCompanion?.evolution_stage ?? 0];

  useEffect(() => {
    let timer = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          const next = prev - 1;
          
          // Trigger haptics at the halfway mark
          if (next === Math.floor(totalDuration / 2)) {
            triggerHapticFeedback('impact');
          }

          if (next <= 0) {
            clearInterval(timer);
            setIsRunning(false);
            handleVictory();
            return 0;
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft, totalDuration]);

  const triggerHapticFeedback = (type) => {
    try {
      if (type === 'impact') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (type === 'warning') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
    } catch (e) {
      // Graceful fallback on web
    }
  };

  const handleSelectOpponent = (opponent) => {
    setSelectedOpponent(opponent);
    setTotalDuration(opponent.duration * 60); // duration in seconds
    setTimeLeft(opponent.duration * 60);
    setStep('prep');
  };

  const handleStartBattle = () => {
    if (!focusTask.trim()) {
      Alert.alert('BATTLE PREPARATION', 'Please declare what task you will focus on!');
      return;
    }
    setStep('battle');
    setIsRunning(true);
    triggerHapticFeedback('impact');
  };

  const handleSurrender = () => {
    setIsRunning(false);
    setStep('abandon');
    triggerHapticFeedback('warning');
  };

  const handleVictory = async () => {
    setIsRunning(false);
    setStep('victory');
    triggerHapticFeedback('success');

    // Pay reward bonus XP to active companion!
    if (selectedOpponent && activeCompanion) {
      await updateRosterXp(activeCompanion.pokemon_type, activeCompanion.repeat_type, selectedOpponent.bonus_xp);
    }

    // Trigger confetti explosion
    Animated.stagger(40, confettiAnims.map((anim) => {
      return Animated.parallel([
        Animated.timing(anim.x, {
          toValue: Math.random() * width,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(anim.y, {
          toValue: Math.random() * 400 + 100,
          duration: 1500,
          useNativeDriver: false,
        }),
      ]);
    })).start();
  };

  const handleReset = () => {
    setStep('select');
    setSelectedOpponent(null);
    setFocusTask('');
    setTimeLeft(0);
    setIsRunning(false);
  };

  // Helper formatting
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Depleting SVG Stroke Offset
  const strokeDashoffset = timeLeft > 0 ? CIRCUMFERENCE - (timeLeft / totalDuration) * CIRCUMFERENCE : CIRCUMFERENCE;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.container}>
        {/* Step 1 — Selection Grid */}
        {step === 'select' && (
          <View style={styles.panel}>
            <View style={styles.header}>
              <Text style={styles.title}>FOCUS BATTLE</Text>
              <Text style={styles.subtitle}>Choose your laziness opponent</Text>
            </View>

            <ScrollView contentContainerStyle={styles.opponentsGrid} showsVerticalScrollIndicator={false}>
              {OPPONENTS.map((opponent) => (
                <TouchableOpacity
                  key={opponent.name}
                  style={styles.opponentCard}
                  onPress={() => handleSelectOpponent(opponent)}
                  activeOpacity={0.8}
                >
                  <Image source={{ uri: SPRITE_URL(opponent.sprite) }} style={styles.opponentSprite} />
                  <View style={styles.opponentInfo}>
                    <Text style={styles.opponentName}>{opponent.name.toUpperCase()}</Text>
                    <Text style={styles.opponentDesc}>{opponent.description}</Text>
                  </View>
                  <View style={styles.bonusXpBadge}>
                    <Text style={styles.bonusXpText}>+{opponent.bonus_xp} XP</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.8}>
              <Text style={styles.closeBtnText}>BACK TO TOWN</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Step 2 — Battle Prep VS Screen */}
        {step === 'prep' && selectedOpponent && (
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.panel}
          >
            <Text style={styles.prepHeader}>BATTLE ARENA</Text>

            <View style={styles.vsContainer}>
              <View style={styles.fighter}>
                <Image source={{ uri: SPRITE_URL(activeStage.id) }} style={styles.fighterSprite} />
                <Text style={styles.fighterName}>{activeStage.name.toUpperCase()}</Text>
              </View>
              <Text style={styles.vsText}>VS</Text>
              <View style={styles.fighter}>
                <Image source={{ uri: SPRITE_URL(selectedOpponent.sprite) }} style={styles.fighterSprite} />
                <Text style={[styles.fighterName, { color: selectedOpponent.color }]}>
                  {selectedOpponent.name.toUpperCase()}
                </Text>
              </View>
            </View>

            <View style={styles.taskCard}>
              <Text style={styles.taskLabel}>CHOOSE YOUR FOCUS BATTLE TASK</Text>
              <TextInput
                style={styles.taskInput}
                value={focusTask}
                onChangeText={setFocusTask}
                placeholder="What will you work on? (e.g. Study Coding)"
                placeholderTextColor={COLORS.MUTED}
                maxLength={45}
              />
            </View>

            <View style={styles.prepActions}>
              <TouchableOpacity onPress={handleReset} style={styles.cancelBtn} activeOpacity={0.8}>
                <Text style={styles.cancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleStartBattle} style={styles.startBtn} activeOpacity={0.8}>
                <Text style={styles.startBtnText}>START BATTLE</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        )}

        {/* Step 3 — Active Battle Arena Timer */}
        {step === 'battle' && selectedOpponent && (
          <View style={styles.panel}>
            <Text style={styles.arenaTitle}>FOCUS BATTLE IN PROGRESS</Text>
            <Text style={styles.arenaSubtitle}>Focusing on: "{focusTask}"</Text>

            {/* Circular Timer Ring */}
            <View style={styles.timerWrapper}>
              <Svg width={TIMER_SIZE} height={TIMER_SIZE}>
                <Circle
                  stroke="rgba(255, 255, 255, 0.04)"
                  fill="transparent"
                  strokeWidth={STROKE_WIDTH}
                  r={RADIUS}
                  cx={TIMER_SIZE / 2}
                  cy={TIMER_SIZE / 2}
                />
                <Circle
                  stroke={selectedOpponent.color}
                  fill="transparent"
                  strokeWidth={STROKE_WIDTH}
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  r={RADIUS}
                  cx={TIMER_SIZE / 2}
                  cy={TIMER_SIZE / 2}
                  transform={`rotate(-90 ${TIMER_SIZE / 2} ${TIMER_SIZE / 2})`}
                />
              </Svg>
              <View style={styles.timerTextContainer}>
                <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
              </View>
            </View>

            {/* HP Arena Battle */}
            <View style={styles.arenaMatchup}>
              {/* Active Pokémon */}
              <View style={styles.arenaFighter}>
                <Image source={{ uri: SPRITE_URL(activeStage.id) }} style={styles.arenaFighterSprite} />
                <Text style={styles.fighterLabel}>{activeStage.name.toUpperCase()}</Text>
                {/* Health Bar (Depletes as time passes) */}
                <View style={styles.hpBarBg}>
                  <View style={[styles.hpBarFill, { width: `${totalDuration > 0 ? Math.min(((timeLeft ?? 0) / totalDuration) * 100, 100) : 100}%`, backgroundColor: '#4ade80' }]} />
                </View>
                <Text style={styles.hpText}>HP: {totalDuration > 0 ? Math.ceil(((timeLeft ?? 0) / totalDuration) * 100) : 100}%</Text>
              </View>

              {/* Opponent Boss */}
              <View style={styles.arenaFighter}>
                <Image source={{ uri: SPRITE_URL(selectedOpponent.sprite) }} style={styles.arenaFighterSprite} />
                <Text style={[styles.fighterLabel, { color: selectedOpponent.color }]}>
                  {selectedOpponent.name.toUpperCase()}
                </Text>
                {/* Boss Health Bar (Depletes as time passes) */}
                <View style={styles.hpBarBg}>
                  <View style={[styles.hpBarFill, { width: `${totalDuration > 0 ? Math.min(((timeLeft ?? 0) / totalDuration) * 100, 100) : 100}%`, backgroundColor: selectedOpponent.color }]} />
                </View>
                <Text style={styles.hpText}>HP: {totalDuration > 0 ? Math.ceil(((timeLeft ?? 0) / totalDuration) * 100) : 100}%</Text>
              </View>
            </View>

            <TouchableOpacity onPress={handleSurrender} style={styles.surrenderBtn} activeOpacity={0.8}>
              <Text style={styles.surrenderBtnText}>SURRENDER BATTLE ⚔️</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Step 4 — Victory Panel */}
        {step === 'victory' && selectedOpponent && (
          <View style={styles.panel}>
            {/* Confetti Animation Elements */}
            {confettiAnims.map((anim, idx) => (
              <Animated.View
                key={idx}
                style={[
                  styles.confetti,
                  {
                    transform: [{ translateX: anim.x }, { translateY: anim.y }],
                    backgroundColor: ['#fbbf24', '#f59e0b', '#3b82f6', '#10b981', '#ef4444'][idx % 5],
                  }
                ]}
              />
            ))}

            <Text style={styles.victoryHeader}>YOU WIN!</Text>
            <Text style={styles.victorySubtitle}>Laziness has been defeated!</Text>

            <View style={styles.victoryCard}>
              <Image source={{ uri: SPRITE_URL(activeStage.id) }} style={styles.victorySprite} />
              <Text style={styles.victoryRewardTitle}>BATTLE REWARD PAYOUT</Text>
              <Text style={styles.victoryXpValue}>+{selectedOpponent.bonus_xp} XP</Text>
              <Text style={styles.victoryRewardDesc}>
                Added to your active companion {activeStage.name}!
              </Text>
            </View>

            <TouchableOpacity onPress={handleReset} style={styles.claimBtn} activeOpacity={0.8}>
              <Text style={styles.claimBtnText}>CONTINUE JOURNEY ✓</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Step 5 — Surrender/Abandon Panel */}
        {step === 'abandon' && selectedOpponent && (
          <View style={styles.panel}>
            <Text style={styles.abandonHeader}>BATTLE ABANDONED</Text>
            <Text style={styles.abandonSubtitle}>Lazy thoughts returned...</Text>

            <View style={styles.victoryCard}>
              <Image source={{ uri: SPRITE_URL(selectedOpponent.sprite) }} style={[styles.victorySprite, { opacity: 0.6 }]} />
              <Text style={styles.abandonMessage}>"You didn't stay focused..."</Text>
              <Text style={styles.abandonPenalty}>0 XP earned from battle.</Text>
            </View>

            <TouchableOpacity onPress={handleReset} style={styles.claimBtn} activeOpacity={0.8}>
              <Text style={styles.claimBtnText}>TRY AGAIN</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050508',
    justifyContent: 'center',
    alignItems: 'center',
  },
  panel: {
    width: '95%',
    height: '92%',
    backgroundColor: COLORS.SURFACE2,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 24,
    padding: 20,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: COLORS.YELLOW,
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 16,
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  opponentsGrid: {
    width: width - 40,
    paddingVertical: 10,
    gap: 12,
  },
  opponentCard: {
    backgroundColor: COLORS.SURFACE,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  opponentSprite: {
    width: 65,
    height: 65,
    resizeMode: 'contain',
  },
  opponentInfo: {
    flex: 1,
    marginLeft: 14,
  },
  opponentName: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 15,
  },
  opponentDesc: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    marginTop: 4,
  },
  bonusXpBadge: {
    backgroundColor: 'rgba(229, 183, 59, 0.08)',
    borderColor: 'rgba(229, 183, 59, 0.25)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  bonusXpText: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 11,
  },
  closeBtn: {
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
  },
  closeBtnText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 12,
  },

  // VS Screen styles
  prepHeader: {
    color: COLORS.YELLOW,
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 14,
  },
  vsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 30,
  },
  fighter: {
    alignItems: 'center',
    width: '40%',
  },
  fighterSprite: {
    width: 90,
    height: 90,
    resizeMode: 'contain',
  },
  fighterName: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
    marginTop: 10,
    textAlign: 'center',
  },
  vsText: {
    color: '#dc2626',
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 26,
  },
  taskCard: {
    width: '100%',
    backgroundColor: COLORS.SURFACE,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
  },
  taskLabel: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 10.5,
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  taskInput: {
    backgroundColor: COLORS.SURFACE2,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 12,
    color: COLORS.TEXT,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 13,
    fontFamily: 'Nunito_700Bold',
  },
  prepActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
  },
  startBtn: {
    flex: 2,
    backgroundColor: COLORS.YELLOW,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  startBtnText: {
    color: '#000',
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
  },

  // Active Timer styles
  arenaTitle: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 15,
  },
  arenaSubtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    marginTop: 4,
  },
  timerWrapper: {
    position: 'relative',
    width: TIMER_SIZE,
    height: TIMER_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  timerTextContainer: {
    position: 'absolute',
  },
  timerText: {
    color: COLORS.TEXT,
    fontSize: 32,
    fontFamily: 'PressStart2P_400Regular',
  },
  arenaMatchup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  arenaFighter: {
    width: '45%',
    backgroundColor: COLORS.SURFACE,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 18,
    padding: 10,
    alignItems: 'center',
  },
  arenaFighterSprite: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  fighterLabel: {
    fontSize: 11,
    fontFamily: 'Nunito_900Black',
    color: COLORS.TEXT,
    marginTop: 6,
    textAlign: 'center',
  },
  hpBarBg: {
    width: '90%',
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 4,
    overflow: 'hidden',
    marginVertical: 6,
  },
  hpBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  hpText: {
    fontSize: 9,
    fontFamily: 'monospace',
    color: COLORS.MUTED,
  },
  surrenderBtn: {
    borderColor: '#dc2626',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
  },
  surrenderBtnText: {
    color: '#dc2626',
    fontFamily: 'Nunito_900Black',
    fontSize: 12.5,
  },

  // Victory screen styles
  victoryHeader: {
    color: COLORS.YELLOW,
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 22,
    textAlign: 'center',
    marginTop: 20,
  },
  victorySubtitle: {
    color: '#4ade80',
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },
  victoryCard: {
    width: '100%',
    backgroundColor: COLORS.SURFACE,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginVertical: 20,
  },
  victorySprite: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
  },
  victoryRewardTitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 16,
  },
  victoryXpValue: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 32,
    marginVertical: 8,
  },
  victoryRewardDesc: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    textAlign: 'center',
  },
  claimBtn: {
    backgroundColor: COLORS.YELLOW,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
  },
  claimBtnText: {
    color: '#000',
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
  },
  confetti: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    zIndex: 99,
  },

  // Abandon Screen styles
  abandonHeader: {
    color: '#dc2626',
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  abandonSubtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  abandonMessage: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 16,
  },
  abandonPenalty: {
    color: '#dc2626',
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
    marginTop: 8,
  },
});
