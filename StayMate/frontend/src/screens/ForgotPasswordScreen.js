import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { HelperText, Text } from 'react-native-paper';
import AppInput from '../components/AppInput';
import { GlassCard, PremiumButton } from '../components/Premium';
import { useAuth } from '../context/AuthContext';
import { colors, radii, spacing } from '../design/theme';
export default function ForgotPasswordScreen() { const { forgotPassword } = useAuth(); const [email, setEmail] = useState(''); const [message, setMessage] = useState(''); async function submit() { try { await forgotPassword(email); setMessage('Password reset email sent.'); } catch (e) { setMessage(e.message); } } return <View style={styles.root}><GlassCard style={styles.panel}><Text style={styles.title}>Reset access</Text><Text style={styles.copy}>Enter your Firebase Auth email address.</Text><AppInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />{message ? <HelperText type={message.includes('sent') ? 'info' : 'error'}>{message}</HelperText> : null}<PremiumButton icon="email-fast" onPress={submit}>Send reset link</PremiumButton></GlassCard></View>; }
const styles = StyleSheet.create({ root: { flex: 1, padding: spacing.screen, backgroundColor: colors.background, justifyContent: 'center' }, panel: { padding: 18, borderRadius: radii.xl }, title: { color: colors.text, fontSize: 28, fontWeight: '900' }, copy: { color: colors.muted, marginVertical: 14 } });
