import React, { useState, useEffect } from 'react';
import { DEMO_MODE, localGetWorkouts, localGetAllMeals, localGetAllSupplements, localSaveWorkout, localDeleteWorkout, localUpdateWorkout } from '../localStore';
import { getUserWorkoutLogs, getUserMealLogs, getUserSupplementLogs, saveWorkoutLog, deleteWorkoutLog, updateWorkoutLog, type WorkoutLog, type MealLog, type SupplementLog, Timestamp } from '../firebase';
import type { User } from '../firebase';
import { format, parseISO, subDays } from 'date-fns';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { workoutA, workoutB } from '../data/training';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

interface Props { user: User | { uid: string; email: string | null } }

export const HistoryScreen: React.FC<Props> = ({ user }) => {
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>(() => {
    const cached = localStorage.getItem(`cache_workout_logs_${user.uid}`);
    return cached ? JSON.parse(cached) : [];
  });
  const [mealLogs, setMealLogs] = useState<MealLog[]>(() => {
    const cached = localStorage.getItem(`cache_meal_logs_${user.uid}`);
    return cached ? JSON.parse(cached) : [];
  });
  const [suppLogs, setSuppLogs] = useState<SupplementLog[]>(() => {
    const cached = localStorage.getItem(`cache_supp_logs_${user.uid}`);
    return cached ? JSON.parse(cached) : [];
  });
  const [activeTab, setActiveTab] = useState<'overview' | 'training' | 'meals'>('overview');
  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [loading, setLoading] = useState(() => {
    const hasWorkout = !!localStorage.getItem(`cache_workout_logs_${user.uid}`);
    const hasMeal = !!localStorage.getItem(`cache_meal_logs_${user.uid}`);
    const hasSupp = !!localStorage.getItem(`cache_supp_logs_${user.uid}`);
    return !(hasWorkout && hasMeal && hasSupp);
  });

  // Add Past Workout modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pastDate, setPastDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [pastTime, setPastTime] = useState(format(new Date(), 'HH:mm'));
  const [pastType, setPastType] = useState<'A' | 'B'>('A');
  const [pastWeights, setPastWeights] = useState<Record<string, number>>({});
  const [pastReps, setPastReps] = useState<Record<string, number>>({});
  const [savingPast, setSavingPast] = useState(false);

  // Edit Workout Date/Time Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<WorkoutLog | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (DEMO_MODE) {
      setWorkoutLogs(localGetWorkouts() as unknown as WorkoutLog[]);
      setMealLogs(localGetAllMeals() as unknown as MealLog[]);
      setSuppLogs(localGetAllSupplements() as unknown as SupplementLog[]);
      setLoading(false);
    } else {
      let loaded = 0;
      const check = () => { loaded++; if (loaded === 3) setLoading(false); };
      const u1 = getUserWorkoutLogs(user.uid, (l) => {
        setWorkoutLogs(l);
        localStorage.setItem(`cache_workout_logs_${user.uid}`, JSON.stringify(l));
        check();
      });
      const u2 = getUserMealLogs(user.uid, (l) => {
        setMealLogs(l);
        localStorage.setItem(`cache_meal_logs_${user.uid}`, JSON.stringify(l));
        check();
      });
      const u3 = getUserSupplementLogs(user.uid, (l) => {
        setSuppLogs(l);
        localStorage.setItem(`cache_supp_logs_${user.uid}`, JSON.stringify(l));
        check();
      });
      return () => { u1(); u2(); u3(); };
    }
  }, [user.uid]);

  const openEditModal = (log: WorkoutLog) => {
    setEditingLog(log);
    setEditDate(log.date);
    setEditTime(log.completionTime || '12:00');
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingLog) return;
    setSavingEdit(true);
    try {
      if (DEMO_MODE) {
        localUpdateWorkout(editingLog.id!, { date: editDate, completionTime: editTime });
        setWorkoutLogs(localGetWorkouts() as unknown as WorkoutLog[]);
      } else {
        await updateWorkoutLog(editingLog.id!, { date: editDate, completionTime: editTime });
      }
      setIsEditModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingEdit(false);
    }
  };


  const handleDeleteWorkout = async (id: string) => {
    if (!confirm('האם אתה בטוח שברצונך למחוק אימון זה מההיסטוריה?')) return;
    try {
      if (DEMO_MODE) {
        localDeleteWorkout(id);
        setWorkoutLogs(localGetWorkouts() as unknown as WorkoutLog[]);
      } else {
        await deleteWorkoutLog(id);
      }
    } catch (err) {
      console.error('Failed to delete workout log:', err);
    }
  };

  const totalWorkouts = workoutLogs.length;
  const avgMealsPerDay = mealLogs.length > 0
    ? (mealLogs.reduce((acc, l) => acc + l.meals.filter((m) => m.eaten).length, 0) / mealLogs.length).toFixed(1)
    : '—';
  const totalSuppDays = suppLogs.length;

  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = format(subDays(new Date(), 13 - i), 'yyyy-MM-dd');
    return {
      date: d,
      hasWorkout: workoutLogs.some((l) => l.date === d),
      hasMeals: mealLogs.some((l) => l.date === d && l.meals.some((m) => m.eaten)),
    };
  });

  const exerciseNames = Array.from(new Set(workoutLogs.flatMap((l) => l.exercises.map((e) => e.exerciseName))));

  const weightData = workoutLogs
    .filter((l) => l.exercises.some((e) => e.exerciseName === selectedExercise))
    .slice(0, 10).reverse()
    .map((l) => {
      const ex = l.exercises.find((e) => e.exerciseName === selectedExercise);
      return { date: l.date, weight: ex ? Math.max(...ex.sets.map((s) => s.weight || 0)) : 0 };
    });

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
    const log = mealLogs.find((l) => l.date === d);
    return { date: d, meals: log ? log.meals.filter((m) => m.eaten).length : 0 };
  });

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a2235', titleColor: '#f1f5f9', bodyColor: '#94a3b8', borderColor: '#1e3a5f', borderWidth: 1 } },
    scales: { x: { grid: { color: '#1e3a5f' }, ticks: { color: '#94a3b8' } }, y: { grid: { color: '#1e3a5f' }, ticks: { color: '#94a3b8' } } },
  };

  const handleSavePastWorkout = async () => {
    setSavingPast(true);
    const template = pastType === 'A' ? workoutA : workoutB;
    try {
      const exercises = template.exercises.map((ex) => ({
        exerciseId: ex.id,
        exerciseName: ex.name,
        sets: ex.sets.map((s, i) => {
          const key = `${ex.id}_${i}`;
          const w = pastWeights[key] || 0;
          const r = pastReps[key] || s.reps;
          return {
            setIndex: i,
            weight: w,
            reps: r,
            repsMin: r,
            repsMax: r,
            type: s.type,
            toFailure: s.toFailure,
            completed: w > 0 || r > 0,
          };
        }),
      }));

      const logData = {
        uid: user.uid,
        workoutType: pastType,
        date: pastDate,
        completionTime: pastTime,
        exercises,
        completed: true,
      };

      if (DEMO_MODE) {
        localSaveWorkout({ ...logData, createdAt: Date.now() });
        setWorkoutLogs(localGetWorkouts() as unknown as WorkoutLog[]);
      } else {
        await saveWorkoutLog({ ...logData, createdAt: Timestamp.now() });
      }

      // Reset state and close modal
      setIsModalOpen(false);
      setPastWeights({});
      setPastReps({});
    } catch (err) {
      console.error(err);
    } finally {
      setSavingPast(false);
    }
  };

  if (loading) return <div className="loading-screen" style={{ height: 'auto', minHeight: 300 }}><div className="spinner" /></div>;

  const currentTemplate = pastType === 'A' ? workoutA : workoutB;

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">📊 היסטוריה והתקדמות</h1>
          <p className="page-subtitle">{DEMO_MODE ? 'נשמר מקומית במכשיר זה' : 'מסונכרן בין כל המכשירים'}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          ➕ הוסף אימון עבר
        </button>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="stat-card"><div className="stat-value" style={{ color: 'var(--accent-blue-light)' }}>{totalWorkouts}</div><div className="stat-label">🏋️ אימונים</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: 'var(--accent-green)' }}>{avgMealsPerDay}</div><div className="stat-label">🥗 ממוצע ארוחות/יום</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: 'var(--accent-purple)' }}>{totalSuppDays}</div><div className="stat-label">💊 ימי תוספים</div></div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>סקירה</button>
        <button className={`tab ${activeTab === 'training' ? 'active' : ''}`} onClick={() => setActiveTab('training')}>אימונים</button>
        <button className={`tab ${activeTab === 'meals' ? 'active' : ''}`} onClick={() => setActiveTab('meals')}>תזונה</button>
      </div>

      {activeTab === 'overview' && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>📅 14 הימים האחרונים</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {last14.map((day) => (
                <div key={day.date} style={{ textAlign: 'center' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: day.hasWorkout && day.hasMeals ? 'var(--accent-blue)' : day.hasWorkout ? 'rgba(59,130,246,0.4)' : day.hasMeals ? 'var(--accent-green-glow)' : 'var(--bg-input)', border: `1px solid ${day.hasWorkout ? 'rgba(59,130,246,0.5)' : day.hasMeals ? 'rgba(16,185,129,0.3)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
                    {day.hasWorkout ? '🏋️' : day.hasMeals ? '🥗' : ''}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{format(parseISO(day.date), 'dd')}</div>
                </div>
              ))}
            </div>
          </div>

          {workoutLogs.length > 0 ? (
            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>🏋️ אימונים אחרונים</h3>
              {workoutLogs.slice(0, 5).map((log, i) => {
                const totalSets = log.exercises.reduce((a, e) => a + e.sets.length, 0);
                const done = log.exercises.reduce((a, e) => a + e.sets.filter((s) => s.completed).length, 0);
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < 4 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--accent-blue-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--accent-blue-light)', fontSize: 14 }}>{log.workoutType}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>אימון {log.workoutType}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {format(parseISO(log.date), 'dd/MM/yyyy')}
                        {log.completionTime && ` בשעה ${log.completionTime}`} • {done}/{totalSets} סטים
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`badge ${log.completed ? 'badge-green' : 'badge-orange'}`}>{log.completed ? '✓ הושלם' : '◑ חלקי'}</span>
                      <button
                        onClick={() => openEditModal(log)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-blue-light)',
                          cursor: 'pointer',
                          fontSize: 14,
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        title="ערוך תאריך ושעה"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteWorkout(log.id!)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-red)',
                          cursor: 'pointer',
                          fontSize: 14,
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        title="מחק אימון"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="info-box info-box-blue">טרם נשמרו אימונים — לך לאמן! 💪</div>
          )}
        </>
      )}

      {activeTab === 'training' && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>📈 התקדמות משקל — בחר תרגיל</h3>
            <select className="input" value={selectedExercise} onChange={(e) => setSelectedExercise(e.target.value)} style={{ marginBottom: 16 }}>
              <option value="">— בחר תרגיל —</option>
              {exerciseNames.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            {selectedExercise && weightData.length > 0 ? (
              <Line data={{ labels: weightData.map((d) => format(parseISO(d.date), 'dd/MM')), datasets: [{ data: weightData.map((d) => d.weight), borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.08)', tension: 0.4, fill: true, pointBackgroundColor: '#3b82f6', pointRadius: 5 }] }} options={chartOptions} />
            ) : selectedExercise ? (
              <div className="info-box info-box-blue">אין מספיק נתונים עדיין.</div>
            ) : null}
          </div>

          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>🏋️ היסטוריית אימונים מלאה</h3>
            {workoutLogs.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {workoutLogs.map((log, i) => {
                  const totalSets = log.exercises.reduce((a, e) => a + e.sets.length, 0);
                  const done = log.exercises.reduce((a, e) => a + e.sets.filter((s) => s.completed).length, 0);
                  return (
                    <div key={log.id || i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i < workoutLogs.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--accent-blue-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--accent-blue-light)', fontSize: 14 }}>{log.workoutType}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>אימון {log.workoutType}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {format(parseISO(log.date), 'dd/MM/yyyy')}
                          {log.completionTime && ` בשעה ${log.completionTime}`} • {done}/{totalSets} סטים
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className={`badge ${log.completed ? 'badge-green' : 'badge-orange'}`}>{log.completed ? '✓ הושלם' : '◑ חלקי'}</span>
                        <button
                          onClick={() => openEditModal(log)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--accent-blue-light)',
                            cursor: 'pointer',
                            fontSize: 14,
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          title="ערוך תאריך ושעה"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDeleteWorkout(log.id!)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--accent-red)',
                            cursor: 'pointer',
                            fontSize: 14,
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          title="מחק אימון"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="info-box info-box-blue">טרם נשמרו אימונים.</div>
            )}
          </div>
        </>
      )}

      {activeTab === 'meals' && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>🥗 ארוחות — 7 ימים אחרונים</h3>
            <Bar data={{ labels: last7.map((d) => format(parseISO(d.date), 'dd/MM')), datasets: [{ data: last7.map((d) => d.meals), backgroundColor: 'rgba(16,185,129,0.6)', borderColor: '#10b981', borderWidth: 2, borderRadius: 8 }] }} options={chartOptions} />
          </div>
          {mealLogs.length === 0 && <div className="info-box info-box-blue">טרם נשמרו ארוחות.</div>}
          {mealLogs.map((log, i) => {
            const eaten = log.meals.filter((m) => m.eaten).length;
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: 14 }}>{format(parseISO(log.date), 'dd/MM/yyyy')}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="progress-bar" style={{ width: 80 }}><div className="progress-fill progress-fill-green" style={{ width: `${(eaten / 4) * 100}%` }} /></div>
                  <span className="badge badge-green">{eaten}/4</span>
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* Add Past Workout Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div className="card fade-in" style={{ width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto', background: 'var(--bg-card)', padding: '24px 20px', direction: 'rtl' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800 }}>➕ הוספת אימון עבר ידני</h2>
              <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18 }} onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>תאריך:</label>
                  <input type="date" className="input" value={pastDate} onChange={(e) => setPastDate(e.target.value)} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>שעה:</label>
                  <input type="time" className="input" value={pastTime} onChange={(e) => setPastTime(e.target.value)} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>סוג אימון:</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className={`btn ${pastType === 'A' ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1 }} onClick={() => setPastType('A')}>אימון A</button>
                  <button className={`btn ${pastType === 'B' ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1 }} onClick={() => setPastType('B')}>אימון B</button>
                </div>
              </div>

              <div style={{ marginTop: 8 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 8, color: 'var(--text-secondary)' }}>הזן משקלים וחזרות:</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxHeight: 280, overflowY: 'auto', paddingLeft: 6 }}>
                  {currentTemplate.exercises.map((ex) => (
                    <div key={ex.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>{ex.name} ({ex.equipment})</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {ex.sets.map((set, idx) => {
                          const key = `${ex.id}_${idx}`;
                          return (
                            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                              <span style={{ color: 'var(--text-muted)', width: 44 }}>סט {idx + 1}:</span>
                              <input
                                type="number"
                                placeholder='משקל (ק"ג)'
                                className="input"
                                style={{ flex: 1, height: 28, padding: '2px 8px', fontSize: 12 }}
                                value={pastWeights[key] || ''}
                                onChange={(e) => setPastWeights({ ...pastWeights, [key]: parseFloat(e.target.value) || 0 })}
                              />
                              <input
                                type="number"
                                placeholder={`חזרות (יעד: ${set.reps})`}
                                className="input"
                                style={{ flex: 1, height: 28, padding: '2px 8px', fontSize: 12 }}
                                value={pastReps[key] || ''}
                                onChange={(e) => setPastReps({ ...pastReps, [key]: parseInt(e.target.value) || 0 })}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setIsModalOpen(false)}>ביטול</button>
              <button className="btn btn-primary" onClick={handleSavePastWorkout} disabled={savingPast}>
                {savingPast ? 'שומר...' : 'שמור אימון עבר'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Workout Date/Time Modal */}
      {isEditModalOpen && editingLog && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div className="card fade-in" style={{ width: '100%', maxWidth: 400, background: 'var(--bg-card)', padding: '24px 20px', direction: 'rtl' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800 }}>✏️ עריכת תאריך ושעה</h2>
              <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18 }} onClick={() => setIsEditModalOpen(false)}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>שנה את תאריך ושעת ביצוע אימון {editingLog.workoutType}:</p>
              
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>תאריך:</label>
                  <input type="date" className="input" value={editDate} onChange={(e) => setEditDate(e.target.value)} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>שעה:</label>
                  <input type="time" className="input" value={editTime} onChange={(e) => setEditTime(e.target.value)} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setIsEditModalOpen(false)}>ביטול</button>
              <button className="btn btn-primary" onClick={handleSaveEdit} disabled={savingEdit}>
                {savingEdit ? 'שומר...' : 'אשר ושמור'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

