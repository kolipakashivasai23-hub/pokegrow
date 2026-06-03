import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Image, Animated, Dimensions } from 'react-native';
import { COLORS } from '../constants/colors';
import { SPRITE_URL } from '../constants/pokemon';
import { useStore } from '../store/useStore';

const { width } = Dimensions.get('window');

export default function CompletionToast() {
  const pendingToast = useStore((state) => state.pendingToast);
  const setPendingToast = useStore((state) => state.setPendingToast);

  const slideAnim = useRef(new Animated.Value(-120)).current;

  useEffect(() => {
    if (pendingToast) {
      // Slide down
      Animated.timing(slideAnim, {
        toValue: 20,
        duration: 350,
        useNativeDriver: true,
      }).start();

      // Auto dismiss slide up after 2.5 seconds
      const timer = setTimeout(() => {
        Animated.timing(slideAnim, {
          toValue: -120,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          setPendingToast(null); // Clear toast from store
        });
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [pendingToast, slideAnim, setPendingToast]);

  if (!pendingToast) return null;

  const { title, subtitle, xpReward, pokemonName, pokemonId, evolutionIncoming, isSidequest } = pendingToast;

  return (
    <Animated.View style={[
      styles.container,
      { transform: [{ translateY: slideAnim }] }
    ]}>
      <View style={[
        styles.toastCard,
        (pendingToast.isRivalUnlock || pendingToast.isRivalChallenge) && { borderLeftColor: '#ef4444' }
      ]}>
        {/* Left side: Sprite or Icon */}
        {pendingToast.isRivalUnlock && pendingToast.rivalSprite ? (
          <Image source={{ uri: SPRITE_URL(pendingToast.rivalSprite) }} style={styles.sprite} />
        ) : !isSidequest && pokemonId ? (
          <Image source={{ uri: SPRITE_URL(pokemonId) }} style={styles.sprite} />
        ) : (
          <Text style={styles.sidequestIcon}>{pendingToast.isRivalChallenge ? '🏆' : '⚔️'}</Text>
        )}

        {/* Middle details */}
        <View style={styles.details}>
          <Text style={[
            styles.toastTitle,
            (pendingToast.isRivalUnlock || pendingToast.isRivalChallenge) && { color: '#ef4444' }
          ]}>{title}</Text>
          <Text style={styles.toastSubtitle} numberOfLines={1}>{subtitle}</Text>
          
          {pendingToast.isRivalUnlock ? (
            <Text style={styles.toastRewardText}>Smell ya later! Go to Trainer Room to fight!</Text>
          ) : pendingToast.isRivalChallenge ? (
            <Text style={styles.toastRewardText}>+{xpReward} XP paid to active companion!</Text>
          ) : isSidequest ? (
            <Text style={styles.toastRewardText}>+{xpReward} XP earned!</Text>
          ) : (
            <Text style={styles.toastRewardText}>+{xpReward} XP → {pokemonName}</Text>
          )}

          {evolutionIncoming && (
            <Text style={styles.evolutionText}>✨ Evolution incoming!</Text>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 30,
    left: 16,
    right: 16,
    zIndex: 99999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 8,
  },
  toastCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.YELLOW,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  sprite: {
    width: 44,
    height: 44,
    resizeMode: 'contain',
  },
  sidequestIcon: {
    fontSize: 26,
    marginRight: 6,
  },
  details: {
    flex: 1,
    marginLeft: 12,
  },
  toastTitle: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
    textTransform: 'uppercase',
  },
  toastSubtitle: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    marginTop: 2,
  },
  toastRewardText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    marginTop: 2,
  },
  evolutionText: {
    color: '#fbbf24',
    fontFamily: 'Nunito_900Black',
    fontSize: 10,
    marginTop: 4,
  },
});
