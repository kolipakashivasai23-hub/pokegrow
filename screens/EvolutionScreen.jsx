import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Image, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';
import { SPRITE_URL } from '../constants/pokemon';
import { COLORS } from '../constants/colors';
import { useStore } from '../store/useStore';
import { supabase } from '../lib/supabase';

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
const PARTICLE_COUNT = 20;
const CONFETTI_COUNT = 15;
const CONFETTI_EMOJIS = ['⭐', '✨', '🔥', '💫', '🎉'];
const PARTICLE_COLORS = ['#ffef62', '#ffb347', '#ff6b35', '#ffdd59', '#ff7f11'];

export default function EvolutionScreen({ pendingEvolution }) {
  if (!pendingEvolution) return null;

  const confirmEvolution = useStore((state) => state.confirmEvolution);
  const pokemonNicknames = useStore((state) => state.pokemonNicknames) || {};
  const { fromId, toId, fromName, toName, toStage, pokemonType, repeatType } = pendingEvolution;
  const displayName = pokemonNicknames[`${pokemonType}:${repeatType}`] || pokemonNicknames[pokemonType] || fromName;

  const [imageId, setImageId] = useState(fromId);
  const [showEvolved, setShowEvolved] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const [showEvolvingText, setShowEvolvingText] = useState(true);
  const flashAnim = useRef(new Animated.Value(0)).current;
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const evolvedScale = useRef(new Animated.Value(0.8)).current;
  const useNative = Platform.OS !== 'web';

  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, index) => ({
        left: Math.random() * (windowWidth - 20),
        size: Math.random() * 4 + 4,
        color: PARTICLE_COLORS[index % PARTICLE_COLORS.length],
        translateY: new Animated.Value(0),
        opacity: new Animated.Value(0),
      })),
    [],
  );

  const rings = useMemo(
    () =>
      Array.from({ length: 3 }, () => ({
        scale: new Animated.Value(1),
        opacity: new Animated.Value(0.3),
      })),
    [],
  );

  const confetti = useMemo(
    () =>
      Array.from({ length: CONFETTI_COUNT }, (_, index) => ({
        left: Math.random() * (windowWidth - 40),
        translateY: new Animated.Value(-40),
        rotate: new Animated.Value(0),
        opacity: new Animated.Value(0),
        delay: Math.random() * 400,
        emoji: CONFETTI_EMOJIS[index % CONFETTI_EMOJIS.length],
      })),
    [],
  );

  useEffect(() => {
    const blinkLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 0.2, duration: 600, useNativeDriver: useNative }),
        Animated.timing(blinkAnim, { toValue: 1, duration: 600, useNativeDriver: useNative }),
      ]),
    );
    blinkLoop.start();

    const ringStartTimeouts = [];
    const ringAnimations = rings.map((ring, index) => {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(ring.scale, { toValue: 1.08, duration: 900, useNativeDriver: useNative }),
            Animated.timing(ring.opacity, { toValue: 0.8, duration: 900, useNativeDriver: useNative }),
          ]),
          Animated.parallel([
            Animated.timing(ring.scale, { toValue: 1, duration: 900, useNativeDriver: useNative }),
            Animated.timing(ring.opacity, { toValue: 0.3, duration: 900, useNativeDriver: useNative }),
          ]),
        ]),
        { resetBeforeIteration: true },
      );
      ringStartTimeouts.push(setTimeout(() => animation.start(), index * 300));
      return animation;
    });

    const particleAnimations = particles.map((particle, index) => {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.delay(index * 120),
          Animated.parallel([
            Animated.timing(particle.translateY, {
              toValue: -windowHeight * 0.45,
              duration: 2400 + Math.random() * 800,
              useNativeDriver: useNative,
            }),
            Animated.sequence([
              Animated.timing(particle.opacity, {
                toValue: 1,
                duration: 350,
                useNativeDriver: useNative,
              }),
              Animated.timing(particle.opacity, {
                toValue: 0,
                duration: 850,
                useNativeDriver: useNative,
              }),
            ]),
          ]),
          Animated.timing(particle.translateY, { toValue: 0, duration: 0, useNativeDriver: useNative }),
        ]),
      );
      animation.start();
      return animation;
    });

    const flashLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 0.8, duration: 150, useNativeDriver: useNative }),
        Animated.timing(flashAnim, { toValue: 0, duration: 150, useNativeDriver: useNative }),
      ]),
      { iterations: 3 },
    );

    const evolutionTimeout = setTimeout(() => {
      flashLoop.start();
      setTimeout(() => {
        setImageId(toId);
        setShowEvolvingText(false);
        setShowEvolved(true);
        setShowButton(true);
        Animated.spring(evolvedScale, {
          toValue: 1,
          friction: 6,
          tension: 80,
          useNativeDriver: useNative,
        }).start();
        confetti.forEach((item) => {
          Animated.parallel([
            Animated.sequence([
              Animated.delay(item.delay),
              Animated.timing(item.opacity, { toValue: 1, duration: 200, useNativeDriver: useNative }),
              Animated.timing(item.opacity, { toValue: 0, duration: 400, delay: 800, useNativeDriver: useNative }),
            ]),
            Animated.timing(item.translateY, {
              toValue: windowHeight * 0.5,
              duration: 1600 + Math.random() * 400,
              useNativeDriver: useNative,
            }),
            Animated.timing(item.rotate, {
              toValue: 1,
              duration: 1600 + Math.random() * 400,
              useNativeDriver: useNative,
            }),
          ]).start();
        });
      }, 900);
    }, 2500);

    return () => {
      blinkLoop.stop();
      flashLoop.stop();
      ringAnimations.forEach((animation) => animation.stop());
      ringStartTimeouts.forEach((timeoutId) => clearTimeout(timeoutId));
      particleAnimations.forEach((animation) => animation.stop());
      rings.forEach((ring) => {
        ring.scale.stopAnimation();
        ring.opacity.stopAnimation();
      });
      particles.forEach((particle) => {
        particle.translateY.stopAnimation();
        particle.opacity.stopAnimation();
      });
      confetti.forEach((item) => {
        item.translateY.stopAnimation();
        item.rotate.stopAnimation();
        item.opacity.stopAnimation();
      });
      clearTimeout(evolutionTimeout);
    };
  }, []);

  const handleAwesome = async () => {
    confirmEvolution();
    try {
      await supabase
        .from('pokemon_roster')
        .update({ evolution_stage: toStage, current_xp: 0 })
        .eq('pokemon_type', pokemonType)
        .eq('repeat_type', repeatType);
    } catch (error) {
      // ignore failure, store state is already updated
    }
  };

  return (
    <View style={styles.backdrop}>
      {particles.map((particle, idx) => (
        <Animated.View
          key={`particle-${idx}`}
          style={[
            styles.particle,
            {
              left: particle.left,
              width: particle.size,
              height: particle.size,
              borderRadius: particle.size / 2,
              backgroundColor: particle.color,
              opacity: particle.opacity,
              transform: [{ translateY: particle.translateY }],
            },
          ]}
        />
      ))}
      <Animated.View style={[styles.flashOverlay, { opacity: flashAnim }]} pointerEvents="none" />
      <View style={styles.content}>
        <View style={styles.ringHolder}>
          {rings.map((ring, index) => (
            <Animated.View
              key={`ring-${index}`}
              style={[
                styles.ring,
                {
                  transform: [{ scale: ring.scale }],
                  opacity: ring.opacity,
                },
              ]}
            />
          ))}
          <View style={styles.spriteContainer}>
            <Image source={{ uri: SPRITE_URL(imageId) }} style={styles.sprite} />
          </View>
        </View>
        {showEvolvingText && (
          <Animated.Text style={[styles.evolvingText, { opacity: blinkAnim }]}>WHAT?! {displayName.toUpperCase()} IS EVOLVING!</Animated.Text>
        )}
        {showEvolved && (
          <>
            <Animated.Text style={[styles.evolvedTitle, { transform: [{ scale: evolvedScale }] }]}> {toName}! </Animated.Text>
            <Text style={styles.subtitle}>{displayName} evolved into {toName}!</Text>
            <Text style={styles.message}>You crushed it! Keep going 🔥</Text>
          </>
        )}
      </View>
      {showButton && (
        <TouchableOpacity onPress={handleAwesome} style={styles.button} activeOpacity={0.85}>
          <Text style={styles.buttonText}>AWESOME! ✓</Text>
        </TouchableOpacity>
      )}
      {confetti.map((item, idx) => (
        <Animated.Text
          key={`confetti-${idx}`}
          style={[
            styles.confetti,
            {
              left: item.left,
              opacity: item.opacity,
              transform: [
                { translateY: item.translateY },
                {
                  rotate: item.rotate.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '360deg'],
                  }),
                },
              ],
            },
          ]}>
          {item.emoji}
        </Animated.Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#000',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 30,
  },
  content: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 24,
  },
  particle: {
    position: 'absolute',
    top: windowHeight * 0.2,
  },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fff',
  },
  ringHolder: {
    width: 180,
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ring: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
    borderColor: 'rgba(255, 203, 5, 0.35)',
  },
  spriteContainer: {
    width: 180,
    height: 180,
    borderRadius: 90,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: '#07070a',
  },
  sprite: {
    width: 140,
    height: 140,
    resizeMode: 'contain',
  },
  evolvingText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 26,
    letterSpacing: 0.6,
    fontWeight: '700',
  },
  evolvedTitle: {
    color: COLORS.YELLOW,
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 24,
  },
  subtitle: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 24,
  },
  message: {
    color: COLORS.MUTED,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  button: {
    width: '100%',
    backgroundColor: COLORS.YELLOW,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '900',
  },
  confetti: {
    position: 'absolute',
    top: 40,
    fontSize: 24,
  },
});
