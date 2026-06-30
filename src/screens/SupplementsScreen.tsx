import React, { useState, useEffect } from 'react';
import { sessionLabels } from '../data/supplements';
import { DEMO_MODE, localSaveSupplements, localGetSupplementsForDate } from '../localStore';
import { saveSupplementLog, getSupplementLogForDate, Timestamp } from '../firebase';
import type { User } from '../firebase';
import { format } from 'date-fns';

interface Props {
  user: User | { uid: string; email: string | null };
  supplements: any[];
}

const SESSION_ORDER = ['morning', 'noon', 'evening', 'night'] as const;

export const SupplementsScreen: React.FC<Props> = ({ user, supplements }) => {
  const today = format(new Date(), 'yyyy-MM-dd');
  const [taken, setTaken] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState<string>('all');

  useEffect(() => {
    const load = async () => {
      let log: { taken: Record<string, boolean> } | null = null;
      if (DEMO_MODE) {
        log = localGetSupplementsForDate(today);
      } else {
        log = await getSupplementLogForDate(user.uid, today);
      }
      if (log) setTaken(log.taken);
      setLoading(false);
    };
    load();
  }, [user.uid, today]);

  const toggle = (id: string) => setTaken((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleSave = async () => {
    setSaving(true);
    try {
      if (DEMO_MODE) {
        localSaveSupplements({ uid: user.uid, date: today, taken, createdAt: Date.now() });
      } else {
        await saveSupplementLog({ uid: user.uid, date: today, taken, createdAt: Timestamp.now() });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const totalTaken = supplements.filter((s) => taken[s.id]).length;
  const progress = (totalTaken / supplements.length) * 100;
  const filteredSupplements = activeSession === 'all'
    ? supplements
    : supplements.filter((s) => s.sessions.includes(activeSession as 'morning' | 'noon' | 'evening' | 'night'));

  if (loading) return <div className="loading-screen" style={{ height: 'auto', minHeight: 300 }}><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">💊 תוספי תזונה</h1>
          <p className="page-subtitle">{format(new Date(), 'dd/MM/yyyy')} • {supplements.length} תוספים</p>
        </div>
        <button className={`btn ${saved ? 'btn-success' : 'btn-primary'}`} onClick={handleSave} disabled={saving}>
          {saving ? '⏳' : saved ? '✅ נשמר!' : '💾 שמור'}
        </button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
          <span style={{ color: 'var(--text-secondary)' }}>תוספים שנלקחו היום</span>
          <span style={{ fontWeight: 700, color: 'var(--accent-purple)' }}>{totalTaken}/{supplements.length}</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, var(--accent-purple), #a78bfa)' }} />
        </div>
        {progress === 100 && <div className="info-box info-box-green" style={{ marginTop: 12 }}>🌟 לקחת את כל התוספים היום!</div>}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', ...SESSION_ORDER].map((s) => (
          <button key={s} className="btn btn-outline" style={{
            fontSize: 13, padding: '6px 14px',
            background: activeSession === s ? 'var(--accent-blue-glow)' : undefined,
            borderColor: activeSession === s ? 'rgba(59,130,246,0.5)' : undefined,
            color: activeSession === s ? 'var(--accent-blue-light)' : undefined,
          }} onClick={() => setActiveSession(s)}>
            {s === 'all' ? '🔵 הכל' : sessionLabels[s]}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filteredSupplements.map((supp) => {
          const isTaken = taken[supp.id] || false;
          return (
            <div key={supp.id} className="card" style={{
              border: isTaken ? '1px solid rgba(16,185,129,0.4)' : '1px solid var(--border)',
              background: isTaken ? 'rgba(16,185,129,0.04)' : 'var(--bg-card)',
              transition: 'all 0.2s ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: isTaken ? 'var(--accent-green-glow)' : 'rgba(139,92,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0, border: `1px solid ${isTaken ? 'rgba(16,185,129,0.3)' : 'rgba(139,92,246,0.3)'}` }}>
                  {supp.emoji}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, fontSize: 16 }}>{supp.nameHe}</span>
                    {isTaken && <span className="badge badge-green">✓ נלקח</span>}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>💊 {supp.dosage} • {supp.timingHe}</div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {supp.sessions.map((s: any) => <span key={s} className="badge badge-purple" style={{ fontSize: 11 }}>{sessionLabels[s as keyof typeof sessionLabels]}</span>)}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
                  <div className={`checkbox-custom ${isTaken ? 'checked' : ''}`} style={{ cursor: 'pointer', width: 30, height: 30, borderRadius: 50 }} onClick={() => toggle(supp.id)}>
                    {isTaken && '✓'}
                  </div>
                  <a href={supp.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: 'var(--accent-blue)', textDecoration: 'none' }}>🛒 iHerb</a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>⏰ מדריך תזמון יומי</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {SESSION_ORDER.map((session) => {
            const sessionSupps = supplements.filter((s) => s.sessions.includes(session));
            if (sessionSupps.length === 0) return null;
            return (
              <div key={session}>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--accent-blue-light)', marginBottom: 6 }}>{sessionLabels[session]}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {sessionSupps.map((s) => <span key={s.id} style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.emoji} {s.nameHe}</span>)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
