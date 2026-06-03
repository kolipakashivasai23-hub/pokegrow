import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated, Dimensions } from 'react-native';
import { COLORS } from '../constants/colors';
import { useStore } from '../store/useStore';

const { width } = Dimensions.get('window');

export default function BadgeToast() {
  const pendingBadge = useStore((state) => state.pendingBadge);
  const setPendingBadge = useStore((state) => state.setPendingBadge);

  const slideAnim = useRef(new Animated.Value(-140)).current;

  useEffect(() => {
    if (pendingBadge) {
      // Slide down
      Animated.timing(slideAnim, {
        toValue: 20,
        duration: 350,
        useNativeDriver: true,
      }).start();

      // Auto dismiss slide up after 3 seconds
      const timer = setTimeout(() => {
        Animated.timing(slideAnim, {
          toValue: -140,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          setPendingBadge(null); // Clear badge from store
        });
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [pendingBadge, slideAnim, setPendingBadge]);

  if (!pendingBadge) return null;

  const BadgeComponent = pendingBadge.component;

  return (
    <Animated.View style={[
      styles.container,
      { transform: [{ translateY: slideAnim }] }
    ]}>
      <View style={styles.toastCard}>
        {/* Left side: SVG Badge */}
        {BadgeComponent && (
          <View style={styles.badgeWrapper}>
            <BadgeComponent size={40} earned={true} />
          </View>
        )}

        {/* Middle details */}
        <View style={styles.details}>
          <Text style={styles.toastTitle}>Badge Earned!</Text>
          <Text style={styles.toastSubtitle} numberOfLines={1}>{pendingBadge.name}</Text>
          <Text style={styles.toastDesc} numberOfLines={2}>{pendingBadge.description}</Text>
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
    zIndex: 999999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 10,
  },
  toastCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.YELLOW,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.3)',
  },
  badgeWrapper: {
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    marginLeft: 10,
  },
  toastTitle: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  toastSubtitle: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    marginTop: 1,
  },
  toastDesc: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    marginTop: 2,
  },
});
