export interface FoodOption {
  id: string;
  name: string;
  amount?: string;
}

export interface Meal {
  index: number;
  nameHe: string;
  time: string;
  note?: string;
  waterCups?: number;
  categories: {
    label: string;
    pickCount: number; // how many to pick from this category
    options: FoodOption[];
  }[];
}

export const mealRules = [
  'יש לבחור מאכל אחד מכל נקודה.',
  'משקל המאכלים הוא לאחר בישול.',
  'יש להשתמש בתרסיס שמן בלבד.',
  'יש לשתות 3 ליטר מים ביום לפחות.',
  'ניתן להוסיף מעט רטבים דלי קלוריות לארוחות.',
  'אין לאחד ארוחות ללא אישור.',
  'ניתן לשחק עם סדר הארוחות למעט ארוחת הבוקר.',
  'יש לאכול כל 3 עד 4 שעות.',
];

const veggies: FoodOption[] = [
  { id: 'cucumber', name: 'מלפפון' },
  { id: 'tomato', name: 'עגבנייה' },
  { id: 'cherry_tomato', name: 'עגבניות שרי' },
  { id: 'pepper', name: 'גמבה' },
  { id: 'carrot', name: 'גזר' },
  { id: 'onion', name: 'בצל' },
  { id: 'eggplant', name: 'חציל' },
  { id: 'zucchini', name: 'קישוא' },
  { id: 'beet', name: 'סלק' },
  { id: 'lettuce', name: 'חסה' },
  { id: 'cabbage', name: 'כרוב' },
  { id: 'spinach', name: 'תרד' },
  { id: 'broccoli', name: 'ברוקולי' },
  { id: 'cauliflower', name: 'כרובית' },
  { id: 'green_beans', name: 'שעועית ירוקה' },
  { id: 'mushrooms', name: 'פטריות' },
  { id: 'fennel', name: 'שומר' },
  { id: 'kohlrabi', name: 'קולורבי' },
];

const breadOptions: FoodOption[] = [
  { id: 'pita_white', name: 'פיתה לבנה', amount: '×1' },
  { id: 'roll', name: 'לחמנייה בינונית', amount: '×1' },
  { id: 'whole_bread', name: 'לחם מלא', amount: '4 פרוסות עד 60 קל׳ לפרוסה' },
  { id: 'spelt_bread', name: 'לחם קל כוסמין ד"ר מרק', amount: '6 פרוסות' },
  { id: 'rice_cakes', name: 'פריכיות אורז גדולות', amount: '×7' },
  { id: 'rice_paper', name: 'דפי אורז', amount: '×8' },
  { id: 'light_pita', name: 'פיתה קלה', amount: '×2' },
];

const proteinOptions1: FoodOption[] = [
  { id: 'tuna', name: 'חצי קופסת טונה במים' },
  { id: 'egg', name: 'ביצים', amount: '×1' },
  { id: 'egg_white', name: 'לבן של ביצה', amount: '×3' },
  { id: 'yellow_cheese', name: 'פרוסות גבינה צהובה 9% שומן', amount: '×1' },
  { id: 'cottage', name: 'קוטג׳ 3% שומן', amount: '60 גרם' },
  { id: 'white_cheese', name: 'גבינה לבנה 3% שומן', amount: '60 גרם' },
  { id: 'labaneh', name: 'לאבנה 5% שומן', amount: '50 גרם' },
  { id: 'bulgarian', name: 'בולגרית 5% שומן', amount: '50 גרם' },
  { id: 'feta', name: 'פטה 5% שומן', amount: '50 גרם' },
  { id: 'pastrami', name: 'פסטרמה דלת שומן', amount: '×2 פרוסות' },
];

export const meals: Meal[] = [
  {
    index: 0,
    nameHe: 'ארוחה 1 — ארוחת בוקר',
    time: '07:30',
    note: 'יש לאכול עד שעתיים מרגע הקימה',
    categories: [
      {
        label: 'פחמימה — בחר אחד',
        pickCount: 1,
        options: breadOptions,
      },
      {
        label: 'חלבון — בחר 3 פריטים (ניתן לחזור על אותו פריט)',
        pickCount: 3,
        options: proteinOptions1,
      },
      {
        label: 'ירקות — 200 גרם',
        pickCount: 99,
        options: veggies,
      },
    ],
  },
  {
    index: 1,
    nameHe: 'ארוחה 2 — ארוחת צהריים',
    time: '12:00',
    waterCups: 2,
    note: 'חובה לשתות לפחות 2 כוסות מים לפני תחילת ארוחה זו',
    categories: [
      {
        label: 'חלבון — 250 גרם',
        pickCount: 1,
        options: [
          { id: 'white_fish', name: 'דג לבן', amount: '250 גרם' },
          { id: 'chicken_breast', name: 'חזה עוף', amount: '250 גרם' },
          { id: 'turkey_breast', name: 'חזה הודו', amount: '250 גרם' },
          { id: 'chicken_fillet', name: 'פילה עוף', amount: '250 גרם' },
          { id: 'chicken_liver', name: 'כבד עוף', amount: '250 גרם' },
          { id: 'beef_shoulder', name: 'כתף בקר', amount: '250 גרם' },
          { id: 'sirloin', name: 'שייטל', amount: '250 גרם' },
          { id: 'beef_fillet', name: 'פילה בקר', amount: '250 גרם' },
          { id: 'sitenah', name: 'סיטנה', amount: '220 גרם' },
          { id: 'salmon', name: 'סלמון', amount: '220 גרם' },
          { id: 'pargit', name: 'פרגית', amount: '220 גרם' },
          { id: 'shawarma_meat', name: 'בשר שווארמה', amount: '220 גרם' },
          { id: 'ground_meat', name: 'בשר טחון', amount: '200 גרם' },
          { id: 'ground_chicken', name: 'עוף טחון', amount: '220 גרם' },
          { id: 'tofu', name: 'טופו', amount: '250 גרם' },
        ],
      },
      {
        label: 'פחמימה — בחר אחד',
        pickCount: 1,
        options: [
          { id: 'rice', name: 'אורז', amount: '150 גרם' },
          { id: 'pasta', name: 'פסטה', amount: '150 גרם' },
          { id: 'sweet_potato', name: 'בטטה', amount: '200 גרם' },
          { id: 'potato', name: 'תפוח אדמה', amount: '200 גרם' },
          { id: 'bulgur', name: 'בורגול', amount: '200 גרם' },
          { id: 'quinoa', name: 'קינואה', amount: '150 גרם' },
          { id: 'peas', name: 'אפונה', amount: '200 גרם' },
          { id: 'buckwheat', name: 'כוסמת', amount: '200 גרם' },
          { id: 'lentils', name: 'עדשים', amount: '200 גרם' },
          { id: 'couscous', name: 'קוסקוס', amount: '150 גרם' },
          { id: 'ptitim', name: 'פתיתים', amount: '150 גרם' },
        ],
      },
      {
        label: 'ירקות — 300 גרם',
        pickCount: 99,
        options: veggies,
      },
    ],
  },
  {
    index: 2,
    nameHe: 'ארוחה 3 — חטיף אחה"צ',
    time: '16:00',
    waterCups: 1,
    note: 'חובה לשתות לפחות כוס מים לפני תחילת ארוחה זו',
    categories: [
      {
        label: 'יוגורט — 200 גרם',
        pickCount: 1,
        options: [{ id: 'yogurt', name: 'יוגורט', amount: '200 גרם' }],
      },
      {
        label: 'גרנולה — 30 גרם',
        pickCount: 1,
        options: [{ id: 'granola', name: 'גרנולה', amount: '30 גרם' }],
      },
    ],
  },
  {
    index: 3,
    nameHe: 'ארוחה 4 — ארוחת ערב',
    time: '20:00',
    waterCups: 2,
    note: 'חובה לשתות לפחות 2 כוסות מים לפני תחילת ארוחה זו. הפחמימה — בימי אימון כוח בלבד.',
    categories: [
      {
        label: 'פחמימה (בימי אימון בלבד) — בחר אחד',
        pickCount: 1,
        options: breadOptions,
      },
      {
        label: 'חלבון — בחר 4 פריטים (ניתן לחזור על אותו פריט)',
        pickCount: 4,
        options: [
          { id: 'tofu_40', name: 'טופו', amount: '40 גרם' },
          { id: 'chicken_40', name: 'חזה עוף', amount: '40 גרם' },
          { id: 'tuna_eve', name: 'חצי קופסת טונה במים' },
          { id: 'egg_eve', name: 'ביצים', amount: '×1' },
          { id: 'egg_white_eve', name: 'לבן של ביצה', amount: '×3' },
          { id: 'yellow_cheese_eve', name: 'פרוסות גבינה צהובה 9% שומן', amount: '×1' },
          { id: 'cottage_eve', name: 'קוטג׳ 3% שומן', amount: '60 גרם' },
          { id: 'white_cheese_eve', name: 'גבינה לבנה 3% שומן', amount: '60 גרם' },
          { id: 'labaneh_eve', name: 'לאבנה 5% שומן', amount: '50 גרם' },
          { id: 'bulgarian_eve', name: 'בולגרית 5% שומן', amount: '50 גרם' },
          { id: 'feta_eve', name: 'פטה 5% שומן', amount: '50 גרם' },
        ],
      },
      {
        label: 'ירקות — 300 גרם',
        pickCount: 99,
        options: veggies,
      },
    ],
  },
];
