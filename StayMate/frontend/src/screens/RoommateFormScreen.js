import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { HelperText, SegmentedButtons, Snackbar } from 'react-native-paper';
import AppInput from '../components/AppInput';
import { FadeIn, GlassCard, HeroPanel, PremiumButton } from '../components/Premium';
import { useData } from '../context/DataContext';
import { useLocationContext } from '../context/LocationContext';
import { colors, radii, spacing } from '../design/theme';

export default function RoommateFormScreen({ navigation }) {
  const { saveRoommateProfile } = useData();
  const { district, area } = useLocationContext();
  const [form, setForm] = useState({
    budget: '',
    genderPreference: 'Any',
    studyHabits: '',
    smokingPreference: 'No smoking',
    preferredDistrict: district,
    preferredArea: area,
    bio: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  async function submit() {
    console.log('[RoommateFormScreen] Submit called with form:', form);
    setLoading(true);
    setError('');
    setSuccess(false);
    try {
      const profileId = await saveRoommateProfile(form);
      console.log('[RoommateFormScreen] Profile saved successfully:', profileId);
      setSuccess(true);
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (e) {
      console.error('[RoommateFormScreen] Failed to save profile:', e);
      setError(e.message || 'Failed to save roommate profile. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 96 : 0}
    >
      <ScrollView
        style={styles.scroller}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <FadeIn>
          <HeroPanel eyebrow="ROOMMATE PROFILE" title="Tune your living match" subtitle="Budget, habits, location, and lifestyle signals that power premium roommate recommendations." />
        </FadeIn>
        <FadeIn delay={90}>
        <GlassCard style={styles.panel}>
          <AppInput label="Budget" value={form.budget} onChangeText={(value) => set('budget', value)} keyboardType="numeric" />
          <SegmentedButtons
            value={form.genderPreference}
            onValueChange={(value) => set('genderPreference', value)}
            buttons={[{ value: 'Any', label: 'Any' }, { value: 'Female', label: 'Female' }, { value: 'Male', label: 'Male' }]}
            style={styles.segment}
          />
          <AppInput
            label="Study habits"
            value={form.studyHabits}
            onChangeText={(value) => set('studyHabits', value)}
            placeholder="Quiet evenings, group study, early mornings"
          />
          <SegmentedButtons
            value={form.smokingPreference}
            onValueChange={(value) => set('smokingPreference', value)}
            buttons={[{ value: 'No smoking', label: 'No' }, { value: 'Smoking okay', label: 'Okay' }]}
            style={styles.segment}
          />
          <AppInput label="Preferred district" value={form.preferredDistrict} onChangeText={(value) => set('preferredDistrict', value)} />
          <AppInput label="Preferred area" value={form.preferredArea} onChangeText={(value) => set('preferredArea', value)} />
          <AppInput label="Short bio" value={form.bio} onChangeText={(value) => set('bio', value)} multiline />
          {error ? <HelperText type="error">{error}</HelperText> : null}
          <PremiumButton loading={loading} onPress={submit}>Save roommate profile</PremiumButton>
        </GlassCard>
        </FadeIn>
      </ScrollView>
      <Snackbar
        visible={success}
        onDismiss={() => setSuccess(false)}
        duration={1500}
        action={{ label: 'OK', onPress: () => setSuccess(false) }}
      >
        Roommate profile saved successfully!
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.ink
  },
  scroller: {
    flex: 1
  },
  content: {
    padding: spacing.screen,
    paddingBottom: 140
  },
  panel: {
    padding: 16,
    borderRadius: radii.xl
  },
  segment: {
    marginBottom: 14
  }
});
