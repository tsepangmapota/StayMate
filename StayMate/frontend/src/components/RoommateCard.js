import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Avatar, Text } from 'react-native-paper';
import { colors, radii, shadows } from '../design/theme';
import { IconCircle, Pill, VerificationBadge } from './Premium';
import { currency } from '../utils/location';
export default function RoommateCard({ profile, saved, onFavorite, onMessage }) {
  const match = profile.matchScore || 92;
  const tags = [profile.studyHabits || 'Quiet evenings', profile.smokingPreference || 'No smoking', profile.genderPreference || 'Any match'];
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        {profile.photoURL ? <Image source={{ uri: profile.photoURL }} style={styles.avatar} /> : <Avatar.Text label={(profile.userName || 'S').slice(0, 1)} size={58} style={styles.avatarFallback} color={colors.text} />}
        <View style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text numberOfLines={1} style={styles.name}>{profile.userName || 'StayMate student'}</Text>
            <View style={styles.verified}><Text style={styles.verifiedText}>{match}%</Text></View>
          </View>
          <Text style={styles.place}>{profile.preferredArea ? profile.preferredArea + ', ' + profile.preferredDistrict : profile.preferredDistrict}</Text>
          <Text numberOfLines={1} style={styles.bio}>{profile.bio || 'Focused student looking for a clean, calm shared space near campus.'}</Text>
        </View>
      </View>
      <View style={styles.signalRow}>
        <VerificationBadge label="Identity checked" />
        <VerificationBadge icon="account-heart" label="Lifestyle fit" />
      </View>
      <View style={styles.pills}>
        <Pill icon="cash" label={currency(profile.budget || 0)} />
        {tags.slice(0, 3).map((tag) => <Pill key={tag} icon="sparkles" label={tag} />)}
      </View>
      <View style={styles.actions}>
        {onMessage ? <IconCircle icon="message-text-outline" onPress={onMessage} /> : null}
        <IconCircle icon={saved ? 'heart' : 'heart-outline'} active={saved} onPress={onFavorite} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
    padding: 15,
    borderRadius: radii.xl,
    backgroundColor: 'rgba(17,29,49,0.92)',
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.deep
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 20
  },
  avatarFallback: {
    backgroundColor: colors.indigoSoft,
    borderWidth: 1,
    borderColor: colors.lineStrong
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  name: {
    flex: 1,
    color: colors.text,
    fontSize: 17,
    fontWeight: '900'
  },
  verified: {
    minWidth: 48,
    minHeight: 26,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondaryAccent
  },
  verifiedText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '900'
  },
  signalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14
  },
  place: {
    color: colors.muted,
    marginTop: 2
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    paddingRight: 56
  },
  bio: {
    color: colors.soft,
    lineHeight: 19,
    marginTop: 6,
    fontSize: 12,
    fontWeight: '700'
  },
  actions: {
    position: 'absolute',
    right: 14,
    bottom: 14,
    flexDirection: 'row',
    gap: 8
  }
});
