import { useState, useEffect } from 'react';
import { isFirebaseConfigured } from '../firebase';
import type { User, UserProfile } from '../firebase';


interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    // Dynamically use auth only when Firebase is configured
    import('../firebase').then(({ auth, onAuthStateChanged, getUserProfile }) => {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        setUser(firebaseUser);
        if (firebaseUser) {
          const p = await getUserProfile(firebaseUser.uid);
          setProfile(p);
        } else {
          setProfile(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    });
  }, []);

  return { user, profile, loading };
}
