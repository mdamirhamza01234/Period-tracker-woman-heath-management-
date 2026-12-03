/**
 * Pregnancy guide data: weeks 1–40, grouped into 9 months and 3 trimesters.
 *
 * - Weeks are counted from the first day of the last menstrual period (LMP), the way doctors do,
 *   so conception happens around week 3 and a full-term baby arrives around week 40.
 * - Months use the standard clinical table: M1 = weeks 1–4, M2 = 5–8, M3 = 9–13, M4 = 14–17,
 *   M5 = 18–22, M6 = 23–27, M7 = 28–31, M8 = 32–35, M9 = 36–40.
 * - Trimesters: 1st = months 1–3 (weeks 1–13), 2nd = months 4–6 (weeks 14–27), 3rd = months 7–9 (weeks 28–40).
 * - Every user-facing string is a { en, hi } pair, so adding another language later means adding one key
 *   (e.g. `bn`) to each pair and to the `Lang` type. Screens pick the text with `pick(text, lang)`.
 *
 * General information based on standard antenatal guidelines (WHO / ACOG / NHS / FOGSI style schedules).
 * It is not a substitute for your doctor's advice; every pregnancy is different.
 */

export type Lang = 'en' | 'hi';

/** A string available in every supported language. */
export interface LocalizedText {
  en: string;
  hi: string;
}

export interface BabySizeAlternative extends LocalizedText {
  /** Emoji used as the baby-size icon. */
  emoji: string;
}

export interface PregnancyWeek {
  /** 1 = weeks 1–13, 2 = weeks 14–27, 3 = weeks 28–40 */
  trimester: 1 | 2 | 3;
  /** 1–9 (see the month table above) */
  month: number;
  /** 1–40 */
  weekNumber: number;
  /** Indian fruit / vegetable / grain size comparison. */
  babySizeAlternative: BabySizeAlternative;
  /** Which organs and body systems are forming or maturing this week. */
  organDevelopment: LocalizedText;
  /** Clinical and physical events: scans, kicks, hiccups, position, milestones. */
  phenomena: LocalizedText;
  /** What the mother may feel and what helps. */
  motherChanges: LocalizedText;
}

export interface PregnancyMonth {
  month: number;
  trimester: 1 | 2 | 3;
  fromWeek: number;
  toWeek: number;
}

export interface PregnancyTrimester {
  trimester: 1 | 2 | 3;
  fromWeek: number;
  toWeek: number;
  months: number[];
  name: LocalizedText;
  summary: LocalizedText;
}

export const PREGNANCY_MONTHS: readonly PregnancyMonth[] = [
  { month: 1, trimester: 1, fromWeek: 1, toWeek: 4 },
  { month: 2, trimester: 1, fromWeek: 5, toWeek: 8 },
  { month: 3, trimester: 1, fromWeek: 9, toWeek: 13 },
  { month: 4, trimester: 2, fromWeek: 14, toWeek: 17 },
  { month: 5, trimester: 2, fromWeek: 18, toWeek: 22 },
  { month: 6, trimester: 2, fromWeek: 23, toWeek: 27 },
  { month: 7, trimester: 3, fromWeek: 28, toWeek: 31 },
  { month: 8, trimester: 3, fromWeek: 32, toWeek: 35 },
  { month: 9, trimester: 3, fromWeek: 36, toWeek: 40 },
];

export const PREGNANCY_TRIMESTERS: readonly PregnancyTrimester[] = [
  {
    trimester: 1,
    fromWeek: 1,
    toWeek: 13,
    months: [1, 2, 3],
    name: { en: '1st Trimester', hi: 'पहली तिमाही' },
    summary: {
      en: 'Fertilisation, implantation and the building of every major organ. Rest, folic acid and your first scans.',
      hi: 'निषेचन, इम्प्लांटेशन और हर प्रमुख अंग का बनना। आराम, फ़ोलिक एसिड और पहले स्कैन।',
    },
  },
  {
    trimester: 2,
    fromWeek: 14,
    toWeek: 27,
    months: [4, 5, 6],
    name: { en: '2nd Trimester', hi: 'दूसरी तिमाही' },
    summary: {
      en: 'The golden period: energy returns, the bump shows and you feel your baby move for the first time.',
      hi: 'सुनहरा दौर: ऊर्जा लौटती है, पेट दिखता है और आप पहली बार बच्चे की हलचल महसूस करती हैं।',
    },
  },
  {
    trimester: 3,
    fromWeek: 28,
    toWeek: 40,
    months: [7, 8, 9],
    name: { en: '3rd Trimester', hi: 'तीसरी तिमाही' },
    summary: {
      en: 'Rapid growth and lung maturity. Count kicks, watch for warning signs and get ready for delivery.',
      hi: 'तेज़ बढ़त और फेफड़ों का परिपक्व होना। किक गिनें, चेतावनी के संकेत देखें और डिलीवरी की तैयारी करें।',
    },
  },
];

export const PREGNANCY_WEEKS: readonly PregnancyWeek[] = [
  {
    trimester: 1,
    month: 1,
    weekNumber: 1,
    babySizeAlternative: { emoji: "🌱", en: "Not yet — your body is getting ready", hi: "अभी नहीं — आपका शरीर तैयारी कर रहा है" },
    organDevelopment: {
      en: "There is no baby yet. Doctors count pregnancy from the first day of your last period, so week 1 is your period itself. The old uterine lining sheds while a fresh batch of egg follicles begins to ripen under FSH (follicle-stimulating hormone).",
      hi: "अभी बच्चा नहीं बना है। डॉक्टर गर्भावस्था की गिनती आखिरी पीरियड के पहले दिन से करते हैं, इसलिए पहला हफ़्ता आपका पीरियड ही है। गर्भाशय की पुरानी परत निकलती है और FSH हार्मोन के असर से अंडाणुओं की नई खेप पकने लगती है।",
    },
    phenomena: {
      en: "Menstruation (about days 1–5). This is day 1 of the 280-day countdown used to calculate your due date (Naegele's rule), even though conception has not happened.",
      hi: "माहवारी (लगभग दिन 1–5)। यही 280 दिनों की उस गिनती का पहला दिन है जिससे डिलीवरी की तारीख निकाली जाती है (नेगेल्स नियम), जबकि गर्भधारण अभी नहीं हुआ होता।",
    },
    motherChanges: {
      en: "Period bleeding, cramps, tiredness and mood changes. If you are planning a baby, start folic acid 400 mcg daily (ideally from 3 months before conception) and avoid tobacco, alcohol and self-medication.",
      hi: "पीरियड की ब्लीडिंग, ऐंठन, थकान और मूड में बदलाव। अगर आप बच्चा प्लान कर रही हैं तो रोज़ 400 mcg फ़ोलिक एसिड शुरू करें (गर्भधारण से 3 महीने पहले से बेहतर) और तंबाकू, शराब व बिना सलाह की दवाओं से बचें।",
    },
  },
  {
    trimester: 1,
    month: 1,
    weekNumber: 2,
    babySizeAlternative: { emoji: "🥚", en: "An egg cell, finer than a rai ka dana", hi: "एक अंडाणु, राई के दाने से भी बारीक" },
    organDevelopment: {
      en: "One dominant follicle in the ovary matures and holds the egg. Rising oestrogen rebuilds and thickens the uterine lining (endometrium), and cervical mucus turns clear and stretchy like raw egg-white to help sperm travel.",
      hi: "अंडाशय में एक प्रमुख फ़ॉलिकल पकता है और उसमें अंडाणु तैयार होता है। बढ़ता एस्ट्रोजन गर्भाशय की परत (एंडोमेट्रियम) को दोबारा मोटा करता है और सर्वाइकल म्यूकस कच्चे अंडे की सफ़ेदी जैसा साफ़ और खिंचने वाला हो जाता है, ताकि शुक्राणु आसानी से आगे बढ़ सकें।",
    },
    phenomena: {
      en: "The fertile window opens (about 5 days before ovulation until a day after). A surge of LH (luteinising hormone) near the end of the week triggers ovulation, roughly day 14 of a 28-day cycle.",
      hi: "फ़र्टाइल विंडो खुलती है (ओव्यूलेशन से लगभग 5 दिन पहले से 1 दिन बाद तक)। हफ़्ते के आखिर में LH हार्मोन का उछाल ओव्यूलेशन शुरू करता है, जो 28 दिन के साइकल में लगभग 14वें दिन होता है।",
    },
    motherChanges: {
      en: "More energy, better mood, clearer stretchy discharge and sometimes a mild one-sided pelvic twinge (mittelschmerz) at ovulation. Ovulation test strips turn positive around now.",
      hi: "ज़्यादा ऊर्जा, बेहतर मूड, साफ़ खिंचने वाला डिस्चार्ज और ओव्यूलेशन के समय कभी-कभी एक तरफ़ हल्का दर्द (मिटेलश्मर्ज़)। इसी समय ओव्यूलेशन टेस्ट स्ट्रिप पॉज़िटिव आती है।",
    },
  },
  {
    trimester: 1,
    month: 1,
    weekNumber: 3,
    babySizeAlternative: { emoji: "🔬", en: "A speck smaller than a khus-khus ka dana", hi: "खसखस के दाने से भी छोटा कण" },
    organDevelopment: {
      en: "Fertilisation: a sperm enters the egg in the fallopian tube and forms a single cell called the zygote. The baby's genes and sex are fixed at this moment. The zygote starts dividing (2, 4, 8 cells) while drifting towards the uterus, becoming a ball of cells called a morula.",
      hi: "निषेचन: फ़ैलोपियन ट्यूब में शुक्राणु अंडाणु में प्रवेश करता है और एक कोशिका बनती है जिसे जाइगोट कहते हैं। बच्चे के जीन और लिंग इसी क्षण तय हो जाते हैं। जाइगोट 2, 4, 8 कोशिकाओं में बँटता हुआ गर्भाशय की ओर बढ़ता है और कोशिकाओं की गेंद (मोरुला) बन जाता है।",
    },
    phenomena: {
      en: "Conception. Cells divide roughly every 12–24 hours; by about day 5 the morula becomes a blastocyst with an inner cell mass (future baby) and an outer layer (future placenta).",
      hi: "गर्भधारण। कोशिकाएँ लगभग हर 12–24 घंटे में बँटती हैं; लगभग 5वें दिन तक मोरुला ब्लास्टोसिस्ट बन जाता है जिसमें भीतरी कोशिकाएँ (भविष्य का बच्चा) और बाहरी परत (भविष्य का प्लेसेंटा) होती हैं।",
    },
    motherChanges: {
      en: "Usually no symptoms yet and a pregnancy test would still be negative. Some women notice slight cramping or a feeling of heaviness. Eat well, rest and keep taking folic acid.",
      hi: "आमतौर पर अभी कोई लक्षण नहीं होते और प्रेगनेंसी टेस्ट अभी नेगेटिव ही आएगा। कुछ महिलाओं को हल्की ऐंठन या भारीपन लग सकता है। अच्छा खाएँ, आराम करें और फ़ोलिक एसिड लेती रहें।",
    },
  },
  {
    trimester: 1,
    month: 1,
    weekNumber: 4,
    babySizeAlternative: { emoji: "⚫", en: "Rai ka dana (mustard seed)", hi: "राई का दाना" },
    organDevelopment: {
      en: "The blastocyst implants into the uterine lining. The inner cell mass forms a flat disc of three layers: ectoderm (brain, nerves, skin), mesoderm (heart, bones, muscles) and endoderm (gut, lungs, liver). The amniotic sac, yolk sac and early placenta begin to form.",
      hi: "ब्लास्टोसिस्ट गर्भाशय की परत में जुड़ जाता है। भीतरी कोशिकाओं से तीन परतों वाली चपटी डिस्क बनती है: एक्टोडर्म (दिमाग, नसें, त्वचा), मेसोडर्म (दिल, हड्डियाँ, मांसपेशियाँ) और एंडोडर्म (आँत, फेफड़े, लिवर)। एम्नियोटिक थैली, योक सैक और शुरुआती प्लेसेंटा बनना शुरू होता है।",
    },
    phenomena: {
      en: "Implantation (6–10 days after ovulation). The placenta starts making hCG, the pregnancy hormone, which a blood test can detect first and a home urine test around the day of your missed period.",
      hi: "इम्प्लांटेशन (ओव्यूलेशन के 6–10 दिन बाद)। प्लेसेंटा hCG नाम का प्रेगनेंसी हार्मोन बनाना शुरू करता है, जिसे पहले ब्लड टेस्ट और पीरियड मिस होने के आसपास घर का यूरिन टेस्ट पकड़ लेता है।",
    },
    motherChanges: {
      en: "Missed period, light pink or brown implantation spotting, tender swollen breasts, tiredness and mild bloating. Take a home pregnancy test and then see a doctor to confirm.",
      hi: "पीरियड न आना, हल्की गुलाबी या भूरी इम्प्लांटेशन स्पॉटिंग, स्तनों में कोमलता व सूजन, थकान और हल्का पेट फूलना। घर पर प्रेगनेंसी टेस्ट करें और फिर डॉक्टर से पुष्टि कराएँ।",
    },
  },
  {
    trimester: 1,
    month: 2,
    weekNumber: 5,
    babySizeAlternative: { emoji: "🌾", en: "Til ka dana (sesame seed)", hi: "तिल का दाना" },
    organDevelopment: {
      en: "The neural tube, which becomes the brain and spinal cord, forms and begins to close. The primitive heart tube starts to flutter and pump. Blood vessels, the first germ cells and the basic shape of the body are laid down.",
      hi: "न्यूरल ट्यूब, जिससे दिमाग और रीढ़ की हड्डी बनती है, बनती है और बंद होना शुरू होती है। शुरुआती हृदय नली धड़कना और पंप करना शुरू करती है। रक्त नलिकाएँ, पहली जनन कोशिकाएँ और शरीर का बुनियादी आकार बनने लगता है।",
    },
    phenomena: {
      en: "The embryonic period begins; this is the most sensitive stage for medicines, alcohol, infections and folate deficiency. The yolk sac feeds the embryo until the placenta takes over. hCG levels roughly double every 48–72 hours.",
      hi: "भ्रूण की अवस्था शुरू होती है; दवाओं, शराब, संक्रमण और फ़ोलेट की कमी के लिए यह सबसे संवेदनशील समय है। प्लेसेंटा के काम संभालने तक योक सैक भ्रूण को पोषण देता है। hCG का स्तर लगभग हर 48–72 घंटे में दोगुना होता है।",
    },
    motherChanges: {
      en: "Nausea may begin, along with fatigue, frequent urination, sore breasts, food aversions and a heightened sense of smell. Take folic acid daily and book your first antenatal visit.",
      hi: "मतली शुरू हो सकती है, साथ में थकान, बार-बार पेशाब, स्तनों में दर्द, कुछ खाने से अरुचि और गंध के प्रति तेज़ संवेदना। रोज़ फ़ोलिक एसिड लें और पहली एंटीनेटल जाँच बुक करें।",
    },
  },
  {
    trimester: 1,
    month: 2,
    weekNumber: 6,
    babySizeAlternative: { emoji: "🫘", en: "Masoor dal", hi: "मसूर की दाल" },
    organDevelopment: {
      en: "The neural tube closes at both ends. The heart beats about 100–120 times a minute. Tiny buds for arms and legs appear; dark spots mark where the eyes will be and small pits form the inner ears. The jaw, nose and mouth begin to take shape.",
      hi: "न्यूरल ट्यूब दोनों सिरों पर बंद हो जाती है। दिल लगभग 100–120 बार प्रति मिनट धड़कता है। हाथ-पैरों की छोटी कलियाँ निकलती हैं; आँखों की जगह गहरे धब्बे और कानों की जगह छोटे गड्ढे बनते हैं। जबड़ा, नाक और मुँह आकार लेने लगते हैं।",
    },
    phenomena: {
      en: "Cardiac activity can often be seen on an early transvaginal ultrasound. An ultrasound now confirms the pregnancy is inside the uterus and rules out ectopic pregnancy.",
      hi: "शुरुआती ट्रांसवजाइनल अल्ट्रासाउंड में अक्सर दिल की धड़कन दिख जाती है। अब अल्ट्रासाउंड से यह पुष्टि होती है कि गर्भ गर्भाशय के अंदर है और एक्टोपिक प्रेगनेंसी नहीं है।",
    },
    motherChanges: {
      en: "Morning sickness (often all day), strong dislike of certain smells, bloating, mood swings and tiredness. Eat small dry snacks like khakhra or biscuits before getting up, sip ginger or lemon water and eat little and often.",
      hi: "मॉर्निंग सिकनेस (अक्सर पूरे दिन), कुछ गंधों से तेज़ नफ़रत, पेट फूलना, मूड स्विंग और थकान। उठने से पहले खाखरा या बिस्कुट जैसा सूखा नाश्ता लें, अदरक या नींबू पानी पिएँ और थोड़ा-थोड़ा बार-बार खाएँ।",
    },
  },
  {
    trimester: 1,
    month: 2,
    weekNumber: 7,
    babySizeAlternative: { emoji: "🫛", en: "Hara matar ka dana (green pea)", hi: "हरी मटर का दाना" },
    organDevelopment: {
      en: "The brain grows rapidly and divides into five regions. Hands and feet look like tiny paddles. The kidneys, liver and pancreas start to form, the umbilical cord develops and the lungs' airways begin to branch.",
      hi: "दिमाग तेज़ी से बढ़ता है और पाँच हिस्सों में बँट जाता है। हाथ-पैर छोटे चप्पू जैसे दिखते हैं। किडनी, लिवर और पैंक्रियास बनने लगते हैं, गर्भनाल विकसित होती है और फेफड़ों की श्वास नलियाँ शाखाओं में बँटने लगती हैं।",
    },
    phenomena: {
      en: "A mucus plug starts to form in the cervix, sealing the womb against infection. The embryo grows about a millimetre a day and your blood volume starts rising to support it.",
      hi: "सर्विक्स में म्यूकस प्लग बनना शुरू होता है जो गर्भ को संक्रमण से बचाता है। भ्रूण रोज़ लगभग एक मिलीमीटर बढ़ता है और उसे सहारा देने के लिए आपका ब्लड वॉल्यूम बढ़ने लगता है।",
    },
    motherChanges: {
      en: "Nausea and vomiting, excess saliva, constipation, light cramps, frequent urination and bloating. Drink plenty of fluids; call the doctor if you cannot keep any food or water down.",
      hi: "मतली और उल्टी, ज़्यादा लार, कब्ज़, हल्की ऐंठन, बार-बार पेशाब और पेट फूलना। खूब तरल पदार्थ पिएँ; अगर कुछ भी खा-पी न पाएँ तो डॉक्टर को बताएँ।",
    },
  },
  {
    trimester: 1,
    month: 2,
    weekNumber: 8,
    babySizeAlternative: { emoji: "🫘", en: "Rajma", hi: "राजमा" },
    organDevelopment: {
      en: "Fingers and toes begin to separate, the upper lip, nose and eyelids form and the tail-like end of the spine shrinks. The heart finishes dividing into four chambers and valves, and bones begin as soft cartilage. Tiny muscles let the embryo make its first movements.",
      hi: "उँगलियाँ और अँगूठे अलग होने लगते हैं, ऊपरी होंठ, नाक और पलकें बनती हैं और रीढ़ का पूँछ जैसा सिरा सिकुड़ जाता है। दिल चार कक्षों और वाल्व में बँट जाता है और हड्डियाँ नरम उपास्थि के रूप में शुरू होती हैं। छोटी मांसपेशियों से भ्रूण अपनी पहली हरकतें करता है।",
    },
    phenomena: {
      en: "First spontaneous movements (too small for you to feel). The heart now beats about 150–170 times a minute. Your doctor will usually do the booking visit, blood group, haemoglobin and thyroid tests around now.",
      hi: "पहली अपने-आप होने वाली हरकतें (आपको महसूस होने जितनी बड़ी नहीं)। दिल अब लगभग 150–170 बार प्रति मिनट धड़कता है। इसी समय डॉक्टर आमतौर पर पहली जाँच, ब्लड ग्रुप, हीमोग्लोबिन और थायरॉइड टेस्ट कराते हैं।",
    },
    motherChanges: {
      en: "Breasts feel full and heavy, waistline thickens, bloating, mood swings, tiredness and nausea. Wear a comfortable supportive bra and rest when you can.",
      hi: "स्तन भरे और भारी लगते हैं, कमर मोटी होती है, पेट फूलना, मूड स्विंग, थकान और मतली। आरामदायक सपोर्ट वाली ब्रा पहनें और जब हो सके आराम करें।",
    },
  },
  {
    trimester: 1,
    month: 3,
    weekNumber: 9,
    babySizeAlternative: { emoji: "🍇", en: "Angoor (grape)", hi: "अंगूर" },
    organDevelopment: {
      en: "All the major organs are now present in basic form. The tail has gone, eyelids cover the eyes, the ears take shape, muscles begin to work and the heart is fully formed. External genitals start to differentiate and the cartilage skeleton begins to harden.",
      hi: "अब सभी प्रमुख अंग बुनियादी रूप में बन चुके हैं। पूँछ गायब हो गई है, पलकें आँखों को ढकती हैं, कान आकार लेते हैं, मांसपेशियाँ काम करने लगती हैं और दिल पूरी तरह बन चुका होता है। बाहरी जननांग अलग दिखने लगते हैं और उपास्थि वाला कंकाल सख़्त होना शुरू होता है।",
    },
    phenomena: {
      en: "The end of the embryonic stage is near. The risk of major birth defects from medicines or infections is highest up to about week 10, so take only doctor-approved medicines and vaccines.",
      hi: "भ्रूण अवस्था अब ख़त्म होने वाली है। लगभग 10वें हफ़्ते तक दवाओं या संक्रमण से बड़ी जन्मजात विकृतियों का ख़तरा सबसे ज़्यादा रहता है, इसलिए सिर्फ़ डॉक्टर की बताई दवाएँ और टीके लें।",
    },
    motherChanges: {
      en: "Nausea and tiredness are often at their peak. Areolas darken, breasts feel tender, and you may urinate more often and feel emotional. Small frequent meals and plenty of water help.",
      hi: "मतली और थकान अक्सर सबसे ज़्यादा होती है। एरिओला गहरे हो जाते हैं, स्तनों में कोमलता रहती है, पेशाब ज़्यादा आता है और भावुकता बढ़ सकती है। थोड़ा-थोड़ा बार-बार खाना और खूब पानी मदद करता है।",
    },
  },
  {
    trimester: 1,
    month: 3,
    weekNumber: 10,
    babySizeAlternative: { emoji: "🍋", en: "Chhota nimbu (kagzi nimbu)", hi: "छोटा कागज़ी नींबू" },
    organDevelopment: {
      en: "The baby is now called a fetus. Vital organs are in place and begin to work: the kidneys make urine, the gut moves, the liver makes bile. Tooth buds appear in the gums, fingernails start to grow and bones begin to harden. The intestines still bulge into the cord and move back inside soon.",
      hi: "अब बच्चे को फ़ीटस (गर्भस्थ शिशु) कहा जाता है। प्रमुख अंग अपनी जगह पर हैं और काम शुरू कर रहे हैं: किडनी पेशाब बनाती है, आँत हरकत करती है, लिवर पित्त बनाता है। मसूड़ों में दाँतों की कलियाँ दिखती हैं, नाखून उगने लगते हैं और हड्डियाँ सख़्त होने लगती हैं। आँतें अभी नाल में उभरी हैं और जल्दी ही वापस अंदर आ जाएँगी।",
    },
    phenomena: {
      en: "The embryonic stage ends and the fetal stage begins. The baby is protected by amniotic fluid and moves freely. A fetal heartbeat can soon be heard with a handheld Doppler.",
      hi: "भ्रूण अवस्था ख़त्म होकर गर्भस्थ शिशु की अवस्था शुरू होती है। बच्चा एम्नियोटिक द्रव से सुरक्षित रहता है और आराम से हिलता-डुलता है। जल्द ही हैंडहेल्ड डॉप्लर से दिल की धड़कन सुनी जा सकती है।",
    },
    motherChanges: {
      en: "Visible veins on the breasts, headaches, dizziness, round-ligament twinges on the sides of the belly, nausea and tiredness. Get up slowly from lying down and keep snacks handy.",
      hi: "स्तनों पर नसें दिखना, सिरदर्द, चक्कर, पेट के किनारों में राउंड लिगामेंट की खिंचावट, मतली और थकान। लेटकर धीरे से उठें और पास में कुछ खाने को रखें।",
    },
  },
  {
    trimester: 1,
    month: 3,
    weekNumber: 11,
    babySizeAlternative: { emoji: "🌰", en: "Anjeer (fig)", hi: "अंजीर" },
    organDevelopment: {
      en: "The diaphragm forms and the baby starts making practice breathing movements. Fingers and toes are fully separate, nails and hair follicles appear, the external genitals continue to form and the intestines move back into the abdomen. Bones are hardening.",
      hi: "डायाफ़्राम बनता है और बच्चा साँस लेने का अभ्यास शुरू करता है। उँगलियाँ पूरी तरह अलग हो जाती हैं, नाखून और बालों की जड़ें बनती हैं, बाहरी जननांग बनते रहते हैं और आँतें वापस पेट के अंदर आ जाती हैं। हड्डियाँ सख़्त हो रही हैं।",
    },
    phenomena: {
      en: "The baby can open and close its fists and may start to hiccup. The window for the dating scan and nuchal translucency (NT) scan opens (11 weeks to 13 weeks 6 days).",
      hi: "बच्चा मुट्ठी खोल-बंद कर सकता है और हिचकी लेना शुरू कर सकता है। डेटिंग स्कैन और नूकल ट्रांसलूसेंसी (NT) स्कैन का समय शुरू होता है (11 हफ़्ते से 13 हफ़्ते 6 दिन तक)।",
    },
    motherChanges: {
      en: "Nausea may start to ease, energy slowly returns. You may notice bloating, constipation, acne or a pregnancy glow, and maybe your first maternity-wear trousers feeling tight.",
      hi: "मतली कम होने लगती है, ऊर्जा धीरे-धीरे लौटती है। पेट फूलना, कब्ज़, मुँहासे या चेहरे पर चमक दिख सकती है और कमर के कपड़े कसने लग सकते हैं।",
    },
  },
  {
    trimester: 1,
    month: 3,
    weekNumber: 12,
    babySizeAlternative: { emoji: "🍋", en: "Nimbu (lime)", hi: "नींबू" },
    organDevelopment: {
      en: "Reflexes develop: fingers curl, toes flex and the baby can suck. The kidneys pass urine into the amniotic fluid, the brain folds and grows, the pituitary gland makes hormones and bone marrow begins to make white blood cells. The face now looks human and the eyes move closer together.",
      hi: "रिफ़्लेक्स विकसित होते हैं: उँगलियाँ मुड़ती हैं, अँगूठे फैलते हैं और बच्चा चूस सकता है। किडनी पेशाब को एम्नियोटिक द्रव में छोड़ती है, दिमाग में सिलवटें बनती हैं, पिट्यूटरी ग्रंथि हार्मोन बनाती है और बोन मैरो सफ़ेद रक्त कोशिकाएँ बनाना शुरू करता है। चेहरा अब इंसान जैसा दिखता है और आँखें पास आ जाती हैं।",
    },
    phenomena: {
      en: "The risk of miscarriage falls sharply after this week. NT scan and the double-marker blood test (11–14 weeks) screen for conditions such as Down syndrome. The placenta is taking over hormone production.",
      hi: "इस हफ़्ते के बाद गर्भपात का ख़तरा काफ़ी घट जाता है। NT स्कैन और डबल-मार्कर ब्लड टेस्ट (11–14 हफ़्ते) डाउन सिंड्रोम जैसी स्थितियों की जाँच करते हैं। प्लेसेंटा अब हार्मोन बनाने का काम संभाल रहा है।",
    },
    motherChanges: {
      en: "Morning sickness is easing for many. The uterus rises out of the pelvis, so you may pass urine less often. Headaches and dizziness on standing up are common; drink water and stand slowly.",
      hi: "कई महिलाओं की मॉर्निंग सिकनेस कम हो जाती है। गर्भाशय पेल्विस से ऊपर आ जाता है, इसलिए पेशाब कम बार आ सकता है। सिरदर्द और खड़े होने पर चक्कर आम हैं; पानी पिएँ और धीरे से खड़ी हों।",
    },
  },
  {
    trimester: 1,
    month: 3,
    weekNumber: 13,
    babySizeAlternative: { emoji: "🫛", en: "Matar ki phali (pea pod)", hi: "मटर की फली" },
    organDevelopment: {
      en: "Vocal cords form, unique fingerprints appear on the fingertips and the spleen, liver and intestines are working. Bones continue to harden. The baby's head is still about half its body length. In girls the ovaries already hold millions of eggs; in boys the prostate forms.",
      hi: "वोकल कॉर्ड बनते हैं, उँगलियों के सिरों पर अनोखे फ़िंगरप्रिंट उभरते हैं और तिल्ली, लिवर व आँतें काम करने लगती हैं। हड्डियाँ सख़्त होती रहती हैं। बच्चे का सिर अब भी शरीर की लंबाई का लगभग आधा है। बच्ची के अंडाशय में पहले से लाखों अंडाणु होते हैं; बच्चे में प्रोस्टेट बनता है।",
    },
    phenomena: {
      en: "Last week of the first trimester. The chance of miscarriage is now low and many families share the news. Baby's movements are visible on ultrasound though you cannot feel them yet.",
      hi: "पहली तिमाही का आखिरी हफ़्ता। गर्भपात का ख़तरा अब कम है और कई परिवार ख़बर साझा करते हैं। अल्ट्रासाउंड पर बच्चे की हरकतें दिखती हैं, पर आपको अभी महसूस नहीं होतीं।",
    },
    motherChanges: {
      en: "Energy and appetite return as nausea fades. You may notice a small bump, round-ligament pain when you change position and a thicker vaginal discharge (leucorrhoea), which is normal if it is white and not smelly.",
      hi: "मतली घटने के साथ ऊर्जा और भूख लौटती है। हल्का पेट उभर सकता है, करवट बदलते समय राउंड लिगामेंट में दर्द और गाढ़ा सफ़ेद डिस्चार्ज हो सकता है, जो बिना बदबू का हो तो सामान्य है।",
    },
  },
  {
    trimester: 2,
    month: 4,
    weekNumber: 14,
    babySizeAlternative: { emoji: "🍅", en: "Tamatar (tomato)", hi: "टमाटर" },
    organDevelopment: {
      en: "The neck lengthens so the head sits upright. The baby can frown, squint and grimace as facial muscles work. Fine downy hair called lanugo covers the body, the thyroid gland starts to work, and the palate (roof of the mouth) is complete. Arms catch up in length with the legs.",
      hi: "गर्दन लंबी होती है जिससे सिर सीधा रहता है। चेहरे की मांसपेशियों से बच्चा त्योरियाँ चढ़ा, आँखें सिकोड़ और मुँह बना सकता है। शरीर पर लैनूगो नाम के महीन रोएँ आ जाते हैं, थायरॉइड ग्रंथि काम शुरू करती है और तालू पूरा बन जाता है। हाथ की लंबाई पैरों के बराबर होने लगती है।",
    },
    phenomena: {
      en: "The second trimester begins, often called the 'golden period'. The baby swallows amniotic fluid and passes urine. Note: in India, telling or finding out the baby's sex before birth is illegal under the PCPNDT Act.",
      hi: "दूसरी तिमाही शुरू होती है, जिसे अक्सर 'सुनहरा दौर' कहा जाता है। बच्चा एम्नियोटिक द्रव निगलता है और पेशाब करता है। ध्यान दें: भारत में जन्म से पहले बच्चे का लिंग बताना या पता करना PCPNDT कानून के तहत अपराध है।",
    },
    motherChanges: {
      en: "Nausea is gone for most women; you feel more energetic with a bigger appetite and glowing skin. Urination is less frequent. Start light exercise such as walking and prenatal yoga after your doctor's approval.",
      hi: "ज़्यादातर महिलाओं की मतली ख़त्म हो जाती है; ऊर्जा, भूख और चेहरे की चमक बढ़ती है। पेशाब कम बार आता है। डॉक्टर की मंज़ूरी के बाद टहलना और प्रीनेटल योग जैसी हल्की कसरत शुरू करें।",
    },
  },
  {
    trimester: 2,
    month: 4,
    weekNumber: 15,
    babySizeAlternative: { emoji: "🍎", en: "Seb (apple)", hi: "सेब" },
    organDevelopment: {
      en: "Bones, especially in the legs and skull, keep hardening and are visible on ultrasound. Scalp hair patterns form, taste buds develop and the thin skin is almost transparent. The baby's legs are now longer than its arms and the inner ear structures are in place.",
      hi: "हड्डियाँ, ख़ासकर पैरों और खोपड़ी की, सख़्त होती रहती हैं और अल्ट्रासाउंड में दिखती हैं। सिर के बालों का पैटर्न बनता है, स्वाद कलिकाएँ विकसित होती हैं और पतली त्वचा लगभग पारदर्शी है। पैर अब हाथों से लंबे हैं और भीतरी कान की संरचनाएँ बन चुकी हैं।",
    },
    phenomena: {
      en: "The baby can sense light through closed eyelids and moves a lot, though you may not feel it yet. The quad-marker blood test (15–20 weeks) can be done if the first-trimester screen was missed.",
      hi: "बंद पलकों के बावजूद बच्चा रोशनी महसूस कर सकता है और खूब हिलता है, हालाँकि आपको अभी महसूस नहीं होता। अगर पहली तिमाही की जाँच छूट गई हो तो क्वाड-मार्कर ब्लड टेस्ट (15–20 हफ़्ते) कराया जा सकता है।",
    },
    motherChanges: {
      en: "Blocked nose, nosebleeds and bleeding gums (more blood volume and hormones), mild swelling, skin darkening and a dark line down the belly (linea nigra). Brush gently and use saline drops for the nose.",
      hi: "नाक बंद होना, नाक से खून आना और मसूड़ों से खून (बढ़े ब्लड वॉल्यूम और हार्मोन के कारण), हल्की सूजन, त्वचा का गहरा होना और पेट पर गहरी रेखा (लाइनिया नाइग्रा)। नरमी से ब्रश करें और नाक में सलाइन ड्रॉप डालें।",
    },
  },
  {
    trimester: 2,
    month: 4,
    weekNumber: 16,
    babySizeAlternative: { emoji: "🍐", en: "Amrood (guava)", hi: "अमरूद" },
    organDevelopment: {
      en: "Eye muscles begin to move and the ears sit in their final position. The nervous system is working, so muscles respond to brain signals. The first dark green meconium forms in the gut and the skeleton keeps hardening. Fine hair grows on the head.",
      hi: "आँखों की मांसपेशियाँ हिलना शुरू करती हैं और कान अपनी अंतिम जगह पर आ जाते हैं। तंत्रिका तंत्र काम कर रहा है, इसलिए मांसपेशियाँ दिमाग के संकेतों पर चलती हैं। आँत में पहला गहरा हरा मेकोनियम बनता है और कंकाल सख़्त होता रहता है। सिर पर महीन बाल उगते हैं।",
    },
    phenomena: {
      en: "Quickening: first-time mothers may start to feel faint flutters, like bubbles or a fish swimming, between weeks 16 and 22; mothers who have been pregnant before may feel them earlier. The baby can begin to hear your voice and heartbeat.",
      hi: "क्विकनिंग: पहली बार माँ बनने वाली महिलाओं को 16 से 22 हफ़्ते के बीच बुलबुलों या मछली के तैरने जैसी हल्की फड़कन महसूस हो सकती है; पहले माँ बन चुकी महिलाओं को यह पहले महसूस हो सकती है। बच्चा आपकी आवाज़ और धड़कन सुनने लगता है।",
    },
    motherChanges: {
      en: "Flutter sensations, backache, leg cramps and more vaginal discharge. Your tummy is showing, so switch to loose clothing and sleep on your side with a pillow between the knees.",
      hi: "पेट में फड़कन, कमर दर्द, पैरों में ऐंठन और डिस्चार्ज में बढ़ोतरी। पेट दिखने लगा है, इसलिए ढीले कपड़े पहनें और घुटनों के बीच तकिया रखकर करवट से सोएँ।",
    },
  },
  {
    trimester: 2,
    month: 4,
    weekNumber: 17,
    babySizeAlternative: { emoji: "🍐", en: "Nashpati (pear)", hi: "नाशपाती" },
    organDevelopment: {
      en: "Brown fat, which will keep the baby warm after birth, starts to form under the skin. The skeleton is changing from soft cartilage to bone, sweat glands develop and the umbilical cord grows thicker and stronger. A white waxy coating called vernix caseosa begins to cover the skin.",
      hi: "जन्म के बाद बच्चे को गर्म रखने वाली ब्राउन फ़ैट त्वचा के नीचे बनना शुरू होती है। कंकाल नरम उपास्थि से हड्डी में बदल रहा है, पसीने की ग्रंथियाँ बनती हैं और गर्भनाल मोटी व मज़बूत होती है। त्वचा पर वर्निक्स केसियोसा नाम की सफ़ेद मोमी परत चढ़ने लगती है।",
    },
    phenomena: {
      en: "The baby's heart beats about 140–150 times a minute. Hiccups may begin and are felt as rhythmic little jumps. The baby sleeps and wakes in cycles and the placenta keeps growing.",
      hi: "बच्चे का दिल लगभग 140–150 बार प्रति मिनट धड़कता है। हिचकियाँ शुरू हो सकती हैं जो लयबद्ध छोटी उछलन जैसी महसूस होती हैं। बच्चा सोने-जागने के चक्र में रहता है और प्लेसेंटा बढ़ता रहता है।",
    },
    motherChanges: {
      en: "Bigger appetite, ankle swelling, a shifting centre of gravity that can make you clumsy, dizziness and backache. Eat iron-rich foods such as palak, chana, jaggery and dates, with a vitamin C food like amla or lemon.",
      hi: "भूख बढ़ना, टखनों में सूजन, गुरुत्वाकर्षण केंद्र बदलने से लड़खड़ाहट, चक्कर और कमर दर्द। आयरन वाली चीज़ें जैसे पालक, चना, गुड़ और खजूर खाएँ और साथ में आँवला या नींबू जैसा विटामिन C लें।",
    },
  },
  {
    trimester: 2,
    month: 5,
    weekNumber: 18,
    babySizeAlternative: { emoji: "🫑", en: "Shimla mirch (bell pepper)", hi: "शिमला मिर्च" },
    organDevelopment: {
      en: "Myelin, an insulating coat, starts wrapping around the nerves. The ears stand out and the baby can hear sounds. Heart valves work, fingerprints are complete and in girls the uterus and fallopian tubes are formed. The baby swallows fluid, yawns and sucks the thumb.",
      hi: "नसों पर माइलिन नाम की इंसुलेटिंग परत चढ़ना शुरू होती है। कान उभर आते हैं और बच्चा आवाज़ें सुन सकता है। दिल के वाल्व काम करते हैं, फ़िंगरप्रिंट पूरे हो जाते हैं और बच्ची में गर्भाशय व फ़ैलोपियन ट्यूब बन चुकी होती हैं। बच्चा द्रव निगलता है, जम्हाई लेता और अँगूठा चूसता है।",
    },
    phenomena: {
      en: "The baby kicks, rolls, yawns and hiccups. The detailed anomaly scan (level-II ultrasound) is planned for weeks 18–22. Your doctor will usually advise iron and calcium supplements from now.",
      hi: "बच्चा लात मारता, करवट लेता, जम्हाई और हिचकी लेता है। विस्तृत एनॉमली स्कैन (लेवल-II अल्ट्रासाउंड) 18–22 हफ़्ते में कराया जाता है। डॉक्टर अब से आमतौर पर आयरन और कैल्शियम की गोलियाँ सुझाते हैं।",
    },
    motherChanges: {
      en: "First clear flutters or kicks, lower blood pressure that causes light-headedness, leg cramps, heartburn and a stuffy nose. Sleep on your left side to improve blood flow to the baby.",
      hi: "पहली साफ़ फड़कन या लातें, कम ब्लड प्रेशर से हल्का चक्कर, पैरों में ऐंठन, सीने में जलन और नाक बंद। बच्चे तक खून का बहाव बेहतर रखने के लिए बाईं करवट सोएँ।",
    },
  },
  {
    trimester: 2,
    month: 5,
    weekNumber: 19,
    babySizeAlternative: { emoji: "🥭", en: "Aam (small mango)", hi: "छोटा आम" },
    organDevelopment: {
      en: "The vernix coating thickens to protect the skin from the amniotic fluid. The sensory areas of the brain for smell, taste, sight, hearing and touch develop. The kidneys make urine, hair and nails grow and the baby is covered in lanugo.",
      hi: "वर्निक्स की परत मोटी होकर त्वचा को एम्नियोटिक द्रव से बचाती है। दिमाग के गंध, स्वाद, देखने, सुनने और स्पर्श वाले हिस्से विकसित होते हैं। किडनी पेशाब बनाती है, बाल और नाखून बढ़ते हैं और पूरा शरीर लैनूगो से ढका होता है।",
    },
    phenomena: {
      en: "The baby responds to loud sounds and may jump at them. You may feel regular kicks. Weight gain of about 250–500 g a week is typical in this trimester, as advised by your doctor.",
      hi: "बच्चा तेज़ आवाज़ पर प्रतिक्रिया देता है और चौंक सकता है। आपको नियमित लातें महसूस हो सकती हैं। इस तिमाही में हफ़्ते में लगभग 250–500 ग्राम वज़न बढ़ना सामान्य है, डॉक्टर की सलाह के अनुसार।",
    },
    motherChanges: {
      en: "Back and hip pain, mild shortness of breath, skin pigmentation (melasma), stretch marks on the belly and thighs, and leg cramps. Moisturise the belly and stretch your calves before bed.",
      hi: "कमर और कूल्हे में दर्द, हल्की साँस फूलना, त्वचा पर झाइयाँ (मेलाज़्मा), पेट और जाँघों पर स्ट्रेच मार्क और पैरों में ऐंठन। पेट पर मॉइस्चराइज़र लगाएँ और सोने से पहले पिंडलियों को खींचें।",
    },
  },
  {
    trimester: 2,
    month: 5,
    weekNumber: 20,
    babySizeAlternative: { emoji: "🍌", en: "Kela (banana)", hi: "केला" },
    organDevelopment: {
      en: "Halfway! The baby swallows amniotic fluid so the gut works and builds meconium. Scalp hair and eyebrows grow, nails reach the fingertips and the brain has billions of neurons forming connections. The baby now follows a sleep and wake pattern and is measured crown to heel instead of crown to rump.",
      hi: "आधा सफ़र पूरा! बच्चा एम्नियोटिक द्रव निगलता है जिससे आँत काम करती है और मेकोनियम बनता है। सिर के बाल और भौंहें उगती हैं, नाखून उँगलियों के सिरे तक पहुँचते हैं और दिमाग में अरबों न्यूरॉन आपस में जुड़ रहे हैं। बच्चा अब सोने-जागने के पैटर्न में है और उसकी नाप सिर से एड़ी तक ली जाती है।",
    },
    phenomena: {
      en: "The anomaly scan (18–22 weeks) checks the heart, brain, spine, kidneys, limbs, placenta position and fluid. Quickening is usual by now. The top of the uterus (fundus) reaches about the level of your navel, around 20 cm.",
      hi: "एनॉमली स्कैन (18–22 हफ़्ते) में दिल, दिमाग, रीढ़, किडनी, हाथ-पैर, प्लेसेंटा की जगह और द्रव की जाँच होती है। अब तक क्विकनिंग आमतौर पर महसूस होने लगती है। गर्भाशय का ऊपरी सिरा (फ़ंडस) नाभि के पास, लगभग 20 सेमी पर पहुँचता है।",
    },
    motherChanges: {
      en: "A clearly visible bump, heartburn, swelling, itchy belly skin, vivid dreams and strong kicks. Sleep on your side, eat small meals and avoid lying flat right after food.",
      hi: "साफ़ दिखता पेट, सीने में जलन, सूजन, पेट की त्वचा में खुजली, साफ़-साफ़ सपने और ज़ोरदार लातें। करवट से सोएँ, थोड़ा-थोड़ा खाएँ और खाने के तुरंत बाद सीधे न लेटें।",
    },
  },
  {
    trimester: 2,
    month: 5,
    weekNumber: 21,
    babySizeAlternative: { emoji: "🥕", en: "Gajar (carrot)", hi: "गाजर" },
    organDevelopment: {
      en: "Bone marrow begins making blood cells, taking over from the liver and spleen. The gut absorbs small amounts of sugar from swallowed fluid. Taste buds work, so the baby can taste flavours of what you eat, such as garlic, jeera or masala, through the amniotic fluid. Eyebrows and eyelids are fully formed.",
      hi: "बोन मैरो खून की कोशिकाएँ बनाना शुरू करता है और लिवर व तिल्ली से यह काम अपने हाथ में लेता है। आँत निगले हुए द्रव से थोड़ी शुगर सोखती है। स्वाद कलिकाएँ काम करती हैं, इसलिए बच्चा आपके खाए लहसुन, जीरे या मसालों का स्वाद एम्नियोटिक द्रव से चख सकता है। भौंहें और पलकें पूरी बन चुकी हैं।",
    },
    phenomena: {
      en: "Movements become stronger and more regular. The baby has clear sleep and wake periods, and may kick more when you lie down in the evening. The gestational diabetes test is planned for weeks 24–28.",
      hi: "हरकतें ज़्यादा मज़बूत और नियमित हो जाती हैं। बच्चे के सोने और जागने के साफ़ समय होते हैं और शाम को आपके लेटने पर वह ज़्यादा लात मार सकता है। जेस्टेशनल डायबिटीज़ की जाँच 24–28 हफ़्ते में होनी है।",
    },
    motherChanges: {
      en: "Swollen feet and ankles, stretch marks, constipation, piles, backache and leg cramps. Eat fibre (fruits, dalia, vegetables), drink 2.5–3 litres of fluids and put your feet up in the evening.",
      hi: "पैरों और टखनों में सूजन, स्ट्रेच मार्क, कब्ज़, बवासीर, कमर दर्द और पैरों में ऐंठन। फ़ाइबर (फल, दलिया, सब्ज़ियाँ) खाएँ, 2.5–3 लीटर तरल पिएँ और शाम को पैर ऊपर रखकर बैठें।",
    },
  },
  {
    trimester: 2,
    month: 5,
    weekNumber: 22,
    babySizeAlternative: { emoji: "🍈", en: "Papita (small papaya)", hi: "छोटा पपीता" },
    organDevelopment: {
      en: "The eyes are fully formed though the irises have no colour yet. Lips and eyebrows are distinct, the pancreas is developing, and the sense of touch is developing, so the baby may hold the cord or touch its face. Tooth buds form under the gums.",
      hi: "आँखें पूरी बन चुकी हैं, हालाँकि पुतलियों में अभी रंग नहीं है। होंठ और भौंहें साफ़ दिखते हैं, पैंक्रियास विकसित हो रहा है और स्पर्श की समझ आने से बच्चा गर्भनाल या अपने चेहरे को छू सकता है। मसूड़ों के नीचे दाँतों की कलियाँ बनती हैं।",
    },
    phenomena: {
      en: "The baby practises breathing movements with amniotic fluid and startles at sudden noises. The placenta is now fully formed and is about the size of a dinner plate by term.",
      hi: "बच्चा एम्नियोटिक द्रव के साथ साँस लेने का अभ्यास करता है और अचानक आवाज़ पर चौंकता है। प्लेसेंटा पूरी तरह बन चुका है और पूर्ण अवधि तक लगभग एक थाली जितना हो जाता है।",
    },
    motherChanges: {
      en: "Braxton Hicks (painless, irregular tightening of the belly) may begin, along with swelling, itchy belly, backache and light-headedness. They are not labour if they ease with rest, water or a change of position.",
      hi: "ब्रैक्सटन हिक्स (पेट का बिना दर्द के, अनियमित कड़ा होना) शुरू हो सकता है, साथ में सूजन, पेट में खुजली, कमर दर्द और हल्का चक्कर। अगर आराम, पानी या स्थिति बदलने से ये ठीक हो जाएँ तो यह प्रसव नहीं है।",
    },
  },
  {
    trimester: 2,
    month: 6,
    weekNumber: 23,
    babySizeAlternative: { emoji: "🍊", en: "Mosambi", hi: "मौसंबी" },
    organDevelopment: {
      en: "Blood vessels in the lungs develop and the lungs start making surfactant, the slippery substance that will help air sacs stay open after birth. The inner ear matures, giving a sense of balance, and hearing is well developed. The skin looks red and wrinkled because fat has not filled in yet.",
      hi: "फेफड़ों में रक्त नलिकाएँ बनती हैं और फेफड़े सर्फ़ेक्टेंट बनाना शुरू करते हैं, जो जन्म के बाद हवा की थैलियों को खुला रखने में मदद करेगा। भीतरी कान परिपक्व होता है जिससे संतुलन का एहसास मिलता है और सुनने की क्षमता अच्छी विकसित हो जाती है। चर्बी अभी नहीं भरी है, इसलिए त्वचा लाल और झुर्रीदार दिखती है।",
    },
    phenomena: {
      en: "The baby recognises your voice and may react to music, your family's voices or loud sounds. Hiccups are frequent. Premature babies born from about 24 weeks may survive with intensive care.",
      hi: "बच्चा आपकी आवाज़ पहचानता है और संगीत, परिवार की आवाज़ों या तेज़ शोर पर प्रतिक्रिया दे सकता है। हिचकियाँ बार-बार आती हैं। लगभग 24 हफ़्ते से जन्मे समय-पूर्व शिशु गहन देखभाल से जीवित रह सकते हैं।",
    },
    motherChanges: {
      en: "Swollen ankles, varicose veins, backache, Braxton Hicks, snoring, increased appetite and sometimes a feeling of breathlessness. Walk daily, avoid standing for long and rest with legs raised.",
      hi: "टखनों में सूजन, वैरिकोज़ नसें, कमर दर्द, ब्रैक्सटन हिक्स, खर्राटे, भूख में बढ़ोतरी और कभी-कभी साँस फूलना। रोज़ टहलें, देर तक खड़ी न रहें और पैर ऊपर रखकर आराम करें।",
    },
  },
  {
    trimester: 2,
    month: 6,
    weekNumber: 24,
    babySizeAlternative: { emoji: "🌽", en: "Bhutta (corn cob)", hi: "भुट्टा" },
    organDevelopment: {
      en: "The lungs form air sacs (alveoli) and produce more surfactant. The face is fully formed, taste buds work and fingerprints and footprints are set. The baby gains weight quickly and is now about the length of an ear of corn. Eyelids are still mostly closed.",
      hi: "फेफड़ों में हवा की थैलियाँ (एल्वियोलाई) बनती हैं और सर्फ़ेक्टेंट बढ़ता है। चेहरा पूरी तरह बन चुका है, स्वाद कलिकाएँ काम करती हैं और हाथ-पैर के निशान बन जाते हैं। बच्चे का वज़न तेज़ी से बढ़ता है और वह अब एक भुट्टे जितना लंबा है। पलकें अभी ज़्यादातर बंद रहती हैं।",
    },
    phenomena: {
      en: "The baby reaches viability, meaning it has a chance to survive if born early with neonatal intensive care. The glucose challenge or OGTT test for gestational diabetes is advised between 24 and 28 weeks.",
      hi: "बच्चा अब जीवित रहने की क्षमता (वायबिलिटी) तक पहुँचता है, यानी समय से पहले जन्म हो तो नवजात गहन देखभाल में बचने की संभावना होती है। जेस्टेशनल डायबिटीज़ के लिए ग्लूकोज़ चैलेंज या OGTT टेस्ट 24 से 28 हफ़्ते के बीच कराने की सलाह दी जाती है।",
    },
    motherChanges: {
      en: "Itchy stretch marks, swollen hands (which can cause tingling from carpal tunnel), heartburn, pelvic aches and Braxton Hicks. Remove tight rings now, because swelling may make them difficult to take off later.",
      hi: "खुजली वाले स्ट्रेच मार्क, हाथों में सूजन (कार्पल टनल से झुनझुनी हो सकती है), सीने में जलन, पेल्विस में दर्द और ब्रैक्सटन हिक्स। कसी अंगूठियाँ अभी उतार दें, क्योंकि बाद में सूजन से उतारना मुश्किल हो सकता है।",
    },
  },
  {
    trimester: 2,
    month: 6,
    weekNumber: 25,
    babySizeAlternative: { emoji: "🥦", en: "Phoolgobhi (small cauliflower)", hi: "छोटी फूलगोभी" },
    organDevelopment: {
      en: "The nostrils open and the lungs keep building their blood vessels. Hair gains colour and texture, the spine's bones form, and fat stores begin to fill out the wrinkled skin so the baby starts to look plumper. The startle reflex is strong.",
      hi: "नथुने खुलते हैं और फेफड़े अपनी रक्त नलिकाएँ बनाते रहते हैं। बालों में रंग और बनावट आती है, रीढ़ की हड्डियाँ बनती हैं और चर्बी जमा होकर झुर्रियों वाली त्वचा को भरने लगती है, जिससे बच्चा गदराया दिखता है। चौंकने की प्रतिक्रिया (स्टार्टल रिफ़्लेक्स) मज़बूत है।",
    },
    phenomena: {
      en: "The baby has a recognisable pattern of kicks and rest. Many doctors suggest noting this daily pattern. Your body weight, blood pressure and urine protein are checked at every visit to watch for pre-eclampsia.",
      hi: "बच्चे की लात मारने और आराम करने का एक पहचाना जा सकने वाला पैटर्न बन जाता है। कई डॉक्टर इसे रोज़ नोट करने को कहते हैं। हर विज़िट पर आपका वज़न, ब्लड प्रेशर और पेशाब में प्रोटीन जाँचा जाता है ताकि प्री-एक्लेम्पसिया का पता चल सके।",
    },
    motherChanges: {
      en: "Piles, backache, difficulty sleeping, restless legs, swelling and heartburn. Use extra pillows, eat small meals and avoid spicy or oily food at night.",
      hi: "बवासीर, कमर दर्द, नींद में दिक्कत, बेचैन पैर, सूजन और सीने में जलन। अतिरिक्त तकिये लगाएँ, थोड़ा-थोड़ा खाएँ और रात में तीखा या तैलीय खाना न खाएँ।",
    },
  },
  {
    trimester: 2,
    month: 6,
    weekNumber: 26,
    babySizeAlternative: { emoji: "🌿", en: "Hare pyaaz ka gucchha (spring onions)", hi: "हरे प्याज़ का गुच्छा" },
    organDevelopment: {
      en: "The eyelids start to open and eyelashes grow, so the baby can sense light and darkness. Lungs continue to make surfactant and the baby practises breathing. Brain activity for hearing and touch is measurable and the nervous system is maturing quickly.",
      hi: "पलकें खुलना शुरू होती हैं और बरौनियाँ उगती हैं, जिससे बच्चा रोशनी और अँधेरे में फ़र्क महसूस करता है। फेफड़े सर्फ़ेक्टेंट बनाते रहते हैं और बच्चा साँस का अभ्यास करता है। सुनने और छूने से जुड़ी दिमागी गतिविधि मापी जा सकती है और तंत्रिका तंत्र तेज़ी से परिपक्व हो रहा है।",
    },
    phenomena: {
      en: "The baby may turn towards a bright light shone on your belly and has regular sleep and wake cycles. The baby's position changes often as there is still plenty of room.",
      hi: "आपके पेट पर तेज़ रोशनी डालने पर बच्चा उस ओर मुड़ सकता है और उसके सोने-जागने के नियमित चक्र होते हैं। अभी काफ़ी जगह होने के कारण बच्चे की स्थिति बार-बार बदलती है।",
    },
    motherChanges: {
      en: "Backache, hip pain, leg cramps, trouble getting comfortable at night and Braxton Hicks. Hazy or blurred vision can occur, but sudden changes with a severe headache or swelling of the face need a doctor immediately.",
      hi: "कमर दर्द, कूल्हे में दर्द, पैरों में ऐंठन, रात में आराम से न सो पाना और ब्रैक्सटन हिक्स। धुँधला दिखना हो सकता है, लेकिन अचानक बदलाव के साथ तेज़ सिरदर्द या चेहरे पर सूजन हो तो तुरंत डॉक्टर को दिखाएँ।",
    },
  },
  {
    trimester: 2,
    month: 6,
    weekNumber: 27,
    babySizeAlternative: { emoji: "🥦", en: "Badi phoolgobhi (cauliflower)", hi: "बड़ी फूलगोभी" },
    organDevelopment: {
      en: "The brain is very active and grooves and folds appear on its surface. The baby can open and close its eyes, hiccups often and lungs, though immature, could breathe air with medical support. Antibodies (IgG) cross the placenta from you to the baby, giving early protection from infections.",
      hi: "दिमाग बहुत सक्रिय होता है और उसकी सतह पर खाँचे व सिलवटें बनती हैं। बच्चा आँखें खोल-बंद कर सकता है, अक्सर हिचकी लेता है और फेफड़े भले अपरिपक्व हों, चिकित्सा मदद से हवा में साँस ले सकते हैं। एंटीबॉडी (IgG) प्लेसेंटा से माँ से बच्चे में पहुँचती हैं, जो संक्रमणों से शुरुआती सुरक्षा देती हैं।",
    },
    phenomena: {
      en: "End of the second trimester. Your doctor may advise a Td/Tdap vaccine between weeks 27 and 36, which protects the newborn from tetanus, diphtheria and whooping cough. The baby responds to touch and light.",
      hi: "दूसरी तिमाही का अंत। डॉक्टर 27 से 36 हफ़्ते के बीच Td/Tdap का टीका लगाने की सलाह दे सकते हैं, जो नवजात को टिटनेस, डिप्थीरिया और काली खाँसी से बचाता है। बच्चा स्पर्श और रोशनी पर प्रतिक्रिया देता है।",
    },
    motherChanges: {
      en: "Tiredness, swelling, mild breathlessness, leg cramps, backache and difficulty sleeping. If your blood group is Rh-negative, anti-D injection is planned at 28 weeks, so ask your doctor.",
      hi: "थकान, सूजन, हल्की साँस फूलना, पैरों में ऐंठन, कमर दर्द और नींद में दिक्कत। अगर आपका ब्लड ग्रुप Rh-नेगेटिव है तो 28 हफ़्ते पर एंटी-D इंजेक्शन लगना होता है, डॉक्टर से पूछें।",
    },
  },
  {
    trimester: 3,
    month: 7,
    weekNumber: 28,
    babySizeAlternative: { emoji: "🍆", en: "Baingan (brinjal)", hi: "बैंगन" },
    organDevelopment: {
      en: "The third trimester begins. The eyes open and close and can distinguish light from dark. The lungs are maturing and the brain grows fast, with REM sleep and dreaming. Fat builds under the skin and the immune system keeps developing. In boys the testicles begin moving down towards the scrotum.",
      hi: "तीसरी तिमाही शुरू होती है। आँखें खुलती-बंद होती हैं और रोशनी व अँधेरे में फ़र्क कर सकती हैं। फेफड़े परिपक्व हो रहे हैं और दिमाग तेज़ी से बढ़ता है, जिसमें REM नींद और सपने भी आते हैं। त्वचा के नीचे चर्बी जमती है और रोग प्रतिरोधक तंत्र विकसित होता रहता है। लड़कों में अंडकोष नीचे की ओर उतरने लगते हैं।",
    },
    phenomena: {
      en: "Start kick counts: after a meal, lie on your side and note how long it takes to feel 10 movements; usually within 2 hours. Antenatal visits become every 2 weeks and the haemoglobin and Rh-antibody tests are repeated.",
      hi: "किक काउंट शुरू करें: खाने के बाद करवट लेटकर देखें कि 10 हरकतें महसूस होने में कितना समय लगता है; आमतौर पर 2 घंटे के भीतर। एंटीनेटल जाँच अब हर 2 हफ़्ते पर होती है और हीमोग्लोबिन व Rh-एंटीबॉडी टेस्ट दोहराए जाते हैं।",
    },
    motherChanges: {
      en: "Tiredness, heartburn, breathlessness, swollen feet, piles, difficulty sleeping and Braxton Hicks. Feeling anxious about delivery is common; talk with your doctor, family and other mothers.",
      hi: "थकान, सीने में जलन, साँस फूलना, पैरों में सूजन, बवासीर, नींद में दिक्कत और ब्रैक्सटन हिक्स। डिलीवरी को लेकर घबराहट आम है; डॉक्टर, परिवार और दूसरी माँओं से बात करें।",
    },
  },
  {
    trimester: 3,
    month: 7,
    weekNumber: 29,
    babySizeAlternative: { emoji: "🥒", en: "Lauki (bottle gourd)", hi: "लौकी" },
    organDevelopment: {
      en: "Bones are fully formed but still soft. Muscles and lungs keep maturing and the head grows to make room for the rapidly developing brain. The baby collects calcium, about 250 mg a day, from your blood for its bones and teeth, so your calcium intake matters.",
      hi: "हड्डियाँ पूरी बन चुकी हैं पर अभी नरम हैं। मांसपेशियाँ और फेफड़े परिपक्व होते रहते हैं और तेज़ी से विकसित हो रहे दिमाग के लिए सिर बड़ा होता है। बच्चा अपनी हड्डियों और दाँतों के लिए आपके खून से रोज़ लगभग 250 मिलीग्राम कैल्शियम लेता है, इसलिए आपका कैल्शियम सेवन अहम है।",
    },
    phenomena: {
      en: "The baby has less room now, so kicks feel more like pokes, rolls and stretches. Movements should still be felt every day. Reduced movement should be reported to the doctor the same day.",
      hi: "बच्चे के पास अब कम जगह है, इसलिए लातें ठोकर, करवट और अंगड़ाई जैसी लगती हैं। हरकतें रोज़ महसूस होनी चाहिए। हरकतें कम हों तो उसी दिन डॉक्टर को बताएँ।",
    },
    motherChanges: {
      en: "Leg cramps, constipation, heartburn, backache and breathlessness. Include milk, curd, paneer, ragi, til and green leafy vegetables for calcium.",
      hi: "पैरों में ऐंठन, कब्ज़, सीने में जलन, कमर दर्द और साँस फूलना। कैल्शियम के लिए दूध, दही, पनीर, रागी, तिल और हरी पत्तेदार सब्ज़ियाँ लें।",
    },
  },
  {
    trimester: 3,
    month: 7,
    weekNumber: 30,
    babySizeAlternative: { emoji: "🥬", en: "Patta gobhi (cabbage)", hi: "पत्ता गोभी" },
    organDevelopment: {
      en: "The brain develops deep grooves and folds. Red blood cell production moves completely to the bone marrow. The eyes can focus a short distance and the baby's fine lanugo hair starts to disappear. The baby weighs about 1.3 kg and gains weight quickly.",
      hi: "दिमाग में गहरे खाँचे और सिलवटें बनती हैं। लाल रक्त कोशिकाओं का निर्माण पूरी तरह बोन मैरो में चला जाता है। आँखें पास की चीज़ पर फ़ोकस कर सकती हैं और बच्चे के महीन रोएँ (लैनूगो) गायब होने लगते हैं। बच्चे का वज़न लगभग 1.3 किलो है और वह तेज़ी से बढ़ रहा है।",
    },
    phenomena: {
      en: "Many babies start to settle head-down between 30 and 36 weeks, though they can still turn. The amount of amniotic fluid is near its highest. A growth scan may be advised if the belly measures small or large.",
      hi: "कई बच्चे 30 से 36 हफ़्ते के बीच सिर नीचे की ओर करने लगते हैं, हालाँकि वे अब भी पलट सकते हैं। एम्नियोटिक द्रव की मात्रा अपने चरम के पास होती है। पेट का आकार छोटा या बड़ा लगे तो ग्रोथ स्कैन की सलाह दी जा सकती है।",
    },
    motherChanges: {
      en: "Shortness of breath as the uterus pushes up the diaphragm, swelling, tiredness, frequent urination and trouble sleeping. Eat small portions more often and rest in a half-sitting position with pillows.",
      hi: "गर्भाशय के डायाफ़्राम को ऊपर धकेलने से साँस फूलना, सूजन, थकान, बार-बार पेशाब और नींद में दिक्कत। थोड़ा-थोड़ा बार-बार खाएँ और तकियों के सहारे आधे बैठे रूप में आराम करें।",
    },
  },
  {
    trimester: 3,
    month: 7,
    weekNumber: 31,
    babySizeAlternative: { emoji: "🥥", en: "Nariyal (coconut)", hi: "नारियल" },
    organDevelopment: {
      en: "All five senses are working. The baby can turn its head from side to side, the lungs are still maturing and fat keeps accumulating. Millions of brain connections are forming and the baby's hair grows thicker. The baby now gains around 200 g every week.",
      hi: "पाँचों इंद्रियाँ काम कर रही हैं। बच्चा सिर इधर-उधर घुमा सकता है, फेफड़े अब भी परिपक्व हो रहे हैं और चर्बी जमती जा रही है। दिमाग में लाखों कनेक्शन बन रहे हैं और बाल घने होते हैं। बच्चा अब हर हफ़्ते लगभग 200 ग्राम बढ़ता है।",
    },
    phenomena: {
      en: "Braxton Hicks are more frequent. The baby usually moves a bit less often but should still follow a daily pattern. Your blood pressure is checked at every visit as pre-eclampsia can appear in the third trimester.",
      hi: "ब्रैक्सटन हिक्स ज़्यादा बार होते हैं। बच्चा आमतौर पर थोड़ा कम हिलता है, लेकिन उसका रोज़ का एक पैटर्न रहना चाहिए। हर विज़िट पर ब्लड प्रेशर जाँचा जाता है क्योंकि तीसरी तिमाही में प्री-एक्लेम्पसिया हो सकता है।",
    },
    motherChanges: {
      en: "Leaking of a little yellowish colostrum from the breasts, breathlessness, heartburn, backache and sleeplessness. Severe headache, blurred vision, sudden swelling of face or hands or pain under the right ribs need urgent medical attention.",
      hi: "स्तनों से थोड़ा पीला कोलोस्ट्रम रिसना, साँस फूलना, सीने में जलन, कमर दर्द और अनिद्रा। तेज़ सिरदर्द, धुँधला दिखना, चेहरे या हाथों में अचानक सूजन या दाहिनी पसलियों के नीचे दर्द हो तो तुरंत डॉक्टर को दिखाएँ।",
    },
  },
  {
    trimester: 3,
    month: 8,
    weekNumber: 32,
    babySizeAlternative: { emoji: "🍠", en: "Shakarkandi (large sweet potato)", hi: "बड़ी शकरकंद" },
    organDevelopment: {
      en: "Fingernails and toenails are fully formed and the baby practises breathing, sucking and swallowing. Bones are hardening, except the skull, which stays soft and flexible for birth. The baby stores iron, calcium and phosphorus. The lanugo is mostly shed and the skin turns pink and smooth.",
      hi: "हाथ-पैर के नाखून पूरी तरह बन चुके हैं और बच्चा साँस लेने, चूसने और निगलने का अभ्यास करता है। खोपड़ी को छोड़कर हड्डियाँ सख़्त हो रही हैं; खोपड़ी जन्म के लिए नरम और लचीली रहती है। बच्चा आयरन, कैल्शियम और फ़ॉस्फ़ोरस जमा करता है। रोएँ ज़्यादातर झड़ जाते हैं और त्वचा गुलाबी व चिकनी हो जाती है।",
    },
    phenomena: {
      en: "Most babies are now head-down. A growth scan is often done around this time. The fundal height (pubic bone to top of uterus) measures about 32 cm. Weekly kick counts matter more now.",
      hi: "ज़्यादातर बच्चे अब सिर नीचे की स्थिति में होते हैं। इसी समय अक्सर ग्रोथ स्कैन किया जाता है। फ़ंडल हाइट (पेड़ू की हड्डी से गर्भाशय के ऊपरी सिरे तक) लगभग 32 सेमी होती है। रोज़ किक काउंट अब और ज़रूरी है।",
    },
    motherChanges: {
      en: "Hip and pelvic pain, stronger Braxton Hicks, leaking breasts, swelling, vivid dreams and trouble finding a comfortable position. Start packing your hospital bag with your antenatal file, reports and ID.",
      hi: "कूल्हे और पेल्विस में दर्द, तेज़ ब्रैक्सटन हिक्स, स्तनों से रिसाव, सूजन, साफ़ सपने और आराम की स्थिति न मिलना। अस्पताल का बैग, एंटीनेटल फ़ाइल, रिपोर्ट और पहचान पत्र के साथ तैयार करना शुरू करें।",
    },
  },
  {
    trimester: 3,
    month: 8,
    weekNumber: 33,
    babySizeAlternative: { emoji: "🍍", en: "Anannas (pineapple)", hi: "अनानास" },
    organDevelopment: {
      en: "The skull bones are soft and not yet fused, so they can overlap slightly and let the head pass through the birth canal. The immune system is developing and the pupils can widen and narrow in response to light. The lungs are almost mature and the skin is less red and wrinkly as fat plumps it out.",
      hi: "खोपड़ी की हड्डियाँ नरम हैं और अभी जुड़ी नहीं हैं, ताकि वे हल्के से एक-दूसरे पर चढ़ सकें और सिर जन्म नलिका से निकल सके। रोग प्रतिरोधक तंत्र विकसित हो रहा है और रोशनी के अनुसार पुतलियाँ फैल-सिकुड़ सकती हैं। फेफड़े लगभग परिपक्व हैं और चर्बी भरने से त्वचा कम लाल और झुर्रीदार है।",
    },
    phenomena: {
      en: "The baby sleeps about 90–95% of the day, often in short cycles, and kicks are strong but less frequent. A baby born at this stage usually does well with special newborn care.",
      hi: "बच्चा दिन का लगभग 90–95% हिस्सा सोता है, अक्सर छोटे चक्रों में, और लातें ज़ोरदार पर कम बार होती हैं। इस अवस्था में जन्मा बच्चा विशेष नवजात देखभाल से आमतौर पर ठीक रहता है।",
    },
    motherChanges: {
      en: "Pelvic pressure, insomnia, heartburn, breathlessness and leg cramps. Do not skip your iron tablets; most Indian pregnant women need them to prevent anaemia before delivery.",
      hi: "पेल्विस पर दबाव, अनिद्रा, सीने में जलन, साँस फूलना और पैरों में ऐंठन। आयरन की गोलियाँ न छोड़ें; डिलीवरी से पहले एनीमिया से बचने के लिए ज़्यादातर गर्भवती भारतीय महिलाओं को इनकी ज़रूरत होती है।",
    },
  },
  {
    trimester: 3,
    month: 8,
    weekNumber: 34,
    babySizeAlternative: { emoji: "🍈", en: "Kharbooja (muskmelon)", hi: "खरबूजा" },
    organDevelopment: {
      en: "The central nervous system and lungs are maturing. The white vernix thickens, fat layers build and fingernails reach the fingertips. In boys the testicles descend into the scrotum. The baby weighs about 2.1 kg and keeps gaining roughly 200 g a week.",
      hi: "केंद्रीय तंत्रिका तंत्र और फेफड़े परिपक्व हो रहे हैं। सफ़ेद वर्निक्स मोटी होती है, चर्बी की परतें बनती हैं और नाखून उँगलियों के सिरों तक पहुँचते हैं। लड़कों में अंडकोष अंडकोश की थैली में उतर जाते हैं। बच्चे का वज़न लगभग 2.1 किलो है और वह हर हफ़्ते करीब 200 ग्राम बढ़ता है।",
    },
    phenomena: {
      en: "A baby born now is a late preterm baby and usually does well. If there is a risk of early labour, doctors may give antenatal corticosteroid injections (given between 24 and 34 weeks) to help mature the baby's lungs.",
      hi: "अब जन्मा बच्चा लेट प्रीटर्म होता है और आमतौर पर ठीक रहता है। अगर जल्दी प्रसव का ख़तरा हो तो डॉक्टर बच्चे के फेफड़ों को परिपक्व करने के लिए एंटीनेटल कॉर्टिकोस्टेरॉइड इंजेक्शन (24 से 34 हफ़्ते के बीच) दे सकते हैं।",
    },
    motherChanges: {
      en: "Swelling, clumsiness, frequent urination, heartburn and pelvic pain. Regular, painful tightenings every 10 minutes, fluid leaking or bleeding before 37 weeks need an immediate hospital visit.",
      hi: "सूजन, लड़खड़ाहट, बार-बार पेशाब, सीने में जलन और पेल्विस में दर्द। 37 हफ़्ते से पहले हर 10 मिनट में नियमित दर्द भरी ऐंठन, पानी रिसना या ब्लीडिंग हो तो तुरंत अस्पताल जाएँ।",
    },
  },
  {
    trimester: 3,
    month: 8,
    weekNumber: 35,
    babySizeAlternative: { emoji: "🍈", en: "Bada kharbooja (honeydew melon)", hi: "बड़ा खरबूजा" },
    organDevelopment: {
      en: "The kidneys are fully developed and the liver can process some waste. Most physical development is complete and the baby now mainly puts on weight, plumping up with fat. The baby weighs about 2.4 kg and is cramped, with little room to move.",
      hi: "किडनी पूरी तरह विकसित हो चुकी है और लिवर कुछ अपशिष्ट पदार्थ संसाधित कर सकता है। ज़्यादातर शारीरिक विकास पूरा हो चुका है और बच्चा अब मुख्य रूप से चर्बी के साथ वज़न बढ़ा रहा है। बच्चे का वज़न लगभग 2.4 किलो है और उसके पास हिलने की जगह कम है।",
    },
    phenomena: {
      en: "Kicks turn into rolls and stretches as space shrinks. Many hospitals screen for Group B Streptococcus (GBS) between 35 and 37 weeks. Your doctor may plan visits every week or two.",
      hi: "जगह घटने से लातें करवट और अंगड़ाई में बदल जाती हैं। कई अस्पताल 35 से 37 हफ़्ते के बीच ग्रुप B स्ट्रेप्टोकोकस (GBS) की जाँच करते हैं। डॉक्टर हर हफ़्ते या दो हफ़्ते में जाँच की योजना बना सकते हैं।",
    },
    motherChanges: {
      en: "Frequent urination, stronger Braxton Hicks, trouble sleeping, piles and tiredness. Watch for warning signs: severe headache, blurred vision, sudden swelling, reduced baby movements or fluid leaking.",
      hi: "बार-बार पेशाब, तेज़ ब्रैक्सटन हिक्स, नींद में दिक्कत, बवासीर और थकान। चेतावनी के संकेत देखें: तेज़ सिरदर्द, धुँधला दिखना, अचानक सूजन, बच्चे की हरकतें कम होना या पानी रिसना।",
    },
  },
  {
    trimester: 3,
    month: 9,
    weekNumber: 36,
    babySizeAlternative: { emoji: "🍈", en: "Papita (large papaya)", hi: "बड़ा पपीता" },
    organDevelopment: {
      en: "The lungs are nearly mature. The baby gains about 28 g a day, most of the lanugo is gone and the vernix remains in the folds. The sucking reflex is strong, the digestive system is ready for milk and meconium builds in the gut. The head is usually fixed in the pelvis.",
      hi: "फेफड़े लगभग परिपक्व हैं। बच्चा रोज़ लगभग 28 ग्राम बढ़ता है, ज़्यादातर रोएँ झड़ चुके हैं और वर्निक्स त्वचा की सिलवटों में रहती है। चूसने की प्रतिक्रिया मज़बूत है, पाचन तंत्र दूध के लिए तैयार है और आँत में मेकोनियम जमा होता है। सिर आमतौर पर पेल्विस में टिक चुका होता है।",
    },
    phenomena: {
      en: "Lightening or engagement: the baby's head drops into your pelvis. Weekly antenatal visits begin from now. Your doctor will discuss the delivery plan, including whether a normal delivery is suitable.",
      hi: "लाइटनिंग या इंगेजमेंट: बच्चे का सिर आपके पेल्विस में नीचे आ जाता है। अब से हर हफ़्ते एंटीनेटल जाँच शुरू होती है। डॉक्टर डिलीवरी की योजना पर बात करेंगे, जिसमें नॉर्मल डिलीवरी उपयुक्त है या नहीं, यह भी शामिल है।",
    },
    motherChanges: {
      en: "Breathing feels easier but there is more pelvic pressure, urination and a waddling walk. You may see a thicker mucous discharge. Keep your hospital bag, documents and transport plan ready.",
      hi: "साँस लेना आसान लगता है पर पेल्विस पर दबाव, पेशाब की आवृत्ति और चाल में डगमगाहट बढ़ती है। गाढ़ा म्यूकस डिस्चार्ज दिख सकता है। अस्पताल का बैग, कागज़ात और जाने का इंतज़ाम तैयार रखें।",
    },
  },
  {
    trimester: 3,
    month: 9,
    weekNumber: 37,
    babySizeAlternative: { emoji: "🥒", en: "Petha (ash gourd)", hi: "पेठा" },
    organDevelopment: {
      en: "The baby is now early term. All organs are capable of working outside the womb and the lungs make enough surfactant. The grasp reflex is firm, the baby practises breathing and the head hair may be thick. Vernix and lanugo still shed and are swallowed, adding to the meconium.",
      hi: "बच्चा अब अर्ली टर्म है। सभी अंग गर्भ के बाहर काम करने में सक्षम हैं और फेफड़े पर्याप्त सर्फ़ेक्टेंट बनाते हैं। पकड़ने की प्रतिक्रिया मज़बूत है, बच्चा साँस का अभ्यास करता है और सिर पर बाल घने हो सकते हैं। वर्निक्स और रोएँ झड़कर निगले जाते हैं, जिससे मेकोनियम बढ़ता है।",
    },
    phenomena: {
      en: "The cervix softens and thins. The mucus plug may come away as a jelly-like, sometimes blood-streaked 'show'; labour usually starts within hours to days or even a couple of weeks. The baby can now be born without being considered preterm.",
      hi: "सर्विक्स नरम और पतला होता है। म्यूकस प्लग जेली जैसा, कभी खून की धारी वाला 'शो' बनकर निकल सकता है; प्रसव आमतौर पर कुछ घंटों से दिनों में, या कभी दो हफ़्ते में शुरू होता है। अब जन्म को समय-पूर्व नहीं माना जाता।",
    },
    motherChanges: {
      en: "A 'nesting' urge to clean and prepare, stronger Braxton Hicks, pelvic pressure, backache, loose stools and tiredness. Rest while you can and walk gently each day.",
      hi: "सफ़ाई और तैयारी करने की 'नेस्टिंग' इच्छा, तेज़ ब्रैक्सटन हिक्स, पेल्विस पर दबाव, कमर दर्द, पतले दस्त और थकान। जब हो सके आराम करें और रोज़ हल्का टहलें।",
    },
  },
  {
    trimester: 3,
    month: 9,
    weekNumber: 38,
    babySizeAlternative: { emoji: "🥢", en: "Sahjan (drumstick) jitni lambi", hi: "सहजन की फली जितना लंबा" },
    organDevelopment: {
      en: "The brain and nervous system keep maturing and the fat layer under the skin thickens. The lanugo and vernix are mostly shed, and the baby swallows them, which form part of the first dark stool (meconium). Eyes are usually bluish-grey; the final colour appears over weeks after birth. Lungs are ready.",
      hi: "दिमाग और तंत्रिका तंत्र परिपक्व होते रहते हैं और त्वचा के नीचे चर्बी की परत मोटी होती है। रोएँ और वर्निक्स ज़्यादातर झड़ चुके हैं और बच्चा इन्हें निगलता है, जो पहले गहरे रंग के मल (मेकोनियम) का हिस्सा बनते हैं। आँखें आमतौर पर नीली-धूसर होती हैं; असली रंग जन्म के कुछ हफ़्तों में आता है। फेफड़े तैयार हैं।",
    },
    phenomena: {
      en: "The baby is nearly full term and well positioned, head-down and engaged. The cervix begins effacing (thinning) and may dilate a little. Count kicks daily and tell your doctor about any change.",
      hi: "बच्चा लगभग पूर्ण अवधि का है और सिर नीचे करके सही स्थिति में है। सर्विक्स पतला (इफ़ेसमेंट) होना शुरू होता है और थोड़ा खुल भी सकता है। रोज़ लातें गिनें और कोई बदलाव हो तो डॉक्टर को बताएँ।",
    },
    motherChanges: {
      en: "Swollen feet, heavy pelvis, insomnia, loss of the mucus plug, mild irregular contractions and loose stools. Know the difference: real labour contractions get stronger, closer and do not ease with rest.",
      hi: "पैरों में सूजन, भारी पेल्विस, अनिद्रा, म्यूकस प्लग निकलना, हल्के अनियमित संकुचन और पतले दस्त। फ़र्क पहचानें: असली प्रसव पीड़ा तेज़ होती जाती है, जल्दी-जल्दी आती है और आराम से कम नहीं होती।",
    },
  },
  {
    trimester: 3,
    month: 9,
    weekNumber: 39,
    babySizeAlternative: { emoji: "🍉", en: "Chhota tarbooj (mini watermelon)", hi: "छोटा तरबूज़" },
    organDevelopment: {
      en: "Full term. The brain keeps growing rapidly and the lungs, liver and digestive system are fully ready. The placenta keeps passing antibodies that protect the newborn for the first months. Fat helps the baby regulate body temperature after birth.",
      hi: "पूर्ण अवधि। दिमाग तेज़ी से बढ़ता रहता है और फेफड़े, लिवर व पाचन तंत्र पूरी तरह तैयार हैं। प्लेसेंटा एंटीबॉडी पहुँचाता रहता है जो नवजात को शुरुआती महीनों में बचाती हैं। चर्बी जन्म के बाद शरीर का तापमान सँभालने में मदद करती है।",
    },
    phenomena: {
      en: "Labour can begin at any time. The baby has usually dropped into the pelvis (engaged). If you are past your due date, doctors monitor the baby and discuss induction; labour is usually induced by 41–42 weeks.",
      hi: "प्रसव किसी भी समय शुरू हो सकता है। बच्चा आमतौर पर पेल्विस में उतर चुका (इंगेज) होता है। अगर तारीख़ निकल जाए तो डॉक्टर बच्चे की निगरानी करते हैं और प्रसव प्रेरित (इंडक्शन) करने पर बात करते हैं; आमतौर पर 41–42 हफ़्ते तक प्रसव कराया जाता है।",
    },
    motherChanges: {
      en: "Strong Braxton Hicks, a bloody or mucus 'show', backache, loose stools, fatigue and excitement mixed with nerves. Go to hospital if your water breaks, you bleed, contractions come regularly or the baby moves less.",
      hi: "तेज़ ब्रैक्सटन हिक्स, खून या म्यूकस वाला 'शो', कमर दर्द, पतले दस्त, थकान और घबराहट के साथ उत्साह। पानी की थैली फटे, ब्लीडिंग हो, नियमित संकुचन आएँ या बच्चा कम हिले तो अस्पताल जाएँ।",
    },
  },
  {
    trimester: 3,
    month: 9,
    weekNumber: 40,
    babySizeAlternative: { emoji: "🎃", en: "Kaddu (pumpkin)", hi: "कद्दू" },
    organDevelopment: {
      en: "The baby is fully developed: lungs, brain, heart and digestive system are ready for life outside. Typical newborn weight is 2.8–3.6 kg and length about 50 cm. The skull stays soft and flexible, with gaps (fontanelles) that close over the next months. The head is engaged in the pelvis.",
      hi: "बच्चा पूरी तरह विकसित है: फेफड़े, दिमाग, दिल और पाचन तंत्र बाहरी जीवन के लिए तैयार हैं। नवजात का सामान्य वज़न 2.8–3.6 किलो और लंबाई लगभग 50 सेमी होती है। खोपड़ी नरम और लचीली रहती है जिसमें खुली जगहें (फ़ॉन्टानेल) अगले महीनों में बंद होती हैं। सिर पेल्विस में उतर चुका है।",
    },
    phenomena: {
      en: "Your estimated due date (EDD). Only about 5% of babies arrive exactly on that day; anywhere from 37 to 42 weeks is normal. Head to hospital when contractions come every 5 minutes, last about a minute, for an hour (5-1-1), when your waters break, when you bleed, or if the baby moves less.",
      hi: "आपकी अनुमानित डिलीवरी की तारीख़ (EDD)। केवल लगभग 5% बच्चे ठीक उसी दिन आते हैं; 37 से 42 हफ़्ते के बीच कभी भी आना सामान्य है। जब संकुचन हर 5 मिनट पर आएँ, लगभग एक मिनट चलें और एक घंटे तक ऐसा रहे (5-1-1), पानी की थैली फटे, ब्लीडिंग हो या बच्चा कम हिले तो अस्पताल जाएँ।",
    },
    motherChanges: {
      en: "Regular contractions, backache, pelvic pressure, nesting urges, impatience and anxiety. Keep your hospital bag, ID, antenatal file and a trusted companion ready, and stay calm: you and your baby are prepared for this.",
      hi: "नियमित संकुचन, कमर दर्द, पेल्विस पर दबाव, नेस्टिंग की इच्छा, बेसब्री और घबराहट। अस्पताल का बैग, पहचान पत्र, एंटीनेटल फ़ाइल और भरोसेमंद साथी तैयार रखें और शांत रहें: आप और आपका बच्चा इसके लिए तैयार हैं।",
    },
  },
];

// ---------------------------------------------------------------------------------------------
// Helpers

/** Picks the text for a language (falls back to English). */
export function pick(text: LocalizedText, lang: Lang): string {
  return text[lang] || text.en;
}

/** Week 1–40 (values outside the range are clamped). */
export function getWeek(weekNumber: number): PregnancyWeek {
  const w = Math.min(40, Math.max(1, Math.floor(weekNumber)));
  return PREGNANCY_WEEKS[w - 1];
}

export function getMonth(month: number): PregnancyMonth {
  return PREGNANCY_MONTHS[Math.min(9, Math.max(1, month)) - 1];
}

export function weeksOfMonth(month: number): PregnancyWeek[] {
  const m = getMonth(month);
  return PREGNANCY_WEEKS.filter((w) => w.weekNumber >= m.fromWeek && w.weekNumber <= m.toWeek);
}

export function monthsOfTrimester(trimester: 1 | 2 | 3): PregnancyMonth[] {
  return PREGNANCY_MONTHS.filter((m) => m.trimester === trimester);
}
