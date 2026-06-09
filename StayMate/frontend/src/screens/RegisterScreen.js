import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { HelperText } from 'react-native-paper';
import AppInput from '../components/AppInput';
import { FadeIn, GlassCard, HeroPanel, PremiumButton, SegmentedControl } from '../components/Premium';
import { useAuth } from '../context/AuthContext';
import { colors, radii, spacing } from '../design/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', district: 'Maseru', area: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit() {
    setError('');
    setLoading(true);
    try { await register(form); }
    catch (e) { setError(e.response?.data?.message || e.message); }
    finally { setLoading(false); }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <FadeIn>
        <HeroPanel eyebrow="JOIN STAYMATE" title="Create your living profile" subtitle="A polished account for rooms, matches, saved homes, and location-aware discovery." />
      </FadeIn>
      <FadeIn delay={100}>
        <GlassCard style={styles.panel}>
          <AppInput label="Full name" value={form.name} onChangeText={(v) => set('name', v)} />
          <AppInput label="Email" value={form.email} onChangeText={(v) => set('email', v)} autoCapitalize="none" keyboardType="email-address" />
          <AppInput label="Password" value={form.password} onChangeText={(v) => set('password', v)} secureTextEntry />
          <SegmentedControl value={form.role} onChange={(v) => set('role', v)} style={styles.segmentWrap} options={[{ value: 'student', label: 'Student', icon: 'school-outline' }, { value: 'landlord', label: 'Landlord', icon: 'home-account' }]} />
          <AppInput label="District" value={form.district} onChangeText={(v) => set('district', v)} />
          <AppInput label="Area" value={form.area} onChangeText={(v) => set('area', v)} />
          {error ? <HelperText type="error" style={styles.error}>{error}</HelperText> : null}
          <PremiumButton loading={loading} icon="account-plus" onPress={submit}>Create account</PremiumButton>
        </GlassCard>
      </FadeIn>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  content: { padding: spacing.screen, paddingBottom: 40 },
  panel: { padding: 16, borderRadius: radii.xl },
  segmentWrap: { marginBottom: 12 },
  error: { color: colors.danger }
});
