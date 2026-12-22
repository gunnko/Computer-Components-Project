import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';
import { syncUser } from '../services/userService';
import { getFriendlyErrorMessage } from '../utils/errors';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const skipAutoSyncRef = useRef(false);

  async function syncWithBackend(user, overrideFullName) {
    const token = await user.getIdToken();
    const fullName =
      overrideFullName ||
      user.displayName ||
      (user.email ? user.email.split('@')[0] : 'User');

    const synced = await syncUser(
      {
        firebaseUid: user.uid,
        email: user.email,
        fullName,
      },
      token
    );

    setDbUser(synced);
    setAuthError('');
    return synced;
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);

      if (!user) {
        setDbUser(null);
        setAuthError('');
        setLoading(false);
        return;
      }

      if (skipAutoSyncRef.current) {
        return;
      }

      try {
        await syncWithBackend(user);
      } catch (err) {
        setAuthError(getFriendlyErrorMessage(err));
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  async function login(email, password) {
    setAuthError('');
    skipAutoSyncRef.current = true;
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const synced = await syncWithBackend(cred.user);
      setFirebaseUser(cred.user);
      return synced;
    } finally {
      skipAutoSyncRef.current = false;
      setLoading(false);
    }
  }

  async function register(fullName, email, password) {
    setAuthError('');
    skipAutoSyncRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: fullName });
      const synced = await syncWithBackend(cred.user, fullName);
      setFirebaseUser(cred.user);
      return synced;
    } finally {
      skipAutoSyncRef.current = false;
      setLoading(false);
    }
  }

  async function logout() {
    await signOut(auth);
    setDbUser(null);
    setAuthError('');
  }

  async function resetPassword(email) {
    await sendPasswordResetEmail(auth, email);
  }

  async function getToken() {
    if (!auth.currentUser) {
      throw new Error('You need to log in to do this.');
    }
    return auth.currentUser.getIdToken();
  }

  const isAdmin = dbUser?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        loading,
        authError,
        isAdmin,
        login,
        register,
        logout,
        resetPassword,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}