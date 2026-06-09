import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radii } from '../design/theme';
import { PremiumButton } from './Premium';
export default function EmptyState({ title, message, action, onPress }) { return <View style={{ padding: 28, alignItems: 'center', borderRadius: radii.lg, borderWidth: 1, borderColor: colors.lineStrong, backgroundColor: 'rgba(17,29,49,0.9)' }}><MaterialCommunityIcons name="blur" size={32} color={colors.primaryAccent} /><Text variant="titleMedium" style={{ color: colors.text, marginTop: 10, fontWeight: '800' }}>{title}</Text><Text style={{ textAlign: 'center', color: colors.muted, marginVertical: 8, lineHeight: 20 }}>{message}</Text>{action ? <PremiumButton onPress={onPress}>{action}</PremiumButton> : null}</View>; }
