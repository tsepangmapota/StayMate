import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import EmptyState from '../../components/EmptyState';
import { FadeIn, GlassCard, PageHeader, Pill, PremiumButton, SectionHeader } from '../../components/Premium';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLocationContext } from '../../context/LocationContext';
import { colors, fallbackRoomImage, radii, shadows, spacing } from '../../design/theme';
import { currency, formatDistanceKm } from '../../utils/location';

function ListingRow({ room, onPress, onEdit }) {
  const image = room.images?.[0] || fallbackRoomImage(room.id);
  const distance = room.distanceKm ? formatDistanceKm(room.distanceKm) : room.area;

  return (
    <Pressable onPress={onPress} style={styles.listingRow}>
      <Image source={{ uri: image }} style={styles.listingImage} />
      <View style={styles.listingBody}>
        <Text numberOfLines={1} style={styles.listingTitle}>{room.title}</Text>
        <Text style={styles.listingMeta}>{room.district} · {distance}</Text>
        <Text style={styles.listingPrice}>{currency(room.price)} / month</Text>
        <View style={styles.listingStats}>
          <Pill icon="eye-outline" label={`${room.viewCount || 0} views`} />
          <Pill icon={room.availability === false ? 'clock-outline' : 'check-circle-outline'} label={room.availability === false ? 'Waitlist' : 'Available'} />
        </View>
      </View>
      <Button compact icon="pencil" textColor={colors.secondaryAccent} onPress={onEdit}>Edit</Button>
    </Pressable>
  );
}

export default function LandlordListingsScreen({ navigation }) {
  const { user } = useAuth();
  const { landlordListings, deleteRoom } = useData();
  const { district } = useLocationContext();

  const activeCount = landlordListings.filter((room) => room.availability !== false).length;
  const totalViews = landlordListings.reduce((sum, room) => sum + Number(room.viewCount || 0), 0);

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <FadeIn>
          <PageHeader
            eyebrow="LANDLORD DASHBOARD"
            title="Your listings"
            subtitle={`Manage availability, pricing, and inquiries across ${district}.`}
            action={
              <PremiumButton icon="plus" compact onPress={() => navigation.navigate('ListingForm')}>
                Add listing
              </PremiumButton>
            }
          />
        </FadeIn>

        <FadeIn delay={60} style={styles.stats}>
          <GlassCard style={styles.statCard}>
            <MaterialCommunityIcons name="home-city" size={22} color={colors.primaryAccent} />
            <Text style={styles.statValue}>{landlordListings.length}</Text>
            <Text style={styles.statLabel}>Total listings</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <MaterialCommunityIcons name="check-decagram" size={22} color={colors.success} />
            <Text style={styles.statValue}>{activeCount}</Text>
            <Text style={styles.statLabel}>Available now</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <MaterialCommunityIcons name="chart-line" size={22} color={colors.secondaryAccent} />
            <Text style={styles.statValue}>{totalViews}</Text>
            <Text style={styles.statLabel}>Total views</Text>
          </GlassCard>
        </FadeIn>

        <FadeIn delay={120}>
          <SectionHeader eyebrow="Portfolio" title="Active accommodation" />
          <GlassCard style={styles.panel}>
            {landlordListings.length ? (
              landlordListings.map((room) => (
                <ListingRow
                  key={room.id}
                  room={room}
                  onPress={() => navigation.navigate('RoomDetails', { room })}
                  onEdit={() => navigation.navigate('ListingForm', { room })}
                />
              ))
            ) : (
              <EmptyState
                icon="home-plus-outline"
                title="No listings yet"
                subtitle="Create your first room listing with photos, amenities, and availability."
                actionLabel="Create listing"
                onAction={() => navigation.navigate('ListingForm')}
              />
            )}
          </GlassCard>
        </FadeIn>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.screen, paddingBottom: 120, gap: spacing.md },
  stats: { flexDirection: 'row', gap: spacing.sm },
  statCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radii.lg,
    gap: 6,
    ...shadows.soft
  },
  statValue: { color: colors.text, fontSize: 24, fontWeight: '900' },
  statLabel: { color: colors.secondaryText, fontSize: 12, fontWeight: '600' },
  panel: { padding: spacing.sm, borderRadius: radii.lg, ...shadows.soft },
  listingRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    alignItems: 'center'
  },
  listingImage: { width: 84, height: 84, borderRadius: radii.md },
  listingBody: { flex: 1, gap: 4 },
  listingTitle: { color: colors.text, fontWeight: '800', fontSize: 16 },
  listingMeta: { color: colors.secondaryText, fontSize: 13 },
  listingPrice: { color: colors.primaryAccent, fontWeight: '800', fontSize: 15 },
  listingStats: { flexDirection: 'row', gap: spacing.xs, marginTop: 4, flexWrap: 'wrap' }
});
