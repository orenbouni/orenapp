import { useState, useEffect } from 'react';
import './index.css';
import './firebase'; // ensure firebase initializes if configured
import { DEMO_MODE, DEMO_USER, localGetCustomProgram } from './localStore';
import { useAuth } from './hooks/useAuth';
import { logout, getCustomProgram } from './firebase';
import { TrainingScreen } from './screens/TrainingScreen';
import { MealsScreen } from './screens/MealsScreen';
import { SupplementsScreen } from './screens/SupplementsScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { Navigation } from './components/Navigation';

// Default static programs
import { workoutA as defaultWorkoutA, workoutB as defaultWorkoutB } from './data/training';
import { meals as defaultMeals } from './data/meals';
import { supplements as defaultSupplements } from './data/supplements';

type Screen = 'training' | 'meals' | 'supplements' | 'history' | 'library' | 'profile';

// Minimal User shape compatible with firebase User
const demoUser = {
  uid: DEMO_USER.uid,
  email: DEMO_USER.email,
} as { uid: string; email: string } & import('./firebase').User;

function App() {
  const { user: firebaseUser, loading } = useAuth();
  const [screen, setScreen] = useState<Screen>('training');
  const [customProgram, setCustomProgram] = useState<any | null>(() => {
    if (DEMO_MODE) {
      return localGetCustomProgram();
    }
    const cached = localStorage.getItem('fittrack_custom_program');
    return cached ? JSON.parse(cached) : null;
  });
  const [programRefreshTrigger, setProgramRefreshTrigger] = useState(0);

  useEffect(() => {
    document.title = 'FitTrack — תוכנית אורן בוני';
  }, []);

  // Auto-login to shared oren account in Firebase mode to bypass login screen
  useEffect(() => {
    if (DEMO_MODE || loading || firebaseUser) return;
    
    const autoLogin = async () => {
      try {
        const { login, register, createUserProfile } = await import('./firebase');
        try {
          await login('oren@myfitapp.com', 'Aa123456');
        } catch (err: any) {
          // If login fails, try registering the account (in case it is a new project)
          try {
            const { user: registeredUser } = await register('oren@myfitapp.com', 'Aa123456');
            await createUserProfile(registeredUser.uid, 'oren@myfitapp.com');
          } catch (regErr) {
            console.error('Auto registration failed:', regErr);
          }
        }
      } catch (err) {
        console.error('Failed to import firebase helpers:', err);
      }
    };
    autoLogin();
  }, [firebaseUser, loading]);

  // In demo mode, skip Firebase entirely and use local storage
  const user = DEMO_MODE ? demoUser : firebaseUser;
  const isLoading = DEMO_MODE ? false : loading;

  // Load custom user program if available
  useEffect(() => {
    const loadProgram = async () => {
      if (!user) return;
      try {
        if (DEMO_MODE) {
          const prog = localGetCustomProgram();
          setCustomProgram(prog);
        } else {
          const prog = await getCustomProgram(user.uid);
          setCustomProgram(prog);
          if (prog) {
            localStorage.setItem('fittrack_custom_program', JSON.stringify(prog));
          } else {
            localStorage.removeItem('fittrack_custom_program');
          }
        }
      } catch (err) {
        console.error('Error loading custom program:', err);
      }
    };
    loadProgram();
  }, [user, programRefreshTrigger]);


  const handleLogout = async () => {
    if (!DEMO_MODE) await logout();
  };

  const forceProgramRefresh = () => {
    setProgramRefreshTrigger(prev => prev + 1);
  };

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div style={{ fontSize: 48, marginBottom: 12 }}>💪</div>
        <div className="spinner" />
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>FitTrack טוען...</p>
      </div>
    );
  }

  if (!user && !DEMO_MODE) {
    return (
      <div className="loading-screen">
        <div style={{ fontSize: 48, marginBottom: 12 }}>💪</div>
        <div className="spinner" />
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>מתחבר באופן מאובטח ל-Firebase...</p>
      </div>
    );
  }

  const activeUser = user!;

  // Resolve dynamic programs (use custom if uploaded, fallback to default)
  const activeWorkoutA = customProgram?.workoutA || defaultWorkoutA;
  const activeWorkoutB = customProgram?.workoutB || defaultWorkoutB;
  const activeMeals = customProgram?.meals || defaultMeals;
  const activeSupplements = customProgram?.supplements || defaultSupplements;

  const renderScreen = () => {
    switch (screen) {
      case 'training':
        return (
          <TrainingScreen
            user={activeUser}
            workoutA={activeWorkoutA}
            workoutB={activeWorkoutB}
          />
        );
      case 'meals':
        return (
          <MealsScreen
            user={activeUser}
            meals={activeMeals}
          />
        );
      case 'supplements':
        return (
          <SupplementsScreen
            user={activeUser}
            supplements={activeSupplements}
          />
        );
      case 'history':
        return <HistoryScreen user={activeUser} />;
      case 'library':
        return <LibraryScreen />;
      case 'profile':
        return (
          <ProfileScreen
            user={activeUser}
            onLogout={handleLogout}
            onProgramUpdated={forceProgramRefresh}
          />
        );
    }
  };

  return (
    <div className="app-layout">
      <Navigation
        activeScreen={screen}
        onNavigate={(s) => setScreen(s as Screen)}
        user={activeUser}
        onLogout={handleLogout}
        demoMode={DEMO_MODE}
      />
      <main className="main-content">
        {DEMO_MODE && (
          <div className="info-box info-box-orange" style={{ marginBottom: 20, fontSize: 13, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>🔧</span>
            <span>
              <strong>מצב הדגמה</strong> — הנתונים נשמרים מקומית במכשיר זה בלבד.{' '}
              חבר Firebase לסנכרון בין מכשירים.
            </span>
          </div>
        )}
        {renderScreen()}
      </main>
    </div>
  );
}

export default App;
