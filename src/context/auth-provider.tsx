
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  sendPasswordResetEmail,
  type User as FirebaseUser,
} from 'firebase/auth';
import { app } from '@/lib/firebase/config';
import { createUserProfile, getUserProfile, updateUserProfile } from '@/lib/firebase/firestore';
import type { User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { FirebaseError } from 'firebase/app';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  signup: (name: string, email: string, password: string, contactNumber: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<Pick<User, 'name' | 'addresses' | 'contactNumber'>>) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: (user: FirebaseUser) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const auth = getAuth(app);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        if (fbUser.emailVerified) {
          try {
            const userProfile = await getUserProfile(fbUser.uid);
            if (userProfile) {
              setUser(userProfile);
            } else {
              console.error(`CRITICAL: No user profile found for UID: ${fbUser.uid}. This could be due to an error during signup. Logging user out to prevent an inconsistent state.`);
              await signOut(auth);
              setUser(null);
            }
          } catch (error) {
            console.error("Failed to fetch user profile, which is a critical error. This might be due to a misconfigured Firebase Admin SDK, or the Firestore database may not be provisioned. Logging user out.", error);
            await signOut(auth);
            setUser(null);
          }
        } else {
          // User exists but email is not verified.
          setUser(null);
        }
      } else {
        // No user is signed in.
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signup = async (name: string, email: string, password: string, contactNumber: string) => {
    let userCredential; // Keep track of created user for cleanup
    try {
      // Step 1: Create the user in Firebase Auth
      userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Step 2: Create the user profile in Firestore
      await createUserProfile({
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        name,
        contactNumber,
      });

      // Step 3: Send the verification email
      await sendEmailVerification(userCredential.user);

      // Step 4: Sign the user out to enforce the verification flow.
      // This ensures a clean state where the user must explicitly log in after verifying.
      await signOut(auth);

    } catch (error) {
      // If any step in the process fails, we need to handle it.
      if (userCredential) {
        // This means user creation in Auth succeeded, but a later step failed.
        // We MUST sign the user out to prevent them from being in a broken state.
        await signOut(auth);
        console.error("Signup process failed after user creation. User has been signed out.", error);
      }
      // Re-throw the error so the UI can display a message to the user.
      throw error;
    }
  };

  const login = async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    if (!userCredential.user.emailVerified) {
      // The onAuthStateChanged listener will keep the app's user state as null.
      // We throw a custom error to be caught by the UI to show a specific message.
      const error: any = new Error("Email not verified.");
      error.code = 'auth/email-not-verified';
      error.user = userCredential.user; // Pass user object for resend logic
      throw error;
    }
    
    // If verified, fetch profile and set user state directly instead of only relying on onAuthStateChanged
    const userProfile = await getUserProfile(userCredential.user.uid);
    if (userProfile) {
      setUser(userProfile);
    } else {
      // This is a critical error: user is authenticated but has no profile data.
      await signOut(auth);
      throw new Error("Login failed: User profile not found.");
    }
  };
  
  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const resendVerificationEmail = async (userToVerify: FirebaseUser) => {
    await sendEmailVerification(userToVerify);
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null); 
    setFirebaseUser(null);
    router.push('/login');
  };

  const updateUser = async (data: Partial<Pick<User, 'name' | 'addresses' | 'contactNumber'>>) => {
    if (user && firebaseUser) {
      await updateUserProfile(firebaseUser.uid, data);
      const updatedUser = await getUserProfile(firebaseUser.uid);
      setUser(updatedUser);
    } else {
        throw new Error("User not authenticated for profile update.");
    }
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, loading, signup, login, logout, updateUser, sendPasswordReset, resendVerificationEmail }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
