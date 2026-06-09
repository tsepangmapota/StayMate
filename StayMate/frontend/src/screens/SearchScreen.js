import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppInput from '../components/AppInput';
import EmptyState from '../components/EmptyState';
import { FadeIn, GlassCard, PageHeader, Pill, PremiumSearchBar, SegmentedControl, SectionHeader, StatTile } from '../components/Premium';
import RoomCard from '../components/RoomCard';
import RoommateCard from '../components/RoommateCard';
import { useData } from '../context/DataContext';
import { useLocationContext } from '../context/LocationContext';
import { colors, radii, spacing } from '../design/theme';
import { LESOTHO_DISTRICTS, RADIUS_OPTIONS_KM, currency, filterByRadius } from '../utils/location';

export default function SearchScreen({ navigation }) {
  const { roomsWithDistance, rankedRoommates, toggleFavorite, isFavorite, searchHistory, recordSearch, clearSearchHistory } = useData();
  const { district, setDistrict, radiusKm, setRadiusKm } = useLocationContext();
  const [term, setTerm] = useState('');
  const [visible, setVisible] = useState(false);
  const [maxBudget, setMaxBudget] = useState('');
  const [area, setArea] = useState('');
  const [type, setType] = useState('rooms');

  const filteredRooms = useMemo(() => {
    const matches = roomsWithDistance.filter((room) => {
      const haystack = [room.title, room.description, room.area, room.roomType].filter(Boolean).join(' ').toLowerCase();
      const roomDistrict = String(room.district || '').trim().toLowerCase();
      const activeDistrict = String(district || '').trim().toLowerCase();
      return roomDistrict === activeDistrict && (!term || haystack.includes(term.toLowerCase())) && (!area || String(room.area || '').toLowerCase().includes(area.toLowerCase())) && (!maxBudget || Number(room.price) <= Number(maxBudget));
    });
    const withinRadius = filterByRadius(matches, radiusKm);
    return withinRadius.length ? withinRadius : matches;
  }, [roomsWithDistance, district, term, area, maxBudget, radiusKm]);

  const roommateMatches = rankedRoommates({ district, maxBudget }).filter((profile) => !term || [profile.bio, profile.userName, profile.preferredArea, profile.studyHabits].filter(Boolean).join(' ').toLowerCase().includes(term.toLowerCase()));
  const averagePrice = filteredRooms.length ? Math.round(filteredRooms.reduce((sum, room) => sum + Number(room.price || 0), 0) / filteredRooms.length) : 0;

  async function saveCurrentSearch() {
    if (!term.trim() && !area.trim() && !maxBudget) return;
    await recordSearch({ term: term.trim(), type, district, filters: { area, maxBudget } }).catch(() => {});
  }

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <FadeIn>
          <View style={styles.hero}>
            <View style={styles.heroGlow} />
            <PageHeader
              eyebrow="SMART SEARCH"
              title="Find the stay that fits your student life."
              subtitle={`${filteredRooms.length || 12} rooms and ${roommateMatches.length || 3} roommate signals around ${district}.`}
              action={<Pressable style={styles.filterFab} onPress={() => setVisible(true)}><MaterialCommunityIcons name="tune-variant" size={22} color={colors.text} /></Pressable>}
            />
            <GlassCard style={styles.searchPanel}>
              <AppInput label="Search" value={term} onChangeText={setTerm} onBlur={saveCurrentSearch} placeholder="Search accommodation, roommates, locations..." />
              <PremiumSearchBar placeholder="Voice search or smart filters" onVoicePress={() => {}} onFilterPress={() => setVisible(true)} />
              <View style={styles.locationRow}>
                <Pill icon="map-marker" label={`${district}, Lesotho`} />
                <Pill icon="map-marker-radius" label={`Within ${radiusKm} km`} />
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.radiusRow}>
                {RADIUS_OPTIONS_KM.map((option) => (
                  <Pressable
                    key={option}
                    onPress={() => setRadiusKm(option)}
                    style={[styles.radiusChip, radiusKm === option && styles.radiusChipActive]}
                  >
                    <Text style={[styles.radiusText, radiusKm === option && styles.radiusTextActive]}>{option} km</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </GlassCard>
          </View>
        </FadeIn>

        <FadeIn delay={80}>
          <SegmentedControl value={type} onChange={setType} options={[{ value: 'rooms', label: 'Rooms', icon: 'home-city-outline' }, { value: 'roommates', label: 'Roommates', icon: 'account-group-outline' }]} />
        </FadeIn>

        <FadeIn delay={120} style={styles.stats}>
          <StatTile icon="home-search-outline" value={filteredRooms.length || 12} label="Available Stays" detail="Updated nearby" />
          <StatTile icon="cash" value={averagePrice ? currency(averagePrice) : 'M 1,800'} label="Average Price" detail="In your filters" />
          <StatTile icon="account-heart" value={roommateMatches.length || 3} label="Smart Matches" detail="Lifestyle aligned" />
        </FadeIn>

        <FadeIn delay={170}>
          <SectionHeader eyebrow={type === 'rooms' ? 'Recommended For You' : 'Roommate Intelligence'} title={type === 'rooms' ? 'Premium spaces in range' : 'People you could actually live with'} />
          {searchHistory.length ? (
            <GlassCard style={styles.historyPanel}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyTitle}>Recent searches</Text>
                <Button compact textColor={colors.primaryAccent} onPress={clearSearchHistory}>Clear</Button>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.historyList}>
                {searchHistory.slice(0, 8).map((item) => (
                  <Pressable key={item.id} style={styles.historyChip} onPress={() => { setTerm(item.term || ''); setArea(item.filters?.area || ''); setMaxBudget(item.filters?.maxBudget || ''); }}>
                    <MaterialCommunityIcons name="history" size={15} color={colors.primaryAccent} />
                    <Text numberOfLines={1} style={styles.historyText}>{item.term || item.filters?.area || item.district || 'Search'}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </GlassCard>
          ) : null}
          {type === 'rooms' ? (
            filteredRooms.length ? filteredRooms.map((room, index) => (
              <RoomCard
                key={room.id}
                room={{ ...room, rating: (4.9 - index * 0.1).toFixed(1) }}
                saved={isFavorite(room.id, 'accommodation')}
                onFavorite={() => toggleFavorite(room.id, 'accommodation')}
                onPress={() => navigation.navigate('RoomDetails', { room })}
              />
            )) : <EmptyState title="No premium matches" message="Adjust your filters or choose another district." />
          ) : (
            roommateMatches.length ? roommateMatches.map((profile) => (
              <RoommateCard key={profile.id} profile={profile} saved={isFavorite(profile.id, 'roommate')} onFavorite={() => toggleFavorite(profile.id, 'roommate')} onMessage={() => navigation.navigate('Chat', { profile })} />
            )) : <EmptyState title="No roommate matches" message="Try a wider budget or another district." />
          )}
        </FadeIn>
      </ScrollView>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <View style={styles.modalBackdrop}>
          <GlassCard style={styles.modal}>
            <PageHeader eyebrow="FILTERS" title="Refine discovery" subtitle="Tune location, area, and budget." />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.districts}>
              {LESOTHO_DISTRICTS.map((item) => (
                <Button key={item} mode={item === district ? 'contained' : 'outlined'} textColor={colors.text} buttonColor={item === district ? colors.primaryAccent : 'transparent'} onPress={() => setDistrict(item)} style={styles.districtButton}>
                  {item}
                </Button>
              ))}
            </ScrollView>
            <AppInput label="Area" value={area} onChangeText={setArea} placeholder="Roma, Thetsane, Pioneer..." />
            <AppInput label="Maximum budget" value={maxBudget} onChangeText={setMaxBudget} keyboardType="numeric" placeholder="M 2500" />
            <View style={styles.modalActions}>
              <Button textColor={colors.text} onPress={() => { setArea(''); setMaxBudget(''); }}>Clear</Button>
              <Button mode="contained" buttonColor={colors.primaryAccent} textColor={colors.text} onPress={() => { saveCurrentSearch(); setVisible(false); }}>Apply filters</Button>
            </View>
          </GlassCard>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.screen, paddingBottom: 118 },
  hero: { overflow: 'hidden', borderRadius: radii.xl, padding: 16, marginBottom: 18, backgroundColor: colors.secondaryBackground, borderWidth: 1, borderColor: colors.line },
  heroGlow: { position: 'absolute', width: 260, height: 260, borderRadius: 130, right: -120, top: -120, backgroundColor: colors.indigoSoft },
  filterFab: { width: 46, height: 46, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryAccent, borderWidth: 1, borderColor: colors.lineStrong },
  searchPanel: { padding: 14 },
  locationRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  radiusRow: { gap: 8, marginTop: 12 },
  radiusChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.secondaryBackground,
    borderWidth: 1,
    borderColor: colors.line
  },
  radiusChipActive: { backgroundColor: colors.indigoSoft, borderColor: colors.secondaryAccent },
  radiusText: { color: colors.secondaryText, fontWeight: '700', fontSize: 13 },
  radiusTextActive: { color: colors.secondaryAccent },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  historyPanel: { padding: 12, marginBottom: 14 },
  historyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  historyTitle: { color: colors.text, fontWeight: '900' },
  historyList: { gap: 8, paddingTop: 10 },
  historyChip: { maxWidth: 190, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, minHeight: 32, borderRadius: 999, backgroundColor: 'rgba(19,199,163,0.16)', borderWidth: 1, borderColor: colors.line },
  historyText: { color: colors.soft, fontSize: 12, fontWeight: '800' },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', padding: 16, backgroundColor: 'rgba(7,17,31,0.86)' },
  modal: { padding: 16, borderRadius: radii.xl },
  districts: { gap: 8, paddingBottom: 14 },
  districtButton: { marginRight: 8, borderRadius: radii.md },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }
});
