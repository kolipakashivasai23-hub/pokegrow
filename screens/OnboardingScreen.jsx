import { useRef, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  Dimensions 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../constants/colors';
import { SPRITE_URL } from '../constants/pokemon';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: 1,
    spriteId: 4, // Charmander
    title: 'Welcome, Trainer!',
    desc: 'PokéGrow turns your real life goals into a Pokémon journey.',
  },
  {
    id: 2,
    spriteId: 656, // Froakie
    title: 'Set Your Goals',
    desc: 'Create daily, weekly and long term goals. Each one feeds XP to your Pokémon.',
  },
  {
    id: 3,
    spriteId: 658, // Greninja (static evolution preview)
    title: 'Watch Them Grow',
    desc: 'Enough XP triggers real evolution. Your discipline = their power.',
  },
  {
    id: 4,
    spriteId: 150, // Mewtwo
    title: 'Unlock Legendaries',
    desc: 'Massive life goals unlock legendary Pokémon. What will you achieve?',
  },
];

export default function OnboardingScreen({ onFinish }) {
  const scrollRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const handleScroll = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const pageIndex = Math.round(offsetX / width);
    setActiveSlide(pageIndex);
  };

  const handleNext = () => {
    if (activeSlide < SLIDES.length - 1) {
      scrollRef.current?.scrollTo({ x: (activeSlide + 1) * width, animated: true });
      setActiveSlide(activeSlide + 1);
    }
  };

  const handlePrev = () => {
    if (activeSlide > 0) {
      scrollRef.current?.scrollTo({ x: (activeSlide - 1) * width, animated: true });
      setActiveSlide(activeSlide - 1);
    }
  };

  const handleFinish = async () => {
    try {
      await AsyncStorage.setItem('onboarding_complete', 'true');
      if (onFinish) onFinish();
    } catch (e) {}
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Horizontally Paging ScrollView */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scroll}
      >
        {SLIDES.map((slide) => (
          <View key={slide.id} style={styles.slide}>
            <View style={styles.spriteWrapper}>
              <Image source={{ uri: SPRITE_URL(slide.spriteId) }} style={styles.sprite} />
            </View>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.desc}>{slide.desc}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Footer Navigation Overlay */}
      <View style={styles.footer}>
        {/* Progress dots */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <View 
              key={i} 
              style={[
                styles.dot,
                activeSlide === i ? styles.dotActive : styles.dotInactive
              ]}
            />
          ))}
        </View>

        {/* Buttons Row */}
        <View style={styles.buttonsRow}>
          {activeSlide > 0 ? (
            <TouchableOpacity style={styles.navBtn} onPress={handlePrev}>
              <Text style={styles.navBtnText}>PREV</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.placeholderBtn} />
          )}

          {activeSlide === SLIDES.length - 1 ? (
            <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
              <Text style={styles.finishBtnText}>START MY JOURNEY ✓</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.navBtn} onPress={handleNext}>
              <Text style={styles.navBtnText}>NEXT</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a0a0f' },
  scroll: { flex: 1 },
  slide: {
    width: width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  spriteWrapper: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,203,5,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,203,5,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  sprite: {
    width: 160,
    height: 160,
    resizeMode: 'contain',
  },
  title: {
    color: COLORS.YELLOW,
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  desc: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 12,
  },

  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 5,
  },
  dotActive: {
    backgroundColor: COLORS.YELLOW,
    width: 20,
  },
  dotInactive: {
    backgroundColor: COLORS.BORDER,
  },

  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
  },
  navBtn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    backgroundColor: COLORS.SURFACE,
  },
  navBtnText: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_900Black',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  placeholderBtn: {
    width: 70,
  },
  finishBtn: {
    backgroundColor: COLORS.YELLOW,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    shadowColor: COLORS.YELLOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  finishBtnText: {
    color: '#000000',
    fontFamily: 'Nunito_900Black',
    fontSize: 12,
  },
});
