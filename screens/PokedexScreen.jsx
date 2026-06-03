import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store/useStore';
import { COLORS } from '../constants/colors';
import { POKEMON_LINES, LEGENDARY_POKEMON, SPRITE_URL, RARITY_COLORS } from '../constants/pokemon';
import DiaryModal from '../components/DiaryModal';
import PokemonSprite from '../components/PokemonSprite';

export default function PokedexScreen() {
  const insets = useSafeAreaInsets();
  const pokemonRoster = useStore((state) => state.pokemonRoster);
  const unlockedLegendaries = useStore((state) => state.unlockedLegendaries) || [];
  const loadUnlockedLegendaries = useStore((state) => state.loadUnlockedLegendaries);
  const pokemonNicknames = useStore((state) => state.pokemonNicknames) || {};
  const updatePokemonNickname = useStore((state) => state.updatePokemonNickname);
  const loadPokemonNicknames = useStore((state) => state.loadPokemonNicknames);
  const pokemonDiary = useStore((state) => state.pokemonDiary) || [];
  const loadPokemonDiary = useStore((state) => state.loadPokemonDiary);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [nicknameInput, setNicknameInput] = useState('');

  // Diary Modal States
  const [diaryVisible, setDiaryVisible] = useState(false);
  const [diaryPokemon, setDiaryPokemon] = useState(null);
  const [diaryName, setDiaryName] = useState('');
  const [diarySpriteId, setDiarySpriteId] = useState(4);

  useEffect(() => {
    loadUnlockedLegendaries();
    loadPokemonNicknames();
    loadPokemonDiary();
  }, []);

  const handleOpenDiaryModal = (pokemon, name, spriteId) => {
    if (!pokemon) return;
    setDiaryPokemon(pokemon);
    setDiaryName(name);
    setDiarySpriteId(spriteId);
    setDiaryVisible(true);
  };

  const handleOpenNicknameModal = (type, currentVal) => {
    setEditingType(type);
    setNicknameInput(currentVal);
    setModalVisible(true);
  };

  const handleSaveNickname = async () => {
    if (editingType) {
      await updatePokemonNickname(editingType, nicknameInput.trim());
    }
    setModalVisible(false);
    setEditingType(null);
    setNicknameInput('');
  };

  // Calculate evolved and locked stages
  let totalEvolved = 0;
  let totalLocked = 0;

  POKEMON_LINES.forEach((line) => {
    ['daily', 'weekly', 'longterm'].forEach((freq) => {
      const rosterItem = pokemonRoster?.find((r) => r.pokemon_type === line.type && r.repeat_type === freq);
      const currentStageIdx = rosterItem ? rosterItem.evolution_stage : 0;
      const lineFreq = line[freq] || line.daily;
      
      // Evolved stages are stages before the current stage
      totalEvolved += currentStageIdx;
      
      // Locked stages are stages after the current stage
      totalLocked += (lineFreq.stages.length - 1 - currentStageIdx);
    });
  });

  return (
    <View style={[styles.safe, { paddingTop: insets.top }]}>
      <ScrollView 
        style={styles.scroll} 
        contentContainerStyle={styles.container} 
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>MY POKÉDEX</Text>
          <Text style={styles.headerSubtitle}>
            {totalEvolved} evolved · {totalLocked} locked
          </Text>
        </View>

        {/* Section 1 — MY TEAM */}
        <Text style={styles.sectionTitle}>MY TEAM COMPANIONS</Text>
        {POKEMON_LINES.map((line) => {
          return (
            <View key={line.type} style={styles.typeContainerCard}>
              <Text style={styles.typeHeaderTitle}>
                {line.emoji} {line.area.toUpperCase()} ({line.type.toUpperCase()})
              </Text>
              
              {/* Render the 3 frequencies */}
              {['daily', 'weekly', 'longterm'].map((freq) => {
                const rosterItem = pokemonRoster?.find((r) => r.pokemon_type === line.type && r.repeat_type === freq);
                const currentStageIdx = rosterItem ? rosterItem.evolution_stage : 0;
                const current_xp = rosterItem ? rosterItem.current_xp : 0;
                
                const lineFreq = line[freq] || line.daily;
                const currentStage = lineFreq.stages[currentStageIdx];
                const isMaxStage = currentStageIdx === lineFreq.stages.length - 1;
                const xpThreshold = currentStage.xpRequired;
                
                const progressRatio = isMaxStage ? 1 : Math.min(current_xp / xpThreshold, 1);
                const progressPercent = `${progressRatio * 100}%`;
                
                const frequencyLabel = freq === 'daily' ? '🕒 Daily' : freq === 'weekly' ? '📅 Weekly' : '🏆 Long Term';
                const nickKey = `${line.type}:${freq}`;
                const companionName = pokemonNicknames[nickKey] || currentStage.name;

                return (
                  <View key={freq} style={styles.frequencySection}>
                    <View style={styles.frequencyHeaderRow}>
                      <Text style={styles.frequencyLabelText}>{frequencyLabel}</Text>
                      <View style={styles.headerRightActions}>
                        {rosterItem && (
                          <TouchableOpacity 
                            onPress={() => handleOpenDiaryModal(rosterItem, companionName, currentStage.id)}
                            style={styles.diaryLauncherButton}
                            activeOpacity={0.7}
                          >
                            <Text style={styles.diaryLauncherText}>📔 DIARY</Text>
                          </TouchableOpacity>
                        )}
                        <View style={styles.nameEditRow}>
                          <Text style={styles.companionNameText}>{companionName}</Text>
                          <TouchableOpacity 
                            onPress={() => handleOpenNicknameModal(nickKey, companionName)}
                            style={styles.editPencilButton}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="pencil" size={10} color={COLORS.YELLOW} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>

                    {/* Horizontal scroll for this specific line's stages */}
                    <ScrollView 
                      horizontal 
                      showsHorizontalScrollIndicator={false} 
                      style={styles.evolutionScroll}
                    >
                      {lineFreq.stages.map((stage, idx) => {
                        const isPast = idx < currentStageIdx;
                        const isCurrent = idx === currentStageIdx;
                        const isFuture = idx > currentStageIdx;

                        return (
                          <View key={stage.id} style={styles.stageWrapper}>
                            <View style={styles.stageColumn}>
                              <View style={[
                                styles.spriteContainer,
                                isCurrent && styles.currentSpriteContainer
                              ]}>
                                <PokemonSprite
                                  pokemonId={stage.id}
                                  size={56}
                                  style={isFuture ? styles.lockedSprite : styles.sprite}
                                />
                                {isPast && (
                                  <View style={styles.checkBadge}>
                                    <Text style={styles.checkBadgeText}>✓</Text>
                                  </View>
                                )}
                              </View>
                              <Text style={[
                                styles.stageName,
                                isCurrent && styles.currentStageName,
                                isFuture && styles.lockedText
                              ]} numberOfLines={1}>
                                {stage.name}
                              </Text>
                              <Text style={styles.stageXp}>
                                {idx === lineFreq.stages.length - 1 ? 'MAX' : `${stage.xpRequired} XP`}
                              </Text>
                            </View>
                            {idx < lineFreq.stages.length - 1 && (
                              <Text style={styles.evolutionArrow}>→</Text>
                            )}
                          </View>
                        );
                      })}
                    </ScrollView>

                    {/* Progress Bar & Current Task */}
                    <View style={styles.subProgressContainer}>
                      <View style={styles.progressBarBackground}>
                        <View style={[styles.progressBarFill, { width: progressPercent }]} />
                      </View>
                      <Text style={styles.subProgressLabel}>
                        {isMaxStage ? 'MAX LEVEL' : `${current_xp} / ${xpThreshold} XP`} · <Text style={styles.subTaskText}>{currentStage.task}</Text>
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          );
        })}

        {/* Section 2 — LEGENDARIES */}
        <Text style={styles.sectionTitle}>LEGENDARIES & MYTHICS</Text>
        {LEGENDARY_POKEMON.map((pokemon) => {
          const unlockedRecord = unlockedLegendaries.find(
            (u) => (typeof u === 'object' ? u.pokemon_id : u) === pokemon.id
          );
          const isUnlocked = !!unlockedRecord;
          const rarityColor = RARITY_COLORS[pokemon.rarity] || COLORS.MUTED;

          const formatUnlockDate = (isoStr) => {
            if (!isoStr) return '';
            try {
              const d = new Date(isoStr);
              if (Number.isNaN(d.getTime())) return '';
              return `Unlocked: ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
            } catch (e) {
              return '';
            }
          };

          return (
            <View 
              key={pokemon.id} 
              style={[
                styles.legendaryCard,
                isUnlocked && { borderColor: COLORS.YELLOW, borderWidth: 1.5 }
              ]}
            >
              {/* Left Side: Sprite */}
              <View style={[
                styles.legendarySpriteWrapper,
                isUnlocked && { borderColor: '#fbbf24', borderWidth: 2, borderRadius: 12 }
              ]}>
                <PokemonSprite
                  pokemonId={pokemon.id}
                  size={64}
                  style={!isUnlocked ? styles.lockedLegendarySprite : styles.legendarySprite}
                />
              </View>

              {/* Right Side: Details */}
              <View style={styles.legendaryDetails}>
                <View style={styles.legendaryHeaderRow}>
                  <View>
                    <Text style={styles.legendaryName}>{pokemon.name}</Text>
                    {isUnlocked && unlockedRecord.unlocked_at && (
                      <Text style={styles.unlockedDate}>
                        {formatUnlockDate(unlockedRecord.unlocked_at)}
                      </Text>
                    )}
                  </View>
                  <View style={[styles.rarityBadge, { backgroundColor: rarityColor + '15', borderColor: rarityColor }]}>
                    <Text style={[styles.rarityBadgeText, { color: rarityColor }]}>
                      {pokemon.rarity.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Text style={styles.legendaryDescription}>{pokemon.description}</Text>
                <Text style={styles.legendaryTask}>
                  {pokemon.task}
                </Text>
                <Text style={styles.legendaryXp}>
                  {pokemon.xpRequired} XP needed
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Custom Nickname Input Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            style={styles.modalContent}
          >
            <Text style={styles.modalTitle}>RENAME COMPANION</Text>
            <Text style={styles.modalSubtitle}>Give your Pokémon a custom nickname</Text>
            
            <TextInput
              style={styles.modalInput}
              value={nicknameInput}
              onChangeText={setNicknameInput}
              placeholder="Enter custom nickname..."
              placeholderTextColor="#555"
              maxLength={15}
              autoFocus
            />

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.modalCancelButton} 
                onPress={() => setModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCancelText}>CANCEL</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.modalSaveButton} 
                onPress={handleSaveNickname}
                activeOpacity={0.8}
              >
                <Text style={styles.modalSaveText}>SAVE</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {diaryPokemon && (
        <DiaryModal
          visible={diaryVisible}
          onClose={() => setDiaryVisible(false)}
          pokemon={diaryPokemon}
          companionName={diaryName}
          spriteId={diarySpriteId}
          entries={pokemonDiary}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.BG },
  scroll: { flex: 1 },
  container: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 },
  
  header: { marginBottom: 24 },
  headerTitle: { color: COLORS.YELLOW, fontFamily: 'Nunito_900Black', fontSize: 26, letterSpacing: 0.5 },
  headerSubtitle: { color: COLORS.MUTED, fontFamily: 'Nunito_700Bold', fontSize: 13, marginTop: 4 },

  sectionTitle: { 
    color: COLORS.MUTED, 
    fontFamily: 'Nunito_700Bold', 
    fontSize: 11, 
    letterSpacing: 1.5, 
    marginBottom: 12, 
    marginTop: 12 
  },

  typeContainerCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginBottom: 20,
  },
  typeHeaderTitle: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 14,
    letterSpacing: 0.5,
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  frequencySection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.04)',
    paddingTop: 14,
    marginBottom: 16,
  },
  frequencyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  frequencyLabelText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_900Black',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  companionNameText: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
  },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editPencilButton: {
    padding: 4,
  },

  evolutionScroll: {
    marginVertical: 10,
    width: '100%',
  },
  evolutionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stageWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 6,
  },
  stageColumn: {
    alignItems: 'center',
    width: 75,
  },
  spriteContainer: {
    width: 58,
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  currentSpriteContainer: {
    borderWidth: 2,
    borderColor: COLORS.YELLOW,
    borderRadius: 8,
  },
  sprite: {
    width: 56,
    height: 56,
    resizeMode: 'contain',
  },
  lockedSprite: {
    opacity: 0.25,
    tintColor: '#888',
  },
  checkBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: COLORS.GREEN,
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.SURFACE,
  },
  checkBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    lineHeight: 12,
  },
  stageName: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
  },
  currentStageName: {
    color: COLORS.YELLOW,
  },
  lockedText: {
    color: COLORS.MUTED,
  },
  stageXp: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 9,
    marginTop: 2,
  },
  evolutionArrow: {
    color: COLORS.YELLOW,
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 4,
    alignSelf: 'center',
  },

  progressContainer: {
    marginTop: 4,
    marginBottom: 14,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
  },
  progressBarBackground: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.BORDER,
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.YELLOW,
    borderRadius: 10,
  },

  taskContainer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    paddingTop: 10,
  },
  taskText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    fontStyle: 'italic',
  },

  legendaryCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  legendarySpriteWrapper: {
    width: 68,
    height: 68,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 12,
  },
  legendarySprite: {
    width: 64,
    height: 64,
    resizeMode: 'contain',
  },
  lockedLegendarySprite: {
    opacity: 0.2,
    tintColor: '#888',
  },
  legendaryDetails: {
    flex: 1,
    marginLeft: 14,
  },
  legendaryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  legendaryName: {
    color: COLORS.TEXT,
    fontFamily: 'Nunito_700Bold',
    fontSize: 15,
  },
  unlockedDate: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_700Bold',
    fontSize: 9,
    marginTop: 2,
  },
  rarityBadge: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  rarityBadgeText: {
    fontSize: 8,
    fontFamily: 'Nunito_700Bold',
    letterSpacing: 0.5,
  },
  legendaryDescription: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    marginBottom: 2,
  },
  legendaryTask: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  legendaryXp: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 10,
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    padding: 24,
    width: '85%',
  },
  modalTitle: {
    color: COLORS.YELLOW,
    fontFamily: 'Nunito_900Black',
    fontSize: 18,
    letterSpacing: 0.5,
  },
  modalSubtitle: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    marginTop: 4,
  },
  modalInput: {
    backgroundColor: COLORS.BG,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: 12,
    color: COLORS.TEXT,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: 'Nunito_700Bold',
    marginVertical: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  modalCancelText: {
    color: COLORS.MUTED,
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
  },
  modalSaveButton: {
    backgroundColor: COLORS.YELLOW,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  modalSaveText: {
    color: '#000',
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  diaryLauncherButton: {
    backgroundColor: 'rgba(229, 183, 59, 0.08)',
    borderColor: 'rgba(229, 183, 59, 0.25)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diaryLauncherText: {
    fontSize: 9,
    fontFamily: 'Nunito_900Black',
    color: COLORS.YELLOW,
    letterSpacing: 0.5,
  },
});
