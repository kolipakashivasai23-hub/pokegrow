import { useEffect, useRef } from 'react';
import { View, Text, Image, StyleSheet, Animated } from 'react-native';
import { useStore } from '../store/useStore';
import { COLORS } from '../constants/colors';
import { SPRITE_URL } from '../constants/pokemon';
import { getMood } from '../constants/moods';

export default function PokemonCard({ pokemon, line }) {
  const goals = useStore((state) => state.goals) || [];
  const appStats = useStore((state) => state.appStats) || {};

  const lineFreq = line[pokemon.repeat_type] || line.daily;
  const stage = lineFreq.stages[pokemon.evolution_stage];
  const xpPercent = Math.min(pokemon.current_xp / stage.xpRequired, 1);

  // Compute dynamic mood
  const mood = getMood(pokemon, goals, appStats);
  const bubbleText = mood.speechBubbles[goals.length % mood.speechBubbles.length];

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
    <View style={styles.card}>
      {/* Mood indicator pill top right */}
      <View style={[styles.moodPill, { backgroundColor: mood.color + '26', borderColor: mood.color }]}>
        <View style={[styles.moodDot, { backgroundColor: mood.color }]} />
        <Text style={[styles.moodText, { color: mood.color }]}>{mood.label}</Text>
      </View>

      {/* Speech bubble */}
      <View style={styles.bubbleContainer}>
        <View style={styles.speechBubble}>
          <Text style={styles.bubbleText}>"{bubbleText}"</Text>
        </View>
        <View style={styles.bubbleArrow} />
      </View>

      {/* Animated Sprite */}
      <View style={styles.spriteContainer}>
        {mood.key === 'sleeping' && <Text style={styles.zzzText}>Zzz...</Text>}
        <Animated.Image source={{ uri: SPRITE_URL(stage.id) }} style={spriteStyle} />
      </View>

      <Text style={styles.name}>{stage.name}</Text>
      <View style={styles.xpBg}>
        <View style={[styles.xpFill, { width: `${xpPercent * 100}%`, backgroundColor: line.color }]} />
      </View>
      <Text style={styles.xpText}>{pokemon.current_xp} / {stage.xpRequired} XP</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { 
    backgroundColor: COLORS.SURFACE, 
    borderRadius: 24, 
    padding: 16, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: COLORS.BORDER,
    position: 'relative',
    paddingTop: 36,
  },
  moodPill: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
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
  bubbleContainer: {
    alignItems: 'center',
    marginBottom: 8,
    width: '90%',
  },
  speechBubble: {
    backgroundColor: COLORS.SURFACE2,
    borderColor: COLORS.BORDER,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    width: '100%',
  },
  bubbleText: {
    color: COLORS.TEXT,
    fontSize: 11,
    fontFamily: 'Nunito_700Bold',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  bubbleArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: COLORS.SURFACE2,
  },
  spriteContainer: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  sprite: { 
    width: 75, 
    height: 75, 
    resizeMode: 'contain',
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
  name: { color: COLORS.TEXT, fontFamily: 'Nunito_900Black', fontSize: 16, marginTop: 8 },
  xpBg: { width: '100%', height: 6, backgroundColor: COLORS.BORDER, borderRadius: 10, overflow: 'hidden', marginTop: 8 },
  xpFill: { height: '100%', borderRadius: 10 },
  xpText: { color: COLORS.MUTED, fontSize: 11, fontFamily: 'Nunito_700Bold', marginTop: 4 },
});
