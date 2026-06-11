import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import api, { setAuthToken } from '../services/api';
import { firebaseAuth, firestore } from '../config/firebase';

const AuthContext = createContext(null);

function stripSensitiveFields(data = {}) {
  const { passwordHash, ...safe } = data;
  return safe;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [firebaseReady, setFirebaseReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function restore() {
      const storedToken = await AsyncStorage.getItem('staymate.token');
      const storedUser = await AsyncStorage.getItem('staymate.user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setAuthToken(storedToken);
        setUser(JSON.parse(storedUser));
        if (!firebaseAuth.currentUser) {
          try {
            const response = await api.get('/auth/firebase-token');
            await signInWithCustomToken(firebaseAuth, response.data.firebaseToken);
            console.log('[AuthContext] Firebase custom token sign-in successful');
          } catch (error) {
            console.error('[AuthContext] Firebase custom token sign-in failed:', error);
          }
        }
      }
    }

    restore().finally(() => {
      if (mounted) setInitializing(false);
    });

    const unsubscribe = onAuthStateChanged(firebaseAuth, () => {
      if (mounted) setFirebaseReady(true);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user?.id || String(user.id).startsWith('local-')) return undefined;

    return onSnapshot(
      doc(firestore, 'users', user.id),
      async (snapshot) => {
        if (!snapshot.exists()) return;
        const next = { ...user, id: user.id, ...stripSensitiveFields(snapshot.data()) };
        setUser(next);
        await AsyncStorage.setItem('staymate.user', JSON.stringify(next)).catch(() => {});
      },
      () => {}
    );
  }, [user?.id]);

  async function persistSession(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);
    setAuthToken(nextToken);
    await AsyncStorage.multiSet([
      ['staymate.token', nextToken],
      ['staymate.user', JSON.stringify(nextUser)]
    ]);
  }

  async function register({ name, email, password, role, district, area }) {
    const response = await api.post('/auth/register', {
      name,
      email,
      password,
      role,
      district,
      area
    });
    await signInWithEmailAndPassword(firebaseAuth, email, password);
    await persistSession(response.data.token, response.data.user);
    return response.data.user;
  }

  async function login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    setAuthToken(response.data.token);
    try {
      await signInWithEmailAndPassword(firebaseAuth, email, password);
    } catch (_error) {
      const tokenResponse = await api.get('/auth/firebase-token');
      await signInWithCustomToken(firebaseAuth, tokenResponse.data.firebaseToken);
    }
    await persistSession(response.data.token, response.data.user);
    return response.data.user;
  }

  async function forgotPassword(email) {
    if (!email?.trim()) throw new Error('Enter your email address.');
    await sendPasswordResetEmail(firebaseAuth, email.trim().toLowerCase());
    return true;
  }

  async function updateUserProfile(updates) {
    if (!user) return;
    const normalized = { ...updates };
    if (updates.district || updates.area) {
      normalized.location = {
        ...(user.location || {}),
        district: updates.district || user.district || '',
        area: updates.area || user.area || ''
      };
    }

    if (user.id && !String(user.id).startsWith('local-')) {
      await setDoc(
        doc(firestore, 'users', user.id),
        { ...normalized, updatedAt: serverTimestamp() },
        { merge: true }
      );
    }

    const next = { ...user, ...normalized };
    setUser(next);
    await AsyncStorage.setItem('staymate.user', JSON.stringify(next));
  }

  async function logout() {
    await signOut(firebaseAuth).catch(() => {});
    setUser(null);
    setToken(null);
    setAuthToken(null);
    await AsyncStorage.multiRemove(['staymate.token', 'staymate.user']);
  }

  async function touchPresence() {
    if (!user?.id || String(user.id).startsWith('local-')) return;
    await setDoc(
      doc(firestore, 'users', user.id),
      { lastSeen: serverTimestamp(), online: true },
      { merge: true }
    );
  }

  const value = useMemo(
    () => ({
      user,
      token,
      initializing,
      firebaseReady,
      register,
      login,
      forgotPassword,
      logout,
      updateUserProfile,
      touchPresence,
      isStudent: user?.role === 'student',
      isLandlord: user?.role === 'landlord'
    }),
    [user, token, initializing, firebaseReady]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
