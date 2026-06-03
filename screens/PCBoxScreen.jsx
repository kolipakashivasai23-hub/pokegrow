import { useState } from 'react';
import { View, Text, StyleSheet, Modal, ScrollView, Image, TouchableOpacity, TextInput, Alert, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store/useStore';
import { POKEMON_LINES, SPRITE_URL } from '../constants/pokemon';
import { COLORS } from '../constants/colors';
import { supabase } from '../lib/supabase';

const { width } = Dimensions.get('window');
const GRID_CELL_SIZE = Math.floor((width - 48 - 30) / 6); // Responsive cell size

export default function PCBoxScreen({ visible, onClose }) {
  const { pokemonRoster = [], sendToPCBox, takeFromPCBox, pokemonNicknames = {} } = useStore();
  const [boxName, setBoxName] = useState('BOX 1 — MY TEAM');
  const [isEditingBoxName, setIsEditingBoxName] = useState(false);

  // Group party vs box companions
  const partyList = pokemonRoster.filter(p => p.in_party);
  const boxList = pokemonRoster.filter(p => !p.in_party).sort((a, b) => (a.box_slot ?? 0) - (b.box_slot ?? 0));

  // Party slots array (max 6 active)
  const partySlots = Array(6).fill(null);
  partyList.forEach((pokemon, idx) => {
    partySlots[idx] = pokemon;
  });

  // PC Grid slots (fixed 30 slots per page or scrollable list)
  // We will display all boxList items, with empty cells padding up to 24 slots at least
  const totalGridSlots = Math.max(24, Math.ceil(boxList.length / 6) * 6);
  const gridSlots = Array(totalGridSlots).fill(null);
  boxList.forEach(pokemon => {
    if (pokemon.box_slot !== null && pokemon.box_slot < totalGridSlots) {
      gridSlots[pokemon.box_slot] = pokemon;
    } else {
      // Find first empty cell
      const firstEmptyIdx = gridSlots.findIndex(s => s === null);
      if (firstEmptyIdx !== -1) {
        gridSlots[firstEmptyIdx] = pokemon;
      }
    }
  });

  const getStarterDetails = (pokemonType, repeatType) => {
    const line = POKEMON_LINES.find(l => l.type === pokemonType) ?? POKEMON_LINES[0];
    const lineFreq = line[repeatType] || line.daily;
    const stage = lineFreq.stages[0]; // PC box shows starter stage or active? The PC box should show current stage!
    // Wait, let's show their current evolution stage!
    const activeRosterItem = pokemonRoster.find(p => p.pokemon_type === pokemonType && p.repeat_type === repeatType);
    const stageIdx = activeRosterItem ? activeRosterItem.evolution_stage : 0;
    const currentStage = lineFreq.stages[stageIdx] ?? stage;

    const nickname = pokemonNicknames[`${pokemonType}:${repeatType}`] || currentStage.name;
    return {
      name: nickname,
      spriteId: currentStage.id,
      freqLabel: repeatType === 'daily' ? 'Daily' : repeatType === 'weekly' ? 'Weekly' : 'Longterm',
      areaLabel: line.area,
    };
  };

  const handlePartyPress = (pokemon) => {
    if (!pokemon) return;
    Alert.alert(
      'PC STORAGE SYSTEM',
      `Deposit ${getStarterDetails(pokemon.pokemon_type, pokemon.repeat_type).name} into Bill's PC?`,
      [
        { text: 'CANCEL', style: 'cancel' },
        { 
          text: 'DEPOSIT', 
          onPress: async () => {
            const success = await sendToPCBox(pokemon.pokemon_type, pokemon.repeat_type);
            if (!success) {
              Alert.alert('DEPOSIT FAILED', 'Your party must have at least 1 Pokémon companion!');
            }
          }
        }
      ]
    );
  };

  const handleBoxPress = (pokemon) => {
    if (!pokemon) return;
    Alert.alert(
      'PC STORAGE SYSTEM',
      `Withdraw ${getStarterDetails(pokemon.pokemon_type, pokemon.repeat_type).name} into your active party?`,
      [
        { text: 'CANCEL', style: 'cancel' },
        { 
          text: 'WITHDRAW', 
          onPress: async () => {
            const success = await takeFromPCBox(pokemon.pokemon_type, pokemon.repeat_type);
            if (!success) {
              Alert.alert('WITHDRAW FAILED', 'Your party is full! (Max 6 companions)');
            }
          }
        }
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalBackdrop}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContent}
        >
          {/* Retro Top Stats Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.pcHeaderTitle}>BILL'S PC</Text>
              <Text style={styles.pcHeaderSubtitle}>Pokémon Storage System v1.2</Text>
            </View>
            <View style={styles.statsCard}>
              <Text style={styles.statsText}>PARTY: {partyList.length}/6</Text>
              <Text style={styles.statsText}>BOX: {boxList.length} PKMN</Text>
            </View>
          </View>

          {/* Section 1 — ACTIVE PARTY */}
          <Text style={styles.sectionTitle}>ACTIVE PARTY (TAP TO DEPOSIT)</Text>
          <View style={styles.partyRow}>
            {partySlots.map((pokemon, idx) => {
              if (pokemon) {
                const details = getStarterDetails(pokemon.pokemon_type, pokemon.repeat_type);
                return (
                  <TouchableOpacity 
                    key={idx} 
                    style={styles.partySlot}
                    onPress={() => handlePartyPress(pokemon)}
                    activeOpacity={0.8}
                  >
                    <Image source={{ uri: SPRITE_URL(details.spriteId) }} style={styles.partySprite} />
                    <Text style={styles.slotLabel} numberOfLines={1}>{details.name}</Text>
                  </TouchableOpacity>
                );
              }
              return (
                <View key={idx} style={[styles.partySlot, styles.emptySlot]}>
                  <Text style={styles.emptySlotIcon}>+</Text>
                </View>
              );
            })}
          </View>

          {/* Section 2 — BOX STORAGE */}
          <View style={styles.boxTitleContainer}>
            {isEditingBoxName ? (
              <TextInput
                style={styles.boxNameInput}
                value={boxName}
                onChangeText={setBoxName}
                onBlur={() => setIsEditingBoxName(false)}
                maxLength={20}
                autoFocus
              />
            ) : (
              <TouchableOpacity onPress={() => setIsEditingBoxName(true)} style={styles.boxNameRow}>
                <Text style={styles.boxTitle}>{boxName}</Text>
                <Ionicons name="pencil" size={12} color="#4ade80" />
              </TouchableOpacity>
            )}
            <Text style={styles.boxActionSubtitle}>TAP PKMN TO WITHDRAW</Text>
          </View>

          {/* PC Box Grid View */}
          <ScrollView 
            style={styles.gridContainer}
            contentContainerStyle={styles.gridContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.grid}>
              {gridSlots.map((pokemon, idx) => {
                if (pokemon) {
                  const details = getStarterDetails(pokemon.pokemon_type, pokemon.repeat_type);
                  return (
                    <TouchableOpacity
                      key={idx}
                      style={[styles.gridCell, { width: GRID_CELL_SIZE, height: GRID_CELL_SIZE }]}
                      onPress={() => handleBoxPress(pokemon)}
                      activeOpacity={0.8}
                    >
                      <Image source={{ uri: SPRITE_URL(details.spriteId) }} style={styles.gridSprite} />
                      <Text style={styles.gridCellLabel} numberOfLines={1}>{details.name}</Text>
                    </TouchableOpacity>
                  );
                }
                return (
                  <View 
                    key={idx} 
                    style={[
                      styles.gridCell, 
                      styles.emptyGridCell,
                      { width: GRID_CELL_SIZE, height: GRID_CELL_SIZE }
                    ]}
                  />
                );
              })}
            </View>
          </ScrollView>

          {/* Action Exit Button */}
          <TouchableOpacity onPress={onClose} style={styles.exitBtn} activeOpacity={0.8}>
            <Text style={styles.exitBtnText}>LOG OFF SYSTEM ✓</Text>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: '#050705', // Deep green tinted black
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '95%',
    height: '92%',
    backgroundColor: '#0a0f0a', // Retro terminals green
    borderColor: '#1a3a1a',
    borderWidth: 2,
    borderRadius: 24,
    padding: 16,
    justifyContent: 'space-between',
    shadowColor: '#4ade80',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1.5,
    borderBottomColor: '#1a3a1a',
    paddingBottom: 12,
    marginBottom: 14,
  },
  pcHeaderTitle: {
    color: '#4ade80', // Retro green phosphor
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  pcHeaderSubtitle: {
    color: 'rgba(74, 222, 128, 0.5)',
    fontFamily: 'monospace',
    fontSize: 10.5,
    marginTop: 4,
  },
  statsCard: {
    backgroundColor: '#060b06',
    borderColor: '#1a3a1a',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statsText: {
    color: '#4ade80',
    fontFamily: 'monospace',
    fontSize: 10,
    fontWeight: 'bold',
    lineHeight: 14,
  },
  sectionTitle: {
    color: 'rgba(74, 222, 128, 0.8)',
    fontFamily: 'monospace',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 8,
  },
  partyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  partySlot: {
    width: '15%',
    aspectRatio: 1,
    backgroundColor: '#070b07',
    borderColor: '#1a3a1a',
    borderWidth: 1,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  emptySlot: {
    borderStyle: 'dashed',
    borderColor: 'rgba(74, 222, 128, 0.15)',
  },
  emptySlotIcon: {
    color: 'rgba(74, 222, 128, 0.15)',
    fontSize: 14,
    fontWeight: 'bold',
  },
  partySprite: {
    width: '80%',
    height: '80%',
    resizeMode: 'contain',
  },
  slotLabel: {
    fontSize: 7.5,
    fontFamily: 'monospace',
    color: 'rgba(74, 222, 128, 0.75)',
    marginTop: 2,
    textAlign: 'center',
    width: '100%',
  },
  boxTitleContainer: {
    borderTopWidth: 1.5,
    borderTopColor: '#1a3a1a',
    paddingTop: 12,
    marginBottom: 10,
  },
  boxNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
  },
  boxTitle: {
    color: '#4ade80',
    fontFamily: 'monospace',
    fontSize: 13.5,
    fontWeight: 'bold',
  },
  boxNameInput: {
    backgroundColor: '#070b07',
    borderColor: '#4ade80',
    borderWidth: 1,
    borderRadius: 6,
    color: '#4ade80',
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontFamily: 'monospace',
    fontSize: 13,
    width: '60%',
  },
  boxActionSubtitle: {
    color: 'rgba(74, 222, 128, 0.45)',
    fontFamily: 'monospace',
    fontSize: 9,
    marginTop: 4,
  },
  gridContainer: {
    flex: 1,
    backgroundColor: '#060806',
    borderColor: '#1a3a1a',
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 10,
    marginBottom: 16,
  },
  gridContent: {
    paddingBottom: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
  },
  gridCell: {
    backgroundColor: '#080d08',
    borderColor: '#1a3a1a',
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  emptyGridCell: {
    backgroundColor: 'transparent',
    borderStyle: 'dashed',
    borderColor: 'rgba(74, 222, 128, 0.05)',
  },
  gridSprite: {
    width: '85%',
    height: '85%',
    resizeMode: 'contain',
    opacity: 0.85,
  },
  gridCellLabel: {
    fontSize: 7,
    fontFamily: 'monospace',
    color: 'rgba(74, 222, 128, 0.6)',
    marginTop: 2,
    textAlign: 'center',
    width: '100%',
  },
  exitBtn: {
    backgroundColor: '#1a3a1a',
    borderColor: '#4ade80',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
  },
  exitBtnText: {
    color: '#4ade80',
    fontFamily: 'PressStart2P_400Regular',
    fontSize: 11,
    letterSpacing: 0.5,
  },
});
