import React, { useState, useEffect, useRef } from 'react';
import { guidelines, muscleEmoji, type Exercise, type WorkoutPlan } from '../data/training';
import { DEMO_MODE, localSaveWorkout, localGetWorkouts, type WorkoutLog as LocalWorkoutLog, type ExerciseLog } from '../localStore';
import { saveWorkoutLog, getUserWorkoutLogs, type WorkoutLog, Timestamp } from '../firebase';
import type { User } from '../firebase';
import { format } from 'date-fns';

interface Props {
  user: User | { uid: string; email: string | null };
  workoutA: WorkoutPlan;
  workoutB: WorkoutPlan;
}

export const TrainingScreen: React.FC<Props> = ({ user, workoutA, workoutB }) => {
  const [workoutType, setWorkoutType] = useState<'A' | 'B'>('A');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [currentExercises, setCurrentExercises] = useState<Exercise[]>([]);
  const [exerciseNotes, setExerciseNotes] = useState<Record<string, string>>({}); // exerciseId -> notes
  const [setWeights, setSetWeights] = useState<Record<string, number>>({});
  const [checkedSets, setCheckedSets] = useState<Set<string>>(new Set());
  const [restTimer, setRestTimer] = useState<number | null>(null);
  const [restLabel, setRestLabel] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [pastLogs, setPastLogs] = useState<(WorkoutLog | LocalWorkoutLog)[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Save Modal States
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [saveDate, setSaveDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [saveTime, setSaveTime] = useState(format(new Date(), 'HH:mm'));

  const workout = workoutType === 'A' ? workoutA : workoutB;

  useEffect(() => {
    if (DEMO_MODE) {
      setPastLogs(localGetWorkouts());
    } else {
      const unsub = getUserWorkoutLogs(user.uid, setPastLogs as (logs: WorkoutLog[]) => void);
      return unsub;
    }
  }, [user.uid]);

  // Load active session from localStorage OR fallback to last completed session
  useEffect(() => {
    // 1. Check if there is an active session in progress
    const activeSessionStr = localStorage.getItem('fittrack_active_workout');
    if (activeSessionStr) {
      try {
        const active = JSON.parse(activeSessionStr);
        if (active.workoutType === workoutType) {
          setCurrentExercises(active.exercises);
          if (active.setWeights) setSetWeights(active.setWeights);
          if (active.checkedSets) setCheckedSets(new Set(active.checkedSets));
          if (active.exerciseNotes) setExerciseNotes(active.exerciseNotes);
          return;
        }
      } catch (e) {
        console.error(e);
      }
    }

    // 2. Otherwise restore from last session log
    const lastLog = pastLogs.find((l) => l.workoutType === workoutType);
    if (lastLog) {
      const restoredExercises: Exercise[] = lastLog.exercises.map((logEx) => {
        const templateEx = workout.exercises.find((e) => e.id === logEx.exerciseId);
        return {
          id: logEx.exerciseId,
          name: logEx.exerciseName,
          equipment: templateEx?.equipment || 'מכונה',
          accessory: templateEx?.accessory,
          muscleGroup: templateEx?.muscleGroup || 'גב',
          spritePos: templateEx?.spritePos,
          restSeconds: templateEx?.restSeconds || 60,
          sets: logEx.sets.map((s) => ({
            type: (s as any).type || 'working',
            reps: s.reps,
            toFailure: (s as any).toFailure || false,
          })),
        };
      });
      setCurrentExercises(restoredExercises);

      const notes: Record<string, string> = {};
      lastLog.exercises.forEach((logEx) => {
        if (logEx.notes) {
          notes[logEx.exerciseId] = logEx.notes;
        }
      });
      setExerciseNotes(notes);

      const restoredWeights: Record<string, number> = {};
      lastLog.exercises.forEach((ex) => {
        ex.sets.forEach((s) => {
          restoredWeights[`${ex.exerciseId}_${s.setIndex}`] = s.weight;
        });
      });
      setSetWeights(restoredWeights);
    } else {
      setCurrentExercises(workout.exercises);
      setExerciseNotes({});
      setSetWeights({});
    }
    setCheckedSets(new Set());
    setExpanded(new Set());
  }, [workoutType, pastLogs, workout]);

  // Autosave active workout state on any change
  useEffect(() => {
    if (currentExercises.length === 0) return;
    const session = {
      workoutType,
      exercises: currentExercises,
      setWeights,
      checkedSets: [...checkedSets],
      exerciseNotes,
      date: format(new Date(), 'yyyy-MM-dd'),
      completionTime: format(new Date(), 'HH:mm'),
    };
    localStorage.setItem('fittrack_active_workout', JSON.stringify(session));
  }, [currentExercises, setWeights, checkedSets, exerciseNotes, workoutType]);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSet = (exerciseId: string, setIndex: number, restSeconds: number, exerciseName: string) => {
    const key = `${exerciseId}_${setIndex}`;
    setCheckedSets((prev) => {
      const next = new Set(prev);
      if (next.has(key)) { next.delete(key); } else { next.add(key); startRest(restSeconds, exerciseName); }
      return next;
    });
  };

  const startRest = (seconds: number, label: string) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRestTimer(seconds);
    setRestLabel(label);
    timerRef.current = setInterval(() => {
      setRestTimer((t) => {
        if (t === null || t <= 1) { clearInterval(timerRef.current!); return null; }
        return t - 1;
      });
    }, 1000);
  };

  const completeExercise = (exerciseId: string) => {
    const ex = currentExercises.find((e) => e.id === exerciseId);
    if (!ex) return;
    setCheckedSets((prev) => {
      const next = new Set(prev);
      ex.sets.forEach((_, i) => {
        next.add(`${exerciseId}_${i}`);
      });
      return next;
    });
    setExpanded((prev) => {
      const next = new Set(prev);
      next.delete(exerciseId);
      return next;
    });
  };

  const isExerciseAllChecked = (ex: Exercise) => ex.sets.every((_, i) => checkedSets.has(`${ex.id}_${i}`));

  const setWeight = (exerciseId: string, setIndex: number, val: number) => {
    setSetWeights((prev) => ({ ...prev, [`${exerciseId}_${setIndex}`]: val }));
  };

  const addSet = (exerciseId: string) => {
    setCurrentExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: [...ex.sets, { type: 'working', reps: 10, toFailure: false }],
        };
      })
    );
  };

  const deleteSet = (exerciseId: string, setIndex: number) => {
    setCurrentExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.filter((_, i) => i !== setIndex),
        };
      })
    );

    // Shift weights and checks
    setCheckedSets((prev) => {
      const next = new Set(prev);
      next.delete(`${exerciseId}_${setIndex}`);
      const newChecked = new Set<string>();
      [...next].forEach((k) => {
        const [id, idxStr] = k.split('_');
        if (id === exerciseId) {
          const idx = parseInt(idxStr);
          if (idx < setIndex) newChecked.add(k);
          else if (idx > setIndex) newChecked.add(`${id}_${idx - 1}`);
        } else {
          newChecked.add(k);
        }
      });
      return newChecked;
    });

    setSetWeights((prev) => {
      const next = { ...prev };
      delete next[`${exerciseId}_${setIndex}`];
      Object.keys(prev).forEach((k) => {
        const [id, idxStr] = k.split('_');
        if (id === exerciseId) {
          const idx = parseInt(idxStr);
          if (idx > setIndex) {
            next[`${id}_${idx - 1}`] = prev[k];
            delete next[k];
          }
        }
      });
      return next;
    });
  };

  const updateReps = (exerciseId: string, setIndex: number, val: number) => {
    setCurrentExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, i) => i === setIndex ? { ...s, reps: val } : s),
        };
      })
    );
  };

  const toggleSetType = (exerciseId: string, setIndex: number) => {
    setCurrentExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, i) => i === setIndex ? { ...s, type: s.type === 'warmup' ? 'working' as const : 'warmup' as const } : s),
        };
      })
    );
  };

  const totalSets = currentExercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const checkedCount = [...checkedSets].filter((k) =>
    currentExercises.some((ex) => ex.sets.some((_, i) => k === `${ex.id}_${i}`))
  ).length;
  const progress = totalSets > 0 ? (checkedCount / totalSets) * 100 : 0;

  const openSaveModal = () => {
    setSaveDate(format(new Date(), 'yyyy-MM-dd'));
    setSaveTime(format(new Date(), 'HH:mm'));
    setIsSaveModalOpen(true);
  };

  const handleSaveWorkout = async () => {
    setSaving(true);
    try {
      const exercises: ExerciseLog[] = currentExercises.map((ex) => ({
        exerciseId: ex.id,
        exerciseName: ex.name,
        notes: exerciseNotes[ex.id] || '',
        sets: ex.sets.map((s, i) => ({
          setIndex: i,
          weight: setWeights[`${ex.id}_${i}`] || 0,
          reps: s.reps,
          repsMin: s.reps,
          repsMax: s.reps,
          type: s.type,
          toFailure: s.toFailure,
          completed: checkedSets.has(`${ex.id}_${i}`),
        })),
      }));
      const logData = {
        uid: user.uid,
        workoutType,
        date: saveDate,
        completionTime: saveTime,
        exercises,
        completed: progress >= 100,
      };
      if (DEMO_MODE) {
        localSaveWorkout({ ...logData, createdAt: Date.now() });
        setPastLogs(localGetWorkouts());
      } else {
        await saveWorkoutLog({ ...logData, createdAt: Timestamp.now() });
      }
      localStorage.removeItem('fittrack_active_workout');
      setSaved(true);
      setIsSaveModalOpen(false);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;


  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">🏋️ {workout.nameHe}</h1>
          <p className="page-subtitle">{format(new Date(), 'dd/MM/yyyy')} • {workout.exercises.length} תרגילים</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline" onClick={() => setShowGuidelines(!showGuidelines)}>📋 דגשים</button>
          <button className={`btn ${saved ? 'btn-success' : 'btn-primary'}`} onClick={openSaveModal} disabled={saving}>
            {saving ? '⏳' : saved ? '✅ נשמר!' : '💾 שמור אימון'}
          </button>
        </div>
      </div>

      {showGuidelines && (
        <div className="card fade-in" style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>📋 דגשים חשובים</h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {guidelines.map((g, i) => (
              <li key={i} style={{ display: 'flex', gap: 8, fontSize: 14, color: 'var(--text-secondary)' }}>
                <span style={{ color: 'var(--accent-blue)' }}>•</span> {g}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="tabs">
        <button className={`tab ${workoutType === 'A' ? 'active' : ''}`} onClick={() => setWorkoutType('A')}>אימון A</button>
        <button className={`tab ${workoutType === 'B' ? 'active' : ''}`} onClick={() => setWorkoutType('B')}>אימון B</button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
          <span style={{ color: 'var(--text-secondary)' }}>התקדמות האימון</span>
          <span style={{ fontWeight: 700, color: 'var(--accent-blue-light)' }}>{checkedCount}/{totalSets} סטים</span>
        </div>
        <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
        {progress === 100 && <div className="info-box info-box-green" style={{ marginTop: 12 }}>🎉 כל הכבוד! סיימת את האימון!</div>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {currentExercises.map((ex, exIdx) => {
          const isOpen = expanded.has(ex.id);
          const allChecked = isExerciseAllChecked(ex);
          const checkedInEx = ex.sets.filter((_, i) => checkedSets.has(`${ex.id}_${i}`)).length;

          return (
            <div key={ex.id} className="card" style={{
              border: allChecked ? '1px solid rgba(16,185,129,0.4)' : '1px solid var(--border)',
              transition: 'all 0.2s ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', userSelect: 'none' }}
                onClick={() => toggleExpand(ex.id)}>
                {ex.spritePos ? (
                  <div style={{
                    width: 56,
                    height: 56,
                    borderRadius: 10,
                    backgroundImage: 'url("/exercise_illustrations.png")',
                    backgroundSize: '400% 300%',
                    backgroundPosition: ex.spritePos,
                    flexShrink: 0,
                    border: allChecked ? '2px solid var(--accent-green)' : '1px solid var(--border-light)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}>
                    {allChecked && (
                      <div style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(16, 185, 129, 0.8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: 20,
                      }}>
                        ✓
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ width: 56, height: 56, borderRadius: 10, background: allChecked ? 'var(--accent-green-glow)' : 'var(--accent-blue-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
                    {allChecked ? '✅' : muscleEmoji[ex.muscleGroup] || '💪'}
                  </div>
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 16 }}>{exIdx + 1}. {ex.name}</span>
                    <span className="badge badge-blue">{ex.equipment}</span>
                    {ex.accessory && <span className="badge badge-purple" style={{ background: 'rgba(139, 92, 246, 0.12)', color: 'var(--accent-blue-light)', borderColor: 'rgba(139,92,246,0.2)' }}>🔧 {ex.accessory}</span>}
                    {ex.name.includes('סופר') && <span className="badge badge-purple">סופר סט</span>}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                    {ex.sets.length} סטים • מנוחה: {ex.restSeconds}s • {checkedInEx}/{ex.sets.length} הושלמו
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {allChecked && <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>✓</span>}
                  <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>{isOpen ? '▲' : '▼'}</span>
                </div>
              </div>

              {isOpen && (
                <div style={{ marginTop: 16 }} className="fade-in">
                  <div className="divider" />
                  <div style={{ display: 'grid', gridTemplateColumns: '24px 76px 1fr 76px 36px 28px', gap: 8, padding: '0 4px', marginBottom: 8, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textAlign: 'center' }}>
                    <span>#</span><span>סוג</span><span>חזרות</span><span>משקל</span><span>✓</span><span></span>
                  </div>
                  
                  {ex.sets.map((s, i) => {
                    const setKey = `${ex.id}_${i}`;
                    const isChecked = checkedSets.has(setKey);
                    return (
                      <div key={i} style={{
                        display: 'grid',
                        gridTemplateColumns: '24px 76px 1fr 76px 36px 28px',
                        gap: 8,
                        padding: '6px 4px',
                        borderRadius: 8,
                        background: isChecked ? 'rgba(16,185,129,0.07)' : 'transparent',
                        alignItems: 'center',
                        transition: 'background 0.2s',
                        textAlign: 'center'
                      }}>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{i + 1}</span>
                        <span onClick={() => !isChecked && toggleSetType(ex.id, i)} style={{ cursor: isChecked ? 'default' : 'pointer', fontSize: 11 }}>
                          {s.type === 'warmup' ? <span className="badge badge-orange" style={{ padding: '2px 6px' }}>חימום</span> : <span className="badge badge-blue" style={{ padding: '2px 6px' }}>עבודה</span>}
                        </span>
                        
                        {/* Reps Input */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center' }}>
                          <input
                            className="input"
                            type="number"
                            style={{ width: 50, padding: '2px 4px', fontSize: 12, height: 26, background: 'var(--bg-input)', border: '1px solid var(--border)', textAlign: 'center' }}
                            value={s.reps}
                            onChange={(e) => updateReps(ex.id, i, parseInt(e.target.value) || 0)}
                            disabled={isChecked}
                          />
                        </div>

                        {/* Weight input */}
                        <input className="input input-number" type="number" min="0" step="2.5"
                          style={{ height: 26, padding: '2px 4px', fontSize: 13, background: 'var(--bg-input)', border: '1px solid var(--border)', width: '100%', textAlign: 'center' }}
                          value={setWeights[setKey] || ''}
                          onChange={(e) => setWeight(ex.id, i, parseFloat(e.target.value) || 0)}
                          placeholder="0" disabled={isChecked} />

                        {/* Complete checkmark */}
                        <div className={`checkbox-custom ${isChecked ? 'checked' : ''}`}
                          style={{ cursor: 'pointer', margin: '0 auto', width: 22, height: 22 }}
                          onClick={() => toggleSet(ex.id, i, ex.restSeconds, ex.name)}>
                          {isChecked && '✓'}
                        </div>

                        {/* Delete button */}
                        {!isChecked ? (
                          <button
                            onClick={() => deleteSet(ex.id, i)}
                            style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}
                          >
                            ✕
                          </button>
                        ) : (
                          <span />
                        )}
                      </div>
                    );
                  })}
                  
                  {/* Actions (Add Set, Close, Done) */}
                  <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button className="btn btn-outline" style={{ fontSize: 13, padding: '6px 12px' }} onClick={() => addSet(ex.id)}>
                      ➕ הוסף סט
                    </button>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline" style={{ fontSize: 13, padding: '6px 12px' }} onClick={() => toggleExpand(ex.id)}>סגור ▲</button>
                      <button className="btn btn-success" style={{ fontSize: 13, padding: '6px 12px' }} onClick={() => completeExercise(ex.id)}>✅ סיימתי תרגיל זה</button>
                    </div>
                  </div>

                  {/* Notes textarea */}
                  <div style={{ marginTop: 14 }}>
                    <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>הערות לתרגיל זה:</label>
                    <textarea
                      className="input"
                      rows={2}
                      placeholder="הוסף הערות (למשל: להעלות משקל שבוע הבא, הרגשתי קל...)"
                      value={exerciseNotes[ex.id] || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setExerciseNotes((prev) => ({ ...prev, [ex.id]: val }));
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

      {restTimer !== null && (
        <div className="rest-timer">
          <span>⏱ מנוחה — {restLabel}</span>
          <span style={{ fontSize: 22, letterSpacing: 2 }}>{formatTime(restTimer)}</span>
          <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18 }}
            onClick={() => { setRestTimer(null); if (timerRef.current) clearInterval(timerRef.current); }}>✕</button>
        </div>
      )}

      {/* Save Workout Modal */}
      {isSaveModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div className="card fade-in" style={{ width: '100%', maxWidth: 400, background: 'var(--bg-card)', padding: '24px 20px', direction: 'rtl' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800 }}>💾 שמירת אימון</h2>
              <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18 }} onClick={() => setIsSaveModalOpen(false)}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>האם ברצונך לשמור את האימון? באפשרותך לעדכן את תאריך ושעת ביצוע האימון:</p>
              
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>תאריך:</label>
                  <input type="date" className="input" value={saveDate} onChange={(e) => setSaveDate(e.target.value)} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>שעה:</label>
                  <input type="time" className="input" value={saveTime} onChange={(e) => setSaveTime(e.target.value)} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setIsSaveModalOpen(false)}>ביטול</button>
              <button className="btn btn-primary" onClick={handleSaveWorkout} disabled={saving}>
                {saving ? 'שומר...' : 'אשר ושמור אימון'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

