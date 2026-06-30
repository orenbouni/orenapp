import React, { useState } from 'react';
import { type Exercise } from '../data/training';

interface LibraryExercise {
  name: string;
  muscleGroup: 'חזה' | 'גב' | 'כתפיים' | 'בייספס' | 'טרייספס' | 'רגליים' | 'בטן';
  equipment: 'משקולות' | 'פולי' | 'מכונה' | 'משקל גוף' | 'מוט';
  description: string;
  defaultReps: number;
  defaultSets: number;
}

const exerciseLibrary: LibraryExercise[] = [
  // חזה
  { name: 'לחיצת חזה עם מוט', muscleGroup: 'חזה', equipment: 'מוט', description: 'לחיצת חזה קלאסית בשכיבה על ספסל שטוח.', defaultReps: 8, defaultSets: 4 },
  { name: 'לחיצת חזה עם משקולות', muscleGroup: 'חזה', equipment: 'משקולות', description: 'לחיצת חזה עם משקולות יד לטווח תנועה מוגדל.', defaultReps: 10, defaultSets: 4 },
  { name: 'פרפר פולי תחתון', muscleGroup: 'חזה', equipment: 'פולי', description: 'קירוב זרועות בפולי לחלק התחתון של החזה.', defaultReps: 12, defaultSets: 3 },
  { name: 'שכיבות סמיכה', muscleGroup: 'חזה', equipment: 'משקל גוף', description: 'תרגיל שכיבות סמיכה קלאסי כנגד משקל גוף.', defaultReps: 15, defaultSets: 3 },
  
  // גב
  { name: 'עליות מתח', muscleGroup: 'גב', equipment: 'משקל גוף', description: 'עליות מתח באחיזה רחבה או צרה.', defaultReps: 8, defaultSets: 4 },
  { name: 'משיכת פולי עליון', muscleGroup: 'גב', equipment: 'פולי', description: 'משיכת מוט רחב לחזה עליון בישיבה.', defaultReps: 10, defaultSets: 4 },
  { name: 'חתירה עם מוט', muscleGroup: 'גב', equipment: 'מוט', description: 'חתירה בהטיית גו (Bent Over Row) עם מוט.', defaultReps: 8, defaultSets: 4 },
  { name: 'חתירה עם משקולת יד', muscleGroup: 'גב', equipment: 'משקולות', description: 'חתירה עם משקולת יד בודדת בהישענות על ספסל.', defaultReps: 10, defaultSets: 3 },
  
  // כתפיים
  { name: 'לחיצת כתפיים עם משקולות', muscleGroup: 'כתפיים', equipment: 'משקולות', description: 'לחיצת משקולות מעבר לראש בישיבה או בעמידה.', defaultReps: 10, defaultSets: 4 },
  { name: 'הרחקת זרועות לצדדים', muscleGroup: 'כתפיים', equipment: 'משקולות', description: 'הרחקת משקולות הצידה בעמידה לכתף הצידית.', defaultReps: 12, defaultSets: 4 },
  { name: 'הרחקת זרועות בפולי', muscleGroup: 'כתפיים', equipment: 'פולי', description: 'הרחקת כבל הצידה לכתף הצידית בפולי תחתון.', defaultReps: 12, defaultSets: 3 },
  { name: 'פרפר הפוך במכונה', muscleGroup: 'כתפיים', equipment: 'מכונה', description: 'הרחקת זרועות לאחור במכונה לכתף האחורית.', defaultReps: 12, defaultSets: 3 },
  
  // בייספס
  { name: 'כפיפת מרפקים עם מוט', muscleGroup: 'בייספס', equipment: 'מוט', description: 'כפיפת מרפקים קלאסית בעמידה עם מוט ישר או W.', defaultReps: 10, defaultSets: 3 },
  { name: 'כפיפת מרפקים עם משקולות', muscleGroup: 'בייספס', equipment: 'משקולות', description: 'כפיפת משקולות יד (בישיבה או בעמידה) עם סיבוב.', defaultReps: 10, defaultSets: 3 },
  { name: 'פטישים', muscleGroup: 'בייספס', equipment: 'משקולות', description: 'כפיפת מרפקים באחיזה ניטרלית (אחיזת פטיש).', defaultReps: 12, defaultSets: 3 },
  { name: 'כפיפת מרפקים בפולי', muscleGroup: 'בייספס', equipment: 'פולי', description: 'כפיפת מרפקים בפולי תחתון עם מוט או חבל.', defaultReps: 12, defaultSets: 3 },

  // טרייספס
  { name: 'פשיטת מרפקים בפולי עם חבל', muscleGroup: 'טרייספס', equipment: 'פולי', description: 'פשיטת מרפקים כלפי מטה עם חבל.', defaultReps: 12, defaultSets: 3 },
  { name: 'פשיטת מרפקים בפולי עם מוט', muscleGroup: 'טרייספס', equipment: 'פולי', description: 'פשיטת מרפקים כלפי מטה עם מוט ישר או V.', defaultReps: 10, defaultSets: 3 },
  { name: 'לחיצה צרפתית', muscleGroup: 'טרייספס', equipment: 'מוט', description: 'פשיטת מרפקים בשכיבה עם מוט W (Skull Crushers).', defaultReps: 10, defaultSets: 3 },
  { name: 'מקבילים', muscleGroup: 'טרייספס', equipment: 'משקל גוף', description: 'שכיבות שמיכה במקבילים כנגד משקל גוף או תוספת.', defaultReps: 8, defaultSets: 3 },

  // רגליים
  { name: 'סקוואט עם מוט', muscleGroup: 'רגליים', equipment: 'מוט', description: 'סקוואט קלאסי עם מוט על הגב.', defaultReps: 8, defaultSets: 4 },
  { name: 'לחיצת רגליים במכונה', muscleGroup: 'רגליים', equipment: 'מכונה', description: 'לחיצת רגליים כנגד פלטת מכונה בזווית.', defaultReps: 10, defaultSets: 4 },
  { name: 'פשיטת ברכיים במכונה', muscleGroup: 'רגליים', equipment: 'מכונה', description: 'פשיטת ברכיים בישיבה לארבע ראשי.', defaultReps: 12, defaultSets: 3 },
  { name: 'כפיפת ברכיים בשכיבה', muscleGroup: 'רגליים', equipment: 'מכונה', description: 'כפיפת ברכיים בשכיבה או בישיבה להמסטרינגס.', defaultReps: 12, defaultSets: 3 },
  { name: 'לאנג׳ים עם משקולות', muscleGroup: 'רגליים', equipment: 'משקולות', description: 'מכרעים (לאנג׳ים) בהליכה עם משקולות יד.', defaultReps: 12, defaultSets: 3 },

  // בטן
  { name: 'כפיפות בטן', muscleGroup: 'בטן', equipment: 'משקל גוף', description: 'כפיפות בטן קלאסיות על מזרן.', defaultReps: 15, defaultSets: 3 },
  { name: 'פלאנק', muscleGroup: 'בטן', equipment: 'משקל גוף', description: 'החזקת גוף במצב סטטי על המרפקים והאצבעות.', defaultReps: 60, defaultSets: 3 },
  { name: 'הרמות רגליים בתלייה', muscleGroup: 'בטן', equipment: 'משקל גוף', description: 'הרמת רגליים ישרות או כפופות בתלייה על מתח.', defaultReps: 12, defaultSets: 3 },
];

interface Props {
  onAddExercise?: (ex: Exercise) => void;
}

export const LibraryScreen: React.FC<Props> = () => {
  const [search, setSearch] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<string>('הכל');
  const [addedStatus, setAddedStatus] = useState<Record<string, boolean>>({});

  const muscles = ['הכל', 'חזה', 'גב', 'כתפיים', 'רגליים', 'בייספס', 'טרייספס', 'בטן'];

  const filtered = exerciseLibrary.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase()) || ex.description.toLowerCase().includes(search.toLowerCase());
    const matchesMuscle = selectedMuscle === 'הכל' || ex.muscleGroup === selectedMuscle;
    return matchesSearch && matchesMuscle;
  });

  const handleAddToWorkout = (libEx: LibraryExercise) => {
    // 1. Generate local Exercise model
    const newEx: Exercise = {
      id: `custom_${Date.now()}`,
      name: libEx.name,
      equipment: libEx.equipment,
      muscleGroup: libEx.muscleGroup,
      restSeconds: 60,
      sets: Array.from({ length: libEx.defaultSets }, () => ({
        type: 'working',
        reps: libEx.defaultReps,
        toFailure: false,
      })),
    };

    // 2. Read active workout from localStorage
    try {
      const activeDataStr = localStorage.getItem('fittrack_active_workout');
      if (activeDataStr) {
        const activeData = JSON.parse(activeDataStr);
        activeData.exercises.push(newEx);
        localStorage.setItem('fittrack_active_workout', JSON.stringify(activeData));
        
        // Show status
        setAddedStatus((prev) => ({ ...prev, [libEx.name]: true }));
        setTimeout(() => {
          setAddedStatus((prev) => ({ ...prev, [libEx.name]: false }));
        }, 2000);
      } else {
        // No active session — initialize one for Workout A or Custom!
        const initialSession = {
          workoutType: 'A',
          exercises: [newEx],
          date: format(new Date(), 'yyyy-MM-dd'),
          completionTime: format(new Date(), 'HH:mm'),
        };
        localStorage.setItem('fittrack_active_workout', JSON.stringify(initialSession));
        
        setAddedStatus((prev) => ({ ...prev, [libEx.name]: true }));
        setTimeout(() => {
          setAddedStatus((prev) => ({ ...prev, [libEx.name]: false }));
        }, 2000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">🔍 ספריית תרגילי חדר כושר</h1>
        <p className="page-subtitle">מאגר תרגילי כושר לחלקי הגוף השונים. הוסף תרגילים ישירות לאימון הנוכחי שלך!</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20 }}>
        {/* Search */}
        <input
          type="text"
          placeholder="חפש תרגיל לפי שם או תיאור..."
          className="input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* Filter Badges */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {muscles.map((m) => (
            <button
              key={m}
              className="btn btn-outline"
              style={{
                fontSize: 13,
                padding: '6px 12px',
                background: selectedMuscle === m ? 'var(--accent-blue-glow)' : undefined,
                borderColor: selectedMuscle === m ? 'rgba(59,130,246,0.5)' : undefined,
                color: selectedMuscle === m ? 'var(--accent-blue-light)' : undefined,
              }}
              onClick={() => setSelectedMuscle(m)}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
        {filtered.map((libEx) => (
          <div key={libEx.name} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>{libEx.name}</h3>
                <span className="badge badge-blue" style={{ fontSize: 11 }}>{libEx.muscleGroup}</span>
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-purple" style={{ fontSize: 10, background: 'rgba(139,92,246,0.1)' }}>🔨 {libEx.equipment}</span>
                <span className="badge badge-orange" style={{ fontSize: 10, background: 'rgba(245,158,11,0.1)' }}>🔁 {libEx.defaultSets} סטים</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{libEx.description}</p>
            </div>

            <button
              className={`btn ${addedStatus[libEx.name] ? 'btn-success' : 'btn-primary'}`}
              style={{ width: '100%', fontSize: 13, padding: '8px' }}
              onClick={() => handleAddToWorkout(libEx)}
            >
              {addedStatus[libEx.name] ? '✓ נוסף לאימון!' : '➕ הוסף לאימון הנוכחי'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// Formatter helper
const format = (d: Date, fmt: string) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  if (fmt === 'yyyy-MM-dd') {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
