import React, { useState, useEffect } from 'react';
import { mealRules } from '../data/meals';
import { DEMO_MODE, localSaveMeal, localGetMealForDate, type MealLog as LocalMealLog } from '../localStore';
import { saveMealLog, getMealLogForDate, Timestamp } from '../firebase';
import type { User } from '../firebase';
import { format } from 'date-fns';

interface Props {
  user: User | { uid: string; email: string | null };
  meals: any[];
}

interface MealState {
  eaten: boolean;
  selectedFoods: string[];
  expanded: boolean;
  notes: string;
}

export const MealsScreen: React.FC<Props> = ({ user, meals }) => {
  const today = format(new Date(), 'yyyy-MM-dd');
  const [mealStates, setMealStates] = useState<MealState[]>(
    meals.map(() => ({ eaten: false, selectedFoods: [] as string[], expanded: false, notes: '' }))
  );
  const [showRules, setShowRules] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLog = async () => {
      setLoading(true);
      let currentStates = meals.map(() => ({ eaten: false, selectedFoods: [] as string[], expanded: false, notes: '' }));
      
      let log: LocalMealLog | null = null;
      if (DEMO_MODE) {
        log = localGetMealForDate(today);
      } else {
        log = await getMealLogForDate(user.uid, today) as LocalMealLog | null;
      }
      if (log) {
        currentStates = currentStates.map((s, i) => {
          const ex = log!.meals.find((m) => m.mealIndex === i);
          return ex ? { ...s, eaten: ex.eaten, selectedFoods: ex.selectedFoods || ([] as string[]), notes: ex.notes || '' } : s;
        });
      }
      setMealStates(currentStates);
      setLoading(false);
    };
    loadLog();
  }, [user.uid, today, meals]);

  const toggleEaten = (mealIdx: number) =>
    setMealStates((prev) => prev.map((s, i) => i === mealIdx ? { ...s, eaten: !s.eaten } : s));

  const toggleExpanded = (mealIdx: number) =>
    setMealStates((prev) => prev.map((s, i) => i === mealIdx ? { ...s, expanded: !s.expanded } : s));

  const handleSave = async () => {
    setSaving(true);
    try {
      const mealData = mealStates.map((s, i) => ({
        mealIndex: i,
        eaten: s.eaten,
        selectedFoods: s.selectedFoods,
        notes: s.notes,
      }));
      if (DEMO_MODE) {
        localSaveMeal({ uid: user.uid, date: today, meals: mealData, createdAt: Date.now() });
      } else {
        await saveMealLog({ uid: user.uid, date: today, meals: mealData, createdAt: Timestamp.now() });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const mealsEaten = mealStates.filter((s) => s.eaten).length;
  const progress = (mealsEaten / meals.length) * 100;

  if (loading) return <div className="loading-screen" style={{ height: 'auto', minHeight: 300 }}><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">🥗 תוכנית תזונה</h1>
          <p className="page-subtitle">{format(new Date(), 'dd/MM/yyyy')} • תפריט חיטוב ראשוני</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline" onClick={() => setShowRules(!showRules)}>📋 כללים</button>
          <button className={`btn ${saved ? 'btn-success' : 'btn-primary'}`} onClick={handleSave} disabled={saving}>
            {saving ? '⏳' : saved ? '✅ נשמר!' : '💾 שמור'}
          </button>
        </div>
      </div>

      {showRules && (
        <div className="card fade-in" style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>📋 כללי התפריט</h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {mealRules.map((r, i) => (
              <li key={i} style={{ display: 'flex', gap: 8, fontSize: 14, color: 'var(--text-secondary)' }}>
                <span style={{ color: 'var(--accent-blue)' }}>•</span> {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
          <span style={{ color: 'var(--text-secondary)' }}>ארוחות היום</span>
          <span style={{ fontWeight: 700, color: 'var(--accent-green)' }}>{mealsEaten}/{meals.length} ארוחות</span>
        </div>
        <div className="progress-bar"><div className="progress-fill progress-fill-green" style={{ width: `${progress}%` }} /></div>
        {progress === 100 && <div className="info-box info-box-green" style={{ marginTop: 12 }}>🌟 מעולה! אכלת את כל הארוחות היום!</div>}
      </div>

      <div className="info-box info-box-blue" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 20 }}>💧</span>
        <span>שתה לפחות 3 ליטר מים ביום • 12,000 צעדים אירובי</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {meals.map((meal, mIdx) => {
          const state = mealStates[mIdx];
          return (
            <div key={meal.index} className="card" style={{ border: state.eaten ? '1px solid rgba(16,185,129,0.4)' : '1px solid var(--border)', transition: 'all 0.2s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className={`checkbox-custom ${state.eaten ? 'checked' : ''}`}
                  style={{ cursor: 'pointer', flexShrink: 0, width: 30, height: 30, borderRadius: 50 }}
                  onClick={() => toggleEaten(mIdx)}>
                  {state.eaten && '✓'}
                </div>
                <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => toggleExpanded(mIdx)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 16 }}>{meal.nameHe}</span>
                    <span className="badge badge-blue">⏰ {meal.time}</span>
                    {state.eaten && <span className="badge badge-green">✓ נאכל</span>}
                    {meal.waterCups && <span className="badge badge-blue">💧 ×{meal.waterCups}</span>}
                  </div>
                  {meal.note && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>{meal.note}</div>}
                </div>
                <span style={{ color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18 }} onClick={() => toggleExpanded(mIdx)}>
                  {state.expanded ? '▲' : '▼'}
                </span>
              </div>

              {state.expanded && (
                <div style={{ marginTop: 14 }} className="fade-in">
                  <div className="divider" />
                  {meal.categories.map((cat: any, cIdx: number) => (
                    <div key={cIdx} style={{ marginBottom: 16 }}>
                       <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>{cat.label}</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {cat.options.map((food: any) => {
                          const parsedSelected = state.selectedFoods.map(item => {
                            const parts = item.split('|');
                            return { id: parts[0], qty: parts[1] || '' };
                          });
                          const selected = parsedSelected.some(p => p.id === food.id);
                          const qty = parsedSelected.find(p => p.id === food.id)?.qty || food.amount || '';

                          return (
                            <div key={food.id} className="checkbox-row" 
                              onClick={() => {
                                setMealStates(prev => prev.map((s, idx) => {
                                  if (idx !== mIdx) return s;
                                  const alreadySelected = s.selectedFoods.some(item => item.split('|')[0] === food.id);
                                  const nextSelected = alreadySelected
                                    ? s.selectedFoods.filter(item => item.split('|')[0] !== food.id)
                                    : [...s.selectedFoods, `${food.id}|${food.amount || ''}`];
                                  return { ...s, selectedFoods: nextSelected };
                                }));
                              }}
                              style={{ background: selected ? 'rgba(16,185,129,0.07)' : undefined, gap: 12 }}>
                              <div className={`checkbox-custom ${selected ? 'checked' : ''}`}>{selected && '✓'}</div>
                              <span style={{ fontSize: 14, flex: 1 }}>{food.name}</span>
                              {selected ? (
                                <input
                                  className="input"
                                  type="text"
                                  style={{ width: 120, padding: '2px 8px', fontSize: 12, height: 26, background: 'var(--bg-input)', border: '1px solid var(--border)', textAlign: 'right' }}
                                  value={qty}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    const newQty = e.target.value;
                                    setMealStates(prev => prev.map((s, idx) => {
                                      if (idx !== mIdx) return s;
                                      const updated = s.selectedFoods.map(item => {
                                        const parts = item.split('|');
                                        if (parts[0] === food.id) {
                                          return `${food.id}|${newQty}`;
                                        }
                                        return item;
                                      });
                                      return { ...s, selectedFoods: updated };
                                    }));
                                  }}
                                  placeholder="כמות/משקל"
                                />
                              ) : (
                                food.amount && <span className="badge badge-blue" style={{ fontSize: 11 }}>{food.amount}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  
                  {/* Meal notes textarea */}
                  <div style={{ marginTop: 14 }}>
                    <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>הערות לארוחה זו:</label>
                    <textarea
                      className="input"
                      rows={2}
                      placeholder="הוסף הערות (למשל: אכלתי רק חצי מהפחמימה, הרגשתי שבע מאוד...)"
                      value={state.notes || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setMealStates(prev => prev.map((s, idx) => idx === mIdx ? { ...s, notes: val } : s));
                      }}
                      style={{ resize: 'vertical', width: '100%', fontSize: 13, textAlign: 'right' }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
