import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  updateProfile as fbUpdateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext(null);

function formatAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'Invalid email or password. Please try again.';
  }
  if (code === 'auth/user-not-found') {
    return 'No account found with this email address.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is not enabled in Firebase Console (Authentication → Sign-in method).';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in popup was closed before completing.';
  }
  return err?.message || 'Authentication failed. Please try again.';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        try {
          const snap = await getDoc(doc(db, 'users', fbUser.uid));
          if (snap.exists() && snap.data()?.role === 'admin') {
            setRole('admin');
          } else {
            setRole('student');
          }
        } catch {
          setRole('student');
        }
      } else {
        setRole('student');
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signInWithEmail = async (email, password, rememberMe = true) => {
    try {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const signUpWithEmail = async (email, password, displayName) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) {
        await fbUpdateProfile(cred.user, { displayName });
      }
      // Public registration always assigns 'student' role; admin must be granted server-side/Firestore
      await setDoc(
        doc(db, 'users', cred.user.uid),
        {
          name: displayName || email.split('@')[0],
          email,
          role: 'student',
          createdAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setRole('student');
      return cred;
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const userRef = doc(db, 'users', cred.user.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(userRef, {
          name: cred.user.displayName || 'Student',
          email: cred.user.email,
          role: 'student',
          createdAt: new Date().toISOString(),
        });
      }
      return cred;
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const logout = async () => {
    setDemoMode(false);
    setRole('student');
    if (auth.currentUser) {
      await signOut(auth);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        demoMode,
        setDemoMode,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
