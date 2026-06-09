import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Avatar, Button, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppInput from '../components/AppInput';
import { FadeIn, GlassCard, PageHeader, PremiumButton, PremiumListItem, SectionHeader, StatTile } from '../components/Premium';
import { useAuth } from '../context/AuthContext';
import { uploadImageAsync } from '../services/storage';
import { colors, radii, spacing } from '../design/theme';

export default function ProfileScreen({ navigation }) {
  const { user, logout, updateUserProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [area, setArea] = useState(user?.area || '');
  const [district, setDistrict] = useState(user?.district || '');
  const [saving, setSaving] = useState(false);

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.75 });
    if (result.canceled) return;
    setSaving(true);
    const url = await uploadImageAsync(result.assets[0].uri, 'profiles/' + user.id + '.jpg');
    await updateUserProfile({ photoURL: url });
    setSaving(false);
  }

  async function save() {
    setSaving(true);
    await updateUserProfile({ name, area, district });
    setSaving(false);
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <FadeIn>
        <GlassCard style={styles.header}>
          <View style={styles.headerGlow} />
          <PageHeader eyebrow="PROFILE" title="Your StayMate identity" subtitle={user?.role === 'landlord' ? 'Verified landlord portfolio and listing controls.' : 'Student living profile, matches, saves, and verification.'} action={<Button icon="cog" textColor={colors.text} onPress={() => navigation.navigate('Settings')}>Settings</Button>} />
          <View style={styles.profileRow}>
            {user?.photoURL ? <Image source={{ uri: user.photoURL }} style={styles.avatar} /> : <Avatar.Text label={(user?.name || 'S').slice(0, 1)} size={96} style={styles.avatarFallback} color={colors.text} />}
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{user?.name || 'StayMate member'}</Text>
              <Text style={styles.role}>{user?.role === 'landlord' ? 'Landlord portfolio' : 'Student living profile'}</Text>
              <View style={styles.badges}>
                <View style={styles.badge}><MaterialCommunityIcons name="shield-check" size={14} color={colors.primaryAccent} /><Text style={styles.badgeText}>Verified</Text></View>
                <View style={styles.badge}><MaterialCommunityIcons name="map-marker" size={14} color={colors.primaryAccent} /><Text style={styles.badgeText}>{district || 'Maseru'}</Text></View>
              </View>
            </View>
          </View>
          <View style={styles.headerActions}>
            <Button icon="camera" textColor={colors.text} onPress={pickPhoto}>Upload photo</Button>
            <Button icon="logout" mode="contained-tonal" buttonColor="rgba(239,68,68,0.16)" textColor={colors.danger} onPress={logout}>Logout</Button>
          </View>
        </GlassCard>
      </FadeIn>

      <FadeIn delay={100} style={styles.stats}>
        <StatTile icon="eye-outline" value="12" label="Profile Views" detail="This week" />
        <StatTile icon="heart" value="4" label="Saved Homes" detail="Shortlist ready" />
        <StatTile icon="account-heart" value="92%" label="Match Quality" detail="Strong signal" />
      </FadeIn>

      <FadeIn delay={150}>
        <SectionHeader eyebrow="Personal Details" title="Profile tuning" />
        <GlassCard style={styles.form}>
          <AppInput label="Name" value={name} onChangeText={setName} />
          <AppInput label="District" value={district} onChangeText={setDistrict} />
          <AppInput label="Area" value={area} onChangeText={setArea} />
          <PremiumButton icon="content-save" loading={saving} onPress={save}>Save profile</PremiumButton>
        </GlassCard>
      </FadeIn>

      <FadeIn delay={210}>
        <SectionHeader eyebrow="Account" title="Premium controls" />
        <PremiumListItem icon="heart-multiple" title="Saved properties" subtitle="Compare your shortlist" onPress={() => navigation.navigate('Favorites')} />
        <PremiumListItem icon="bookmark-multiple" title="Saved posts" subtitle="Community posts restored across devices" onPress={() => navigation.navigate('SavedPosts')} />
        <PremiumListItem icon="star-check" title="Reviews" subtitle="Verified reputation signals" />
        <PremiumListItem icon="cog-outline" title="Settings" subtitle="Privacy, notifications, app preferences" onPress={() => navigation.navigate('Settings')} />
        <PremiumListItem icon="logout" title="Logout" subtitle="End this StayMate session" tone="danger" onPress={logout} />
      </FadeIn>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  content: { padding: spacing.screen, paddingBottom: 108 },
  header: { padding: 18, borderRadius: radii.xl, overflow: 'hidden' },
  headerGlow: { position: 'absolute', width: 220, height: 220, borderRadius: 110, right: -90, top: -90, backgroundColor: colors.indigoSoft },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 96, height: 96, borderRadius: 30 },
  avatarFallback: { backgroundColor: colors.coralSoft, borderWidth: 1, borderColor: colors.lineStrong },
  name: { color: colors.text, fontSize: 25, fontWeight: '900' },
  role: { color: colors.muted, marginTop: 4, fontWeight: '700' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 10 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 999, paddingHorizontal: 9, minHeight: 26, backgroundColor: 'rgba(19,199,163,0.12)' },
  badgeText: { color: colors.soft, fontSize: 11, fontWeight: '900' },
  headerActions: { flexDirection: 'row', gap: 8, marginTop: 16 },
  stats: { flexDirection: 'row', gap: 10, marginVertical: 18 },
  form: { padding: 16, marginBottom: 22 }
});
