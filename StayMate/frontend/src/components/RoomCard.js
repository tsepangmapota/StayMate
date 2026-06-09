import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, fallbackRoomImage, radii, shadows } from '../design/theme';
import { IconCircle, Pill } from './Premium';
import { currency, formatDistanceKm } from '../utils/location';

export default function RoomCard({ room, saved, onPress, onFavorite, compact }) {
  const image = room.images?.[0] || fallbackRoomImage(room.id || room.title);
  const rating = room.rating || '4.9';
  const distance = room.distanceKm != null
    ? formatDistanceKm(room.distanceKm)
    : room.distance || 'Nearby';
  const available = room.availability === false ? 'Waitlist' : 'Available';

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, compact && styles.compact, pressed && { transform: [{ scale: 0.985 }] }]}>
      <Image source={{ uri: image }} style={styles.image} />
      <View style={styles.scrim} />
      <View style={styles.topRow}>
        <Pill icon="map-marker" label={(room.area || 'Nearby') + ' / ' + distance} />
        <IconCircle icon={saved ? 'heart' : 'heart-outline'} active={saved} onPress={onFavorite} size={40} />
      </View>
      <View style={styles.content}>
        <View style={styles.statusRow}>
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>{available}</Text>
          </View>
          <View style={styles.ratingPill}>
            <MaterialCommunityIcons name="star" size={13} color={colors.gold} />
            <Text style={styles.ratingText}>{rating}</Text>
          </View>
        </View>
        <Text numberOfLines={1} style={styles.title}>{room.title || 'Premium student residence'}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.price}>{currency(room.price || 0)}</Text>
          <Text style={styles.month}> / month</Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="bed-king-outline" size={16} color={colors.soft} />
          <Text numberOfLines={1} style={styles.info}>{room.roomType || 'Room'} - {room.description || 'Curated StayMate listing'}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 248,
    marginBottom: 18,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.deep
  },
  compact: {
    width: 286,
    marginRight: 14
  },
  image: {
    width: '100%',
    height: '100%'
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(7,17,31,0.44)'
  },
  topRow: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  content: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(17,29,49,0.9)',
    borderWidth: 1,
    borderColor: colors.lineStrong
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 9
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 26,
    paddingHorizontal: 9,
    borderRadius: 999,
    backgroundColor: colors.coralSoft
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.success
  },
  statusText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '900'
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 26,
    paddingHorizontal: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(167,243,208,0.2)'
  },
  ratingText: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: '900'
  },
  title: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '900'
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 6
  },
  price: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900'
  },
  month: {
    color: colors.muted,
    fontWeight: '700'
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8
  },
  info: {
    flex: 1,
    color: colors.soft,
    fontSize: 12
  }
});
