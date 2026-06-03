import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { COLORS } from '../constants/colors';
import { SPRITE_URL, RARITY_COLORS } from '../constants/pokemon';
import { useStore } from '../store/useStore';

const { width, height } = Dimensions.get('window');

export default function LegendaryUnlockScreen({ pendingLegendaryUnlock }) {
  const closeLegendaryUnlock = useStore((state) => state.closeLegendaryUnlock);
  
  if (!pendingLegendaryUnlock) return null;

  const legendary = pendingLegendaryUnlock;
  const rarityColor = RARITY_COLORS[legendary.rarity] || COLORS.YELLOW;

  // Pulse animation for rarity badge
  const pulseAnim = useRef(new Animated.Value(1)).current;
  // Blink animation for "A LEGENDARY POKÉMON HAS APPEARED!"
  const blinkAnim = useRef(new Animated.Value(1)).current;
  // Particles animation
  const particleAnims = useRef(Array.from({ length: 30 }).map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Pulse animation loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();

    // Blink animation loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 0.1, duration: 400, useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      ])
    ).start();

    // Particle explosions loop
    const particleSequence = particleAnims.map((anim, index) => {
      anim.setValue(0);
      return Animated.loop(
        Animated.sequence([
          Animated.delay(index * 40),
          Animated.timing(anim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          })
        ])
      );
    });

    Animated.parallel(particleSequence).start();
  }, [pulseAnim, blinkAnim, particleAnims]);

  // Generate particle coordinate mappings
  const particles = particleAnims.map((anim, index) => {
    const angle = (index / 30) * Math.PI * 2;
    const distance = 140 + Math.random() * 60;
    
    const translateX = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, Math.cos(angle) * distance],
    });

    const translateY = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, Math.sin(angle) * distance],
    });

    const scale = anim.interpolate({
      inputRange: [0, 0.8, 1],
      outputRange: [0, 1.5, 0],
    });

    const opacity = anim.interpolate({
      inputRange: [0, 0.8, 1],
      outputRange: [1, 1, 0],
    });

    return { translateX, translateY, scale, opacity, index };
  });

  return (
    <View style={styles.container}>
      {/* Background Particles Layer */}
      <View style={styles.particleContainer}>
        {particles.map(({ translateX, translateY, scale, opacity, index }) => (
          <Animated.View
            key={index}
            style={[
              styles.particle,
              {
                transform: [{ translateX }, { translateY }, { scale }],
                opacity,
              },
            ]}
          />
        ))}
      </View>

      {/* Rarity Pulsing Badge */}
      <Animated.View style={[styles.badgeContainer, { transform: [{ scale: pulseAnim }] }]}>
        <View style={[styles.rarityBadge, { borderColor: rarityColor }]}>
          <Text style={[styles.rarityText, { color: rarityColor }]}>
            {legendary.rarity.toUpperCase()}
          </Text>
        </View>
      </Animated.View>

      {/* Blinking Header */}
      <Animated.Text style={[styles.blinkingTitle, { opacity: blinkAnim }]}>
        A LEGENDARY POKÉMON HAS APPEARED!
      </Animated.Text>

      {/* Pokemon Sprite with Glowing Border */}
      <View style={styles.spriteFrame}>
        <Image source={{ uri: SPRITE_URL(legendary.id) }} style={styles.sprite} />
      </View>

      {/* Retro Name */}
      <Text style={styles.name}>{legendary.name.toUpperCase()}</Text>

      {/* Description & Task Details */}
      <View style={styles.detailCard}>
        <Text style={styles.descriptionText}>{legendary.description}</Text>
        <Text style={styles.taskText}>"{legendary.task}"</Text>
      </View>

      {/* Claim Button */}
      <TouchableOpacity
        style={styles.claimBtn}
        onPress={() => closeLegendaryUnlock()}
        activeOpacity={0.9}
      >
        <Text style={styles.claimBtnText}>CLAIM IT ✓</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  particleContainer: {
    position: 'absolute',
    width: 10,
    height: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.YELLOW,
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  badgeContainer: {
    marginBottom: 16,
  },
  rarityBadge: {
    borderWidth: 2,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  rarityText: {
    fontFamily: 'Nunito_900Black',
    fontSize: 12,
    letterSpacing: 1.5,
  },
  blinkingTitle: {
    color: '#ff3333',
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 32,
    letterSpacing: 0.5,
  },
  spriteFrame: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,203,5,0.05)',
    borderWidth: 3,
    borderColor: COLORS.YELLOW,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 24,
    elevation: 8,
  },
  sprite: {
    width: 180,
    height: 180,
    resizeMode: 'contain',
  },
  name: {
    color: COLORS.YELLOW,
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 22,
    textAlign: 'center',
    marginBottom: 24,
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
  },
  detailCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    width: '100%',
    marginBottom: 36,
    alignItems: 'center',
  },
  descriptionText: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  taskText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 18,
  },
  claimBtn: {
    backgroundColor: COLORS.YELLOW,
    borderRadius: 18,
    paddingVertical: 18,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  claimBtnText: {
    color: '#000000',
    fontFamily: 'Nunito_900Black',
    fontSize: 15,
    letterSpacing: 1,
  },
});
