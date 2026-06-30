import React from 'react';
import type { User } from '../firebase';

interface NavProps {
  activeScreen: string;
  onNavigate: (screen: string) => void;
  user: User | { uid: string; email: string | null };
  onLogout: () => void;
  demoMode?: boolean;
}

const navItems = [
  { id: 'training',    label: 'אימון',     icon: '🏋️' },
  { id: 'meals',       label: 'תזונה',     icon: '🥗' },
  { id: 'supplements', label: 'תוספים',    icon: '💊' },
  { id: 'history',     label: 'היסטוריה',  icon: '📊' },
  { id: 'library',     label: 'ספרייה',    icon: '🔍' },
  { id: 'profile',     label: 'הגדרות',    icon: '⚙️' },
];

export const Navigation: React.FC<NavProps> = ({ activeScreen, onNavigate, user, onLogout, demoMode }) => {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="logo-icon">💪</span>
          <span className="logo-text">FitTrack</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeScreen === item.id ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          {demoMode && (
            <div style={{ fontSize: 11, color: 'var(--accent-orange)', marginBottom: 8, padding: '4px 8px', background: 'rgba(245,158,11,0.08)', borderRadius: 6, border: '1px solid rgba(245,158,11,0.2)', textAlign: 'center' }}>
              🔧 מצב הדגמה
            </div>
          )}
          <div className="user-email">{user?.email || 'אורן בוני'}</div>
          {!demoMode && (
            <button className="logout-btn" onClick={onLogout}>
              🚪 יציאה
            </button>
          )}
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="bottom-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`bottom-nav-item ${activeScreen === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="bottom-nav-icon">{item.icon}</span>
            <span className="bottom-nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};
