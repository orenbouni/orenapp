export interface Supplement {
  id: string;
  name: string;
  nameHe: string;
  dosage: string;
  timing: string;
  timingHe: string;
  notes: string;
  link: string;
  emoji: string;
  sessions: ('morning' | 'noon' | 'evening' | 'night')[];
}

export const supplements: Supplement[] = [
  {
    id: 'omega3',
    name: 'Omega 3',
    nameHe: 'אומגה 3',
    dosage: '3 כדורים ביום',
    timing: 'morning + evening',
    timingHe: 'מפוצל לבוקר וערב',
    notes: 'לקחת 3 כדורים ביום, מפוצל לבוקר וערב',
    link: 'https://il.iherb.com/pr/now-foods-ultra-omega-3-500-epa-250-dha-180-enteric-coated-softgels/8341',
    emoji: '🐟',
    sessions: ['morning', 'evening'],
  },
  {
    id: 'vitamin_d_k2',
    name: 'Vitamin D + K2',
    nameHe: 'ויטמין D + K2',
    dosage: '1 כדור ביום',
    timing: 'morning',
    timingHe: 'בבוקר עם ארוחת הבוקר',
    notes: 'לקחת 1 כדור ביום, בבוקר עם ארוחת הבוקר',
    link: 'https://il.iherb.com/pr/now-foods-mega-d-3-mk-7-120-capsules/113325',
    emoji: '☀️',
    sessions: ['morning'],
  },
  {
    id: 'potassium',
    name: 'Potassium',
    nameHe: 'אשלגן',
    dosage: '5 כדורים ביום',
    timing: 'morning + noon + evening',
    timingHe: 'מחולק לבוקר, צהריים וערב עם אוכל',
    notes: 'לקחת 5 כדורים ביום, מחולק לבוקר, צהריים וערב עם אוכל',
    link: 'https://il.iherb.com/pr/now-foods-potassium-citrate-99-mg-180-veg-capsules/13061',
    emoji: '🟡',
    sessions: ['morning', 'noon', 'evening'],
  },
  {
    id: 'vitamin_b',
    name: 'Vitamin B Complex',
    nameHe: 'ויטמין B קומפלקס',
    dosage: '1 כדור ביום',
    timing: 'morning',
    timingHe: 'בבוקר עם ארוחת הבוקר',
    notes: 'לקחת 1 כדור ביום, בבוקר עם ארוחת הבוקר',
    link: 'https://il.iherb.com/pr/now-foods-b-100-250-veg-capsules/395',
    emoji: '🔶',
    sessions: ['morning'],
  },
  {
    id: 'magnesium',
    name: 'Magnesium',
    nameHe: 'מגנזיום',
    dosage: '3 כדורים ביום',
    timing: 'night',
    timingHe: 'בערב לפני השינה',
    notes: 'לקחת 3 כדורים ביום, בערב לפני השינה',
    link: 'https://il.iherb.com/pr/now-foods-magnesium-glycinate-180-tablets/88819',
    emoji: '🌙',
    sessions: ['night'],
  },
  {
    id: 'curcumin',
    name: 'Curcumin',
    nameHe: 'כורכומין',
    dosage: '2 כדורים ביום',
    timing: 'morning + evening',
    timingHe: 'מפוצל לבוקר וערב עם ארוחות',
    notes: 'לקחת 2 כדורים ביום, מפוצל לבוקר וערב עם ארוחות',
    link: "https://il.iherb.com/pr/doctor-s-best-high-absorption-curcumin-120-veggie-caps-500-mg-1-000-mg-per-capsule/13",
    emoji: '🟠',
    sessions: ['morning', 'evening'],
  },
  {
    id: 'ashwagandha',
    name: 'Ashwagandha',
    nameHe: 'אשווגנדה',
    dosage: '1 כדור ביום',
    timing: 'night',
    timingHe: 'בערב על בטן ריקה',
    notes: 'לקחת 1 כדור ביום, בערב על בטן ריקה',
    link: 'https://il.iherb.com/pr/now-foods-ashwagandha-standardized-extract-450-mg-90-veg-capsules/310',
    emoji: '🌿',
    sessions: ['night'],
  },
  {
    id: 'zinc',
    name: 'Zinc',
    nameHe: 'אבץ',
    dosage: '1 כדור ביום',
    timing: 'morning',
    timingHe: 'בבוקר',
    notes: 'לקחת 1 כדור ביום, בבוקר',
    link: 'https://il.iherb.com/pr/now-foods-zinc-glycinate-120-softgels/18419',
    emoji: '⚡',
    sessions: ['morning'],
  },
  {
    id: 'vitamin_c',
    name: 'Vitamin C',
    nameHe: 'ויטמין C',
    dosage: '1 כדור ביום',
    timing: 'evening',
    timingHe: 'בערב',
    notes: 'לקחת 1 כדור ביום, בערב',
    link: 'https://il.iherb.com/pr/now-foods-c-1000-250-tablets/466',
    emoji: '🍊',
    sessions: ['evening'],
  },
];

export const sessionLabels: Record<string, string> = {
  morning: '🌅 בוקר',
  noon: '☀️ צהריים',
  evening: '🌆 ערב',
  night: '🌙 לילה',
};
