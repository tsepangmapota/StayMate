import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FadeIn, GlassCard, PageHeader, SectionHeader, StatTile } from '../../components/Premium';
import { useData } from '../../context/DataContext';
import { useLocationContext } from '../../context/LocationContext';
import { colors, radii, shadows, spacing } from '../../design/theme';
import { currency } from '../../utils/location';

export default function LandlordAnalyticsScreen() {
  const { landlordListings, messages, favorites } = useData();
  const { district } = useLocationContext();

  const analytics = useMemo(() => {
    const totalViews = landlordListings.reduce((sum, room) => sum + Number(room.viewCount || 0), 0);
    const totalLikes = landlordListings.reduce((sum, room) => sum + Number(room.likeCount || 0), 0);
    const avgPrice = landlordListings.length
      ? Math.round(landlordListings.reduce((sum, room) => sum + Number(room.price || 0), 0) / landlordListings.length)
      : 0;
    const inquiries = messages.filter((message) =>
      landlordListings.some((room) => message.threadId === room.id)
    ).length;
    const saves = favorites.filter(
      (item) => item.type === 'accommodation' && landlordListings.some((room) => room.id === item.targetId)
    ).length;

    return { totalViews, totalLikes, avgPrice, inquiries, saves };
  }, [landlordListings, messages, favorites]);

  const topListings = useMemo(
    () => [...landlordListings].sort((a, b) => Number(b.viewCount || 0) - Number(a.viewCount || 0)).slice(0, 5),
    [landlordListings]
  );

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <FadeIn>
        <PageHeader
          eyebrow="ANALYTICS"
          title="Listing performance"
          subtitle={`Track views, saves, and inquiries in ${district}.`}
        />
      </FadeIn>

      <FadeIn delay={80} style={styles.stats}>
        <StatTile icon="eye-outline" value={analytics.totalViews} label="Total views" detail="All listings" />
        <StatTile icon="heart-outline" value={analytics.saves} label="Saves" detail="Student shortlist" />
        <StatTile icon="message-text-outline" value={analytics.inquiries} label="Inquiries" detail="Chat threads" />
      </FadeIn>

      <FadeIn delay={140} style={styles.stats}>
        <StatTile icon="thumb-up-outline" value={analytics.totalLikes} label="Likes" detail="Engagement" />
        <StatTile icon="cash" value={analytics.avgPrice ? currency(analytics.avgPrice) : '—'} label="Avg. price" detail="Portfolio" />
        <StatTile icon="home-city-outline" value={landlordListings.length} label="Listings" detail="Active portfolio" />
      </FadeIn>

      <FadeIn delay={200}>
        <SectionHeader eyebrow="Top performers" title="Most viewed listings" />
        <GlassCard style={styles.panel}>
          {topListings.length ? topListings.map((room, index) => (
            <View key={room.id} style={styles.row}>
              <View style={styles.rank}>
                <Text style={styles.rankText}>{index + 1}</Text>
              </View>
              <View style={styles.rowBody}>
                <Text numberOfLines={1} style={styles.rowTitle}>{room.title}</Text>
                <Text style={styles.rowMeta}>{room.area}, {room.district}</Text>
              </View>
              <View style={styles.metric}>
                <MaterialCommunityIcons name="eye-outline" size={16} color={colors.secondaryAccent} />
                <Text style={styles.metricText}>{room.viewCount || 0}</Text>
              </View>
            </View>
          )) : (
            <Text style={styles.empty}>Publish listings to start collecting analytics.</Text>
          )}
        </GlassCard>
      </FadeIn>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.screen, paddingBottom: 120, gap: spacing.md },
  stats: { flexDirection: 'row', gap: spacing.sm },
  panel: { padding: spacing.md, borderRadius: radii.lg, gap: spacing.sm, ...shadows.soft },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  rank: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  rankText: { color: colors.secondaryAccent, fontWeight: '800' },
  rowBody: { flex: 1 },
  rowTitle: { color: colors.text, fontWeight: '800', fontSize: 15 },
  rowMeta: { color: colors.secondaryText, fontSize: 13, marginTop: 2 },
  metric: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metricText: { color: colors.text, fontWeight: '700' },
  empty: { color: colors.secondaryText, textAlign: 'center', paddingVertical: spacing.lg }
});
