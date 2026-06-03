import { View, Text, StyleSheet, Modal, ScrollView, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { SPRITE_URL } from '../constants/pokemon';

export default function DiaryModal({ visible, onClose, pokemon, companionName, spriteId, entries = [] }) {
  const filteredEntries = entries.filter(e => e.pokemon_type === pokemon.pokemon_type);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Text style={styles.title}>{companionName.toUpperCase()}'S DIARY</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.8}>
              <Ionicons name="close" size={24} color="#f5f0e8" />
            </TouchableOpacity>
          </View>

          {/* Sprite Wrapper */}
          <View style={styles.spriteContainer}>
            <Image source={{ uri: SPRITE_URL(spriteId) }} style={styles.sprite} />
          </View>

          {/* Diary Entries List */}
          <ScrollView 
            style={styles.scroll} 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {filteredEntries.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="journal-outline" size={48} color="rgba(245, 240, 232, 0.2)" />
                <Text style={styles.emptyText}>
                  No diary entries yet. Complete a goal to write the first entry.
                </Text>
              </View>
            ) : (
              filteredEntries.map((entry, index) => (
                <View key={entry.id || index} style={styles.entryItem}>
                  <Text style={styles.entryText}>{entry.entry}</Text>
                  {index < filteredEntries.length - 1 && <View style={styles.divider} />}
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    height: '75%',
    backgroundColor: '#0f0d0a', // Aged parchment warm dark
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(229, 183, 59, 0.15)',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(229, 183, 59, 0.1)',
    paddingBottom: 12,
    marginBottom: 16,
  },
  title: {
    color: '#e5b73b',
    fontFamily: 'Nunito_900Black',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  closeBtn: {
    padding: 4,
  },
  spriteContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  sprite: {
    width: 90,
    height: 90,
    resizeMode: 'contain',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#f5f0e8',
    opacity: 0.6,
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 18,
  },
  entryItem: {
    paddingVertical: 14,
  },
  entryText: {
    color: '#f5f0e8', // Warm aged paper text
    fontFamily: 'Nunito_700Bold',
    fontSize: 13.5,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(229, 183, 59, 0.08)',
    marginTop: 14,
  },
});
