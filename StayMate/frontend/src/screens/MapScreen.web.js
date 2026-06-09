import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard, IconCircle, PageHeader, Pill, PremiumButton, SectionHeader } from '../components/Premium';
import RoomCard from '../components/RoomCard';
import { useData } from '../context/DataContext';
import { useLocationContext } from '../context/LocationContext';
import { colors, radii, spacing, shadows } from '../design/theme';

export default function MapScreen({ navigation }) {
  const { rooms, toggleFavorite, isFavorite } = useData();
  const { detectLocation, district } = useLocationContext();

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <PageHeader eyebrow="DARK MAP" title="Nearby stays in motion." subtitle={`Coral markers, indigo zones, and floating property previews for ${district || 'Maseru'}.`} action={<IconCircle icon="crosshairs-gps" onPress={detectLocation} />} />
      <GlassCard style={styles.map}>
        <View style={styles.grid} />
        <View style={styles.roadA} />
        <View style={styles.roadB} />
        <View style={styles.scan} />
        {rooms.slice(0, 6).map((room, index) => (
          <View key={room.id} style={[styles.marker, { left: `${16 + index * 13}%`, top: `${24 + (index % 3) * 18}%` }]}>
            <MaterialCommunityIcons name="home" size={15} color={colors.text} />
          </View>
        ))}
        <View style={[styles.marker, styles.userMarker, { left: '50%', top: '52%' }]}>
          <MaterialCommunityIcons name="navigation-variant" size={16} color={colors.text} />
        </View>
        <GlassCard style={styles.floatingCard}>
          <View>
            <Text style={styles.panelEyebrow}>IN VIEW</Text>
            <Text style={styles.panelTitle}>{Math.max(rooms.length, 12)} nearby listings</Text>
            <Text style={styles.panelCopy}>Tap a marker to preview price, rating, and availability.</Text>
          </View>
          <Pill icon="map-marker-radius" label={district || 'Maseru'} />
        </GlassCard>
      </GlassCard>
      <PremiumButton icon="crosshairs-gps" onPress={detectLocation}>Refresh location signal</PremiumButton>
      <SectionHeader eyebrow="Nearby Recommendations" title="Properties in view" />
      {rooms.map((room, index) => <RoomCard key={room.id} room={{ ...room, distance: `${(1.1 + index * 0.4).toFixed(1)} km` }} saved={isFavorite(room.id, 'accommodation')} onFavorite={() => toggleFavorite(room.id, 'accommodation')} onPress={() => navigation.navigate('RoomDetails', { room })} />)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  content: { padding: spacing.screen, paddingBottom: 108, gap: 18 },
  map: { height: 430, overflow: 'hidden', borderRadius: radii.xl },
  grid: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.secondaryBackground },
  roadA: { position: 'absolute', left: -40, top: 150, width: 470, height: 32, borderRadius: 999, backgroundColor: 'rgba(19,199,163,0.2)', transform: [{ rotate: '-15deg' }] },
  roadB: { position: 'absolute', left: 120, top: -40, width: 34, height: 540, borderRadius: 999, backgroundColor: 'rgba(19,199,163,0.12)', transform: [{ rotate: '24deg' }] },
  scan: { position: 'absolute', width: 210, height: 210, borderRadius: 105, left: '30%', top: '28%', backgroundColor: colors.indigoSoft, borderWidth: 1, borderColor: colors.lineStrong },
  marker: { position: 'absolute', width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primaryAccent, alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: colors.coralSoft, ...shadows.glow },
  userMarker: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.secondaryAccent },
  floatingCard: { position: 'absolute', left: 14, right: 14, bottom: 14, padding: 15, borderRadius: radii.lg, flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  panelEyebrow: { color: colors.primaryAccent, fontWeight: '900', fontSize: 10 },
  panelTitle: { color: colors.text, fontWeight: '900', fontSize: 19, marginTop: 3 },
  panelCopy: { color: colors.muted, marginTop: 3, lineHeight: 18, maxWidth: 220 }
});
