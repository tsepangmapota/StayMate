import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, onSnapshot } from 'firebase/firestore';
import EmptyState from '../../components/EmptyState';
import { FadeIn, GlassCard, PageHeader, Pill } from '../../components/Premium';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { firestore } from '../../config/firebase';
import { colors, radii, shadows, spacing } from '../../design/theme';

function isUserOnline(lastSeen) {
  if (!lastSeen) return false;
  const millis = typeof lastSeen?.toMillis === 'function' ? lastSeen.toMillis() : Number(lastSeen);
  return Date.now() - millis < 120000;
}

function ThreadRow({ thread, presence, onPress, listingTitle }) {
  const online = presence?.online || isUserOnline(presence?.lastSeen);
  const time = thread.lastMessageAt
    ? new Date(thread.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.thread, pressed && styles.threadPressed]}>
      <View style={styles.avatarWrap}>
        {presence?.photoURL ? (
          <Image source={{ uri: presence.photoURL }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarInitial}>{(thread.recipientName || 'S').slice(0, 1)}</Text>
          </View>
        )}
        {online ? <View style={styles.onlineDot} /> : null}
      </View>
      <View style={styles.threadBody}>
        <View style={styles.threadTop}>
          <Text numberOfLines={1} style={styles.threadName}>{thread.recipientName}</Text>
          <Text style={styles.threadTime}>{time}</Text>
        </View>
        {listingTitle ? (
          <Text numberOfLines={1} style={styles.listingRef}>{listingTitle}</Text>
        ) : null}
        <Text numberOfLines={1} style={styles.threadPreview}>
          {thread.imageUrl ? 'Photo' : thread.lastMessage || 'Start a conversation'}
        </Text>
      </View>
      {thread.unreadCount > 0 ? (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{thread.unreadCount}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export default function LandlordMessagesScreen({ navigation }) {
  const { user } = useAuth();
  const { conversationThreads, landlordListings, messages } = useData();
  const [presenceMap, setPresenceMap] = useState({});

  const recipientIds = useMemo(
    () => Array.from(new Set(conversationThreads.map((thread) => thread.recipientId).filter(Boolean))),
    [conversationThreads]
  );

  useEffect(() => {
    if (!recipientIds.length) return undefined;
    const listeners = recipientIds.map((recipientId) =>
      onSnapshot(doc(firestore, 'users', recipientId), (snapshot) => {
        if (!snapshot.exists()) return;
        setPresenceMap((current) => ({
          ...current,
          [recipientId]: snapshot.data()
        }));
      }, () => {})
    );
    return () => listeners.forEach((unsub) => unsub());
  }, [recipientIds.join('|')]);

  // Get listing title for each thread based on threadId matching listing ID
  const getListingTitle = (threadId) => {
    const listing = landlordListings.find((listing) => listing.id === threadId);
    return listing?.title || '';
  };

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <FadeIn>
          <PageHeader
            eyebrow="LANDLORD INBOX"
            title="Student inquiries"
            subtitle="Chat with students interested in your properties."
          />
          <View style={styles.metaRow}>
            <Pill icon="message-text-outline" label={`${conversationThreads.length} conversations`} />
            <Pill icon="home-city-outline" label={`${landlordListings.length} listings`} />
          </View>
        </FadeIn>

        <FadeIn delay={80}>
          <GlassCard style={styles.panel}>
            {conversationThreads.length ? (
              conversationThreads.map((thread) => (
                <ThreadRow
                  key={thread.threadId}
                  thread={thread}
                  presence={presenceMap[thread.recipientId]}
                  listingTitle={getListingTitle(thread.threadId)}
                  onPress={() =>
                    navigation.navigate('Chat', {
                      recipientId: thread.recipientId,
                      profile: { userName: thread.recipientName, id: thread.recipientId }
                    })
                  }
                />
              ))
            ) : (
              <EmptyState
                icon="message-outline"
                title="No inquiries yet"
                subtitle="Students who message you about your listings will appear here."
              />
            )}
          </GlassCard>
        </FadeIn>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.screen, paddingBottom: 120, gap: spacing.md },
  metaRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  panel: { padding: spacing.sm, borderRadius: radii.lg, ...shadows.soft },
  thread: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line
  },
  threadPressed: { backgroundColor: colors.secondaryBackground, borderRadius: radii.md },
  avatarWrap: { position: 'relative' },
  avatar: { width: 52, height: 52, borderRadius: 18 },
  avatarFallback: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: colors.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarInitial: { color: colors.secondaryAccent, fontWeight: '800', fontSize: 18 },
  onlineDot: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.card
  },
  threadBody: { flex: 1 },
  threadTop: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  threadName: { color: colors.text, fontWeight: '800', fontSize: 16, flex: 1 },
  threadTime: { color: colors.secondaryText, fontSize: 12 },
  listingRef: { color: colors.primaryAccent, fontSize: 12, fontWeight: '600', marginTop: 2 },
  threadPreview: { color: colors.secondaryText, marginTop: 4, fontSize: 14 },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primaryAccent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6
  },
  unreadText: { color: '#FFFFFF', fontWeight: '800', fontSize: 11 }
});
