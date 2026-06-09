import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Button, Chip, Text, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FadeIn, GlassCard, HeroPanel, PremiumButton, SectionHeader, VerificationBadge } from '../components/Premium';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { colors, radii, spacing } from '../design/theme';

const postTypes = ['Looking for accommodation', 'Looking for roommate', 'Housing advice'];
const postImages = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80'
];

export default function CommunityScreen() {
  const { user } = useAuth();
  const { posts, createPost, togglePostLike, hasLikedPost, addComment, toggleSavedPost, isPostSaved, toggleFavorite, isFavorite } = useData();
  const [body, setBody] = useState('');
  const [type, setType] = useState(postTypes[0]);
  const [commentDrafts, setCommentDrafts] = useState({});

  async function submitPost() {
    if (!body.trim()) return;
    await createPost({ type, body: body.trim() });
    setBody('');
  }

  async function submitComment(postId) {
    const text = commentDrafts[postId]?.trim();
    if (!text) return;
    await addComment(postId, text);
    setCommentDrafts((current) => ({ ...current, [postId]: '' }));
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <FadeIn>
        <HeroPanel eyebrow="COMMUNITY" title="Student housing signals" subtitle="Verified posts, advice, roommate searches, and accommodation leads from Lesotho campuses." />
      </FadeIn>

      <FadeIn delay={90}>
        <GlassCard style={styles.composer}>
          <View style={styles.composerTop}>
            <Avatar.Text size={40} label={(user?.name || 'S').slice(0, 1)} color={colors.text} style={{ backgroundColor: colors.secondaryAccent }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.composerName}>{user?.name || 'StayMate member'}</Text>
              <Text style={styles.composerMeta}>Verified student network</Text>
            </View>
            <VerificationBadge />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeRow}>
            {postTypes.map((item) => (
              <Chip key={item} selected={type === item} onPress={() => setType(item)} style={[styles.chip, type === item && styles.chipActive]} textStyle={styles.chipText}>
                {item}
              </Chip>
            ))}
          </ScrollView>
          <TextInput
            mode="outlined"
            multiline
            value={body}
            onChangeText={setBody}
            placeholder="Share a housing need, roommate request, or advice"
            placeholderTextColor={colors.muted}
            style={styles.input}
            textColor={colors.text}
            outlineColor={colors.lineStrong}
            activeOutlineColor={colors.primaryAccent}
          />
          <PremiumButton icon="send" onPress={submitPost}>Post to feed</PremiumButton>
        </GlassCard>
      </FadeIn>

      <FadeIn delay={140}>
        <SectionHeader eyebrow="Live Feed" title="Modern campus updates" />
        {posts.map((post) => {
          const liked = hasLikedPost(post.id) || (post.likes || []).includes(user?.id || 'local-user');
          const saved = isPostSaved(post.id);
          const favorited = isFavorite(post.id, 'post');
          const image = post.imageUrl || postImages[Math.abs(String(post.id).length) % postImages.length];
          return (
            <GlassCard key={post.id} style={styles.post}>
              <View style={styles.postHeader}>
                <Avatar.Text size={38} label={(post.authorName || 'S').slice(0, 1)} color={colors.text} style={{ backgroundColor: colors.primaryAccent }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.author}>{post.authorName}</Text>
                  <Text style={styles.meta}>{post.type} - {post.area || post.district}</Text>
                </View>
                <VerificationBadge label="Trusted" />
              </View>
              <Text style={styles.body}>{post.body}</Text>
              <Image source={{ uri: image }} style={styles.postImage} />
              <View style={styles.actions}>
                <Pressable style={styles.action} onPress={() => togglePostLike(post.id)}>
                  <MaterialCommunityIcons name={liked ? 'heart' : 'heart-outline'} size={19} color={liked ? colors.danger : colors.soft} />
                  <Text style={styles.actionText}>{post.likeCount ?? (post.likes || []).length}</Text>
                </Pressable>
                <View style={styles.action}>
                  <MaterialCommunityIcons name="comment-outline" size={19} color={colors.soft} />
                  <Text style={styles.actionText}>{(post.comments || []).length}</Text>
                </View>
                <View style={styles.action}>
                  <MaterialCommunityIcons name="share-variant-outline" size={19} color={colors.soft} />
                  <Text style={styles.actionText}>{post.shareCount || 'Share'}</Text>
                </View>
                <Pressable style={styles.action} onPress={() => toggleSavedPost(post.id)}>
                  <MaterialCommunityIcons name={saved ? 'bookmark' : 'bookmark-outline'} size={19} color={saved ? colors.primaryAccent : colors.soft} />
                  <Text style={styles.actionText}>{saved ? 'Saved' : 'Save'}</Text>
                </Pressable>
                <Pressable style={styles.action} onPress={() => toggleFavorite(post.id, 'post')}>
                  <MaterialCommunityIcons name={favorited ? 'star' : 'star-outline'} size={19} color={favorited ? colors.gold : colors.soft} />
                  <Text style={styles.actionText}>{favorited ? 'Favorite' : 'Fav'}</Text>
                </Pressable>
              </View>
              {(post.comments || []).slice(-2).map((comment) => (
                <View key={comment.id} style={styles.comment}>
                  <Text style={styles.commentAuthor}>{comment.authorName}</Text>
                  <Text style={styles.commentBody}>{comment.body}</Text>
                </View>
              ))}
              <View style={styles.commentInputRow}>
                <TextInput
                  mode="outlined"
                  value={commentDrafts[post.id] || ''}
                  onChangeText={(text) => setCommentDrafts((current) => ({ ...current, [post.id]: text }))}
                  placeholder="Comment"
                  style={styles.commentInput}
                  textColor={colors.text}
                  outlineColor={colors.line}
                  activeOutlineColor={colors.primaryAccent}
                />
                <Button icon="send" textColor={colors.primaryAccent} onPress={() => submitComment(post.id)}>Send</Button>
              </View>
            </GlassCard>
          );
        })}
      </FadeIn>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  content: { padding: spacing.screen, paddingBottom: 110 },
  composer: { padding: 16, marginBottom: 24 },
  composerTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  composerName: { color: colors.text, fontWeight: '900' },
  composerMeta: { color: colors.muted, marginTop: 2 },
  typeRow: { gap: 8, paddingVertical: 14 },
  chip: { backgroundColor: 'rgba(19,199,163,0.16)' },
  chipActive: { backgroundColor: colors.coralSoft },
  chipText: { color: colors.text, fontWeight: '800' },
  input: { minHeight: 104, marginBottom: 12, backgroundColor: 'rgba(17,29,49,0.92)' },
  post: { padding: 16, marginBottom: 14, borderRadius: radii.lg },
  postHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  author: { color: colors.text, fontWeight: '900' },
  meta: { color: colors.muted, marginTop: 2, fontSize: 12 },
  body: { color: colors.soft, fontSize: 15, lineHeight: 22, marginVertical: 14 },
  postImage: { width: '100%', height: 172, borderRadius: radii.lg, marginBottom: 14, borderWidth: 1, borderColor: colors.line },
  actions: { flexDirection: 'row', gap: 16, marginBottom: 10 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  actionText: { color: colors.soft, fontWeight: '700', fontSize: 12 },
  comment: { backgroundColor: 'rgba(19,199,163,0.16)', borderRadius: radii.sm, padding: 10, marginTop: 8 },
  commentAuthor: { color: colors.text, fontWeight: '800', fontSize: 12 },
  commentBody: { color: colors.muted, marginTop: 2 },
  commentInputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
  commentInput: { flex: 1, height: 42, backgroundColor: 'rgba(17,29,49,0.92)' }
});
