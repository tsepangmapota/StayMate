import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { HelperText, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppInput from '../components/AppInput';
import { FadeIn, GlassCard, PremiumButton } from '../components/Premium';
import { useAuth } from '../context/AuthContext';
import { colors, radii } from '../design/theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError('');
    setLoading(true);
    try { await login(email, password); }
    catch (e) { setError(e.response?.data?.message || e.message); }
    finally { setLoading(false); }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
      <View style={styles.backdropGlow} />
      <FadeIn style={styles.brand}>
        <View style={styles.logo}><MaterialCommunityIcons name="home-lightning-bolt" size={30} color={colors.text} /></View>
        <Text style={styles.title}>StayMate</Text>
        <Text style={styles.subtitle}>Premium student living, matched with intelligence.</Text>
      </FadeIn>
      <FadeIn delay={120}>
        <GlassCard style={styles.panel}>
          <Text style={styles.panelTitle}>Welcome back</Text>
          <Text style={styles.panelCopy}>Enter your secure StayMate profile.</Text>
          <AppInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          <AppInput label="Password" value={password} onChangeText={setPassword} secureTextEntry />
          {error ? <HelperText type="error" style={styles.error}>{error}</HelperText> : null}
          <PremiumButton loading={loading} icon="arrow-right" onPress={submit}>Login</PremiumButton>
          <Text style={styles.link} onPress={() => navigation.navigate('Register')}>Create a new account</Text>
          <Text style={styles.subLink} onPress={() => navigation.navigate('ForgotPassword')}>Forgot password?</Text>
        </GlassCard>
      </FadeIn>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', padding: 22, backgroundColor: colors.background },
  backdropGlow: { position: 'absolute', left: 0, right: 0, top: 0, height: 260, backgroundColor: colors.indigoSoft, opacity: 0.85 },
  brand: { marginBottom: 26 },
  logo: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryAccent, marginBottom: 16 },
  title: { color: colors.text, fontSize: 46, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 16, lineHeight: 23, maxWidth: 310, marginTop: 6 },
  panel: { padding: 18, borderRadius: radii.xl },
  panelTitle: { color: colors.text, fontSize: 24, fontWeight: '900' },
  panelCopy: { color: colors.muted, marginTop: 4, marginBottom: 16 },
  error: { color: colors.danger },
  link: { color: colors.text, textAlign: 'center', fontWeight: '800', marginTop: 18 },
  subLink: { color: colors.muted, textAlign: 'center', marginTop: 10 }
});
