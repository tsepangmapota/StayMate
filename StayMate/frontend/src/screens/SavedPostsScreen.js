import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import EmptyState from '../components/EmptyState';
import { FadeIn, GlassCard, HeroPanel, SectionHeader } from '../components/Premium';
import { useData } from '../context/DataContext';
import { colors, radii, spacing } from '../design/theme';

const fallbackImages = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80'
];

export default function SavedPostsScreen() {
  const { posts, savedPosts, toggleSavedPost, hasLikedPost } = useData();
  const saved = posts.filter((post) => savedPosts.some((item) => item.postId === post.id || item.id === post.id));

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <FadeIn>
        <HeroPanel eyebrow="SAVED POSTS" title="Community posts you kept" subtitle={`${saved.length} saved housing updates restored from Firestore.`} />
      </FadeIn>
      <FadeIn delay={90}>
        <SectionHeader eyebrow="Saved" title="Posts" />
        {!saved.length ? <EmptyState title="No saved posts yet" message="Save community posts to restore them here after login." /> : null}
        {saved.map((post) => {
          const image = post.imageUrl || fallbackImages[Math.abs(String(post.id).length) % fallbackImages.length];
          const liked = hasLikedPost(post.id);
          return (
            <GlassCard key={post.id} style={styles.post}>
              <View style={styles.header}>
                <Avatar.Text size={38} label={(post.authorName || 'S').slice(0, 1)} color={colors.text} style={{ backgroundColor: colors.primaryAccent }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.author}>{post.authorName || 'StayMate member'}</Text>
                  <Text style={styles.meta}>{post.type} - {post.area || post.district}</Text>
                </View>
                <Pressable onPress={() => toggleSavedPost(post.id)} style={styles.unsave}>
                  <MaterialCommunityIcons name="bookmark" size={20} color={colors.primaryAccent} />
                </Pressable>
              </View>
              <Text style={styles.body}>{post.body}</Text>
              <Image source={{ uri: image }} style={styles.image} />
              <View style={styles.actions}>
                <MaterialCommunityIcons name={liked ? 'heart' : 'heart-outline'} size={18} color={liked ? colors.danger : colors.soft} />
                <Text style={styles.actionText}>{post.likeCount ?? (post.likes || []).length}</Text>
                <MaterialCommunityIcons name="comment-outline" size={18} color={colors.soft} />
                <Text style={styles.actionText}>{post.commentCount ?? (post.comments || []).length}</Text>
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
  post: { padding: 16, marginBottom: 14, borderRadius: radii.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  author: { color: colors.text, fontWeight: '900' },
  meta: { color: colors.muted, marginTop: 2, fontSize: 12 },
  unsave: { width: 40, height: 40, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(19,199,163,0.16)' },
  body: { color: colors.soft, fontSize: 15, lineHeight: 22, marginVertical: 14 },
  image: { width: '100%', height: 172, borderRadius: radii.lg, marginBottom: 14, borderWidth: 1, borderColor: colors.line },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { color: colors.soft, fontWeight: '800', marginRight: 12 }
});
