export interface SetDefinition {
  type: 'warmup' | 'working';
  repsMin: number;
  repsMax: number;
  toFailure: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  equipment: string;
  accessory?: string;
  restSeconds: number;
  sets: SetDefinition[];
  muscleGroup: string;
  imageKey?: string;
  spritePos?: string; // e.g. "0% 0%" (x y) for background-position
}

export interface WorkoutPlan {
  type: 'A' | 'B';
  nameHe: string;
  exercises: Exercise[];
}

export const guidelines = [
  'יש לשים משקל שמביא לרמת הקושי הנתונה בתוך טווח החזרות הנתון.',
  'תנועות מלאות ככל שניתן ללא כאב.',
  'תנועות איטיות גם בעלייה וגם בהורדה של המשקל.',
  'אין לשנות את סדר התרגילים.',
  'זמן המנוחה בין התרגילים: כדקה.',
  'חובה לשתות כליטר מים לפחות בזמן האימון.',
  'אירובי: מינימום 12 אלף צעדים ביום.',
  'יש לעשות חימום לפני כל תחילת אימון.',
  'יש לעשות 10 דקות בטן בסוף אימון.',
  'סדר אימונים: מנוחה, אימון A, מנוחה, מנוחה, אימון B, מנוחה, מנוחה.',
];

export const workoutA: WorkoutPlan = {
  type: 'A',
  nameHe: 'אימון A — חזה, גב, כתפיים',
  exercises: [
    {
      id: 'a_back_pulldown',
      name: 'משיכת גב',
      equipment: 'פולי / מכונה',
      accessory: 'מוט רחב (פולי עליון)',
      restSeconds: 90,
      muscleGroup: 'גב',
      spritePos: '0% 0%',
      sets: [
        { type: 'warmup', repsMin: 12, repsMax: 12, toFailure: false },
        { type: 'warmup', repsMin: 10, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 6, repsMax: 8, toFailure: false },
        { type: 'working', repsMin: 6, repsMax: 8, toFailure: false },
        { type: 'working', repsMin: 6, repsMax: 8, toFailure: true },
        { type: 'working', repsMin: 6, repsMax: 8, toFailure: true },
      ],
    },
    {
      id: 'a_chest_press',
      name: 'לחיצת חזה',
      equipment: 'מכונה',
      accessory: 'מושב מכונה מותאם לגובה החזה',
      restSeconds: 90,
      muscleGroup: 'חזה',
      spritePos: '33.33% 0%',
      sets: [
        { type: 'warmup', repsMin: 12, repsMax: 12, toFailure: false },
        { type: 'warmup', repsMin: 10, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 6, repsMax: 8, toFailure: false },
        { type: 'working', repsMin: 6, repsMax: 8, toFailure: false },
        { type: 'working', repsMin: 6, repsMax: 8, toFailure: true },
        { type: 'working', repsMin: 6, repsMax: 8, toFailure: true },
      ],
    },
    {
      id: 'a_rowing',
      name: 'חתירה',
      equipment: 'מכונה / פולי',
      accessory: 'ידית V או מוט רחב',
      restSeconds: 60,
      muscleGroup: 'גב',
      spritePos: '66.66% 0%',
      sets: [
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: false },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
      ],
    },
    {
      id: 'a_butterfly',
      name: 'פרפר',
      equipment: 'פולי',
      accessory: 'ידיות D בודדות',
      restSeconds: 60,
      muscleGroup: 'חזה',
      spritePos: '33.33% 0%',
      sets: [
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: false },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
      ],
    },
    {
      id: 'a_lateral_raise',
      name: 'הרחקת זרועות לצדדים',
      equipment: 'משקולות',
      accessory: 'משקולות יד (Dumbbells)',
      restSeconds: 60,
      muscleGroup: 'כתפיים',
      spritePos: '100% 0%',
      sets: [
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: false },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: false },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
      ],
    },
    {
      id: 'a_tricep_pushdown',
      name: 'פשיטת מרפקים',
      equipment: 'פולי',
      accessory: 'מוט ישר או חבל',
      restSeconds: 60,
      muscleGroup: 'טרייספס',
      spritePos: '0% 50%',
      sets: [
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: true },
      ],
    },
    {
      id: 'a_bicep_curl',
      name: 'כפיפת מרפקים',
      equipment: 'משקולות',
      accessory: 'משקולות יד (Dumbbells)',
      restSeconds: 60,
      muscleGroup: 'בייספס',
      spritePos: '33.33% 50%',
      sets: [
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: true },
      ],
    },
    {
      id: 'a_leg_extension',
      name: 'פשיטת ברכיים',
      equipment: 'מכונה',
      accessory: 'כרית קדמית מתכווננת',
      restSeconds: 60,
      muscleGroup: 'רגליים',
      spritePos: '100% 50%',
      sets: [
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: false },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
      ],
    },
  ],
};

export const workoutB: WorkoutPlan = {
  type: 'B',
  nameHe: 'אימון B — רגליים, גב, חזה',
  exercises: [
    {
      id: 'b_leg_press',
      name: 'לחיצת רגליים',
      equipment: 'מכונה',
      accessory: 'פלטת לחיצה רחבה',
      restSeconds: 90,
      muscleGroup: 'רגליים',
      spritePos: '66.66% 50%',
      sets: [
        { type: 'warmup', repsMin: 12, repsMax: 12, toFailure: false },
        { type: 'warmup', repsMin: 10, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: true },
      ],
    },
    {
      id: 'b_leg_curl',
      name: 'כפיפת ברכיים',
      equipment: 'מכונה',
      accessory: 'כרית אחורית מתכווננת',
      restSeconds: 60,
      muscleGroup: 'רגליים',
      spritePos: '100% 100%',
      sets: [
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: false },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
      ],
    },
    {
      id: 'b_chest_press',
      name: 'לחיצת חזה',
      equipment: 'מכונה',
      accessory: 'מושב מכונה מותאם לגובה החזה',
      restSeconds: 90,
      muscleGroup: 'חזה',
      spritePos: '33.33% 0%',
      sets: [
        { type: 'warmup', repsMin: 10, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 8, repsMax: 10, toFailure: true },
      ],
    },
    {
      id: 'b_back_pulldown',
      name: 'משיכת גב',
      equipment: 'פולי / מכונה',
      accessory: 'מוט רחב (פולי עליון)',
      restSeconds: 90,
      muscleGroup: 'גב',
      spritePos: '0% 0%',
      sets: [
        { type: 'warmup', repsMin: 10, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 6, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 6, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 6, repsMax: 10, toFailure: false },
        { type: 'working', repsMin: 6, repsMax: 10, toFailure: true },
      ],
    },
    {
      id: 'b_butterfly',
      name: 'פרפר',
      equipment: 'מכונה',
      accessory: 'זרועות פרפר מרופדות',
      restSeconds: 60,
      muscleGroup: 'חזה',
      spritePos: '33.33% 0%',
      sets: [
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: false },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
      ],
    },
    {
      id: 'b_pullover',
      name: 'פול אובר',
      equipment: 'פולי',
      accessory: 'מוט ישר או חבל עליון',
      restSeconds: 60,
      muscleGroup: 'גב',
      spritePos: '0% 0%',
      sets: [
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: false },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
      ],
    },
    {
      id: 'b_lateral_raise',
      name: 'הרחקת זרועות לצדדים',
      equipment: 'משקולות',
      accessory: 'משקולות יד (Dumbbells)',
      restSeconds: 60,
      muscleGroup: 'כתפיים',
      spritePos: '100% 0%',
      sets: [
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: false },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: false },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
      ],
    },
    {
      id: 'b_superset_tricep',
      name: 'פשיטת מרפקים (סופר סט)',
      equipment: 'פולי',
      accessory: 'מוט ישר או חבל (בסופר-סט)',
      restSeconds: 60,
      muscleGroup: 'טרייספס',
      spritePos: '0% 50%',
      sets: [
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
      ],
    },
    {
      id: 'b_superset_bicep',
      name: 'כפיפת מרפקים (סופר סט)',
      equipment: 'פולי',
      accessory: 'מוט ישר או חבל (בסופר-סט)',
      restSeconds: 60,
      muscleGroup: 'בייספס',
      spritePos: '33.33% 50%',
      sets: [
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
        { type: 'working', repsMin: 10, repsMax: 12, toFailure: true },
      ],
    },
  ],
};

// Muscle group emoji map
export const muscleEmoji: Record<string, string> = {
  גב: '🏋️',
  חזה: '💪',
  כתפיים: '🔵',
  טרייספס: '💥',
  בייספס: '🦾',
  רגליים: '🦵',
};
