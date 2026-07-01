// ─── Demo / Offline Mode ─────────────────────────────────────────────────────
// When Firebase is not configured, the app runs fully offline using localStorage.
// All data is saved locally and persists between sessions on this device.

export const DEMO_MODE = !import.meta.env.VITE_FIREBASE_API_KEY;

export const DEMO_USER = {
  uid: 'demo-user',
  email: 'demo@fittrack.app',
  displayName: 'אורן בוני',
};

// ─── Local Storage helpers ────────────────────────────────────────────────────
function lsGet<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function lsSet(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// ─── Types (mirrors firebase.ts) ─────────────────────────────────────────────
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
  id: string;
  uid: string;
  workoutType: 'A' | 'B';
  date: string;
  exercises: ExerciseLog[];
  createdAt: number;
  completed: boolean;
  completionTime?: string;
}

export interface MealLogEntry {
  mealIndex: number;
  eaten: boolean;
  selectedFoods: string[];
  notes?: string;
}

export interface MealLog {
  id: string;
  uid: string;
  date: string;
  meals: MealLogEntry[];
  createdAt: number;
}

export interface SupplementLog {
  id: string;
  uid: string;
  date: string;
  taken: Record<string, boolean>;
  createdAt: number;
}

// ─── Workout log helpers ──────────────────────────────────────────────────────
const WORKOUT_KEY = 'fittrack_workouts';

export function localSaveWorkout(log: Omit<WorkoutLog, 'id'>): string {
  const logs = lsGet<WorkoutLog[]>(WORKOUT_KEY, []);
  const id = `w_${Date.now()}`;
  logs.unshift({ ...log, id });
  lsSet(WORKOUT_KEY, logs);
  return id;
}

export function localGetWorkouts(): WorkoutLog[] {
  return lsGet<WorkoutLog[]>(WORKOUT_KEY, []);
}

export function localDeleteWorkout(id: string) {
  const logs = lsGet<WorkoutLog[]>(WORKOUT_KEY, []);
  const filtered = logs.filter((l) => l.id !== id);
  lsSet(WORKOUT_KEY, filtered);
}

export function localUpdateWorkout(id: string, updates: Partial<WorkoutLog>) {
  const logs = lsGet<WorkoutLog[]>(WORKOUT_KEY, []);
  const idx = logs.findIndex((l) => l.id === id);
  if (idx >= 0) {
    logs[idx] = { ...logs[idx], ...updates };
    lsSet(WORKOUT_KEY, logs);
  }
}


// ─── Meal log helpers ─────────────────────────────────────────────────────────
const MEAL_KEY = 'fittrack_meals';

export function localSaveMeal(log: Omit<MealLog, 'id'>): string {
  const logs = lsGet<MealLog[]>(MEAL_KEY, []);
  const existing = logs.findIndex((l) => l.date === log.date && l.uid === log.uid);
  if (existing >= 0) {
    logs[existing] = { ...logs[existing], meals: log.meals };
    lsSet(MEAL_KEY, logs);
    return logs[existing].id;
  }
  const id = `m_${Date.now()}`;
  logs.unshift({ ...log, id });
  lsSet(MEAL_KEY, logs);
  return id;
}

export function localGetMealForDate(date: string): MealLog | null {
  const logs = lsGet<MealLog[]>(MEAL_KEY, []);
  return logs.find((l) => l.date === date) || null;
}

export function localGetAllMeals(): MealLog[] {
  return lsGet<MealLog[]>(MEAL_KEY, []);
}

// ─── Supplement log helpers ───────────────────────────────────────────────────
const SUPP_KEY = 'fittrack_supplements';

export function localSaveSupplements(log: Omit<SupplementLog, 'id'>): string {
  const logs = lsGet<SupplementLog[]>(SUPP_KEY, []);
  const existing = logs.findIndex((l) => l.date === log.date && l.uid === log.uid);
  if (existing >= 0) {
    logs[existing] = { ...logs[existing], taken: log.taken };
    lsSet(SUPP_KEY, logs);
    return logs[existing].id;
  }
  const id = `s_${Date.now()}`;
  logs.unshift({ ...log, id });
  lsSet(SUPP_KEY, logs);
  return id;
}

export function localGetSupplementsForDate(date: string): SupplementLog | null {
  const logs = lsGet<SupplementLog[]>(SUPP_KEY, []);
  return logs.find((l) => l.date === date) || null;
}

export function localGetAllSupplements(): SupplementLog[] {
  return lsGet<SupplementLog[]>(SUPP_KEY, []);
}

// ─── Custom Program helpers ───────────────────────────────────────────────────
const CUSTOM_PROGRAM_KEY = 'fittrack_custom_program';

export function localSaveCustomProgram(program: any) {
  lsSet(CUSTOM_PROGRAM_KEY, program);
}

export function localGetCustomProgram(): any | null {
  return lsGet<any | null>(CUSTOM_PROGRAM_KEY, null);
}
