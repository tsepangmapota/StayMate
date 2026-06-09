import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import { firestore } from '../config/firebase';
import { useAuth } from './AuthContext';
import { useLocationContext } from './LocationContext';
import { rankRoommates } from '../utils/matching';
import { filterByRadius, sortByDistance, withDistance } from '../utils/location';
import {
  demoMessages,
  demoNotifications,
  demoPosts,
  demoReviews,
  demoRooms,
  demoRoommates,
  makeLocalId
} from '../data/demoData';

const DataContext = createContext(null);
const LOCAL_DATA_PREFIX = 'staymate.localData.';

function toMillis(value) {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (value.seconds) return value.seconds * 1000;
  return Number(value) || 0;
}

function withId(snapshot) {
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data(), createdAt: toMillis(item.data().createdAt), updatedAt: toMillis(item.data().updatedAt) }));
}

function sortNewest(items) {
  return [...items].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
}

function uniqueById(items) {
  return Array.from(new Map(items.filter(Boolean).map((item) => [item.id, item])).values());
}

function normalizeDistrict(value) {
  return String(value || '').trim().toLowerCase();
}

function visibleRooms(items, district) {
  const target = normalizeDistrict(district);
  return sortNewest(uniqueById(items).filter((room) => !room.deleted && room.status !== 'deleted' && (!target || normalizeDistrict(room.district) === target)));
}

function visibleRoommates(items, district) {
  return sortNewest(uniqueById(items).filter((profile) => !district || profile.preferredDistrict === district));
}

function userIdFor(user) {
  return user?.id || 'local-user';
}

function canUseFirestore(user) {
  return !!user?.id && !user.offline && !String(user.id).startsWith('local-');
}

function now() {
  return Date.now();
}

function localDataKey(user) {
  return `${LOCAL_DATA_PREFIX}${userIdFor(user)}`;
}

export function DataProvider({ children }) {
  const { user, firebaseReady } = useAuth();
  const { district, coords, radiusKm } = useLocationContext();
  const [firestoreRooms, setFirestoreRooms] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [roommates, setRoommates] = useState(demoRoommates);
  const [favorites, setFavorites] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [posts, setPosts] = useState(demoPosts);
  const [reviews, setReviews] = useState(demoReviews);
  const [messages, setMessages] = useState(demoMessages);
  const [notifications, setNotifications] = useState(demoNotifications);
  const [preferences, setPreferences] = useState({});
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (canUseFirestore(user)) return undefined;
    let mounted = true;
    async function restoreLocalData() {
      const raw = await AsyncStorage.getItem(localDataKey(user)).catch(() => null);
      if (!mounted || !raw) {
        setLoadingData(false);
        return;
      }
      try {
        const saved = JSON.parse(raw);
        setFavorites(saved.favorites || []);
        setSavedPosts(saved.savedPosts || []);
        setLikedPosts(saved.likedPosts || []);
        setRecentlyViewed(saved.recentlyViewed || []);
        setSearchHistory(saved.searchHistory || []);
        setMessages(saved.messages?.length ? saved.messages : demoMessages);
        setNotifications(saved.notifications?.length ? saved.notifications : demoNotifications);
        setPreferences(saved.preferences || {});
      } catch (_error) {
        setMessages(demoMessages);
        setNotifications(demoNotifications);
      }
      setLoadingData(false);
    }
    restoreLocalData();
    return () => {
      mounted = false;
    };
  }, [user?.id, user?.offline]);

  useEffect(() => {
    if (canUseFirestore(user)) return;
    AsyncStorage.setItem(localDataKey(user), JSON.stringify({
      favorites,
      savedPosts,
      likedPosts,
      recentlyViewed,
      searchHistory,
      messages,
      notifications,
      preferences
    })).catch(() => {});
  }, [favorites, savedPosts, likedPosts, recentlyViewed, searchHistory, messages, notifications, preferences, user?.id, user?.offline]);

  useEffect(() => {
    if (!firebaseReady || !canUseFirestore(user)) {
      setFirestoreRooms([]);
      setLoadingData(false);
      return undefined;
    }

    let unsubscribe = () => {};
    const ordered = query(
      collection(firestore, 'accommodations'),
      orderBy('createdAt', 'desc'),
      limit(150)
    );

    unsubscribe = onSnapshot(ordered, (snap) => {
      setFirestoreRooms(withId(snap));
      setLoadingData(false);
    }, () => {
      const fallback = query(collection(firestore, 'accommodations'), limit(150));
      unsubscribe = onSnapshot(fallback, (snap) => {
        setFirestoreRooms(sortNewest(withId(snap)));
        setLoadingData(false);
      }, () => {
        setFirestoreRooms([]);
        setLoadingData(false);
      });
    });

    return () => unsubscribe();
  }, [firebaseReady, user?.id, user?.offline]);

  useEffect(() => {
    if (!canUseFirestore(user)) {
      setMyListings([]);
      return undefined;
    }

    const owned = query(collection(firestore, 'accommodations'), where('ownerId', '==', user.id));
    return onSnapshot(owned, (snap) => {
      setMyListings(sortNewest(withId(snap).filter((room) => !room.deleted)));
    }, () => setMyListings([]));
  }, [user?.id, user?.offline]);

  useEffect(() => {
    const q = query(collection(firestore, 'roommates'), where('preferredDistrict', '==', district), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      setRoommates(visibleRoommates([...withId(snap), ...demoRoommates], district));
    }, () => {});
  }, [district]);

  useEffect(() => {
    const unsub = onSnapshot(query(collection(firestore, 'posts'), orderBy('createdAt', 'desc'), limit(100)), (snap) => {
      setPosts(sortNewest(uniqueById([...withId(snap), ...demoPosts])));
    }, () => {});
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(query(collection(firestore, 'reviews'), orderBy('createdAt', 'desc'), limit(100)), (snap) => {
      setReviews(sortNewest(uniqueById([...withId(snap), ...demoReviews])));
    }, () => {});
    return unsub;
  }, []);

  useEffect(() => {
    if (!canUseFirestore(user)) {
      setFavorites([]);
      setSavedPosts([]);
      setLikedPosts([]);
      setRecentlyViewed([]);
      setSearchHistory([]);
      setMessages(demoMessages);
      setNotifications(demoNotifications);
      setPreferences({});
      return undefined;
    }

    const uid = user.id;
    const userRoot = doc(firestore, 'users', uid);
    const listeners = [
      onSnapshot(query(collection(userRoot, 'favorites'), orderBy('createdAt', 'desc')), (snap) => setFavorites(withId(snap)), () => {}),
      onSnapshot(query(collection(userRoot, 'savedPosts'), orderBy('createdAt', 'desc')), (snap) => setSavedPosts(withId(snap)), () => {}),
      onSnapshot(query(collection(userRoot, 'likedPosts'), orderBy('createdAt', 'desc')), (snap) => setLikedPosts(withId(snap)), () => {}),
      onSnapshot(query(collection(userRoot, 'recentlyViewed'), orderBy('viewedAt', 'desc'), limit(20)), (snap) => setRecentlyViewed(withId(snap)), () => {}),
      onSnapshot(query(collection(userRoot, 'searchHistory'), orderBy('createdAt', 'desc'), limit(20)), (snap) => setSearchHistory(withId(snap)), () => {}),
      onSnapshot(query(collection(userRoot, 'notifications'), orderBy('createdAt', 'desc')), (snap) => setNotifications(sortNewest(uniqueById([...withId(snap), ...demoNotifications]))), () => {}),
      onSnapshot(query(collection(firestore, 'messages'), where('participants', 'array-contains', uid), orderBy('createdAt', 'desc')), (snap) => setMessages(sortNewest(uniqueById([...withId(snap), ...demoMessages]))), () => {}),
      onSnapshot(doc(userRoot, 'private', 'preferences'), (snap) => setPreferences(snap.exists() ? snap.data() : {}), () => {})
    ];
    return () => listeners.forEach((unsub) => unsub());
  }, [user?.id, user?.offline]);

  async function saveRoom(payload) {
    const uid = userIdFor(user);
    const base = {
      ...payload,
      price: Number(payload.price),
      latitude: Number(payload.latitude),
      longitude: Number(payload.longitude),
      district: (payload.district || district || '').trim(),
      area: (payload.area || '').trim(),
      ownerId: uid,
      availability: payload.availability ?? true,
      status: payload.status || 'active',
      deleted: false,
      updatedAt: serverTimestamp()
    };
    if (payload.id && !String(payload.id).startsWith('demo-')) {
      await setDoc(doc(firestore, 'accommodations', payload.id), base, { merge: true });
      return payload.id;
    }
    const created = await addDoc(collection(firestore, 'accommodations'), { ...base, createdAt: serverTimestamp() });
    return created.id;
  }

  async function deleteRoom(id) {
    if (String(id).startsWith('demo-')) return;
    await updateDoc(doc(firestore, 'accommodations', id), { deleted: true, status: 'deleted', deletedAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }

  async function saveRoommateProfile(payload) {
    const uid = userIdFor(user);
    const base = {
      ...payload,
      budget: Number(payload.budget),
      userId: uid,
      userName: user?.name || 'StayMate member',
      photoURL: user?.photoURL || '',
      matchSettings: payload.matchSettings || {},
      updatedAt: serverTimestamp()
    };
    if (payload.id && !String(payload.id).startsWith('demo-')) {
      await setDoc(doc(firestore, 'roommates', payload.id), base, { merge: true });
    } else {
      await addDoc(collection(firestore, 'roommates'), { ...base, createdAt: serverTimestamp() });
    }
    await updateUserPreferences({ roommatePreferences: base, roommateSettings: base.matchSettings });
    await createNotification({ title: 'Roommate profile live', body: 'Your compatibility profile is now visible to nearby students.', type: 'profile' });
  }

  async function toggleFavorite(targetId, type) {
    const uid = userIdFor(user);
    const favoriteId = `${type}_${targetId}`;
    const existing = favorites.find((f) => f.targetId === targetId && f.type === type);
    const favorite = { id: favoriteId, userId: uid, targetId, type, createdAt: now() };
    setFavorites((current) => existing
      ? current.filter((item) => !(item.targetId === targetId && item.type === type))
      : uniqueById([favorite, ...current]));
    if (!canUseFirestore(user)) return !existing;

    const userRef = doc(firestore, 'users', uid, 'favorites', favoriteId);
    const rootRef = doc(firestore, 'favorites', `${uid}_${favoriteId}`);
    if (existing) {
      const batch = writeBatch(firestore);
      batch.delete(userRef);
      batch.delete(rootRef);
      await batch.commit().catch(() => {});
      return false;
    }
    const remoteFavorite = { userId: uid, targetId, type, createdAt: serverTimestamp() };
    const batch = writeBatch(firestore);
    batch.set(userRef, remoteFavorite, { merge: true });
    batch.set(rootRef, remoteFavorite, { merge: true });
    await batch.commit().catch(() => {});
    return true;
  }

  function isFavorite(targetId, type) {
    return favorites.some((f) => f.targetId === targetId && f.type === type);
  }

  async function createPost(payload) {
    const uid = userIdFor(user);
    const post = {
      authorId: uid,
      authorName: user?.name || 'StayMate member',
      district,
      area: user?.area || '',
      likeCount: 0,
      commentCount: 0,
      shareCount: 0,
      likes: [],
      comments: [],
      status: 'active',
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    const created = await addDoc(collection(firestore, 'posts'), post);
    return created.id;
  }

  async function togglePostLike(postId) {
    const uid = userIdFor(user);
    const liked = likedPosts.some((item) => item.postId === postId || item.id === postId);
    const like = { id: postId, userId: uid, postId, createdAt: now() };
    setLikedPosts((current) => liked ? current.filter((item) => item.postId !== postId && item.id !== postId) : uniqueById([like, ...current]));
    setPosts((current) => current.map((post) => {
      if (post.id !== postId) return post;
      const count = Number(post.likeCount || (post.likes || []).length || 0);
      return {
        ...post,
        likeCount: Math.max(0, count + (liked ? -1 : 1)),
        likes: liked ? (post.likes || []).filter((id) => id !== uid) : Array.from(new Set([...(post.likes || []), uid]))
      };
    }));
    if (!canUseFirestore(user)) return;

    const likedRef = doc(firestore, 'users', uid, 'likedPosts', postId);
    const rootLikeRef = doc(firestore, 'likes', `${uid}_${postId}`);
    if (String(postId).startsWith('demo-')) {
      const batch = writeBatch(firestore);
      if (liked) {
        batch.delete(likedRef);
        batch.delete(rootLikeRef);
      } else {
        const payload = { userId: uid, postId, createdAt: serverTimestamp() };
        batch.set(likedRef, payload);
        batch.set(rootLikeRef, payload);
      }
      await batch.commit().catch(() => {});
      return;
    }
    const postRef = doc(firestore, 'posts', postId);
    await runTransaction(firestore, async (transaction) => {
      const liked = await transaction.get(likedRef);
      if (liked.exists()) {
        transaction.delete(likedRef);
        transaction.delete(rootLikeRef);
        transaction.set(postRef, { likeCount: increment(-1), likes: arrayRemove(uid), updatedAt: serverTimestamp() }, { merge: true });
      } else {
        const payload = { userId: uid, postId, createdAt: serverTimestamp() };
        transaction.set(likedRef, payload);
        transaction.set(rootLikeRef, payload);
        transaction.set(postRef, { likeCount: increment(1), likes: arrayUnion(uid), updatedAt: serverTimestamp() }, { merge: true });
      }
    }).catch(() => {});
  }

  function hasLikedPost(postId) {
    return likedPosts.some((item) => item.postId === postId || item.id === postId);
  }

  async function savePost(postId) {
    const uid = userIdFor(user);
    const payload = { id: postId, userId: uid, postId, type: 'post', createdAt: now() };
    setSavedPosts((current) => uniqueById([payload, ...current]));
    if (!canUseFirestore(user)) return;

    const remotePayload = { userId: uid, postId, type: 'post', createdAt: serverTimestamp() };
    const batch = writeBatch(firestore);
    batch.set(doc(firestore, 'users', uid, 'savedPosts', postId), remotePayload, { merge: true });
    batch.set(doc(firestore, 'savedPosts', `${uid}_${postId}`), remotePayload, { merge: true });
    await batch.commit().catch(() => {});
  }

  async function unsavePost(postId) {
    const uid = userIdFor(user);
    setSavedPosts((current) => current.filter((item) => item.postId !== postId && item.id !== postId));
    if (!canUseFirestore(user)) return;

    const batch = writeBatch(firestore);
    batch.delete(doc(firestore, 'users', uid, 'savedPosts', postId));
    batch.delete(doc(firestore, 'savedPosts', `${uid}_${postId}`));
    await batch.commit().catch(() => {});
  }

  async function toggleSavedPost(postId) {
    const saved = savedPosts.some((item) => item.postId === postId || item.id === postId);
    if (saved) {
      await unsavePost(postId);
      return false;
    }
    await savePost(postId);
    return true;
  }

  function isPostSaved(postId) {
    return savedPosts.some((item) => item.postId === postId || item.id === postId);
  }

  async function addComment(postId, body) {
    const uid = userIdFor(user);
    const comment = { id: makeLocalId('comment'), authorId: uid, authorName: user?.name || 'StayMate member', body, createdAt: Date.now() };
    if (String(postId).startsWith('demo-')) {
      setPosts((current) => current.map((post) => post.id === postId ? { ...post, comments: [...(post.comments || []), comment], commentCount: Number(post.commentCount || (post.comments || []).length) + 1 } : post));
      return;
    }
    await updateDoc(doc(firestore, 'posts', postId), { comments: arrayUnion(comment), commentCount: increment(1), updatedAt: serverTimestamp() });
  }

  async function addReview(targetId, rating, body, recipientId = '') {
    const review = {
      targetId,
      recipientId,
      authorId: userIdFor(user),
      authorName: user?.name || 'StayMate member',
      rating: Number(rating),
      body,
      createdAt: serverTimestamp()
    };
    const ref = await addDoc(collection(firestore, 'reviews'), review);
    await setDoc(doc(firestore, 'users', userIdFor(user), 'reviewsWritten', ref.id), { ...review, reviewId: ref.id }, { merge: true });
    if (recipientId) await setDoc(doc(firestore, 'users', recipientId, 'reviewsReceived', ref.id), { ...review, reviewId: ref.id }, { merge: true });
  }

  async function sendMessage({ threadId, recipientId, text, imageUrl = '' }) {
    const uid = userIdFor(user);
    const message = {
      id: makeLocalId('message'),
      threadId,
      senderId: uid,
      senderName: user?.name || 'StayMate member',
      recipientId,
      participants: Array.from(new Set([uid, recipientId].filter(Boolean))),
      text,
      imageUrl,
      status: 'sent',
      readBy: [uid],
      readAt: {},
      createdAt: now(),
      updatedAt: now()
    };
    setMessages((current) => sortNewest(uniqueById([...current, message])));
    if (!canUseFirestore(user)) return message.id;

    const { id, ...remoteMessage } = message;
    const created = await addDoc(collection(firestore, 'messages'), {
      ...remoteMessage,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }).catch(() => null);
    return created?.id || message.id;
  }

  async function markMessageRead(messageId) {
    const uid = userIdFor(user);
    setMessages((current) => current.map((message) => message.id === messageId
      ? { ...message, readBy: Array.from(new Set([...(message.readBy || []), uid])), status: 'read' }
      : message));
    if (!canUseFirestore(user)) return;
    await updateDoc(doc(firestore, 'messages', messageId), { readBy: arrayUnion(uid), [`readAt.${uid}`]: serverTimestamp(), status: 'read', updatedAt: serverTimestamp() }).catch(() => {});
  }

  async function createNotification(payload) {
    const uid = payload.userId || userIdFor(user);
    const notification = { userId: uid, read: false, type: payload.type || 'general', createdAt: serverTimestamp(), ...payload };
    const userRef = doc(collection(firestore, 'users', uid, 'notifications'));
    const batch = writeBatch(firestore);
    batch.set(userRef, notification);
    batch.set(doc(firestore, 'notifications', userRef.id), { ...notification, notificationId: userRef.id });
    await batch.commit();
  }

  async function markNotificationRead(id) {
    if (String(id).startsWith('demo-')) {
      setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: true } : item));
      return;
    }
    const uid = userIdFor(user);
    const batch = writeBatch(firestore);
    batch.set(doc(firestore, 'users', uid, 'notifications', id), { read: true, readAt: serverTimestamp() }, { merge: true });
    batch.set(doc(firestore, 'notifications', id), { read: true, readAt: serverTimestamp() }, { merge: true });
    await batch.commit();
  }

  async function recordRecentlyViewed(target, type) {
    const uid = userIdFor(user);
    const targetId = typeof target === 'string' ? target : target?.id;
    if (!targetId) return;
    const id = `${type}_${targetId}`;
    const payload = { id, userId: uid, targetId, type, title: target?.title || target?.userName || '', viewedAt: now() };
    setRecentlyViewed((current) => uniqueById([payload, ...current]).slice(0, 20));
    if (!canUseFirestore(user)) return;

    const remotePayload = { userId: uid, targetId, type, title: target?.title || target?.userName || '', viewedAt: serverTimestamp() };
    const batch = writeBatch(firestore);
    batch.set(doc(firestore, 'users', uid, 'recentlyViewed', id), remotePayload, { merge: true });
    batch.set(doc(firestore, 'recentlyViewed', `${uid}_${id}`), remotePayload, { merge: true });
    if (type === 'accommodation' || type === 'room') {
      batch.set(doc(firestore, 'accommodations', targetId), { viewCount: increment(1), updatedAt: serverTimestamp() }, { merge: true });
    }
    await batch.commit().catch(() => {});
  }

  async function recordSearch(payload) {
    const uid = userIdFor(user);
    const search = { userId: uid, term: payload.term || '', filters: payload.filters || {}, type: payload.type || 'rooms', district: payload.district || district, createdAt: serverTimestamp() };
    const userRef = doc(collection(firestore, 'users', uid, 'searchHistory'));
    const batch = writeBatch(firestore);
    batch.set(userRef, search);
    batch.set(doc(firestore, 'searchHistory', userRef.id), { ...search, searchId: userRef.id });
    await batch.commit();
  }

  async function clearSearchHistory() {
    const uid = userIdFor(user);
    const refs = searchHistory.map((item) => doc(firestore, 'users', uid, 'searchHistory', item.id));
    const batch = writeBatch(firestore);
    refs.forEach((ref) => batch.delete(ref));
    searchHistory.forEach((item) => batch.delete(doc(firestore, 'searchHistory', item.id)));
    await batch.commit();
  }

  async function updateUserPreferences(updates) {
    const uid = userIdFor(user);
    await setDoc(doc(firestore, 'users', uid, 'private', 'preferences'), { ...updates, updatedAt: serverTimestamp() }, { merge: true });
    await setDoc(doc(firestore, 'users', uid), { preferences: { ...preferences, ...updates }, updatedAt: serverTimestamp() }, { merge: true });
  }

  async function restoreFavoriteItems() {
    const refs = favorites.map((item) => {
      const collectionName = item.type === 'roommate' ? 'roommates' : item.type === 'post' ? 'posts' : 'accommodations';
      return getDoc(doc(firestore, collectionName, item.targetId));
    });
    return Promise.all(refs);
  }

  const origin = coords?.latitude && coords?.longitude
    ? { latitude: Number(coords.latitude), longitude: Number(coords.longitude) }
    : null;

  const rooms = useMemo(() => {
    const merged = uniqueById([...firestoreRooms, ...myListings]);
    const active = sortNewest(merged.filter((room) => !room.deleted && room.status !== 'deleted'));
    const inDistrict = visibleRooms(active, district);
    if (inDistrict.length) return inDistrict;
    if (active.length) return active;
    return visibleRooms(demoRooms, district);
  }, [firestoreRooms, myListings, district]);

  const landlordListings = useMemo(() => myListings, [myListings]);

  const roomsWithDistance = useMemo(() => {
    const enriched = withDistance(rooms, origin);
    return sortByDistance(enriched);
  }, [rooms, origin?.latitude, origin?.longitude]);

  const nearbyRooms = useMemo(() => {
    const withinRadius = filterByRadius(roomsWithDistance, radiusKm);
    return (withinRadius.length ? withinRadius : roomsWithDistance).slice(0, 12);
  }, [roomsWithDistance, radiusKm]);

  const trendingNearYou = useMemo(
    () => [...roomsWithDistance].sort((a, b) => Number(b.viewCount || b.likeCount || 0) - Number(a.viewCount || a.likeCount || 0)).slice(0, 8),
    [roomsWithDistance]
  );

  const recommendedNearYou = useMemo(
    () => roomsWithDistance.filter((room) => room.availability !== false).slice(0, 8),
    [roomsWithDistance]
  );

  const districtPosts = useMemo(
    () => posts.filter((post) => !district || post.district === district),
    [posts, district]
  );

  const districtRoommates = useMemo(
    () => roommates.filter((profile) => !district || profile.preferredDistrict === district),
    [roommates, district]
  );

  const ownRoommateProfile = useMemo(
    () => roommates.find((profile) => profile.userId === user?.id),
    [roommates, user?.id]
  );

  const conversationThreads = useMemo(() => {
    const uid = userIdFor(user);
    const grouped = new Map();

    messages.forEach((message) => {
      const otherId = message.participants?.find((id) => id !== uid) || message.recipientId;
      if (!otherId) return;
      const key = message.threadId || otherId;
      const existing = grouped.get(key);
      const createdAt = Number(message.createdAt || 0);
      const unread = message.senderId !== uid && !(message.readBy || []).includes(uid) ? 1 : 0;

      if (!existing || createdAt > existing.lastMessageAt) {
        grouped.set(key, {
          threadId: key,
          recipientId: otherId,
          recipientName: message.senderId === uid ? message.recipientName || 'StayMate user' : message.senderName || 'StayMate user',
          lastMessage: message.text || (message.imageUrl ? 'Photo' : ''),
          lastMessageAt: createdAt,
          unreadCount: (existing?.unreadCount || 0) + unread,
          imageUrl: message.imageUrl
        });
      } else if (unread) {
        existing.unreadCount += 1;
      }
    });

    return Array.from(grouped.values()).sort((a, b) => b.lastMessageAt - a.lastMessageAt);
  }, [messages, user?.id]);

  const value = useMemo(() => ({
    rooms,
    roomsWithDistance,
    nearbyRooms,
    trendingNearYou,
    recommendedNearYou,
    districtPosts,
    districtRoommates,
    landlordListings,
    ownRoommateProfile,
    conversationThreads,
    roommates,
    posts,
    reviews,
    messages,
    notifications,
    favorites,
    savedPosts,
    likedPosts,
    recentlyViewed,
    searchHistory,
    preferences,
    loadingData,
    rankedRoommates: (filters) => rankRoommates(roommates, { district, ...filters }, ownRoommateProfile),
    filterRoomsByRadius: (items, customRadius = radiusKm) => filterByRadius(withDistance(items, origin), customRadius),
    saveRoom,
    deleteRoom,
    saveRoommateProfile,
    toggleFavorite,
    isFavorite,
    createPost,
    togglePostLike,
    hasLikedPost,
    addComment,
    addReview,
    sendMessage,
    markMessageRead,
    createNotification,
    markNotificationRead,
    savePost,
    unsavePost,
    toggleSavedPost,
    isPostSaved,
    recordRecentlyViewed,
    recordSearch,
    clearSearchHistory,
    updateUserPreferences,
    restoreFavoriteItems
  }), [rooms, roomsWithDistance, nearbyRooms, trendingNearYou, recommendedNearYou, districtPosts, districtRoommates, landlordListings, ownRoommateProfile, conversationThreads, roommates, posts, reviews, messages, notifications, favorites, savedPosts, likedPosts, recentlyViewed, searchHistory, preferences, loadingData, district, radiusKm, origin?.latitude, origin?.longitude, user?.id]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}
