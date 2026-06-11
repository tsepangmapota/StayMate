import React, { useEffect, useMemo, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Avatar, Text, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, onSnapshot } from 'firebase/firestore';
import { GlassCard, IconCircle, VerificationBadge } from '../components/Premium';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { firestore } from '../config/firebase';
import { uploadImageAsync } from '../services/storage';
import { colors, radii, spacing, shadows } from '../design/theme';

function isUserOnline(lastSeen, online) {
  if (online) return true;
  if (!lastSeen) return false;
  const millis = typeof lastSeen?.toMillis === 'function' ? lastSeen.toMillis() : Number(lastSeen);
  return Date.now() - millis < 120000;
}

export default function ChatScreen({ route, navigation }) {
  const { user } = useAuth();
  const { messages, sendMessage, markMessageRead, recordRecentlyViewed, preferences } = useData();
  const room = route.params?.room;
  const profile = route.params?.profile;

  // recipientId MUST be the other user's uid (student<->landlord).
  // Route params historically varied (room ownerId / profile userId), so harden it.
  const resolvedRecipientId = (() => {
    const raw = route.params?.recipientId ?? room?.ownerId ?? profile?.userId ?? profile?.id;
    if (!raw) return 'support';
    return typeof raw === 'string' ? raw : String(raw);
  })();

  // Deterministic thread id so both sides end up in the same conversation.
  // Compute using the real current user id + resolved recipient uid.
  const canonicalThreadId = (() => {
    const uidA = user?.id;
    const uidB = resolvedRecipientId;
    if (!uidA || !uidB || uidB === 'support') return null;
    const a = String(uidA);
    const b = String(uidB);
    return a < b ? `t_${a}_${b}` : `t_${b}_${a}`;
  })();


  const title = room?.title || profile?.userName || 'StayMate chat';
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [recipientPresence, setRecipientPresence] = useState(null);
  const readReceiptsEnabled = preferences?.readReceipts !== false;
  const recipientOnline = isUserOnline(recipientPresence?.lastSeen, recipientPresence?.online);

  const threadMessages = useMemo(() => {
    if (!canonicalThreadId) return [];

    const canonical = [...messages]
      .filter((message) => message.threadId === canonicalThreadId)
      .sort((a, b) => Number(a.createdAt || 0) - Number(b.createdAt || 0));

    // Fallback: if threadId was stored inconsistently, also try the swapped version.
    if (canonical.length) return canonical;

    const uidA = user?.id;
    const uidB = resolvedRecipientId;
    if (!uidA || !uidB) return canonical;

    const swapped = (() => {
      const a = String(uidB);
      const b = String(uidA);
      const swappedThreadId = a < b ? `t_${a}_${b}` : `t_${b}_${a}`;
      return [...messages]
        .filter((message) => message.threadId === swappedThreadId)
        .sort((x, y) => Number(x.createdAt || 0) - Number(y.createdAt || 0));
    })();

    return swapped;
  }, [messages, canonicalThreadId, resolvedRecipientId, user?.id]);

  useEffect(() => {
    if (profile?.id) recordRecentlyViewed(profile, 'roommate').catch(() => {});
  }, [profile?.id]);

  useEffect(() => {
    if (!resolvedRecipientId || resolvedRecipientId === 'support') return undefined;
    return onSnapshot(doc(firestore, 'users', resolvedRecipientId), (snapshot) => {
      if (snapshot.exists()) setRecipientPresence(snapshot.data());
    }, () => {});
  }, [resolvedRecipientId]);

  useEffect(() => {
    threadMessages.filter((message) => message.senderId !== user?.id && !(message.readBy || []).includes(user?.id)).forEach((message) => {
      markMessageRead(message.id).catch(() => {});
    });
  }, [threadMessages.length, user?.id]);

  async function submit(imageUrl = '') {
    console.log('[ChatScreen] submit called, canonicalThreadId:', canonicalThreadId, 'resolvedRecipientId:', resolvedRecipientId, 'text:', text);
    if (!canonicalThreadId) {
      console.error('[ChatScreen] No canonicalThreadId available');
      return;
    }
    if (!text.trim() && !imageUrl) {
      console.error('[ChatScreen] No text or image to send');
      return;
    }
    if (!resolvedRecipientId || resolvedRecipientId === 'support') {
      console.error('[ChatScreen] Invalid recipientId:', resolvedRecipientId);
      return;
    }
    setSending(true);
    try {
      await sendMessage({ threadId: canonicalThreadId, recipientId: resolvedRecipientId, text: text.trim(), imageUrl });
      setText('');
      console.log('[ChatScreen] Message sent successfully');
    } catch (error) {
      console.error('[ChatScreen] Failed to send message:', error);
      alert(error.message || 'Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  }

  async function attachImage() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
    if (result.canceled) return;
    if (!canonicalThreadId) return;
    setSending(true);
    const url = await uploadImageAsync(result.assets[0].uri, `messages/${canonicalThreadId}-${Date.now()}.jpg`);
    await submit(url);
    setSending(false);
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <GlassCard style={styles.header}>
        <IconCircle icon="arrow-left" onPress={() => navigation.goBack()} />
        <Avatar.Icon size={46} icon="message-text" color={colors.text} style={{ backgroundColor: colors.secondaryAccent }} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={styles.title}>{title}</Text>
          <View style={styles.statusRow}>
            <View style={[styles.onlineDot, !recipientOnline && styles.offlineDot]} />
            <Text style={[styles.status, !recipientOnline && styles.offlineStatus]}>
              {recipientOnline ? 'Online now' : 'Last seen recently'}
              {readReceiptsEnabled ? ' · Read receipts on' : ''}
            </Text>
          </View>
        </View>
        <VerificationBadge label="Secure" />
      </GlassCard>

      <ScrollView contentContainerStyle={styles.messages} showsVerticalScrollIndicator={false}>
        <View style={styles.dayPill}><Text style={styles.dayText}>Today</Text></View>
        {threadMessages.map((message) => {
          const mine = message.senderId === user?.id || (user?.offline && message.senderId === 'local-user');
          return (
            <View key={message.id} style={[styles.bubbleWrap, mine ? styles.mineWrap : styles.theirsWrap]}>
              <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                {message.imageUrl ? <Image source={{ uri: message.imageUrl }} style={styles.messageImage} /> : null}
                {message.text ? <Text style={styles.messageText}>{message.text}</Text> : null}
                <View style={styles.receipt}>
                  <Text style={styles.time}>{new Date(Number(message.createdAt || Date.now())).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                  {mine && readReceiptsEnabled ? (
                    <MaterialCommunityIcons
                      name="check-all"
                      size={15}
                      color={(message.readBy || []).length > 1 ? colors.success : colors.secondaryAccent}
                    />
                  ) : null}
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <GlassCard style={styles.composer}>
        <IconCircle icon="image-plus" size={42} onPress={attachImage} />
        <IconCircle icon="microphone-outline" size={42} onPress={() => {}} />
        <TextInput
          mode="outlined"
          value={text}
          onChangeText={setText}
          placeholder="Message"
          style={styles.input}
          textColor={colors.text}
          outlineColor={colors.line}
          activeOutlineColor={colors.primaryAccent}
        />
        <Pressable disabled={sending} onPress={() => submit()} style={styles.sendButton}>
          <MaterialCommunityIcons name="send" size={19} color={colors.text} />
        </Pressable>
      </GlassCard>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { margin: spacing.screen, marginBottom: 0, padding: 12, borderRadius: radii.xl, flexDirection: 'row', gap: 10, alignItems: 'center' },
  title: { color: colors.text, fontSize: 18, fontWeight: '900' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success },
  offlineDot: { backgroundColor: colors.muted },
  status: { color: colors.success, fontSize: 12, fontWeight: '700' },
  offlineStatus: { color: colors.secondaryText },
  messages: { padding: spacing.screen, paddingBottom: 18 },
  dayPill: { alignSelf: 'center', paddingHorizontal: 12, minHeight: 28, borderRadius: 999, justifyContent: 'center', backgroundColor: 'rgba(19,199,163,0.16)', marginBottom: 12 },
  dayText: { color: colors.soft, fontSize: 11, fontWeight: '900' },
  bubbleWrap: { marginBottom: 10 },
  mineWrap: { alignItems: 'flex-end' },
  theirsWrap: { alignItems: 'flex-start' },
  bubble: { maxWidth: '84%', padding: 12, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, ...shadows.soft },
  mine: { backgroundColor: colors.blueSoft, borderTopRightRadius: 6 },
  theirs: { backgroundColor: colors.card, borderTopLeftRadius: 6 },
  messageText: { color: colors.text, lineHeight: 21 },
  messageImage: { width: 210, height: 150, borderRadius: radii.md, marginBottom: 8 },
  receipt: { flexDirection: 'row', gap: 4, alignItems: 'center', alignSelf: 'flex-end', marginTop: 6 },
  time: { color: colors.muted, fontSize: 11 },
  typing: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, minHeight: 34, borderRadius: 999, backgroundColor: 'rgba(19,199,163,0.16)' },
  typingDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.secondaryAccent },
  typingText: { color: colors.muted, fontSize: 11, fontWeight: '800', marginLeft: 4 },
  composer: { margin: 12, padding: 10, borderRadius: radii.xl, flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minHeight: 44, backgroundColor: colors.secondaryBackground },
  sendButton: { width: 44, height: 44, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryAccent, ...shadows.glow }
});
