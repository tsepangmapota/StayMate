import React, { useEffect, useMemo, useState } from 'react';
import { ImageBackground, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard, IconCircle, PageHeader, Pill, PremiumButton, SectionHeader, StatTile } from '../components/Premium';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { colors, fallbackRoomImage, radii, spacing } from '../design/theme';
import { currency } from '../utils/location';

export default function RoomDetailsScreen({ route, navigation }) {
  const { room } = route.params;
  const { user } = useAuth();
  const { deleteRoom, toggleFavorite, isFavorite, reviews, addReview, recordRecentlyViewed } = useData();
  const [reviewBody, setReviewBody] = useState('');
  const [rating, setRating] = useState('5');
  const mine = user?.id === room.ownerId;
  const roomReviews = useMemo(() => reviews.filter((review) => review.targetId === room.id), [reviews, room.id]);
  const averageRating = roomReviews.length ? roomReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / roomReviews.length : 4.9;

  useEffect(() => {
    recordRecentlyViewed(room, 'accommodation').catch(() => {});
  }, [room.id]);

  async function remove() {
    await deleteRoom(room.id);
    navigation.goBack();
  }

  async function submitReview() {
    if (!reviewBody.trim()) return;
    await addReview(room.id, Math.min(5, Math.max(1, Number(rating || 5))), reviewBody.trim());
    setReviewBody('');
    setRating('5');
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <ImageBackground source={{ uri: room.images?.[0] || fallbackRoomImage(room.id) }} style={styles.hero} imageStyle={styles.heroImage}>
        <View style={styles.heroShade} />
        <View style={styles.heroTop}>
          <IconCircle icon="arrow-left" onPress={() => navigation.goBack()} />
          <IconCircle icon={isFavorite(room.id, 'accommodation') ? 'heart' : 'heart-outline'} active={isFavorite(room.id, 'accommodation')} onPress={() => toggleFavorite(room.id, 'accommodation')} />
        </View>
        <GlassCard style={styles.heroPanel}>
          <View style={styles.labelRow}>
            <Pill icon="home-check" label={room.availability === false ? 'Waitlist' : 'Available now'} />
            <Pill icon="star" label={`${averageRating.toFixed(1)} Rating`} />
          </View>
          <Text style={styles.title}>{room.title || 'Luxury Student Apartment'}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{currency(room.price)}</Text>
            <Text style={styles.month}>/month</Text>
          </View>
        </GlassCard>
      </ImageBackground>

      <View style={styles.stats}>
        <StatTile icon="map-marker-distance" value="1.8 km" label="From campus" detail={room.area || 'Nearby'} />
        <StatTile icon="shield-check" value="Verified" label="StayMate check" detail="Trusted listing" />
        <StatTile icon="calendar-clock" value="Today" label="Viewing window" detail="Open slot" />
      </View>

      <GlassCard style={styles.panel}>
        <PageHeader eyebrow="PROPERTY DETAILS" title={room.roomType || 'Premium room'} subtitle={`${room.area}, ${room.district}`} />
        <Text style={styles.description}>{room.description || 'Curated StayMate listing with secure access, strong location signal, and a student-friendly setup.'}</Text>
        <View style={styles.featureGrid}>
          {['Fast Wi-Fi', 'Secure access', 'Study friendly', 'Transport nearby'].map((item, index) => (
            <View key={item} style={styles.feature}>
              <MaterialCommunityIcons name={['wifi', 'shield-lock', 'desk', 'bus'][index]} size={18} color={colors.primaryAccent} />
              <Text style={styles.featureText}>{item}</Text>
            </View>
          ))}
        </View>
        <PremiumButton icon={isFavorite(room.id, 'accommodation') ? 'heart' : 'heart-outline'} onPress={() => toggleFavorite(room.id, 'accommodation')}>Save listing</PremiumButton>
        {!mine ? <Button icon="message-text" textColor={colors.primaryAccent} style={styles.secondary} onPress={() => navigation.navigate('Chat', { room })}>Message landlord</Button> : null}
        {mine ? (
          <>
            <Button mode="outlined" textColor={colors.text} style={styles.secondary} onPress={() => navigation.navigate('ListingForm', { room })}>Edit listing</Button>
            <Button textColor={colors.danger} icon="delete" onPress={remove}>Delete listing</Button>
          </>
        ) : null}
      </GlassCard>

      <GlassCard style={styles.reviewPanel}>
        <SectionHeader eyebrow="Reviews" title="Resident signals" action={<Pill icon="star" label={roomReviews.length ? `${averageRating.toFixed(1)} avg` : 'New'} />} />
        {roomReviews.length ? roomReviews.map((review) => (
          <View key={review.id} style={styles.review}>
            <View style={styles.reviewAvatar}><Text style={styles.reviewInitial}>{(review.authorName || 'S').slice(0, 1)}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reviewAuthor}>{review.authorName} - {review.rating} star</Text>
              <Text style={styles.reviewBody}>{review.body}</Text>
            </View>
          </View>
        )) : <Text style={styles.emptyText}>No reviews yet. Be the first to leave a verified signal.</Text>}
        {!mine ? (
          <View style={styles.reviewForm}>
            <TextInput mode="outlined" label="Rating 1-5" value={rating} onChangeText={setRating} keyboardType="numeric" style={styles.ratingInput} textColor={colors.text} outlineColor={colors.line} activeOutlineColor={colors.primaryAccent} />
            <TextInput mode="outlined" label="Write a review" value={reviewBody} onChangeText={setReviewBody} multiline style={styles.reviewInput} textColor={colors.text} outlineColor={colors.line} activeOutlineColor={colors.primaryAccent} />
            <Button mode="contained" buttonColor={colors.primaryAccent} textColor={colors.text} onPress={submitReview}>Publish review</Button>
          </View>
        ) : null}
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  content: { paddingBottom: 38 },
  hero: { minHeight: 520, padding: spacing.screen, justifyContent: 'space-between' },
  heroImage: { borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(7,17,31,0.6)' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroPanel: { padding: 16, borderRadius: radii.xl },
  labelRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  title: { color: colors.text, fontSize: 30, lineHeight: 36, fontWeight: '900' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 5, marginTop: 10 },
  price: { color: colors.primaryAccent, fontSize: 25, fontWeight: '900' },
  month: { color: colors.muted, fontWeight: '800' },
  stats: { flexDirection: 'row', gap: 10, padding: spacing.screen, marginTop: -2 },
  panel: { marginHorizontal: spacing.screen, padding: 16, borderRadius: radii.xl },
  description: { color: colors.soft, lineHeight: 23, marginBottom: 16 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 16 },
  feature: { width: '48%', minHeight: 46, borderRadius: radii.md, backgroundColor: 'rgba(19,199,163,0.16)', borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10 },
  featureText: { color: colors.soft, fontWeight: '800', fontSize: 12 },
  secondary: { marginTop: 12, borderColor: colors.lineStrong, borderRadius: radii.md },
  reviewPanel: { margin: spacing.screen, padding: 16, borderRadius: radii.xl },
  review: { flexDirection: 'row', gap: 10, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.line },
  reviewAvatar: { width: 38, height: 38, borderRadius: 14, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' },
  reviewInitial: { color: colors.text, fontWeight: '900' },
  reviewAuthor: { color: colors.text, fontWeight: '900' },
  reviewBody: { color: colors.muted, marginTop: 4, lineHeight: 20 },
  emptyText: { color: colors.muted, lineHeight: 21 },
  reviewForm: { marginTop: 12, gap: 10 },
  ratingInput: { backgroundColor: colors.charcoal },
  reviewInput: { minHeight: 88, backgroundColor: colors.charcoal }
});
