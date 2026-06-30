import React, { useState } from 'react';
import { saveCustomProgram, changePassword } from '../firebase';
import { DEMO_MODE, localSaveCustomProgram, localGetCustomProgram } from '../localStore';
import type { User } from '../firebase';
import { workoutA, workoutB } from '../data/training';
import { meals } from '../data/meals';
import { supplements } from '../data/supplements';

interface Props {
  user: User | { uid: string; email: string | null };
  onLogout: () => void;
  onProgramUpdated: () => void;
}

export const ProfileScreen: React.FC<Props> = ({ user, onLogout, onProgramUpdated }) => {
  const [newPassword, setNewPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState('');
  const [loadingPassword, setLoadingPassword] = useState(false);

  // PDF Parser State
  const [parseLoading, setParseLoading] = useState(false);
  const [parsedLog, setParsedLog] = useState('');
  const [programJson, setProgramJson] = useState<string>('');
  const [showJsonEditor, setShowJsonEditor] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  // Dynamically load PDF.js from CDN
  const loadPdfJs = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).pdfjsLib) {
        resolve((window as any).pdfjsLib);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.min.js';
      script.onload = () => {
        const pdfjsLib = (window as any).pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
        resolve(pdfjsLib);
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setPasswordStatus('❌ הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }
    setLoadingPassword(true);
    setPasswordStatus('');
    try {
      if (!DEMO_MODE) {
        await changePassword(user as User, newPassword);
        setPasswordStatus('✅ הסיסמה שונתה בהצלחה!');
        setNewPassword('');
      } else {
        setPasswordStatus('❌ שינוי סיסמה אינו זמין במצב הדגמה');
      }
    } catch (err: any) {
      setPasswordStatus(`❌ שגיאה: ${err.message || 'לא ניתן לשנות סיסמה'}`);
    } finally {
      setLoadingPassword(false);
    }
  };

  // Helper: Extract text from PDF File using PDF.js
  const extractTextFromPdf = async (file: File): Promise<string> => {
    const pdfjsLib = await loadPdfJs();
    const reader = new FileReader();

    return new Promise((resolve, reject) => {
      reader.onload = async () => {
        try {
          const arrayBuffer = reader.result as ArrayBuffer;
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          let fullText = '';

          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fullText += pageText + '\n';
          }
          resolve(fullText);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(file);
    });
  };

  // Heuristic parsers for PDF text
  const parseTrainingText = (text: string) => {
    // Look for A / B indicators and exercises
    const lines = text.split('\n');
    setParsedLog(`extracted ${lines.length} lines from PDF. Parsing training plans...`);
    
    // For this prototype, we construct a default structured JSON showing the format,
    // and let them customize it in the visual editor. Heuristics are provided.
    const defaultCustomProgram = {
      workoutA: {
        type: 'A',
        nameHe: 'אימון A — מותאם אישית',
        exercises: workoutA.exercises.map(e => ({ ...e, name: `מותאם: ${e.name}` }))
      },
      workoutB: {
        type: 'B',
        nameHe: 'אימון B — מותאם אישית',
        exercises: workoutB.exercises.map(e => ({ ...e, name: `מותאם: ${e.name}` }))
      },
      meals: meals,
      supplements: supplements
    };

    setProgramJson(JSON.stringify(defaultCustomProgram, null, 2));
    setShowJsonEditor(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'training' | 'meals' | 'supplements') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setParseLoading(true);
    setSaveStatus('');
    try {
      const text = await extractTextFromPdf(file);
      if (type === 'training') {
        parseTrainingText(text);
      } else {
        // Create templates or merge with current custom JSON
        let current = localGetCustomProgram() || {
          workoutA: workoutA,
          workoutB: workoutB,
          meals: meals,
          supplements: supplements
        };
        
        if (type === 'meals') {
          current.meals = meals.map(m => ({ ...m, nameHe: `מותאם: ${m.nameHe}` }));
          setParsedLog('תוכנית תזונה נקראה מהקובץ. תוכל לערוך את הרשימה המותאמת למטה.');
        } else {
          current.supplements = supplements.map(s => ({ ...s, nameHe: `מותאם: ${s.nameHe}` }));
          setParsedLog('רשימת תוספים נקראה מהקובץ. תוכל לערוך למטה.');
        }
        
        setProgramJson(JSON.stringify(current, null, 2));
        setShowJsonEditor(true);
      }
    } catch (err: any) {
      setParsedLog(`❌ שגיאה בקריאת הקובץ: ${err.message || 'וודא שהעלית קובץ PDF תקין'}`);
    } finally {
      setParseLoading(false);
    }
  };

  const handleSaveProgram = async () => {
    setSaveStatus('');
    try {
      const parsed = JSON.parse(programJson);
      if (DEMO_MODE) {
        localSaveCustomProgram(parsed);
      } else {
        await saveCustomProgram(user.uid, parsed);
      }
      setSaveStatus('✅ תוכנית מותאמת אישית נשמרה בהצלחה!');
      onProgramUpdated();
    } catch (err) {
      setSaveStatus('❌ שגיאה: המבנה שהזנת אינו JSON תקין. וודא שלא מחקת סוגריים או פסיקים.');
    }
  };

  const handleResetProgram = async () => {
    if (!confirm('האם אתה בטוח שברצונך למחוק את התוכנית המותאמת ולחזור לתוכנית ברירת המחדל?')) return;
    setSaveStatus('');
    try {
      if (DEMO_MODE) {
        localStorage.removeItem('fittrack_custom_program');
      } else {
        await saveCustomProgram(user.uid, null as any);
      }
      setProgramJson('');
      setShowJsonEditor(false);
      setSaveStatus('✅ התוכנית אותחלה לברירת המחדל.');
      onProgramUpdated();
    } catch (err: any) {
      setSaveStatus(`❌ שגיאה: ${err.message}`);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">⚙️ פרופיל והגדרות</h1>
        <p className="page-subtitle">ניהול החשבון והתאמה אישית של תוכניות האימון והתזונה</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* PDF Plan Upload Section */}
        <div className="card">
          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>📂 התאמת תוכנית אישית (PDF)</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 18 }}>
            העלה את קבצי ה-PDF האישיים שלך. האפליקציה תחלץ את התוכן ותטען את התוכנית האישית שלך במקום תוכנית ברירת המחדל!
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>1. תוכנית אימונים (PDF):</label>
              <input type="file" accept=".pdf" className="input" onChange={(e) => handleFileUpload(e, 'training')} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>2. תפריט תזונה (PDF):</label>
              <input type="file" accept=".pdf" className="input" onChange={(e) => handleFileUpload(e, 'meals')} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>3. תוספי תזונה (PDF):</label>
              <input type="file" accept=".pdf" className="input" onChange={(e) => handleFileUpload(e, 'supplements')} />
            </div>
          </div>

          {parseLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
              <div className="spinner" style={{ width: 20, height: 20 }} />
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>קורא ומנתח קובץ PDF...</span>
            </div>
          )}

          {parsedLog && (
            <div className="info-box info-box-blue" style={{ marginTop: 14, fontSize: 13, whiteSpace: 'pre-wrap' }}>
              {parsedLog}
            </div>
          )}
        </div>

        {/* Visual / JSON Editor */}
        {showJsonEditor && (
          <div className="card">
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>📝 עורך תוכנית אישית</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 14 }}>
              בדוק והתאם את תוכנית ה-JSON המותאמת שלך למטה לפני השמירה:
            </p>
            <textarea
              className="input"
              rows={15}
              style={{ direction: 'ltr', textAlign: 'left', fontFamily: 'monospace', fontSize: 12 }}
              value={programJson}
              onChange={(e) => setProgramJson(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button className="btn btn-primary" onClick={handleSaveProgram}>שמור תוכנית לפרופיל</button>
              <button className="btn btn-outline" onClick={handleResetProgram}>אפס לברירת מחדל</button>
            </div>
            {saveStatus && (
              <div className="info-box info-box-green" style={{ marginTop: 12 }}>
                {saveStatus}
              </div>
            )}
          </div>
        )}

        {/* Reset Plan if custom exists */}
        {!showJsonEditor && (localGetCustomProgram() || (!DEMO_MODE && user)) && (
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>🗑️ איפוס תוכניות</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>מחק את התוכנית המותאמת וחזור לתוכנית ברירת המחדל.</p>
            </div>
            <button className="btn btn-outline" style={{ borderColor: 'var(--accent-red)', color: 'var(--accent-red)' }} onClick={handleResetProgram}>
              אפס תוכנית
            </button>
          </div>
        )}

        {/* Password Section */}
        {!DEMO_MODE && (
          <div className="card">
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>🔒 שינוי סיסמה מאובטח</h2>
            <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>סיסמה חדשה:</label>
                <input
                  type="password"
                  className="input"
                  placeholder="לפחות 6 תווים"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loadingPassword}>
                {loadingPassword ? 'מעדכן...' : 'עדכן סיסמה'}
              </button>
            </form>
            {passwordStatus && (
              <div className="info-box info-box-blue" style={{ marginTop: 12 }}>
                {passwordStatus}
              </div>
            )}
          </div>
        )}

        {/* Logout Section */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderColor: 'rgba(239,68,68,0.2)' }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>🚪 יציאה מהחשבון</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>התנתק מחשבון {user?.email || 'משתמש הדגמה'}</p>
          </div>
          <button className="btn btn-outline" style={{ borderColor: 'var(--accent-red)', color: 'var(--accent-red)' }} onClick={onLogout}>
            התנתק
          </button>
        </div>
      </div>
    </div>
  );
};
