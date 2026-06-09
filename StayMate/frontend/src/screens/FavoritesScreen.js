import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import EmptyState from '../components/EmptyState';
import { FadeIn, GlassCard, HeroPanel, QuickMetric, SectionHeader } from '../components/Premium';
import RoomCard from '../components/RoomCard';
import RoommateCard from '../components/RoommateCard';
import { useData } from '../context/DataContext';
import { colors, spacing } from '../design/theme';

export default function FavoritesScreen({ navigation }) {
  const { rooms, roommates, posts, favorites, toggleFavorite, isFavorite } = useData();
  const savedRooms = rooms.filter((r) => favorites.some((f) => f.targetId === r.id && f.type === 'accommodation'));
  const savedProfiles = roommates.filter((p) => favorites.some((f) => f.targetId === p.id && f.type === 'roommate'));
  const savedCommunityPosts = posts.filter((p) => favorites.some((f) => f.targetId === p.id && f.type === 'post'));
  const total = savedRooms.length + savedProfiles.length + savedCommunityPosts.length;
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <FadeIn>
        <HeroPanel eyebrow="FAVORITES" title="Your premium shortlist" subtitle="Saved homes and roommate matches arranged for fast comparison.">
          <View style={styles.metrics}>
            <QuickMetric icon="home-heart" value={savedRooms.length} label="Saved homes" />
            <QuickMetric icon="account-heart" value={savedProfiles.length} label="Saved roommates" />
            <QuickMetric icon="star" value={savedCommunityPosts.length} label="Post favorites" />
          </View>
        </HeroPanel>
      </FadeIn>
      <FadeIn delay={100}>
        <SectionHeader eyebrow="Your Shortlist" title="Properties and people" />
        {!total ? <EmptyState title="Nothing saved yet" message="Tap the heart on rooms or roommate profiles to save them here." /> : null}
        {savedRooms.map((room, index) => <RoomCard key={room.id} room={{ ...room, rating: (4.9 - index * 0.1).toFixed(1) }} saved={isFavorite(room.id, 'accommodation')} onFavorite={() => toggleFavorite(room.id, 'accommodation')} onPress={() => navigation.navigate('RoomDetails', { room })} />)}
        {savedProfiles.map((profile) => <RoommateCard key={profile.id} profile={profile} saved={isFavorite(profile.id, 'roommate')} onFavorite={() => toggleFavorite(profile.id, 'roommate')} onMessage={() => navigation.navigate('Chat', { profile })} />)}
        {savedCommunityPosts.map((post) => (
          <GlassCard key={post.id} style={styles.post}>
            <View style={styles.postHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.postAuthor}>{post.authorName || 'StayMate member'}</Text>
                <Text style={styles.postMeta}>{post.type} - {post.area || post.district}</Text>
              </View>
              <Pressable style={styles.star} onPress={() => toggleFavorite(post.id, 'post')}>
                <MaterialCommunityIcons name="star" size={20} color={colors.gold} />
              </Pressable>
            </View>
            <Text style={styles.postBody}>{post.body}</Text>
            {post.imageUrl ? <Image source={{ uri: post.imageUrl }} style={styles.postImage} /> : null}
          </GlassCard>
        ))}
      </FadeIn>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  content: { padding: spacing.screen, paddingBottom: 108 },
  metrics: { flexDirection: 'row', gap: 10, marginTop: 16 },
  post: { padding: 16, marginBottom: 14 },
  postHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  postAuthor: { color: colors.text, fontWeight: '900' },
  postMeta: { color: colors.muted, marginTop: 2, fontSize: 12 },
  star: { width: 40, height: 40, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,214,102,0.14)' },
  postBody: { color: colors.soft, marginTop: 12, lineHeight: 21 },
  postImage: { width: '100%', height: 150, borderRadius: 16, marginTop: 12 }
});
