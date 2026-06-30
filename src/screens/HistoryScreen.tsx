import React, { useState, useEffect } from 'react';
import { DEMO_MODE, localGetWorkouts, localGetAllMeals, localGetAllSupplements } from '../localStore';
import { getUserWorkoutLogs, getUserMealLogs, getUserSupplementLogs, type WorkoutLog, type MealLog, type SupplementLog } from '../firebase';
import type { User } from '../firebase';
import { format, parseISO, subDays } from 'date-fns';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

interface Props { user: User | { uid: string; email: string | null } }

export const HistoryScreen: React.FC<Props> = ({ user }) => {
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [suppLogs, setSuppLogs] = useState<SupplementLog[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'training' | 'meals'>('overview');
  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (DEMO_MODE) {
      setWorkoutLogs(localGetWorkouts() as unknown as WorkoutLog[]);
      setMealLogs(localGetAllMeals() as unknown as MealLog[]);
      setSuppLogs(localGetAllSupplements() as unknown as SupplementLog[]);
      setLoading(false);
    } else {
      let loaded = 0;
      const check = () => { loaded++; if (loaded === 3) setLoading(false); };
      const u1 = getUserWorkoutLogs(user.uid, (l) => { setWorkoutLogs(l); check(); });
      const u2 = getUserMealLogs(user.uid, (l) => { setMealLogs(l); check(); });
      const u3 = getUserSupplementLogs(user.uid, (l) => { setSuppLogs(l); check(); });
      return () => { u1(); u2(); u3(); };
    }
  }, [user.uid]);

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

  if (loading) return <div className="loading-screen" style={{ height: 'auto', minHeight: 300 }}><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">📊 היסטוריה והתקדמות</h1>
        <p className="page-subtitle">{DEMO_MODE ? 'נשמר מקומית במכשיר זה' : 'מסונכרן בין כל המכשירים'}</p>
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
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{format(parseISO(log.date), 'dd/MM/yyyy')} • {done}/{totalSets} סטים</div>
                    </div>
                    <span className={`badge ${log.completed ? 'badge-green' : 'badge-orange'}`}>{log.completed ? '✓ הושלם' : '◑ חלקי'}</span>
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
        <div className="card">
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
    </div>
  );
};
