import React, { useState } from 'react';
import { Switch, View } from 'react-native';
import { Text } from 'react-native-paper';
import { FadeIn, HeroPanel, PremiumListItem, PremiumScrollScreen, SectionHeader } from '../components/Premium';
import { useData } from '../context/DataContext';
import { colors } from '../design/theme';

function ToggleRow({ title, subtitle, value = true, onValueChange }) {
  return (
    <View style={{ minHeight: 68, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 22, backgroundColor: 'rgba(17,29,49,0.92)', borderWidth: 1, borderColor: colors.line, marginBottom: 10 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 15, fontWeight: '900' }}>{title}</Text>
        <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 12, fontWeight: '700', marginTop: 3 }}>{subtitle}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ false: colors.steel, true: colors.coralSoft }} thumbColor={value ? colors.primaryAccent : colors.muted} />
    </View>
  );
}

export default function SettingsScreen() {
  const { preferences, updateUserPreferences } = useData();
  const [smartMatchAlerts, setSmartMatchAlerts] = useState(preferences.smartMatchAlerts ?? true);
  const [nearbyListingRadar, setNearbyListingRadar] = useState(preferences.nearbyListingRadar ?? true);
  const [readReceipts, setReadReceipts] = useState(preferences.readReceipts ?? true);

  async function updatePreference(key, value, setter) {
    setter(value);
    await updateUserPreferences({ [key]: value }).catch(() => {});
  }

  return (
    <PremiumScrollScreen>
      <FadeIn>
        <HeroPanel eyebrow="SETTINGS" title="Your StayMate controls" subtitle="Privacy, notifications, matching signals, and account preferences in one polished place." />
      </FadeIn>
      <FadeIn delay={90}>
        <SectionHeader eyebrow="Preferences" title="Experience" />
        <ToggleRow title="Smart match alerts" subtitle="Notify me about high-fit roommates and rooms." value={smartMatchAlerts} onValueChange={(value) => updatePreference('smartMatchAlerts', value, setSmartMatchAlerts)} />
        <ToggleRow title="Nearby listing radar" subtitle="Use my district to surface fresh accommodation." value={nearbyListingRadar} onValueChange={(value) => updatePreference('nearbyListingRadar', value, setNearbyListingRadar)} />
        <ToggleRow title="Read receipts" subtitle="Show delivery and seen status in messages." value={readReceipts} onValueChange={(value) => updatePreference('readReceipts', value, setReadReceipts)} />
      </FadeIn>
      <FadeIn delay={140}>
        <SectionHeader eyebrow="Account" title="Security and support" />
        <PremiumListItem icon="shield-lock-outline" title="Verification center" subtitle="Manage identity and landlord checks" />
        <PremiumListItem icon="bell-outline" title="Notification routing" subtitle="Messages, matches, community, listings" />
        <PremiumListItem icon="lifebuoy" title="StayMate support" subtitle="Report a listing or contact support" />
        <PremiumListItem icon="file-document-outline" title="Terms and privacy" subtitle="Commercial product standards and policies" />
      </FadeIn>
    </PremiumScrollScreen>
  );
}
