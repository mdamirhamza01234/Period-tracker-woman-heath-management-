/** "Your baby is about the size of…" — a light, approximate comparison per pregnancy week. */
export interface BabySize {
  week: number;
  emoji: string;
  en: string;
  hi: string;
}

export const BABY_SIZES: readonly BabySize[] = [
  { week: 4, emoji: '🌱', en: 'poppy seed', hi: 'खसखस का दाना' },
  { week: 5, emoji: '🌾', en: 'sesame seed', hi: 'तिल' },
  { week: 6, emoji: '🫘', en: 'lentil', hi: 'मसूर दाल' },
  { week: 7, emoji: '🫐', en: 'blueberry', hi: 'ब्लूबेरी' },
  { week: 8, emoji: '🫘', en: 'kidney bean', hi: 'राजमा' },
  { week: 9, emoji: '🍇', en: 'grape', hi: 'अंगूर' },
  { week: 10, emoji: '🍓', en: 'strawberry', hi: 'स्ट्रॉबेरी' },
  { week: 11, emoji: '🌰', en: 'fig', hi: 'अंजीर' },
  { week: 12, emoji: '🍋', en: 'lime', hi: 'नींबू' },
  { week: 13, emoji: '🍑', en: 'peach', hi: 'आड़ू' },
  { week: 14, emoji: '🍊', en: 'orange', hi: 'संतरा' },
  { week: 15, emoji: '🍎', en: 'apple', hi: 'सेब' },
  { week: 16, emoji: '🥑', en: 'avocado', hi: 'एवोकाडो' },
  { week: 17, emoji: '🍐', en: 'pear', hi: 'नाशपाती' },
  { week: 18, emoji: '🫑', en: 'bell pepper', hi: 'शिमला मिर्च' },
  { week: 19, emoji: '🥭', en: 'mango', hi: 'आम' },
  { week: 20, emoji: '🍌', en: 'banana', hi: 'केला' },
  { week: 21, emoji: '🥕', en: 'carrot', hi: 'गाजर' },
  { week: 22, emoji: '🍈', en: 'papaya', hi: 'पपीता' },
  { week: 23, emoji: '🍊', en: 'grapefruit', hi: 'चकोतरा' },
  { week: 24, emoji: '🌽', en: 'corn cob', hi: 'भुट्टा' },
  { week: 25, emoji: '🥦', en: 'cauliflower', hi: 'फूलगोभी' },
  { week: 26, emoji: '🥬', en: 'lettuce head', hi: 'सलाद पत्ता' },
  { week: 27, emoji: '🥦', en: 'broccoli', hi: 'ब्रोकली' },
  { week: 28, emoji: '🍆', en: 'brinjal', hi: 'बैंगन' },
  { week: 29, emoji: '🎃', en: 'butternut squash', hi: 'बटरनट कद्दू' },
  { week: 30, emoji: '🥬', en: 'cabbage', hi: 'पत्तागोभी' },
  { week: 31, emoji: '🥥', en: 'coconut', hi: 'नारियल' },
  { week: 32, emoji: '🥔', en: 'big sweet potato', hi: 'बड़ी शकरकंद' },
  { week: 33, emoji: '🍍', en: 'pineapple', hi: 'अनानास' },
  { week: 34, emoji: '🍈', en: 'muskmelon', hi: 'खरबूजा' },
  { week: 35, emoji: '🍈', en: 'honeydew melon', hi: 'सरदा' },
  { week: 36, emoji: '🥬', en: 'bunch of spinach', hi: 'पालक का गुच्छा' },
  { week: 37, emoji: '🍈', en: 'ash gourd', hi: 'पेठा' },
  { week: 38, emoji: '🧅', en: 'leek', hi: 'लीक' },
  { week: 39, emoji: '🍉', en: 'mini watermelon', hi: 'छोटा तरबूज़' },
  { week: 40, emoji: '🎃', en: 'small pumpkin', hi: 'छोटा कद्दू' },
];

export const FIRST_SIZE_WEEK = BABY_SIZES[0].week;
export const LAST_SIZE_WEEK = BABY_SIZES[BABY_SIZES.length - 1].week;

/** Nearest known week (weeks 1–3 and 41+ map to the first / last entry). */
export function babySizeForWeek(week: number): BabySize {
  const w = Math.min(LAST_SIZE_WEEK, Math.max(FIRST_SIZE_WEEK, Math.floor(week)));
  return BABY_SIZES[w - FIRST_SIZE_WEEK];
}
