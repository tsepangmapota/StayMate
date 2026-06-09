import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TextInput } from 'react-native-paper';
import { colors, radii } from '../design/theme';

export default function AppInput({ label, style, contentStyle, outlineStyle, ...props }) {
  const isMultiline = Boolean(props.multiline);

  return (
    <View style={[styles.field, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        mode="outlined"
        outlineStyle={[styles.outline, outlineStyle]}
        textColor={colors.text}
        placeholderTextColor={colors.muted}
        activeOutlineColor={colors.primaryAccent}
        outlineColor={colors.line}
        style={[styles.input, isMultiline && styles.multilineInput]}
        contentStyle={[styles.content, isMultiline && styles.multilineContent, contentStyle]}
        theme={{ colors: { onSurfaceVariant: colors.muted } }}
        accessibilityLabel={props.accessibilityLabel || label}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 14
  },
  label: {
    color: colors.soft,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 16,
    marginBottom: 6
  },
  input: {
    minHeight: 48,
    backgroundColor: colors.card
  },
  multilineInput: {
    minHeight: 104
  },
  content: {
    paddingVertical: 10
  },
  multilineContent: {
    minHeight: 96,
    paddingTop: 12,
    textAlignVertical: 'top'
  },
  outline: {
    borderRadius: radii.md,
    borderColor: colors.lineStrong
  }
});
