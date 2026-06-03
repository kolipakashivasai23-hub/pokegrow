import { useEffect, useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { COLORS } from '../constants/colors';
import { SPRITE_URL } from '../constants/pokemon';
import { useStore } from '../store/useStore';
import PokemonSprite from '../components/PokemonSprite';

const MOODS = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '💪', label: 'Focused' },
  { emoji: '😴', label: 'Tired' },
  { emoji: '🔥', label: 'Motivated' },
];

export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const checkBadges = useStore((state) => state.checkBadges);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [entryText, setEntryText] = useState('');
  const [selectedMood, setSelectedMood] = useState('Happy');
  const [rating, setRating] = useState(8);
  const [toastVisible, setToastVisible] = useState(false);
  const [expandedEntries, setExpandedEntries] = useState({});

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('journal')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch journal error:', error);
      } else {
        setEntries(data ?? []);
      }
    } catch (err) {
      console.warn('Supabase fetch exception:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDayOfYear = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  };

  const pokemonOfTheDay = useMemo(() => {
    const dayIndex = getDayOfYear();
    const companions = [
      { id: 722, name: 'Rowlet', prompt: 'Did you spend focused time studying or reading today? What did you discover?', starterPrompt: 'Today, I spent quiet time reading and focusing on...' },
      { id: 25, name: 'Pikachu', prompt: 'How was your energy today? What was a high-voltage coding or work win?', starterPrompt: 'Pikachu gave me energy today! I worked on my project and...' },
      { id: 4, name: 'Charmander', prompt: 'What is one spark of passion or major personal progress you felt today?', starterPrompt: 'Today, a spark of passion I felt was...' },
      { id: 656, name: 'Froakie', prompt: 'Did you acquire new skills or make a study breakthrough today? What did you learn?', starterPrompt: 'I learned something new today: ...' },
      { id: 147, name: 'Dratini', prompt: 'How was your routine and discipline today? Did you stick to your plan?', starterPrompt: 'My discipline was strong today. I successfully completed...' },
      { id: 133, name: 'Eevee', prompt: 'Did you have a meaningful connection or social conversation today? Who did you reach out to?', starterPrompt: 'Today, I connected with...' },
      { id: 361, name: 'Snorunt', prompt: 'Did you step out of your comfort zone or practice resilience today?', starterPrompt: 'I challenged myself today by...' },
      { id: 447, name: 'Riolu', prompt: 'How did you move your body or care for your fitness today?', starterPrompt: 'Today, I exercised by...' },
    ];
    return companions[dayIndex % companions.length];
  }, []);

  const parseEntryContent = (content) => {
    if (!content) return { text: '', rating: null, podId: null, podName: null };
    if (content.startsWith('{"version":')) {
      try {
        const parsed = JSON.parse(content);
        return {
          text: parsed.text || '',
          rating: parsed.rating ?? null,
          podId: parsed.pokemon_of_the_day_id ?? null,
          podName: parsed.pokemon_of_the_day_name ?? null,
        };
      } catch (e) {}
    }
    return { text: content, rating: null, podId: null, podName: null };
  };

  const handleSaveEntry = async () => {
    if (!entryText.trim()) return;

    const todayStr = new Date().toISOString().split('T')[0];
    
    const contentPayload = JSON.stringify({
      version: 2,
      text: entryText.trim(),
      rating: rating,
      pokemon_of_the_day_id: pokemonOfTheDay.id,
      pokemon_of_the_day_name: pokemonOfTheDay.name,
    });

    const newEntry = {
      id: `temp-${Date.now()}`,
      content: contentPayload,
      mood: selectedMood,
      date: todayStr,
      created_at: new Date().toISOString()
    };

    // Optimistically update the UI
    setEntries((prev) => [newEntry, ...prev]);

    try {
      const { data, error } = await supabase
        .from('journal')
        .insert([
          {
            content: newEntry.content,
            mood: newEntry.mood,
            date: newEntry.date
          }
        ])
        .select('*');

      if (error) {
        console.warn('Supabase save journal error, falling back to local:', error);
      } else if (data && data[0]) {
        setEntries((prev) => prev.map((item) => item.id === newEntry.id ? data[0] : item));
      }
    } catch (err) {
      console.warn('Supabase save exception:', err);
    }

    try {
      await checkBadges();
    } catch (e) {}

    setEntryText('');
    setRating(8); // Reset rating to default
    setToastVisible(true);
    setTimeout(() => {
      setToastVisible(false);
    }, 2000);
  };

  const toggleExpandEntry = (id) => {
    setExpandedEntries((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Generate last 7 days dynamically ending with today
  const calendarDays = useMemo(() => {
    const days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      days.push(d);
    }
    return days;
  }, []);

  // Format today's date for header (e.g. "June 1, 2026 · Monday")
  const formattedToday = useMemo(() => {
    const today = new Date();
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June', 
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    const month = months[today.getMonth()];
    const day = today.getDate();
    const year = today.getFullYear();
    const weekday = weekdays[today.getDay()];
    
    return `${month} ${day}, ${year} · ${weekday}`;
  }, []);

  const formatPastDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      if (Number.isNaN(d.getTime())) return dateStr;
      
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June', 
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      
      return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} · ${weekdays[d.getDay()]}`;
    } catch (e) {
      return dateStr;
    }
  };

  const getMoodEmoji = (moodValue) => {
    if (!moodValue) return '😊';
    const found = MOODS.find(
      (m) => m.label.toLowerCase() === moodValue.toLowerCase() || m.emoji === moodValue
    );
    return found ? found.emoji : moodValue;
  };

  return (
    <View style={[styles.safe, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        style={{ flex: 1 }}
      >
        <ScrollView 
          style={styles.scroll} 
          contentContainerStyle={styles.container} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        {/* Section 1 — Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>MY JOURNAL</Text>
          <Text style={styles.headerSubtitle}>{entries.length} entries written</Text>
        </View>

        {/* Section 2 — Calendar Strip */}
        <View style={styles.calendarSection}>
          <Text style={styles.calendarMonth}>
            {new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}
          </Text>
          <View style={styles.calendarStrip}>
            {calendarDays.map((d, index) => {
              const dateStr = d.toISOString().split('T')[0];
              const isToday = d.toDateString() === new Date().toDateString();
              
              const hasEntry = entries.some((entry) => {
                if (!entry.date) return false;
                return entry.date.split('T')[0] === dateStr;
              });

              const dayLetter = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()];
              const dayNum = d.getDate();

              return (
                <View key={index} style={styles.calendarDayColumn}>
                  <Text style={styles.calendarDayLetter}>{dayLetter}</Text>
                  <View style={[
                    styles.calendarDayCircle,
                    isToday && styles.calendarDayCircleToday
                  ]}>
                    <Text style={[
                      styles.calendarDayNumber,
                      isToday && styles.calendarDayNumberToday,
                      !isToday && hasEntry && styles.calendarDayNumberHasEntry,
                      !isToday && !hasEntry && styles.calendarDayNumberMuted
                    ]}>
                      {dayNum}
                    </Text>
                  </View>
                  {hasEntry && !isToday && (
                    <View style={styles.calendarEntryDot} />
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Section 2.5 — Pokémon of the Day Reflection panel */}
        <Text style={styles.sectionTitle}>REFLECT WITH THE DAY'S MASCOT</Text>
        <View style={styles.mascotCard}>
          <PokemonSprite pokemonId={pokemonOfTheDay.id} size={60} />
          <View style={styles.speechBubble}>
            <View style={styles.speechArrow} />
            <Text style={styles.mascotName}>{pokemonOfTheDay.name.toUpperCase()}</Text>
            <Text style={styles.mascotSpeech}>{pokemonOfTheDay.prompt}</Text>
            <TouchableOpacity 
              style={styles.promptHelperBtn}
              onPress={() => {
                if (!entryText.includes(pokemonOfTheDay.starterPrompt)) {
                  setEntryText(prev => prev ? `${prev}\n${pokemonOfTheDay.starterPrompt}` : pokemonOfTheDay.starterPrompt);
                }
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.promptHelperBtnText}>💡 Use Starter Prompt</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section 3 — Today's Entry */}
        <Text style={styles.sectionTitle}>TODAY'S ENTRY</Text>
        <View style={styles.todayCard}>
          <Text style={styles.todayDateLabel}>{formattedToday}</Text>
          <TextInput
            style={styles.textInput}
            multiline
            minHeight={120}
            placeholder="Write your thoughts, wins, reflections..."
            placeholderTextColor={COLORS.MUTED}
            value={entryText}
            onChangeText={setEntryText}
            textAlignVertical="top"
          />
        </View>

        {/* Section 3.5 — Custom Rating Selector */}
        <Text style={styles.sectionTitle}>RATE YOUR DAY (1-10)</Text>
        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
            const isSelected = rating === num;
            const getRatingColor = (n) => {
              if (n <= 4) return '#ef4444'; // Red
              if (n <= 7) return '#60a5fa'; // Blue
              return COLORS.YELLOW; // Gold
            };
            const rColor = getRatingColor(num);
            return (
              <TouchableOpacity
                key={num}
                style={[
                  styles.ratingPill,
                  isSelected && { borderColor: rColor, backgroundColor: rColor + '18' }
                ]}
                onPress={() => setRating(num)}
                activeOpacity={0.8}
              >
                <Text style={[
                  styles.ratingNumText,
                  isSelected ? { color: rColor, fontFamily: 'Nunito_900Black' } : { color: COLORS.MUTED }
                ]}>
                  {num}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section 4 — Mood Selector */}
        <Text style={styles.sectionTitle}>HOW ARE YOU FEELING?</Text>
        <View style={styles.moodsRow}>
          {MOODS.map((mood) => {
            const isSelected = selectedMood === mood.label;
            return (
              <TouchableOpacity
                key={mood.label}
                style={[
                  styles.moodButton,
                  isSelected && styles.moodButtonSelected
                ]}
                onPress={() => setSelectedMood(mood.label)}
                activeOpacity={0.8}
              >
                <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                <Text style={[
                  styles.moodLabel,
                  isSelected && styles.moodLabelSelected
                ]}>
                  {mood.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section 5 — Save Button */}
        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={handleSaveEntry}
          activeOpacity={0.9}
        >
          <Text style={styles.saveButtonText}>SAVE ENTRY ✓</Text>
        </TouchableOpacity>

        {/* Section 6 — Past Entries */}
        <Text style={styles.sectionTitle}>PAST ENTRIES</Text>
        {loading && entries.length === 0 ? (
          <View style={styles.loadingWrapper}>
            <ActivityIndicator size="small" color={COLORS.YELLOW} />
          </View>
        ) : entries.length === 0 ? (
          <View style={styles.emptyWrapper}>
            <Image source={{ uri: SPRITE_URL(39) }} style={styles.emptySprite} />
            <Text style={styles.emptyText}>No entries yet</Text>
            <Text style={styles.emptySubtext}>Write your first thought 📓</Text>
          </View>
        ) : (
          entries.map((entry) => {
            const isExpanded = !!expandedEntries[entry.id];
            const parsed = parseEntryContent(entry.content);
            return (
              <TouchableOpacity
                key={entry.id}
                style={styles.pastCard}
                onPress={() => toggleExpandEntry(entry.id)}
                activeOpacity={0.8}
              >
                <View style={styles.pastCardHeader}>
                  <View style={styles.pastCardDateRow}>
                    {parsed.podId ? (
                      <PokemonSprite pokemonId={parsed.podId} size={24} />
                    ) : null}
                    <Text style={styles.pastCardDate}>{formatPastDate(entry.date)}</Text>
                  </View>
                  <View style={styles.pastCardRight}>
                    {parsed.rating !== null && (
                      <View style={styles.pastCardRatingBadge}>
                        <Text style={styles.pastCardRatingText}>⭐ {parsed.rating}/10</Text>
                      </View>
                    )}
                    <Text style={styles.pastCardEmoji}>{getMoodEmoji(entry.mood)}</Text>
                  </View>
                </View>
                <Text 
                  style={styles.pastCardContent}
                  numberOfLines={isExpanded ? undefined : 2}
                >
                  {parsed.text}
                </Text>
              </TouchableOpacity>
            );
          })
        )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Save Notification Toast */}
      {toastVisible && (
        <View style={styles.toastContainer}>
          <Text style={styles.toastText}>Saved! ✓</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.BG },
  scroll: { flex: 1 },
  container: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 },

  header: { marginBottom: 20 },
  headerTitle: { color: COLORS.YELLOW, fontFamily: 'Nunito_900Black', fontSize: 26, letterSpacing: 0.5 },
  headerSubtitle: { color: COLORS.MUTED, fontFamily: 'Nunito_700Bold', fontSize: 13, marginTop: 4 },

  calendarSection: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 20,
  },
  calendarMonth: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    marginBottom: 14,
  },
  calendarStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calendarDayColumn: {
    alignItems: 'center',
    flex: 1,
    position: 'relative',
  },
  calendarDayLetter: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  calendarDayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarDayCircleToday: {
    backgroundColor: COLORS.YELLOW,
  },
  calendarDayNumber: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
  },
  calendarDayNumberToday: {
    color: '#000000',
    fontFamily: 'Nunito_900Black',
  },
  calendarDayNumberHasEntry: {
    color: COLORS.TEXT,
  },
  calendarDayNumberMuted: {
    color: COLORS.MUTED,
  },
  calendarEntryDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.YELLOW,
    marginTop: 4,
  },

  sectionTitle: { 
    color: COLORS.MUTED, 
    fontFamily: 'Nunito_700Bold', 
    fontSize: 11, 
    letterSpacing: 1.5, 
    marginBottom: 10, 
    marginTop: 18,
    textTransform: 'uppercase',
  },

  todayCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 16,
  },
  todayDateLabel: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    marginBottom: 12,
  },
  textInput: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    lineHeight: 22,
    backgroundColor: 'transparent',
    padding: 0,
  },

  mascotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.YELLOW,
    marginBottom: 16,
  },
  mascotSprite: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  speechBubble: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginLeft: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
    position: 'relative',
  },
  speechArrow: {
    position: 'absolute',
    left: -6,
    top: 20,
    width: 10,
    height: 10,
    backgroundColor: COLORS.SURFACE,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
    transform: [{ rotate: '45deg' }],
  },
  mascotName: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 9,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  mascotSpeech: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    lineHeight: 18,
  },
  promptHelperBtn: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(229, 183, 59, 0.08)',
    borderRadius: 12,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(229, 183, 59, 0.15)',
    marginTop: 8,
  },
  promptHelperBtnText: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 9.5,
  },

  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  ratingPill: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
  },
  ratingNumText: {
    fontSize: 12,
    fontFamily: 'Nunito_700Bold',
  },

  moodsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -4,
    marginBottom: 20,
  },
  moodButton: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 12,
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  moodButtonSelected: {
    borderColor: COLORS.YELLOW,
    backgroundColor: 'rgba(255, 203, 5, 0.08)',
  },
  moodEmoji: {
    fontSize: 22,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 9,
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
  },
  moodLabelSelected: {
    color: COLORS.YELLOW,
  },

  saveButton: {
    backgroundColor: COLORS.YELLOW,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  saveButtonText: {
    color: '#000000',
    fontFamily: 'Nunito_900Black',
    fontSize: 14,
  },

  loadingWrapper: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyWrapper: {
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    paddingHorizontal: 20,
  },
  emptySprite: {
    width: 80,
    height: 80,
    marginBottom: 14,
    resizeMode: 'contain',
  },
  emptyText: {
    color: COLORS.TEXT,
    fontSize: 15,
    fontFamily: 'Nunito_700Bold',
    textAlign: 'center',
  },
  emptySubtext: {
    color: COLORS.MUTED,
    fontSize: 12,
    fontFamily: 'Nunito_400Regular',
    marginTop: 6,
    textAlign: 'center',
  },

  pastCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  pastCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  pastCardDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pastCardPodSprite: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  pastCardDate: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 12.5,
  },
  pastCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pastCardRatingBadge: {
    backgroundColor: 'rgba(229, 183, 59, 0.08)',
    borderColor: 'rgba(229, 183, 59, 0.2)',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 6,
  },
  pastCardRatingText: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 9.5,
  },
  pastCardEmoji: {
    fontSize: 16,
  },
  pastCardContent: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 20,
  },

  toastContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 9999,
  },
  toastText: {
    color: '#ffffff',
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
  },
});
