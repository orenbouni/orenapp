import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updatePassword,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Export flag so App.tsx can show a setup screen instead of crashing
export const isFirebaseConfigured = !!import.meta.env.VITE_FIREBASE_API_KEY;

let app: ReturnType<typeof initializeApp> | null = null;
let _auth: ReturnType<typeof getAuth> | null = null;
let _db: ReturnType<typeof getFirestore> | null = null;

try {
  if (isFirebaseConfigured) {
    app = initializeApp(firebaseConfig);
    _auth = getAuth(app);
    _db = getFirestore(app);
  }
} catch (e) {
  console.warn('Firebase init failed — check your .env.local', e);
}

export const auth = _auth!;
export const db = _db!;


// ─── Auth helpers ───────────────────────────────────────────────────────────
export const login = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export const register = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password);

export const logout = () => signOut(auth);

export const changePassword = (user: User, newPassword: string) =>
  updatePassword(user, newPassword);

export { onAuthStateChanged, type User };

// ─── User profile ────────────────────────────────────────────────────────────
export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: 'admin' | 'user';
  createdAt: Timestamp;
}

export const createUserProfile = async (uid: string, email: string, role: 'admin' | 'user' = 'user') => {
  await setDoc(doc(db, 'users', uid), {
    uid,
    email,
    role,
    createdAt: Timestamp.now(),
  });
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
};

// ─── Training logs ───────────────────────────────────────────────────────────
export interface SetLog {
  setIndex: number;
  weight: number;
  reps: number;
  completed: boolean;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: SetLog[];
  notes?: string;
}

export interface WorkoutLog {
  id?: string;
  uid: string;
  workoutType: 'A' | 'B';
  date: string; // YYYY-MM-DD
  exercises: ExerciseLog[];
  createdAt: Timestamp;
  completed: boolean;
  completionTime?: string; // e.g., "18:45"
}

export const saveWorkoutLog = async (log: Omit<WorkoutLog, 'id'>) => {
  const ref = await addDoc(collection(db, 'workoutLogs'), log);
  return ref.id;
};

export const deleteWorkoutLog = async (id: string) => {
  await deleteDoc(doc(db, 'workoutLogs', id));
};

export const updateWorkoutLog = async (id: string, updates: Partial<WorkoutLog>) => {
  await updateDoc(doc(db, 'workoutLogs', id), updates);
};

export const getUserWorkoutLogs = (uid: string, callback: (logs: WorkoutLog[]) => void) => {
  const q = query(
    collection(db, 'workoutLogs'),
    where('uid', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    const logs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as WorkoutLog));
    callback(logs);
  });
};

// ─── Meal logs ───────────────────────────────────────────────────────────────
export interface MealLog {
  id?: string;
  uid: string;
  date: string;
  meals: {
    mealIndex: number;
    eaten: boolean;
    selectedFoods: string[];
    notes?: string;
  }[];
  createdAt: Timestamp;
}

export const saveMealLog = async (log: Omit<MealLog, 'id'>) => {
  // Upsert by uid + date
  const q = query(
    collection(db, 'mealLogs'),
    where('uid', '==', log.uid),
    where('date', '==', log.date)
  );
  const snap = await getDocs(q);
  if (!snap.empty) {
    await updateDoc(snap.docs[0].ref, { meals: log.meals });
    return snap.docs[0].id;
  }
  const ref = await addDoc(collection(db, 'mealLogs'), log);
  return ref.id;
};

export const getMealLogForDate = async (uid: string, date: string): Promise<MealLog | null> => {
  const q = query(
    collection(db, 'mealLogs'),
    where('uid', '==', uid),
    where('date', '==', date)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as MealLog;
};

export const getUserMealLogs = (uid: string, callback: (logs: MealLog[]) => void) => {
  const q = query(
    collection(db, 'mealLogs'),
    where('uid', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as MealLog)));
  });
};

// ─── Supplement logs ─────────────────────────────────────────────────────────
export interface SupplementLog {
  id?: string;
  uid: string;
  date: string;
  taken: { [supplementId: string]: boolean };
  createdAt: Timestamp;
}

export const saveSupplementLog = async (log: Omit<SupplementLog, 'id'>) => {
  const q = query(
    collection(db, 'supplementLogs'),
    where('uid', '==', log.uid),
    where('date', '==', log.date)
  );
  const snap = await getDocs(q);
  if (!snap.empty) {
    await updateDoc(snap.docs[0].ref, { taken: log.taken });
    return snap.docs[0].id;
  }
  const ref = await addDoc(collection(db, 'supplementLogs'), log);
  return ref.id;
};

export const getSupplementLogForDate = async (uid: string, date: string): Promise<SupplementLog | null> => {
  const q = query(
    collection(db, 'supplementLogs'),
    where('uid', '==', uid),
    where('date', '==', date)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as SupplementLog;
};

export const getUserSupplementLogs = (uid: string, callback: (logs: SupplementLog[]) => void) => {
  const q = query(
    collection(db, 'supplementLogs'),
    where('uid', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as SupplementLog)));
  });
};

export interface CustomProgram {
  workoutA: any;
  workoutB: any;
  meals: any[];
  supplements: any[];
}

export const saveCustomProgram = async (uid: string, program: CustomProgram) => {
  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, { customProgram: program }, { merge: true });
};

export const getCustomProgram = async (uid: string): Promise<CustomProgram | null> => {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return null;
  const data = snap.data();
  return data.customProgram || null;
};

export { Timestamp };
