import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';
import { colors, glass, radii, shadows, spacing, type } from '../design/theme';

export function Screen({ children, style }) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

export function PremiumScrollScreen({ children, contentStyle, style, ...props }) {
  return (
    <ScrollView
      style={[styles.screen, style]}
      contentContainerStyle={[styles.scrollContent, contentStyle]}
      showsVerticalScrollIndicator={false}
      {...props}
    >
      {children}
    </ScrollView>
  );
}

export function FadeIn({ children, delay = 0, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 420, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 420, delay, useNativeDriver: true })
    ]).start();
  }, [delay, opacity, translateY]);

  return <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

export function GlassCard({ children, style, ...props }) {
  return <View style={[styles.glass, style]} {...props}>{children}</View>;
}

export function HeroPanel({ eyebrow, title, subtitle, action, children, style }) {
  return (
    <GlassCard style={[styles.heroPanel, style]}>
      <View style={styles.heroGlow} />
      <PageHeader eyebrow={eyebrow} title={title} subtitle={subtitle} action={action} style={styles.heroHeader} />
      {children}
    </GlassCard>
  );
}

export function PageHeader({ eyebrow, title, subtitle, action, style }) {
  return (
    <View style={[styles.pageHeader, style]}>
      <View style={styles.pageHeaderCopy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.pageTitle}>{title}</Text>
        {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

export function Pill({ icon, label, value, style }) {
  return (
    <View style={[styles.pill, style]}>
      {icon ? <MaterialCommunityIcons name={icon} size={15} color={colors.blue} /> : null}
      <Text style={styles.pillText}>{label || value}</Text>
    </View>
  );
}

export function VerificationBadge({ label = 'Verified', icon = 'shield-check', style }) {
  return (
    <View style={[styles.verifyBadge, style]}>
      <MaterialCommunityIcons name={icon} size={14} color={colors.blue} />
      <Text style={styles.verifyText}>{label}</Text>
    </View>
  );
}

export function SectionHeader({ eyebrow, title, action }) {
  return (
    <View style={styles.sectionHeader}>
      <View>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {action}
    </View>
  );
}

export function IconCircle({ icon, onPress, active, size = 42 }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.iconCircle, { width: size, height: size, opacity: pressed ? 0.72 : 1 }, active && styles.iconActive]}>
      <MaterialCommunityIcons name={icon} size={20} color={active ? colors.text : colors.text} />
    </Pressable>
  );
}

export function QuickMetric({ icon, value, label, style }) {
  return (
    <View style={[styles.quickMetric, style]}>
      <View style={styles.quickMetricIcon}>
        <MaterialCommunityIcons name={icon} size={17} color={colors.blue} />
      </View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={styles.quickMetricValue}>{value}</Text>
        <Text numberOfLines={1} style={styles.quickMetricLabel}>{label}</Text>
      </View>
    </View>
  );
}

export function PremiumButton({ children, icon, onPress, style, loading }) {
  return (
    <Pressable disabled={loading} onPress={onPress} style={({ pressed }) => [styles.button, style, pressed && { transform: [{ scale: 0.98 }] }]}>
      {icon ? <MaterialCommunityIcons name={icon} size={18} color={colors.text} /> : null}
      <Text style={styles.buttonText}>{loading ? 'Working...' : children}</Text>
    </Pressable>
  );
}

export function PremiumSearchBar({ placeholder, value, onChangeText, onPress, onVoicePress, onFilterPress, style }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.searchBar, style, pressed && { transform: [{ scale: 0.99 }] }]}>
      <View style={styles.searchGlyph}><MaterialCommunityIcons name="magnify" size={21} color={colors.blue} /></View>
      <Text style={styles.searchText}>{value || placeholder}</Text>
      {onVoicePress ? <IconCircle icon="microphone-outline" size={36} onPress={onVoicePress} /> : null}
      {onFilterPress ? <IconCircle icon="tune-variant" size={36} onPress={onFilterPress} /> : null}
    </Pressable>
  );
}

export function SegmentedControl({ value, onChange, options, style }) {
  const slide = useRef(new Animated.Value(Math.max(0, options.findIndex((option) => option.value === value)))).current;
  const [width, setWidth] = useState(0);

  useEffect(() => {
    Animated.spring(slide, {
      toValue: Math.max(0, options.findIndex((option) => option.value === value)),
      damping: 18,
      stiffness: 170,
      mass: 0.7,
      useNativeDriver: true
    }).start();
  }, [options, slide, value]);

  const indicatorWidth = width ? (width - 10 - ((options.length - 1) * 5)) / options.length : 0;

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={[styles.segmented, style]}>
      {indicatorWidth ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.segmentIndicator,
            {
              width: indicatorWidth,
              transform: [{ translateX: slide.interpolate({ inputRange: options.map((_, index) => index), outputRange: options.map((_, index) => 5 + index * (indicatorWidth + 5)) }) }]
            }
          ]}
        />
      ) : null}
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable key={option.value} onPress={() => onChange(option.value)} style={[styles.segment, active && styles.segmentActive]}>
            {option.icon ? <MaterialCommunityIcons name={option.icon} size={17} color={active ? colors.text : colors.soft} /> : null}
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function StatTile({ icon, value, label, detail, style }) {
  return (
    <GlassCard style={[styles.statTile, style]}>
      <View style={styles.statTileIcon}><MaterialCommunityIcons name={icon} size={19} color={colors.blue} /></View>
      <Text style={styles.statTileValue}>{value}</Text>
      <Text style={styles.statTileLabel}>{label}</Text>
      {detail ? <Text numberOfLines={1} style={styles.statTileDetail}>{detail}</Text> : null}
    </GlassCard>
  );
}

export function PremiumListItem({ icon, title, subtitle, actionIcon = 'chevron-right', onPress, tone, style }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.listItem, style, pressed && { transform: [{ scale: 0.99 }] }]}>
      <View style={[styles.listIcon, tone === 'danger' && styles.listIconDanger]}>
        <MaterialCommunityIcons name={icon} size={21} color={tone === 'danger' ? colors.danger : colors.blue} />
      </View>
      <View style={styles.listCopy}>
        <Text style={styles.listTitle}>{title}</Text>
        {subtitle ? <Text numberOfLines={1} style={styles.listSubtitle}>{subtitle}</Text> : null}
      </View>
      <MaterialCommunityIcons name={actionIcon} size={22} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ink
  },
  scrollContent: {
    padding: spacing.screen,
    paddingBottom: 118
  },
  glass: {
    backgroundColor: glass.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.lg,
    ...shadows.deep
  },
  heroPanel: {
    padding: 16,
    overflow: 'hidden',
    marginBottom: 18
  },
  heroGlow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    right: -120,
    top: -120,
    backgroundColor: colors.indigoSoft
  },
  heroHeader: {
    marginBottom: 0
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 14,
    marginBottom: 18
  },
  pageHeaderCopy: {
    flex: 1
  },
  pageTitle: {
    color: colors.text,
    ...type.hero
  },
  pageSubtitle: {
    color: colors.muted,
    ...type.body,
    marginTop: 6
  },
  pill: {
    minHeight: 34,
    borderRadius: 999,
    paddingHorizontal: 12,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    backgroundColor: colors.coralSoft,
    borderWidth: 1,
    borderColor: colors.line
  },
  pillText: {
    color: colors.soft,
    fontSize: 12,
    fontWeight: '700'
  },
  verifyBadge: {
    minHeight: 28,
    borderRadius: 999,
    paddingHorizontal: 9,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
    backgroundColor: colors.blueSoft,
    borderWidth: 1,
    borderColor: colors.line
  },
  verifyText: {
    color: colors.soft,
    fontSize: 11,
    fontWeight: '900'
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  eyebrow: {
    color: colors.blue,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0,
    textTransform: 'uppercase'
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: 0
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: colors.blueSoft,
    borderWidth: 1,
    borderColor: colors.line
  },
  iconActive: {
    backgroundColor: colors.primaryAccent,
    borderColor: colors.primaryAccent
  },
  button: {
    minHeight: 52,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    backgroundColor: colors.primaryAccent,
    ...shadows.glow
  },
  buttonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900'
  },
  quickMetric: {
    minHeight: 58,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    backgroundColor: glass.subtle,
    borderWidth: 1,
    borderColor: colors.line
  },
  quickMetricIcon: {
    width: 34,
    height: 34,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coralSoft
  },
  quickMetricValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900'
  },
  quickMetricLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2
  },
  searchBar: {
    minHeight: 62,
    borderRadius: 24,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(23,38,64,0.9)',
    borderWidth: 1,
    borderColor: colors.lineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    ...shadows.glow
  },
  searchGlyph: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: colors.coralSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  searchText: {
    flex: 1,
    color: colors.soft,
    fontWeight: '800',
    fontSize: 13
  },
  segmented: {
    minHeight: 52,
    borderRadius: 20,
    padding: 5,
    flexDirection: 'row',
    gap: 5,
    backgroundColor: colors.secondaryBackground,
    borderWidth: 1,
    borderColor: colors.line
  },
  segment: {
    flex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 7,
    zIndex: 2
  },
  segmentIndicator: {
    position: 'absolute',
    top: 5,
    bottom: 5,
    left: 0,
    borderRadius: 16,
    backgroundColor: colors.secondaryAccent,
    ...shadows.glow
  },
  segmentActive: {
  },
  segmentText: {
    color: colors.soft,
    fontWeight: '900'
  },
  segmentTextActive: {
    color: colors.text
  },
  statTile: {
    flex: 1,
    minHeight: 126,
    padding: 13
  },
  statTileIcon: {
    width: 36,
    height: 36,
    borderRadius: 14,
    backgroundColor: colors.coralSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  statTileValue: {
    color: colors.text,
    fontSize: 23,
    fontWeight: '900',
    marginTop: 10
  },
  statTileLabel: {
    color: colors.soft,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '800'
  },
  statTileDetail: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: '900',
    marginTop: 8
  },
  listItem: {
    minHeight: 68,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.highlight,
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: 10
  },
  listIcon: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coralSoft
  },
  listIconDanger: {
    backgroundColor: 'rgba(239,68,68,0.14)'
  },
  listCopy: {
    flex: 1
  },
  listTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900'
  },
  listSubtitle: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3
  }
});
