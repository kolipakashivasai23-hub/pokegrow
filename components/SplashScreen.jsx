import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../constants/colors';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ onFinish }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const textFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
      ]),
      Animated.timing(textFade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.delay(1500),
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        Animated.timing(textFade, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
    ]).start(() => onFinish());
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.pokeball}>
          <Image
            source={{ uri: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png' }}
            style={styles.pokemon}
            resizeMode="contain"
          />
        </View>
      </Animated.View>
      <Animated.View style={{ opacity: textFade, alignItems: 'center' }}>
        <Text style={styles.title}>PokéGrow</Text>
        <Text style={styles.subtitle}>Your growth. Your journey.</Text>
        <View style={styles.dotsRow}>
          <View style={[styles.dot, { backgroundColor: COLORS.YELLOW }]} />
          <View style={[styles.dot, { backgroundColor: COLORS.FIRE }]} />
          <View style={[styles.dot, { backgroundColor: COLORS.WATER }]} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BG,
    justifyContent: 'center',
    alignItems: 'center',
    width,
    height,
  },
  logoContainer: {
    marginBottom: 32,
  },
  pokeball: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: COLORS.SURFACE,
    borderWidth: 3,
    borderColor: COLORS.YELLOW,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 20,
  },
  pokemon: {
    width: 120,
    height: 120,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.YELLOW,
    letterSpacing: 2,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.MUTED,
    letterSpacing: 1,
    marginBottom: 24,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
