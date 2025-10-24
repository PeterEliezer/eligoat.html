import { create } from 'zustand';
import { auth, db, googleProvider } from '../lib/firebase';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { UserProfile } from '../types';
import { currentInstitution } from '../config/institution';

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  initializing: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>(() => ({
  user: null,
  profile: null,
  initializing: true,
  async loginWithGoogle() {
    await signInWithPopup(auth, googleProvider);
  },
  async logout() {
    await signOut(auth);
  },
}));

async function ensureProfile(user: User): Promise<UserProfile> {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  const base: UserProfile = {
    uid: user.uid,
    displayName: user.displayName || 'Student',
    displayNameLowercase: (user.displayName || 'student').toLowerCase(),
    photoURL: user.photoURL || undefined,
    // Scope users to an institution for Explore filtering
    // This preserves cross-campus chats and notifications by userId
    createdAt: Date.now(),
  };
  if (!snap.exists()) {
    await setDoc(ref, { ...base, institution: currentInstitution.code, createdAt: serverTimestamp() });
    return base;
  }
  const data = snap.data() as UserProfile;
  return { ...base, ...data };
}

// Subscribe to Firebase auth
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    useAuthStore.setState({ user: null, profile: null, initializing: false });
    return;
  }
  const profile = await ensureProfile(user);
  useAuthStore.setState({ user, profile, initializing: false });
});
