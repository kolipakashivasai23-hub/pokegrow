import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';

export default function XPBar({ current, max, color = COLORS.YELLOW }) {
  const percent = Math.min(current / max, 1);
  return (
    <View>
      <View style={styles.row}>
        <Text style={styles.label}>{current} / {max} XP</Text>
        <Text style={styles.label}>{Math.round(percent * 100)}%</Text>
      </View>
      <View style={styles.bg}>
        <View style={[styles.fill, { width: `${percent * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { fontSize: 11, color: COLORS.MUTED, fontFamily: 'Nunito_700Bold' },
  bg: { height: 8, backgroundColor: COLORS.BORDER, borderRadius: 10, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 10 },
});
