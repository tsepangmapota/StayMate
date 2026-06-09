import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FadeIn, GlassCard, HeroPanel, SectionHeader } from '../components/Premium';
import { useData } from '../context/DataContext';
import { colors, radii, spacing } from '../design/theme';

const iconByType = {
  match: 'account-heart',
  nearby: 'map-marker-radius',
  message: 'message-text',
  listing: 'home-check',
  profile: 'badge-account'
};

export default function NotificationsScreen() {
  const { notifications, markNotificationRead } = useData();
  const unread = notifications.filter((item) => !item.read).length;
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <FadeIn>
        <HeroPanel eyebrow="NOTIFICATIONS" title="Fresh StayMate signals" subtitle={`${unread} unread updates across matches, messages, nearby rooms, and listing activity.`} />
      </FadeIn>
      <FadeIn delay={90}>
        <SectionHeader eyebrow="Signal Center" title="Today" />
        {notifications.map((item) => (
          <Pressable key={item.id} onPress={() => markNotificationRead(item.id)}>
            <GlassCard style={[styles.item, !item.read && styles.unread]}>
              <View style={[styles.icon, !item.read && styles.iconUnread]}>
                <MaterialCommunityIcons name={iconByType[item.type] || 'bell'} size={22} color={!item.read ? colors.ink : colors.blue} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemBody}>{item.body}</Text>
              </View>
              {!item.read ? <View style={styles.dot} /> : <MaterialCommunityIcons name="check-circle-outline" size={20} color={colors.muted} />}
            </GlassCard>
          </Pressable>
        ))}
      </FadeIn>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  content: { padding: spacing.screen, paddingBottom: 110 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 12, borderRadius: radii.lg },
  unread: { borderColor: colors.blue, backgroundColor: 'rgba(19,199,163,0.16)' },
  icon: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
  iconUnread: { backgroundColor: colors.cyan },
  itemTitle: { color: colors.text, fontWeight: '900' },
  itemBody: { color: colors.muted, marginTop: 3, lineHeight: 19 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.blue }
});
