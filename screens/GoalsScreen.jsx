import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store/useStore';
import { COLORS } from '../constants/colors';
import { POKEMON_LINES, SPRITE_URL } from '../constants/pokemon';
import { supabase, saveGoalToSupabase, updateGoalInSupabase } from '../lib/supabase';
import PokemonSprite from '../components/PokemonSprite';

const TAB_OPTIONS = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'longterm', label: 'Long Term' },
];

const isUuid = (value) => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const createFallbackId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `fallback-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const DIFFICULTY_OPTIONS = [
  { id: 'easy', label: 'Easy', xp: 10, color: '#4caf50' },
  { id: 'medium', label: 'Medium', xp: 25, color: '#ff9800' },
  { id: 'hard', label: 'Hard', xp: 50, color: '#f44336' },
];

const difficultyMap = Object.fromEntries(DIFFICULTY_OPTIONS.map((option) => [option.id, option]));
const typeLabelMap = { daily: 'Daily', weekly: 'Weekly', longterm: 'Long Term' };

export default function GoalsScreen() {
  const insets = useSafeAreaInsets();
  const { setGoals, addGoal, completeGoal } = useStore();
  const [goals, setLocalGoals] = useState([]);
  const [selectedTab, setSelectedTab] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [goalType, setGoalType] = useState('daily');
  const [difficulty, setDifficulty] = useState('easy');
  const [pokemonType, setPokemonType] = useState('fire');
  const [customXP, setCustomXP] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const pokemonOptions = useMemo(() => {
    return POKEMON_LINES.map((line) => {
      const lineFreq = line[goalType] || line.daily;
      const starter = lineFreq.stages[0];
      return {
        id: line.type,
        label: starter.name,
        area: line.area,
        sprite: SPRITE_URL(starter.id),
        spriteId: starter.id,
        emoji: line.emoji,
      };
    });
  }, [goalType]);

  const selectedPokemon = useMemo(
    () => pokemonOptions.find((item) => item.id === pokemonType) ?? pokemonOptions[0],
    [pokemonOptions, pokemonType]
  );

  const dateKey = new Date().toDateString();

  useEffect(() => {
    fetchGoals();
  }, []);

  // When modal opens, set goalType to current tab
  const handleOpenModal = () => {
    setGoalType(selectedTab);
    setModalVisible(true);
  };

  async function fetchGoals() {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('goals').select('*').order('created_at', { ascending: false });
      if (error) {
        console.error('Supabase fetch goals error:', error);
      } else {
        setLocalGoals(data ?? []);
        setGoals(data ?? []);
      }
    } catch (err) {
      console.warn('Supabase fetch exception, using local store:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredGoals = useMemo(
    () => goals.filter((goal) => {
      const completedDate = goal.completed_at ? new Date(goal.completed_at).toDateString() : null;
      const repeatType = goal.repeat_type || goal.type;
      return repeatType === selectedTab && completedDate !== dateKey;
    }),
    [goals, selectedTab, dateKey]
  );

  async function handleCompleteGoal(goal) {
    const completedDate = goal.completed_at ? new Date(goal.completed_at).toDateString() : null;
    if (completedDate === dateKey) return;
    const completedAt = new Date().toISOString();
    const today = new Date().toDateString();
    let error = null;
    if (isUuid(goal.id)) {
      try {
        await updateGoalInSupabase(goal.id, { is_complete: true, completed_at: completedAt, last_completed_date: today });
      } catch (err) {
        console.warn('Supabase completeGoal exception, falling back locally:', err);
      }
    }

    const updateLocal = () => {
      completeGoal(goal.id);
      setLocalGoals((prev) => prev.map((item) =>
        item.id === goal.id ? { ...item, is_complete: true, completed_at: completedAt, last_completed_date: today } : item
      ));
      setGoals(goals.map((item) =>
        item.id === goal.id ? { ...item, is_complete: true, completed_at: completedAt, last_completed_date: today } : item
      ));
    };

    updateLocal();
  }

  async function handleDeleteGoal(goalId) {
    let error = null;
    if (isUuid(goalId)) {
      try {
        const result = await supabase.from('goals').delete().eq('id', goalId);
        error = result.error;
      } catch (err) {
        console.warn('Supabase deleteGoal exception, removing locally anyway:', err);
      }
    }
    const updated = goals.filter((goal) => goal.id !== goalId);
    setLocalGoals(updated);
    setGoals(updated);

    if (error) {
      console.warn('Supabase deleteGoal failed, removed locally anyway:', error);
    }
  }

  async function handleCreateGoal() {
    if (!title.trim()) {
      setErrorMessage('Please enter a goal title.');
      return;
    }
    setErrorMessage('');
    setSaving(true);

    const difficultyOption = difficultyMap[difficulty];
    const parsedCustom = parseInt(customXP, 10);
    const xpReward = Number.isFinite(parsedCustom) && parsedCustom > 0 ? parsedCustom : difficultyOption.xp;
    const payload = {
      title: title.trim(),
      task_description: taskDescription.trim(),
      repeat_type: goalType,
      difficulty,
      xp_reward: xpReward,
      pokemon_type: pokemonType,
      is_complete: false,
      streak: 0,
    };

    let createdGoal = null;
    let backendError = null;

    try {
      const data = await saveGoalToSupabase(payload);
      if (Array.isArray(data) && data.length > 0) {
        createdGoal = data[0];
      } else if (data) {
        createdGoal = data;
      }
    } catch (error) {
      backendError = error;
    } finally {
      setSaving(false);
    }

    if (!createdGoal) {
      console.warn('Supabase insert goal fallback:', backendError);
      const fallbackGoal = {
        id: createFallbackId(),
        created_at: new Date().toISOString(),
        ...payload,
      };
      addGoal(fallbackGoal);
      setLocalGoals((prev) => [fallbackGoal, ...prev]);
      setGoals([fallbackGoal, ...goals]);
      setErrorMessage('Created locally. Server sync failed.');
      setModalVisible(false);
      resetForm();
      return;
    }

    addGoal(createdGoal);
    setLocalGoals((prev) => [createdGoal, ...prev]);
    setGoals([createdGoal, ...goals]);
    setModalVisible(false);
    resetForm();
  }

  function resetForm() {
    setTitle('');
    setTaskDescription('');
    setGoalType('daily');
    setDifficulty('easy');
    setPokemonType('fire');
    setCustomXP('');
    setErrorMessage('');
  }

  function renderGoalCard(goal) {
    const difficultyOption = difficultyMap[goal.difficulty] ?? difficultyMap.easy;
    const selectedLine = POKEMON_LINES.find((item) => item.type === goal.pokemon_type) ?? POKEMON_LINES[0];
    const progress = (goal.repeat_type || goal.type) === 'monthly' || (goal.repeat_type || goal.type) === 'longterm' ? Math.min((goal.streak ?? 0) / 30, 1) : 0;
    const repeatType = goal.repeat_type || goal.type || 'daily';
    const repeatLabel = repeatType === 'daily' ? 'Daily' : repeatType === 'weekly' ? 'Weekly' : 'Monthly';
    const repeatColor = repeatType === 'daily' ? '#60a5fa' : repeatType === 'weekly' ? '#a78bfa' : '#f472b6';

    return (
      <View key={goal.id} style={styles.goalCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{goal.title}</Text>
          <View style={[styles.difficultyBadge, { backgroundColor: difficultyOption.color + '22' }]}>
            <Text style={[styles.difficultyBadgeText, { color: difficultyOption.color }]}>{goal.difficulty.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.cardMeta}>
          {selectedLine.emoji} {selectedLine.area} · +{goal.xp_reward} XP
        </Text>
        <View style={styles.repeatRow}>
          <View style={[styles.repeatBadge, { backgroundColor: repeatColor + '22' }]}>
            <Text style={[styles.repeatBadgeText, { color: repeatColor }]}>Repeats: {repeatLabel}</Text>
          </View>
        </View>
        {(goal.repeat_type || goal.type) === 'monthly' || (goal.repeat_type || goal.type) === 'longterm' ? (
          <View style={styles.progressWrapper}>
            <Text style={styles.progressLabel}>{goal.streak ?? 0} / 30 streak</Text>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
            </View>
          </View>
        ) : null}
        <View style={styles.goalActions}>
          <TouchableOpacity
            style={[
              styles.completeButton,
              goal.completed_at && new Date(goal.completed_at).toDateString() === dateKey ? styles.completeButtonDone : styles.completeButtonActive,
            ]}
            onPress={() => handleCompleteGoal(goal)}
            disabled={goal.completed_at && new Date(goal.completed_at).toDateString() === dateKey}
          >
            <Text style={[styles.completeButtonText, goal.completed_at && new Date(goal.completed_at).toDateString() === dateKey && styles.completeButtonTextDone]}>
              {goal.completed_at && new Date(goal.completed_at).toDateString() === dateKey ? 'COMPLETED' : 'MARK COMPLETE'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteGoal(goal.id)}
          >
            <Text style={styles.deleteButtonText}>DELETE</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }


  return (
    <View style={[styles.safe, { paddingTop: insets.top }]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>MY GOALS</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleOpenModal}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabsRow}>
          {TAB_OPTIONS.map((tab) => {
            const active = selectedTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabButton, active ? styles.tabButtonActive : styles.tabButtonInactive]}
                onPress={() => setSelectedTab(tab.id)}
              >
                <Text style={[styles.tabButtonText, active ? styles.tabButtonTextActive : styles.tabButtonTextInactive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.YELLOW} />
          </View>
        ) : filteredGoals.length === 0 ? (
          <View style={styles.emptyContainer}>
            <PokemonSprite pokemonId={selectedTab === 'daily' ? 4 : selectedTab === 'weekly' ? 656 : 447} size={80} />
            <Text style={styles.emptyText}>No {typeLabelMap[selectedTab]} goals yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add one</Text>
          </View>
        ) : (
          filteredGoals.map(renderGoalCard)
        )}
      </ScrollView>

      <Modal visible={modalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            style={styles.modalContent}
          >
            <ScrollView contentContainerStyle={styles.modalScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
              <View style={styles.modalHeader}>
                <View />
                <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.modalTitle}>Create a New Goal</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Read 20 minutes"
                placeholderTextColor={COLORS.MUTED}
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.sectionLabel}>Task Description (optional)</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="What should you do? e.g. Read chapter 3 of..."
                placeholderTextColor={COLORS.MUTED}
                value={taskDescription}
                onChangeText={setTaskDescription}
                multiline
                numberOfLines={3}
              />

              <Text style={styles.sectionLabel}>Type</Text>
              <View style={styles.selectionRow}>
                {TAB_OPTIONS.map((tab) => {
                  const active = goalType === tab.id;
                  return (
                    <TouchableOpacity
                      key={tab.id}
                      style={[styles.selectionButton, active ? styles.selectionButtonActive : styles.selectionButtonInactive]}
                      onPress={() => setGoalType(tab.id)}
                    >
                      <Text style={active ? styles.selectionTextActive : styles.selectionTextInactive}>{tab.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.sectionLabel}>Difficulty</Text>
              <View style={styles.selectionRow}>
                {DIFFICULTY_OPTIONS.map((option) => {
                  const active = difficulty === option.id;
                  return (
                    <TouchableOpacity
                      key={option.id}
                      style={[styles.selectionButton, active ? styles.selectionButtonActive : styles.selectionButtonInactive]}
                      onPress={() => setDifficulty(option.id)}
                    >
                      <Text style={active ? styles.selectionTextActive : styles.selectionTextInactive}>
                        {option.label} +{option.xp}XP
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.sectionLabel}>Custom XP (optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 15"
                placeholderTextColor={COLORS.MUTED}
                value={customXP}
                onChangeText={setCustomXP}
                keyboardType="numeric"
              />

              <Text style={styles.sectionLabel}>Pokémon</Text>
              <View style={styles.pokemonGrid}>
                {pokemonOptions.map((pokemon) => {
                  const active = pokemonType === pokemon.id;
                  return (
                    <TouchableOpacity
                      key={pokemon.id}
                      style={[styles.pokemonCard, active && styles.pokemonCardActive]}
                      onPress={() => setPokemonType(pokemon.id)}
                    >
                      <PokemonSprite pokemonId={pokemon.spriteId} size={70} />
                      <Text style={styles.pokemonName}>{pokemon.label}</Text>
                      <Text style={styles.pokemonArea}>{pokemon.area}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
              <TouchableOpacity style={styles.submitButton} onPress={handleCreateGoal} disabled={saving}>
                <Text style={styles.submitButtonText}>CREATE GOAL ✓</Text>
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.BG },
  scroll: { flex: 1 },
  container: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
    backgroundColor: COLORS.BG,
  },
  headerTitle: { color: COLORS.YELLOW, fontFamily: 'Nunito_900Black', fontSize: 24 },
  addButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.YELLOW,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e6b800',
  },
  addButtonText: { color: '#000', fontSize: 24, lineHeight: 24, fontWeight: '900' },
  tabsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  tabButton: { flex: 1, borderRadius: 14, paddingVertical: 10, marginHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  tabButtonActive: { backgroundColor: COLORS.YELLOW },
  tabButtonInactive: { backgroundColor: COLORS.SURFACE },
  tabButtonText: { fontFamily: 'Nunito_700Bold', fontSize: 12 },
  tabButtonTextActive: { color: '#000' },
  tabButtonTextInactive: { color: COLORS.MUTED },
  loadingContainer: { marginTop: 40, alignItems: 'center' },
  emptyContainer: { 
    marginTop: 40, 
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
  emptyText: { color: COLORS.TEXT, fontSize: 15, fontFamily: 'Nunito_700Bold', textAlign: 'center' },
  emptySubtext: { color: COLORS.MUTED, fontSize: 12, fontFamily: 'Nunito_400Regular', marginTop: 6, textAlign: 'center' },
  goalCard: { backgroundColor: COLORS.SURFACE, borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: COLORS.BORDER },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: { color: COLORS.TEXT, fontFamily: 'Nunito_700Bold', fontSize: 16, flex: 1, marginRight: 12 },
  difficultyBadge: { borderRadius: 14, paddingVertical: 4, paddingHorizontal: 10 },
  difficultyBadgeText: { fontSize: 10, fontFamily: 'Nunito_700Bold' },
  cardMeta: { color: COLORS.MUTED, fontSize: 12, fontFamily: 'Nunito_400Regular', marginTop: 10 },
  repeatRow: { marginTop: 10, marginBottom: 12 },
  repeatBadge: { borderRadius: 14, paddingVertical: 4, paddingHorizontal: 10, alignSelf: 'flex-start' },
  repeatBadgeText: { fontSize: 10, fontFamily: 'Nunito_700Bold' },
  goalActions: { marginTop: 14, flexDirection: 'row', justifyContent: 'flex-end' },
  completeButton: { borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14, backgroundColor: COLORS.SURFACE, borderWidth: 1, borderColor: COLORS.BORDER },
  completeButtonActive: { backgroundColor: COLORS.YELLOW, borderColor: COLORS.YELLOW },
  completeButtonDone: { backgroundColor: COLORS.SURFACE, borderColor: COLORS.MUTED },
  completeButtonText: { fontSize: 12, fontFamily: 'Nunito_700Bold', color: '#000' },
  completeButtonTextDone: { color: COLORS.MUTED },
  deleteButton: { marginLeft: 10, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.RED, backgroundColor: COLORS.SURFACE },
  deleteButtonText: { color: COLORS.RED, fontSize: 12, fontFamily: 'Nunito_700Bold' },
  progressWrapper: { marginTop: 12 },
  progressLabel: { color: COLORS.MUTED, fontSize: 11, fontFamily: 'Nunito_700Bold', marginBottom: 6 },
  progressBarBackground: { width: '100%', height: 8, backgroundColor: COLORS.BORDER, borderRadius: 10, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: COLORS.YELLOW, borderRadius: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  modalContent: { flex: 0.92, backgroundColor: COLORS.BG, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  modalScroll: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 12 },
  closeButton: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  closeButtonText: { fontSize: 18, color: '#000', fontWeight: '700' },
  modalTitle: { color: COLORS.TEXT, fontFamily: 'Nunito_900Black', fontSize: 20, marginBottom: 18 },
  input: { backgroundColor: COLORS.SURFACE, borderRadius: 16, padding: 14, color: COLORS.TEXT, fontFamily: 'Nunito_400Regular', marginBottom: 18, borderWidth: 1, borderColor: COLORS.BORDER },
  multilineInput: { minHeight: 80, textAlignVertical: 'top' },
  sectionLabel: { color: COLORS.MUTED, fontFamily: 'Nunito_700Bold', fontSize: 12, marginBottom: 10 },
  selectionRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 18 },
  selectionButton: { borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, marginRight: 10, marginBottom: 10 },
  selectionButtonActive: { backgroundColor: COLORS.YELLOW },
  selectionButtonInactive: { backgroundColor: COLORS.SURFACE },
  selectionTextActive: { color: '#000', fontFamily: 'Nunito_700Bold' },
  selectionTextInactive: { color: COLORS.MUTED, fontFamily: 'Nunito_700Bold' },
  pokemonGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 22 },
  pokemonCard: { width: '48%', backgroundColor: COLORS.SURFACE, borderRadius: 16, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: COLORS.BORDER, alignItems: 'center' },
  pokemonCardActive: { borderColor: COLORS.YELLOW, backgroundColor: 'rgba(229, 183, 59, 0.12)' },
  pokemonSprite: { width: 70, height: 70, marginBottom: 10 },
  pokemonName: { color: COLORS.TEXT, fontFamily: 'Nunito_700Bold', fontSize: 14, marginBottom: 4 },
  pokemonArea: { color: COLORS.MUTED, fontFamily: 'Nunito_400Regular', fontSize: 11, textAlign: 'center' },
  errorText: { color: '#ff5252', fontFamily: 'Nunito_700Bold', fontSize: 12, marginBottom: 12 },
  submitButton: { backgroundColor: COLORS.YELLOW, borderRadius: 18, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  submitButtonText: { color: '#000', fontSize: 14, fontFamily: 'Nunito_900Black' },
});
