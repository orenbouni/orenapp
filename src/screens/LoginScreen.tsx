import React, { useState } from 'react';
import { login, register, createUserProfile } from '../firebase';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const formattedEmail = email.includes('@') ? email : `${email.trim()}@myfitapp.com`;
      if (mode === 'login') {
        await login(formattedEmail, password);
      } else {
        const { user } = await register(formattedEmail, password);
        await createUserProfile(user.uid, user.email || formattedEmail);
      }
      onLogin();
    } catch (err: unknown) {
      const msg = (err as { message?: string }).message || '';
      if (msg.includes('user-not-found') || msg.includes('wrong-password') || msg.includes('invalid-credential')) {
        setError('אימייל או סיסמה שגויים');
      } else if (msg.includes('email-already-in-use')) {
        setError('האימייל כבר רשום במערכת');
      } else if (msg.includes('weak-password')) {
        setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      } else {
        setError('שגיאה — אנא נסה שוב');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-blob blob-1" />
        <div className="login-blob blob-2" />
      </div>

      <div className="login-container fade-in">
        {/* Logo */}
        <div className="login-logo">
          <span className="login-logo-icon">💪</span>
          <h1 className="login-logo-title">FitTrack</h1>
          <p className="login-logo-sub">תוכנית האימונים של אורן בוני</p>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button className={`tab ${mode === 'login' ? 'active' : ''}`} onClick={() => setMode('login')}>
            כניסה
          </button>
          <button className={`tab ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>
            הרשמה
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">שם משתמש או אימייל</label>
            <input
              className="input"
              type="text"
              placeholder="oren או your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              dir="ltr"
            />
          </div>
          <div className="form-group">
            <label className="form-label">סיסמה</label>
            <input
              className="input"
              type="password"
              placeholder="לפחות 6 תווים"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="info-box info-box-orange" style={{ marginBottom: 12 }}>
              ⚠️ {error}
            </div>
          )}

          <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
            {loading ? '⏳ טוען...' : mode === 'login' ? '🚀 כניסה' : '✨ הרשמה'}
          </button>
        </form>

        {/* Features */}
        <div className="login-features">
          <div className="feature-pill">🏋️ מעקב אימונים</div>
          <div className="feature-pill">🥗 תוכנית תזונה</div>
          <div className="feature-pill">💊 תוספי מזון</div>
          <div className="feature-pill">📊 היסטוריה</div>
        </div>
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          background: var(--bg-primary);
          padding: 24px;
        }
        .login-bg {
          position: fixed;
          inset: 0;
          pointer-events: none;
        }
        .login-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.12;
        }
        .blob-1 {
          width: 500px; height: 500px;
          background: var(--accent-blue);
          top: -100px; right: -100px;
        }
        .blob-2 {
          width: 400px; height: 400px;
          background: var(--accent-purple);
          bottom: -80px; left: -80px;
        }
        .login-container {
          width: 100%;
          max-width: 420px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 36px 32px;
          box-shadow: 0 24px 80px rgba(0,0,0,0.6);
          position: relative;
          z-index: 1;
        }
        .login-logo {
          text-align: center;
          margin-bottom: 28px;
        }
        .login-logo-icon { font-size: 48px; display: block; margin-bottom: 8px; }
        .login-logo-title {
          font-size: 32px; font-weight: 900;
          background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 4px;
        }
        .login-logo-sub { font-size: 13px; color: var(--text-secondary); }
        .login-form { margin-bottom: 24px; }
        .login-features {
          display: flex; gap: 8px; flex-wrap: wrap; justify-content: center;
        }
        .feature-pill {
          padding: 5px 12px;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 999px;
          font-size: 12px;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  );
};
