import { useState, useEffect } from 'react';
import './index.css';
import './firebase'; // ensure firebase initializes if configured
import { DEMO_MODE, DEMO_USER } from './localStore';
import { useAuth } from './hooks/useAuth';
import { logout } from './firebase';
import { LoginScreen } from './screens/LoginScreen';
import { TrainingScreen } from './screens/TrainingScreen';
import { MealsScreen } from './screens/MealsScreen';
import { SupplementsScreen } from './screens/SupplementsScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { Navigation } from './components/Navigation';

type Screen = 'training' | 'meals' | 'supplements' | 'history';

// Minimal User shape compatible with firebase User
const demoUser = {
  uid: DEMO_USER.uid,
  email: DEMO_USER.email,
} as { uid: string; email: string } & import('./firebase').User;

function App() {
  const { user: firebaseUser, loading } = useAuth();
  const [screen, setScreen] = useState<Screen>('training');

  useEffect(() => {
    document.title = 'FitTrack — תוכנית אורן בוני';
  }, []);

  // In demo mode, skip Firebase entirely and use local storage
  const user = DEMO_MODE ? demoUser : firebaseUser;
  const isLoading = DEMO_MODE ? false : loading;

  const handleLogout = async () => {
    if (!DEMO_MODE) await logout();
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
    return <LoginScreen onLogin={() => {}} />;
  }

  const activeUser = user!;

  const renderScreen = () => {
    switch (screen) {
      case 'training':    return <TrainingScreen user={activeUser} />;
      case 'meals':       return <MealsScreen user={activeUser} />;
      case 'supplements': return <SupplementsScreen user={activeUser} />;
      case 'history':     return <HistoryScreen user={activeUser} />;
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
