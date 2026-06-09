import React, { useMemo, useState } from 'react';
import { Image, ImageBackground, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';
import EmptyState from '../components/EmptyState';
import { FadeIn, GlassCard, IconCircle, Pill, PremiumButton, SectionHeader } from '../components/Premium';
import RoomCard from '../components/RoomCard';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLocationContext } from '../context/LocationContext';
import { colors, fallbackRoomImage, radii, shadows, spacing } from '../design/theme';
import { currency, formatDistanceKm } from '../utils/location';

const areaImages = {
  Roma: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=800&q=80',
  Thetsane: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
  'Ha Abia': 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
  Pioneer: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80'
};

const trendingAreas = ['Roma', 'Thetsane', 'Ha Abia', 'Pioneer'];

function greetingForHour() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function firstName(name) {
  const clean = String(name || "T'sepang").trim();
  return clean.split(/\s+/)[0] || "T'sepang";
}

function roomRating(room, index = 0) {
  return Number(room?.rating || (4.9 - index * 0.1)).toFixed(1);
}


function availabilityFor(room) {
  return room?.availability === false ? 'Waitlist' : 'Available now';
}

function areaStats(rooms, area) {
  const areaRooms = rooms.filter((room) => room.area === area);
  const source = areaRooms.length ? areaRooms : rooms;
  const average = source.length ? Math.round(source.reduce((sum, room) => sum + Number(room.price || 0), 0) / source.length) : 1800;
  return { listings: Math.max(areaRooms.length, area === 'Roma' ? 12 : area === 'Thetsane' ? 8 : 5), average };
}

function SmartStat({ icon, label, value, signal, trend }) {
  return (
    <GlassCard style={styles.statCard}>
      <View style={styles.statIcon}>
        <MaterialCommunityIcons name={icon} size={20} color={colors.blue} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.statSignal}>
        <View style={styles.pulseDot} />
        <Text numberOfLines={1} style={styles.statSignalText}>{signal}</Text>
      </View>
      <Text style={styles.statTrend}>{trend}</Text>
    </GlassCard>
  );
}

function SkeletonRow() {
  return (
    <View style={styles.skeletonRow}>
      <View style={[styles.skeletonBlock, { width: '58%' }]} />
      <View style={[styles.skeletonBlock, { width: '34%' }]} />
    </View>
  );
}

function RoommateMatchCard({ profile, index, saved, onFavorite, onMessage }) {
  const match = profile.matchScore || 92 - index * 3;
  const preferences = profile.sharedPreferences?.length
    ? profile.sharedPreferences
    : [profile.studyHabits || 'Same study habits', profile.smokingPreference || 'No smoking', 'Compatible budget'];

  return (
    <GlassCard style={styles.matchCard}>
      <View style={styles.matchTop}>
        {profile.photoURL ? (
          <Image source={{ uri: profile.photoURL }} style={styles.matchAvatar} />
        ) : (
          <View style={styles.matchAvatarFallback}>
            <Text style={styles.matchInitial}>{(profile.userName || 'S').slice(0, 1)}</Text>
          </View>
        )}
        <View style={styles.matchBadge}>
          <Text style={styles.matchBadgeText}>{match}% Match</Text>
        </View>
      </View>
      <Text numberOfLines={1} style={styles.matchName}>{profile.userName || 'StayMate student'}</Text>
      <Text numberOfLines={1} style={styles.matchPlace}>{profile.preferredArea || 'Roma'}, {profile.preferredDistrict || 'Maseru'}</Text>
      <View style={styles.matchPrefs}>
        {preferences.slice(0, 3).map((item) => <Text key={item} numberOfLines={1} style={styles.matchPref}>{item}</Text>)}
      </View>
      <View style={styles.matchActions}>
        <IconCircle icon="message-text-outline" size={38} onPress={onMessage} />
        <IconCircle icon={saved ? 'heart' : 'heart-outline'} active={saved} size={38} onPress={onFavorite} />
      </View>
    </GlassCard>
  );
}

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const {
    rooms,
    nearbyRooms,
    recommendedNearYou,
    trendingNearYou,
    roommates,
    rankedRoommates,
    toggleFavorite,
    isFavorite,
    favorites,
    recentlyViewed,
    loadingData
  } = useData();
  const { district, detectLocation, loadingLocation, radiusKm } = useLocationContext();
  const [refreshing, setRefreshing] = useState(false);

  const featured = nearbyRooms.slice(0, 5);
  const heroRoom = featured[0] || rooms[0];
  const matches = rankedRoommates({ district }).slice(0, 6);
  const savedCount = favorites.filter((item) => item.type === 'accommodation').length;
  const activeNearby = nearbyRooms.filter((room) => room.availability !== false).length;
  const closestRoom = nearbyRooms[0];
  const latestViewed = recentlyViewed[0];
  const latestViewedTarget = latestViewed?.type === 'roommate'
    ? roommates.find((item) => item.id === latestViewed.targetId)
    : rooms.find((item) => item.id === latestViewed?.targetId);
  const displayDistrict = district || 'Maseru';

  const recommendedCopy = useMemo(() => {
    const count = Math.max(activeNearby, 12);
    return `${count} new listings near you`;
  }, [activeNearby]);

  async function refreshDashboard() {
    setRefreshing(true);
    await detectLocation();
    setTimeout(() => setRefreshing(false), 620);
  }

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshDashboard} tintColor={colors.blue} />}
      >
        <FadeIn>
          <ImageBackground source={{ uri: heroRoom?.images?.[0] || fallbackRoomImage(heroRoom?.id || 'hero') }} style={styles.hero} imageStyle={styles.heroImage}>
            <View style={styles.heroShade} />
            <View style={styles.heroGlow} />
            <View style={styles.heroTop}>
              <View style={styles.heroIntro}>
                <Text style={styles.kicker}>STAYMATE SOCIAL LIVING</Text>
                <Text style={styles.greeting}>{greetingForHour()}, {firstName(user?.name)}</Text>
                <View style={styles.locationRow}>
                  <MaterialCommunityIcons name="map-marker" size={15} color={colors.primaryAccent} />
                  <Text style={styles.locationText}>{loadingLocation ? 'Locating you...' : `${displayDistrict}, Lesotho`}</Text>
                </View>
                <Text style={styles.nearbySignal}>{recommendedCopy}</Text>
              </View>
              <IconCircle icon="bell-outline" onPress={() => navigation.navigate('Notifications')} />
            </View>

            <View style={styles.featuredOverlay}>
              <View style={styles.featuredLabelRow}>
                <Text style={styles.featuredLabel}>Featured stay</Text>
                <View style={styles.availabilityBadge}>
                  <View style={styles.pulseDot} />
                  <Text style={styles.availabilityText}>{availabilityFor(heroRoom)}</Text>
                </View>
              </View>
              <Text numberOfLines={1} style={styles.heroTitle}>{heroRoom?.title || 'Luxury Student Apartment'}</Text>
              <View style={styles.heroMetaRow}>
                <Text style={styles.heroPrice}>{currency(heroRoom?.price || 2500)}</Text>
                <Text style={styles.heroMeta}>/month</Text>
                <View style={styles.ratingPill}>
                  <MaterialCommunityIcons name="star" size={14} color={colors.gold} />
                  <Text style={styles.ratingText}>{roomRating(heroRoom)} Rating</Text>
                </View>
              </View>
            </View>

            <Pressable style={styles.searchBar} onPress={() => navigation.navigate('Discover')}>
              <View style={styles.searchIcon}>
                <MaterialCommunityIcons name="magnify" size={21} color={colors.primaryAccent} />
              </View>
              <Text numberOfLines={1} style={styles.searchText}>Search accommodation, roommates, locations...</Text>
              <IconCircle icon="microphone-outline" size={36} onPress={() => navigation.navigate('Discover')} />
              <IconCircle icon="tune-variant" size={36} onPress={() => navigation.navigate('Discover')} />
            </Pressable>
          </ImageBackground>
        </FadeIn>

        <FadeIn delay={80} style={styles.statsGrid}>
          <SmartStat icon="home-city-outline" value={activeNearby} label="Active Listings Near You" signal="4 added this week" trend="+18% demand" />
          <SmartStat icon="account-group-outline" value={matches.length || 3} label="Best Roommate Matches" signal="Budget aligned" trend="Top 5%" />
          <SmartStat icon="map-marker-distance" value={closestRoom?.distanceKm != null ? formatDistanceKm(closestRoom.distanceKm) : `${radiusKm} km`} label="Closest Available Property" signal={closestRoom?.area || 'Roma'} trend="Open viewing" />
        </FadeIn>

        {loadingData ? (
          <GlassCard style={styles.loadingCard}>
            <SkeletonRow />
            <SkeletonRow />
          </GlassCard>
        ) : null}

        <FadeIn delay={130}>
          <Pressable onPress={() => navigation.navigate('Map')} style={({ pressed }) => [styles.mapPressable, pressed && styles.pressed]}>
            <GlassCard style={styles.mapPreview}>
              <View style={styles.mapGrid} />
              <View style={styles.mapRoadA} />
              <View style={styles.mapRoadB} />
              <View style={[styles.marker, { left: '20%', top: '34%' }]} />
              <View style={[styles.marker, styles.markerStrong, { left: '55%', top: '47%' }]} />
              <View style={[styles.marker, { left: '74%', top: '26%' }]} />
              <View style={[styles.marker, { left: '38%', top: '66%' }]} />
              <View style={styles.mapPanel}>
                <View>
                  <Text style={styles.mapEyebrow}>LIVE MAP PREVIEW</Text>
                  <Text style={styles.mapTitle}>{Math.max(activeNearby, 12)} nearby listings</Text>
                  <Text style={styles.mapCopy}>Tap to open the full StayMate map around {displayDistrict}.</Text>
                </View>
                <IconCircle icon="arrow-top-right" size={42} onPress={() => navigation.navigate('Map')} />
              </View>
            </GlassCard>
          </Pressable>
        </FadeIn>

        <FadeIn delay={170}>
          <SectionHeader eyebrow="Featured carousel" title="Homes matching your rhythm" action={<Pill icon="arrow-right" label="View all" />} />
          {featured.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
              {featured.map((room, index) => (
                <RoomCard
                  compact
                  key={room.id}
                  room={{ ...room, rating: roomRating(room, index) }}
                  saved={isFavorite(room.id, 'accommodation')}
                  onFavorite={() => toggleFavorite(room.id, 'accommodation')}
                  onPress={() => navigation.navigate('RoomDetails', { room })}
                />
              ))}
            </ScrollView>
          ) : <EmptyState title="No rooms here yet" message="Try another district or check back when landlords add listings." />}
        </FadeIn>

        <FadeIn delay={210}>
          <SectionHeader eyebrow="Roommate Matches" title="People you could actually live with" />
          {matches.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
              {matches.map((profile, index) => (
                <RoommateMatchCard
                  key={profile.id}
                  profile={profile}
                  index={index}
                  saved={isFavorite(profile.id, 'roommate')}
                  onFavorite={() => toggleFavorite(profile.id, 'roommate')}
                  onMessage={() => navigation.navigate('Chat', { profile })}
                />
              ))}
            </ScrollView>
          ) : <EmptyState title="No roommate signals yet" message="Create a profile to improve matching recommendations." />}
        </FadeIn>

        <FadeIn delay={250}>
          <SectionHeader eyebrow="Trending Areas" title="Where students are moving next" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
            {trendingAreas.map((area) => {
              const stats = areaStats(rooms, area);
              return (
                <ImageBackground key={area} source={{ uri: areaImages[area] }} style={styles.areaCard} imageStyle={styles.areaImage}>
                  <View style={styles.areaShade} />
                  <Text style={styles.areaName}>{area}</Text>
                  <Text style={styles.areaMeta}>{stats.listings} listings</Text>
                  <Text style={styles.areaPrice}>{currency(stats.average)} avg</Text>
                </ImageBackground>
              );
            })}
          </ScrollView>
        </FadeIn>

        <FadeIn delay={290}>
          <SectionHeader eyebrow="Saved listings" title="Your shortlist is getting warm" />
          <GlassCard style={styles.activityCard}>
            <View style={styles.activityRow}>
              <View style={styles.activityIcon}><MaterialCommunityIcons name="history" size={20} color={colors.blue} /></View>
              <View style={styles.activityCopy}>
                <Text numberOfLines={1} style={styles.activityTitle}>{latestViewed?.title || latestViewedTarget?.title || latestViewedTarget?.userName || heroRoom?.title || 'Roma student residence'}</Text>
                <Text numberOfLines={1} style={styles.activityMeta}>Recently viewed - {latestViewed?.type || 'accommodation'} - synced</Text>
              </View>
              <IconCircle icon="chevron-right" size={36} onPress={() => latestViewedTarget?.title ? navigation.navigate('RoomDetails', { room: latestViewedTarget }) : heroRoom && navigation.navigate('RoomDetails', { room: heroRoom })} />
            </View>
            <View style={styles.activityDivider} />
            <View style={styles.activityRow}>
              <View style={styles.activityIcon}><MaterialCommunityIcons name="heart" size={20} color={colors.danger} /></View>
              <View style={styles.activityCopy}>
                <Text numberOfLines={1} style={styles.activityTitle}>{savedCount || 2} saved properties</Text>
                <Text numberOfLines={1} style={styles.activityMeta}>Your shortlist is ready for comparison</Text>
              </View>
              <IconCircle icon="chevron-right" size={36} onPress={() => navigation.navigate('Favorites')} />
            </View>
          </GlassCard>
        </FadeIn>

        <FadeIn delay={330}>
          {user?.role === 'landlord' ? (
            <PremiumButton icon="plus" onPress={() => navigation.navigate('ListingForm')}>Add premium listing</PremiumButton>
          ) : (
            <PremiumButton icon="account-multiple-plus" onPress={() => navigation.navigate('RoommateForm')}>Create roommate profile</PremiumButton>
          )}
        </FadeIn>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  content: { padding: spacing.screen, paddingBottom: 118 },
  hero: { minHeight: 520, borderRadius: radii.xl, overflow: 'hidden', justifyContent: 'space-between', padding: 18, ...shadows.deep },
  heroImage: { borderRadius: radii.xl },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(7,17,31,0.62)' },
  heroGlow: { position: 'absolute', left: -60, right: -60, bottom: -90, height: 220, backgroundColor: colors.indigoSoft, opacity: 0.92, borderRadius: 140 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroIntro: { flex: 1 },
  kicker: { color: colors.primaryAccent, fontWeight: '900', fontSize: 11, letterSpacing: 0 },
  greeting: { color: colors.text, fontSize: 30, lineHeight: 35, fontWeight: '900', marginTop: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 10 },
  locationText: { color: colors.soft, fontWeight: '800' },
  nearbySignal: { color: colors.secondaryText, fontWeight: '900', marginTop: 8 },
  featuredOverlay: { padding: 15, borderRadius: radii.lg, backgroundColor: 'rgba(17,29,49,0.86)', borderWidth: 1, borderColor: colors.lineStrong },
  featuredLabelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 },
  featuredLabel: { color: colors.primaryAccent, fontWeight: '900', fontSize: 12, textTransform: 'uppercase' },
  availabilityBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 9, minHeight: 28, borderRadius: 999, backgroundColor: colors.coralSoft },
  availabilityText: { color: colors.text, fontSize: 11, fontWeight: '900' },
  heroTitle: { color: colors.text, fontSize: 29, lineHeight: 34, fontWeight: '900' },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 10 },
  heroPrice: { color: colors.primaryAccent, fontSize: 22, fontWeight: '900' },
  heroMeta: { color: colors.muted, fontWeight: '800' },
  ratingPill: { marginLeft: 8, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, minHeight: 28, borderRadius: 999, backgroundColor: 'rgba(167,243,208,0.2)' },
  ratingText: { color: colors.text, fontSize: 11, fontWeight: '900' },
  searchBar: { minHeight: 62, borderRadius: 24, paddingHorizontal: 12, backgroundColor: 'rgba(23,38,64,0.9)', borderWidth: 1, borderColor: colors.lineStrong, flexDirection: 'row', alignItems: 'center', gap: 9 },
  searchIcon: { width: 38, height: 38, borderRadius: 14, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' },
  searchText: { flex: 1, color: colors.soft, fontWeight: '800', fontSize: 13 },
  statsGrid: { flexDirection: 'row', gap: 10, marginVertical: 18 },
  statCard: { flex: 1, padding: 12, minHeight: 148 },
  statIcon: { width: 36, height: 36, borderRadius: 14, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' },
  statValue: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 10 },
  statLabel: { color: colors.soft, fontSize: 11, lineHeight: 15, fontWeight: '800', marginTop: 2 },
  statSignal: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  pulseDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primaryAccent },
  statSignalText: { color: colors.secondaryAccent, fontSize: 10, fontWeight: '900', flex: 1 },
  statTrend: { color: colors.muted, fontSize: 10, fontWeight: '800', marginTop: 5 },
  loadingCard: { padding: 14, marginBottom: 18 },
  skeletonRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  skeletonBlock: { height: 14, borderRadius: 999, backgroundColor: 'rgba(19,199,163,0.14)' },
  mapPressable: { marginBottom: 24 },
  pressed: { transform: [{ scale: 0.99 }] },
  mapPreview: { height: 246, overflow: 'hidden' },
  mapGrid: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.secondaryBackground, opacity: 0.95 },
  mapRoadA: { position: 'absolute', left: -30, top: 94, width: 360, height: 28, borderRadius: 999, backgroundColor: 'rgba(19,199,163,0.2)', transform: [{ rotate: '-18deg' }] },
  mapRoadB: { position: 'absolute', left: 56, top: -20, width: 28, height: 330, borderRadius: 999, backgroundColor: 'rgba(19,199,163,0.12)', transform: [{ rotate: '24deg' }] },
  marker: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: colors.silver, borderWidth: 5, borderColor: colors.coralSoft },
  markerStrong: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primaryAccent, ...shadows.glow },
  mapPanel: { position: 'absolute', left: 14, right: 14, bottom: 14, padding: 14, borderRadius: radii.lg, backgroundColor: 'rgba(17,29,49,0.88)', borderWidth: 1, borderColor: colors.lineStrong, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  mapEyebrow: { color: colors.primaryAccent, fontWeight: '900', fontSize: 10 },
  mapTitle: { color: colors.text, fontWeight: '900', fontSize: 19, marginTop: 3 },
  mapCopy: { color: colors.muted, marginTop: 3, lineHeight: 18, maxWidth: 230 },
  horizontalList: { paddingRight: spacing.screen, gap: 0 },
  matchCard: { width: 224, minHeight: 246, marginRight: 14, padding: 14 },
  matchTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  matchAvatar: { width: 62, height: 62, borderRadius: 22 },
  matchAvatarFallback: { width: 62, height: 62, borderRadius: 22, backgroundColor: colors.indigoSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.lineStrong },
  matchInitial: { color: colors.text, fontSize: 22, fontWeight: '900' },
  matchBadge: { paddingHorizontal: 9, minHeight: 28, borderRadius: 999, backgroundColor: colors.secondaryAccent },
  matchBadgeText: { color: colors.text, fontSize: 11, lineHeight: 28, fontWeight: '900' },
  matchName: { color: colors.text, fontSize: 18, fontWeight: '900', marginTop: 14 },
  matchPlace: { color: colors.muted, fontWeight: '800', marginTop: 3 },
  matchPrefs: { gap: 7, marginTop: 13 },
  matchPref: { color: colors.soft, fontSize: 12, fontWeight: '800', paddingHorizontal: 10, lineHeight: 28, borderRadius: 999, backgroundColor: 'rgba(19,199,163,0.16)' },
  matchActions: { flexDirection: 'row', gap: 8, marginTop: 14 },
  areaCard: { width: 170, height: 182, marginRight: 14, borderRadius: radii.lg, overflow: 'hidden', padding: 14, justifyContent: 'flex-end', ...shadows.deep },
  areaImage: { borderRadius: radii.lg },
  areaShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(11,15,25,0.52)' },
  areaName: { color: colors.text, fontSize: 21, fontWeight: '900' },
  areaMeta: { color: colors.soft, fontWeight: '800', marginTop: 4 },
  areaPrice: { color: colors.primaryAccent, fontWeight: '900', marginTop: 4 },
  activityCard: { padding: 14, marginBottom: 24 },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  activityIcon: { width: 42, height: 42, borderRadius: 16, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' },
  activityCopy: { flex: 1 },
  activityTitle: { color: colors.text, fontWeight: '900', fontSize: 15 },
  activityMeta: { color: colors.muted, fontWeight: '700', marginTop: 3 },
  activityDivider: { height: 1, backgroundColor: colors.line, marginVertical: 12 }
});
