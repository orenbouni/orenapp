import React, { useState } from 'react';

export const SetupScreen: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const envContent = `VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=myfitapp-8226e.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=myfitapp-8226e
VITE_FIREBASE_STORAGE_BUCKET=myfitapp-8226e.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(envContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      fontFamily: 'Heebo, sans-serif',
    }}>
      {/* Background blobs */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', width: 400, height: 400, background: 'var(--accent-blue)', borderRadius: '50%', filter: 'blur(100px)', opacity: 0.08, top: -100, right: -100 }} />
        <div style={{ position: 'absolute', width: 300, height: 300, background: 'var(--accent-purple)', borderRadius: '50%', filter: 'blur(100px)', opacity: 0.08, bottom: -80, left: -80 }} />
      </div>

      <div className="fade-in" style={{
        width: '100%',
        maxWidth: 560,
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 20,
        padding: '36px 32px',
        boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>💪</div>
          <h1 style={{
            fontSize: 28, fontWeight: 900, marginBottom: 6,
            background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            FitTrack
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>נדרש חיבור Firebase כדי להפעיל את האפליקציה</p>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
          {/* Step 1 */}
          <div className="card" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--accent-blue-glow)', border: '1px solid rgba(59,130,246,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 13, color: 'var(--accent-blue-light)', flexShrink: 0,
              }}>1</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>צור קובץ .env.local</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  בתוך תיקיית הפרויקט{' '}
                  <code style={{ background: 'var(--bg-input)', padding: '1px 6px', borderRadius: 4, fontSize: 12, color: 'var(--accent-blue-light)' }}>
                    /Users/oren/Documents/GIT/orenapp/
                  </code>
                </div>
                <div style={{ marginTop: 10, background: 'var(--bg-input)', borderRadius: 8, padding: '10px 14px', fontSize: 12, fontFamily: 'monospace', color: '#94a3b8', direction: 'ltr', textAlign: 'left' }}>
                  <div style={{ color: '#64748b', marginBottom: 4 }}># Terminal command:</div>
                  cp .env.example .env.local
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="card" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--accent-blue-glow)', border: '1px solid rgba(59,130,246,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 13, color: 'var(--accent-blue-light)', flexShrink: 0,
              }}>2</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>הוסף את ערכי Firebase שלך</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
                  Firebase Console → ⚙️ Project Settings → Your apps → Web app → Config
                </div>
                <div style={{
                  background: 'var(--bg-input)', borderRadius: 8, padding: '12px 14px',
                  fontSize: 12, fontFamily: 'monospace', color: '#94a3b8', direction: 'ltr',
                  textAlign: 'left', lineHeight: 1.8, position: 'relative',
                }}>
                  {envContent}
                  <button
                    onClick={copyToClipboard}
                    style={{
                      position: 'absolute', top: 8, left: 8,
                      background: copied ? 'var(--accent-green)' : 'var(--bg-card)',
                      border: '1px solid var(--border)', borderRadius: 6,
                      color: copied ? 'white' : 'var(--text-secondary)',
                      fontSize: 11, padding: '3px 8px', cursor: 'pointer',
                      fontFamily: 'Heebo, sans-serif',
                    }}
                  >
                    {copied ? '✓ הועתק' : 'העתק'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="card" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--accent-green-glow)', border: '1px solid rgba(16,185,129,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 13, color: 'var(--accent-green)', flexShrink: 0,
              }}>3</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>הפעל מחדש את השרת</div>
                <div style={{ background: 'var(--bg-input)', borderRadius: 8, padding: '10px 14px', fontSize: 12, fontFamily: 'monospace', color: '#94a3b8', direction: 'ltr', textAlign: 'left' }}>
                  <div style={{ color: '#64748b', marginBottom: 4 }}># Stop server (Ctrl+C), then:</div>
                  npm run dev
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Firebase console link */}
        <a
          href="https://console.firebase.google.com/project/myfitapp-8226e/settings/general"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '12px 24px', borderRadius: 10,
            background: 'var(--accent-blue)', color: 'white',
            textDecoration: 'none', fontWeight: 700, fontSize: 15,
            boxShadow: '0 0 20px rgba(59,130,246,0.3)',
          }}
        >
          🔥 פתח את Firebase Console
        </a>

        <p style={{ textAlign: 'center', marginTop: 14, fontSize: 12, color: 'var(--text-muted)' }}>
          צריך עזרה? ראה את קובץ{' '}
          <code style={{ color: 'var(--accent-blue-light)' }}>SETUP.md</code>{' '}
          בתיקיית הפרויקט
        </p>
      </div>
    </div>
  );
};
