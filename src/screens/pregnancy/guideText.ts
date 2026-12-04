import type { Lang } from './pregnancyData';

/** Labels used by the pregnancy guide UI. The week-by-week content itself lives in pregnancyData.ts. */
export const GUIDE_TEXT: Record<Lang, {
  title: string;
  subtitle: string;
  language: string;
  month: (n: number) => string;
  weeks: (from: number, to: number) => string;
  week: (n: number) => string;
  currentWeek: string;
  openCurrent: string;
  babySize: string;
  sizeLine: (week: number, name: string) => string;
  organs: string;
  phenomena: string;
  mother: string;
  pickWeek: string;
  trimesterOf: (n: number) => string;
  disclaimer: string;
  back: string;
  length: string;
  weight: string;
  aboutMetrics: string;
  magnified: string;
}> = {
  en: {
    title: 'Pregnancy guide',
    subtitle: 'Week 1 to 40, month by month',
    language: 'Language',
    month: (n) => `Month ${n}`,
    weeks: (a, b) => `Weeks ${a}–${b}`,
    week: (n) => `Week ${n}`,
    currentWeek: 'You are here',
    openCurrent: 'Go to my current week',
    babySize: 'Baby size',
    sizeLine: (_w, name) => `Your baby is about the size of: ${name}`,
    organs: 'Organ development',
    phenomena: "What's happening",
    mother: 'Your body and feelings',
    pickWeek: 'Tap a week to read about it',
    trimesterOf: (n) => `Trimester ${n}`,
    disclaimer:
      "General information based on standard antenatal guidelines. Every pregnancy is different, so always follow your doctor's advice.",
    back: 'Back',
    length: 'Length',
    weight: 'Weight',
    aboutMetrics: 'Average size. Crown-to-rump up to week 19, crown-to-heel from week 20. Every baby is different.',
    magnified: 'Drawing is enlarged so you can see it.',
  },
  hi: {
    title: 'प्रेगनेंसी गाइड',
    subtitle: 'हफ़्ता 1 से 40, महीने दर महीने',
    language: 'भाषा',
    month: (n) => `महीना ${n}`,
    weeks: (a, b) => `हफ़्ते ${a}–${b}`,
    week: (n) => `हफ़्ता ${n}`,
    currentWeek: 'आप यहाँ हैं',
    openCurrent: 'मेरे मौजूदा हफ़्ते पर जाएँ',
    babySize: 'बच्चे का आकार',
    sizeLine: (_w, name) => `आपका बच्चा लगभग इतना बड़ा है: ${name}`,
    organs: 'अंगों का विकास',
    phenomena: 'क्या हो रहा है',
    mother: 'आपका शरीर और एहसास',
    pickWeek: 'पढ़ने के लिए कोई हफ़्ता चुनें',
    trimesterOf: (n) => `तिमाही ${n}`,
    disclaimer:
      'यह सामान्य जानकारी मानक एंटीनेटल दिशानिर्देशों पर आधारित है। हर गर्भावस्था अलग होती है, इसलिए हमेशा अपने डॉक्टर की सलाह मानें।',
    back: 'वापस',
    length: 'लंबाई',
    weight: 'वज़न',
    aboutMetrics: 'औसत आकार। हफ़्ता 19 तक सिर से कूल्हे तक, हफ़्ता 20 से सिर से एड़ी तक। हर बच्चा अलग होता है।',
    magnified: 'चित्र को बड़ा करके दिखाया गया है ताकि साफ़ दिखे।',
  },
};
