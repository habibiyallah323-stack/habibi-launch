// Hijri Calendar & Daily Islamic Teaching Utilities

export interface HijriDateInfo {
  gregorianDate: Date;
  dayName: string;
  gregorianDay: string;
  gregorianMonth: string;
  gregorianYear: number;
  hijriDay: number;
  hijriMonthName: string;
  hijriMonthNameArabic: string;
  hijriMonthIndex: number; // 1-12
  hijriYear: number;
  isWhiteDay: boolean;
  isWhiteDaysApproaching: boolean;
  whiteDaysPeriodActive: boolean;
  daysUntilNextWhiteDays: number;
  formattedHijri: string;
}

export interface WhiteDayCard {
  dayName: string;
  gregorianDay: string;
  gregorianMonth: string;
  hijriDay: string;
  hijriMonth: string;
  isToday: boolean;
  isPassed: boolean;
  focusAyah: string;
  hadith: string;
  fastingIntention: string;
}

export interface DailyIslamicTeaching {
  id: string;
  dayNumber: number;
  title: string;
  titleArabic: string;
  category: 'Heart Purification' | 'Prophetic Akhlaq' | 'Mindfulness & Dhikr' | 'Sadaqah & Generosity' | 'Patience & Ease' | 'Seeking Knowledge' | 'Family & Brotherhood';
  themeIcon: string;
  quranAyah: {
    arabic: string;
    translation: string;
    reference: string;
  };
  hadith: {
    arabic?: string;
    translation: string;
    narrator: string;
    source: string;
  };
  practicalAction: string;
  dailyDua: {
    arabic: string;
    transliteration: string;
    translation: string;
  };
  reflection: string;
}

export const HIJRI_MONTHS = [
  { index: 1, name: 'Muharram', arabic: 'مُحَرَّم', sacred: true },
  { index: 2, name: 'Safar', arabic: 'صَفَر', sacred: false },
  { index: 3, name: "Rabi' al-Awwal", arabic: 'رَبِيع الأَوَّل', sacred: false },
  { index: 4, name: "Rabi' al-Thani", arabic: 'رَبِيع الآخِر', sacred: false },
  { index: 5, name: 'Jumada al-Ula', arabic: 'جُمَادَى الأُولَى', sacred: false },
  { index: 6, name: 'Jumada al-Akhirah', arabic: 'جُمَادَى الآخِرَة', sacred: false },
  { index: 7, name: 'Rajab', arabic: 'رَجَب', sacred: true },
  { index: 8, name: "Sha'ban", arabic: 'شَعْبَان', sacred: false },
  { index: 9, name: 'Ramadan', arabic: 'رَمَضَان', sacred: false },
  { index: 10, name: 'Shawwal', arabic: 'شَوَّال', sacred: false },
  { index: 11, name: "Dhu al-Qi'dah", arabic: 'ذُو القَعْدَة', sacred: true },
  { index: 12, name: 'Dhu al-Hijjah', arabic: 'ذُو الحِجَّة', sacred: true },
];

/**
 * Accurately calculate the Hijri date for any Gregorian date
 */
export function getHijriDate(date: Date = new Date()): HijriDateInfo {
  const gregorianDay = date.getDate().toString();
  const gregorianMonth = date.toLocaleDateString('en-US', { month: 'long' }).toUpperCase() + ' ' + date.getFullYear();
  const dayName = date.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

  // Try Intl format first (Islamic Umm al-Qura calendar)
  let hijriDay = 13;
  let hijriMonthName = "Rabi' al-Awwal";
  let hijriMonthNameArabic = 'رَبِيع الأَوَّل';
  let hijriMonthIndex = 3;
  let hijriYear = 1448;

  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(date);
    const dayPart = parts.find((p) => p.type === 'day')?.value;
    const monthPart = parts.find((p) => p.type === 'month')?.value;
    const yearPart = parts.find((p) => p.type === 'year')?.value;

    if (dayPart && monthPart && yearPart) {
      hijriDay = parseInt(dayPart, 10);
      hijriMonthIndex = parseInt(monthPart, 10);
      hijriYear = parseInt(yearPart, 10);
      const matched = HIJRI_MONTHS.find((m) => m.index === hijriMonthIndex);
      if (matched) {
        hijriMonthName = matched.name;
        hijriMonthNameArabic = matched.arabic;
      }
    }
  } catch (e) {
    // Fallback algorithmic calculation if Intl not fully supported
    const jd = Math.floor((date.getTime() / 86400000) + 2440587.5);
    const l = jd - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    const l2 = l - 10631 * n + 354;
    const j = (Math.floor((10985 - l2) / 5316)) * (Math.floor((50 * l2) / 17719)) + (Math.floor(l2 / 5670)) * (Math.floor((43 * l2) / 15238));
    const l3 = l2 - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
    const m = Math.floor((24 * l3) / 709);
    const d = l3 - Math.floor((709 * m) / 24);
    const y = 30 * n + j - 30;

    hijriDay = d;
    hijriMonthIndex = m;
    hijriYear = y;
    const matched = HIJRI_MONTHS.find((mh) => mh.index === m);
    if (matched) {
      hijriMonthName = matched.name;
      hijriMonthNameArabic = matched.arabic;
    }
  }

  const isWhiteDay = hijriDay === 13 || hijriDay === 14 || hijriDay === 15;
  // White Days are approaching if between 11th and 15th
  const isWhiteDaysApproaching = hijriDay >= 11 && hijriDay <= 12;
  const whiteDaysPeriodActive = hijriDay >= 11 && hijriDay <= 16;
  
  let daysUntilNextWhiteDays = 0;
  if (hijriDay < 13) {
    daysUntilNextWhiteDays = 13 - hijriDay;
  } else if (hijriDay > 15) {
    daysUntilNextWhiteDays = (29 - hijriDay) + 13;
  }

  const formattedHijri = `${hijriDay} ${hijriMonthName.toUpperCase()} ${hijriYear} AH`;

  return {
    gregorianDate: date,
    dayName,
    gregorianDay,
    gregorianMonth,
    gregorianYear: date.getFullYear(),
    hijriDay,
    hijriMonthName,
    hijriMonthNameArabic,
    hijriMonthIndex,
    hijriYear,
    isWhiteDay,
    isWhiteDaysApproaching,
    whiteDaysPeriodActive,
    daysUntilNextWhiteDays,
    formattedHijri,
  };
}

/**
 * Generate the 3 White Days cards (13th, 14th, 15th of the current Hijri month)
 */
export function getWhiteDaysSchedule(currentDate: Date = new Date()): WhiteDayCard[] {
  const currentHijri = getHijriDate(currentDate);
  const diffTo13 = 13 - currentHijri.hijriDay;
  
  const whiteDaysMeta = [
    {
      hijriDayNum: 13,
      offset: diffTo13,
      focusAyah: "And hold firmly to the rope of Allah all together and do not become divided. (Qur'an 3:103)",
      hadith: 'Fasting three days of each month (13th, 14th, 15th) is like fasting for a lifetime. (Sahih al-Bukhari)',
      fastingIntention: 'First White Day (13th) - Purification & Sunnah Fasting',
    },
    {
      hijriDayNum: 14,
      offset: diffTo13 + 1,
      focusAyah: "Indeed, with hardship will come ease. (Qur'an 94:6)",
      hadith: 'The Messenger of Allah ﷺ commanded us to fast the White Days: the 13th, 14th, and 15th. (Sunan an-Nasa\'i)',
      fastingIntention: 'Second White Day (14th - Full Moon Peak) - Elevation of Spirit',
    },
    {
      hijriDayNum: 15,
      offset: diffTo13 + 2,
      focusAyah: "O you who have believed, remember Allah with much remembrance and glorify Him morning and evening. (Qur'an 33:41-42)",
      hadith: 'Whoever fasts three days every month, his heart is cleansed of ill feelings and malice. (Musnad Ahmad)',
      fastingIntention: 'Third White Day (15th) - Complete Monthly Sunnah',
    },
  ];

  return whiteDaysMeta.map((w) => {
    const targetDate = new Date(currentDate);
    targetDate.setDate(currentDate.getDate() + w.offset);

    const dayName = targetDate.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
    const gregorianDay = targetDate.getDate().toString();
    const gregorianMonth = targetDate.toLocaleDateString('en-US', { month: 'long' }).toUpperCase() + ' ' + targetDate.getFullYear();
    const isToday = currentHijri.hijriDay === w.hijriDayNum;
    const isPassed = currentHijri.hijriDay > w.hijriDayNum;

    return {
      dayName,
      gregorianDay,
      gregorianMonth,
      hijriDay: w.hijriDayNum.toString(),
      hijriMonth: `${currentHijri.hijriMonthName.toUpperCase()} ${currentHijri.hijriYear}`,
      isToday,
      isPassed,
      focusAyah: w.focusAyah,
      hadith: w.hadith,
      fastingIntention: w.fastingIntention,
    };
  });
}

/**
 * 30 Distinct Daily Islamic Teachings (Hikmah of the Day)
 * Everyday a new teaching rotates automatically based on day of month/year
 */
export const DAILY_TEACHINGS: DailyIslamicTeaching[] = [
  {
    id: 'dt-1',
    dayNumber: 1,
    title: 'The Purity of Intention (Ikhlas)',
    titleArabic: 'إِخْلَاصُ النِّيَّةِ لِلَّهِ',
    category: 'Heart Purification',
    themeIcon: '✨',
    quranAyah: {
      arabic: 'وَمَا أُمِرُوا إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ',
      translation: 'And they were not commanded except to worship Allah, being sincere to Him in religion.',
      reference: "Qur'an 98:5",
    },
    hadith: {
      arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
      translation: 'Actions are judged by intentions, and every person will have only what they intended.',
      narrator: 'Umar ibn al-Khattab (RA)',
      source: 'Sahih al-Bukhari & Muslim',
    },
    practicalAction: 'Before starting any work, study, or interaction today, pause for 3 seconds and silently dedicate it to pleasing Allah.',
    dailyDua: {
      arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أُشْرِكَ بِكَ وَأَنَا أَعْلَمُ، وَأَسْتَغْفِرُكَ لِمَا لَا أَعْلَمُ',
      transliteration: 'Allahumma inni a\'udhu bika an ushrika bika wa ana a\'lam, wa astaghfiruka lima la a\'lam',
      translation: 'O Allah, I seek refuge in You from knowingly associating partners with You, and I ask Your forgiveness for what I do not know.',
    },
    reflection: 'Sincerity transforms the ordinary routine into sacred worship. When the heart is clean, the smallest deed weighs like mountains of light on the scales.',
  },
  {
    id: 'dt-2',
    dayNumber: 2,
    title: 'The Softness of Speech & Kind Words',
    titleArabic: 'الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ',
    category: 'Prophetic Akhlaq',
    themeIcon: '🌿',
    quranAyah: {
      arabic: 'وَقُولُوا لِلنَّاسِ حُسْنًا',
      translation: 'And speak to people good and kind words.',
      reference: "Qur'an 2:83",
    },
    hadith: {
      arabic: 'وَالْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ',
      translation: 'A good and comforting word is an act of charity (Sadaqah).',
      narrator: 'Abu Hurairah (RA)',
      source: 'Sahih al-Bukhari',
    },
    practicalAction: 'Send a genuine message of appreciation or encouragement to a family member, colleague, or friend today.',
    dailyDua: {
      arabic: 'اللَّهُمَّ حَسِّنْ خُلُقِي كَمَا حَسَّنْتَ خَلْقِي',
      transliteration: 'Allahumma hassin khuluqi kama hassanta khalqi',
      translation: 'O Allah, just as You have made my physical creation beautiful, make my character beautiful.',
    },
    reflection: 'Words have the power to heal weary souls. The Prophet ﷺ never used harsh language, and his gentle presence drew hearts from across Arabia.',
  },
  {
    id: 'dt-3',
    dayNumber: 3,
    title: 'Gratitude: The Catalyst for Increase (Shukr)',
    titleArabic: 'شُكْرُ النِّعَمِ وَزِيَادَتُهَا',
    category: 'Mindfulness & Dhikr',
    themeIcon: '🌾',
    quranAyah: {
      arabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
      translation: 'If you are grateful, I will surely increase you in favor.',
      reference: "Qur'an 14:7",
    },
    hadith: {
      arabic: 'مَنْ لَمْ يَشْكُرِ النَّاسَ لَمْ يَشْكُرِ اللَّهَ',
      translation: 'He who does not thank the people does not thank Allah.',
      narrator: 'Abu Sa\'id al-Khudri (RA)',
      source: 'Sunan Abi Dawud & Tirmidhi',
    },
    practicalAction: 'Write down 3 specific blessings you enjoyed today that money cannot buy (e.g. peaceful breath, eyesight, faith).',
    dailyDua: {
      arabic: 'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ',
      transliteration: 'Rabbi awzi\'ni an ashkura ni\'mataka allati an\'amta \'alayya wa \'ala walidayya',
      translation: 'My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents.',
    },
    reflection: 'Grateful eyes see miracles in daily bread, while ungrateful eyes remain starved at a royal banquet. Gratitude preserves present blessings and unlocks future abundance.',
  },
  {
    id: 'dt-4',
    dayNumber: 4,
    title: 'Patience & Finding Peace in Hardship (Sabr)',
    titleArabic: 'الصَّبْرُ عِنْدَ الشَّدَائِدِ',
    category: 'Patience & Ease',
    themeIcon: '🛡️',
    quranAyah: {
      arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا',
      translation: 'For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease.',
      reference: "Qur'an 94:5-6",
    },
    hadith: {
      arabic: 'وَاعْلَمْ أَنَّ النَّصْرَ مَعَ الصَّبْرِ، وَأَنَّ الْفَرَجَ مَعَ الْكَرْبِ',
      translation: 'Know that victory comes with patience, relief comes with distress, and with hardship comes ease.',
      narrator: 'Ibn Abbas (RA)',
      source: 'Jami\' at-Tirmidhi',
    },
    practicalAction: 'When faced with a delay, annoyance, or traffic today, immediately say: "Alhamdulillah \'ala kulli hal" (Praise be to Allah in all conditions).',
    dailyDua: {
      arabic: 'رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا',
      transliteration: 'Rabbana afrigh \'alayna sabran wa thabbit aqdamana',
      translation: 'Our Lord, pour upon us patience and plant firmly our feet.',
    },
    reflection: 'Sabr is not passive resignation; it is radiant composure under trial, holding firm faith that Allah never tests a servant except to elevate their station.',
  },
  {
    id: 'dt-5',
    dayNumber: 5,
    title: 'Secret Charity (Sadaqah Khafiyyah)',
    titleArabic: 'صَدَقَةُ السِّرِّ تُطْفِئُ غَضَبَ الرَّبِّ',
    category: 'Sadaqah & Generosity',
    themeIcon: '💧',
    quranAyah: {
      arabic: 'إِن تُبْدُوا الصَّدَقَاتِ فَنِعِمَّا هِيَ ۖ وَإِن تُخْفُوهَا وَتُؤْتُوهَا الْفُقَرَاءَ فَهُوَ خَيْرٌ لَّكُمْ',
      translation: 'If you disclose your charitable expenditures, they are good; but if you conceal them and give them to the poor, it is better for you.',
      reference: "Qur'an 2:271",
    },
    hadith: {
      arabic: 'صَدَقَةُ السِّرِّ تُطْفِئُ غَضَبَ الرَّبِّ',
      translation: 'Secret charity extinguishes the anger of the Lord and averts an evil death.',
      narrator: 'Mu\'awiyah ibn Haydah (RA)',
      source: 'At-Tabarani (Sahih al-Jami\')',
    },
    practicalAction: 'Give a small amount of money, food, or assistance secretly without anyone else knowing.',
    dailyDua: {
      arabic: 'اللَّهُمَّ اجْعَلْنِي مِنَ الْمُنْفِقِينَ فِي سَبِيلِكَ سِرًّا وَعَلَانِيَةً',
      transliteration: 'Allahumma ij\'alni minal-munfiqina fi sabilika sirran wa \'alaniyah',
      translation: 'O Allah, make me among those who spend in Your way both secretly and openly.',
    },
    reflection: 'Charity given in secret builds an invisible reservoir of divine protection around your home, health, and family.',
  },
  {
    id: 'dt-6',
    dayNumber: 6,
    title: 'Controlling Anger & Seeking Forgiveness',
    titleArabic: 'كَظْمُ الْغَيْظِ وَالْعَفْوُ عَنِ النَّاسِ',
    category: 'Prophetic Akhlaq',
    themeIcon: '🕊️',
    quranAyah: {
      arabic: 'وَالْكَاظِمِينَ الْغَيْظَ وَالْعَافِينَ عَنِ النَّاسِ ۗ وَاللَّهُ يُحِبُّ الْمُحْسِنِينَ',
      translation: 'And who restrain anger and who pardon the people - and Allah loves the doers of good.',
      reference: "Qur'an 3:134",
    },
    hadith: {
      arabic: 'لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ',
      translation: 'The strong is not the one who overcomes people by his strength, but the one who controls himself while in anger.',
      narrator: 'Abu Hurairah (RA)',
      source: 'Sahih al-Bukhari & Muslim',
    },
    practicalAction: 'If you feel angry today, change your posture (sit if standing, lie down if sitting), make Wudu, and say: "A\'udhu billahi minash-shaytanir-rajim".',
    dailyDua: {
      arabic: 'اللَّهُمَّ أَذْهِبْ غَيْظَ قَلْبِي',
      transliteration: 'Allahumma adh-hib ghaydha qalbi',
      translation: 'O Allah, remove the anger and bitterness from my heart.',
    },
    reflection: 'Forgiving others when you possess the power to take revenge is the hallmark of the Prophet\'s noble character. Free your heart from grievances and Allah will forgive you.',
  },
  {
    id: 'dt-7',
    dayNumber: 7,
    title: 'The Value of Early Morning Hours (Barakah in Fajr)',
    titleArabic: 'بَرَكَةُ الْبُكُورِ وَصَلَاةُ الْفَجْرِ',
    category: 'Mindfulness & Dhikr',
    themeIcon: '🌅',
    quranAyah: {
      arabic: 'أَقِمِ الصَّلَاةَ لِدُلُوكِ الشَّمْسِ إِلَىٰ غَسَقِ اللَّيْلِ وَقُرْآنَ الْفَجْرِ ۖ إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا',
      translation: 'Establish prayer and recite the Qur\'an at dawn. Indeed, the recitation of dawn is ever witnessed.',
      reference: "Qur'an 17:78",
    },
    hadith: {
      arabic: 'اللَّهُمَّ بَارِكْ لِأُمَّتِي فِي بُكُورِهَا',
      translation: 'O Allah, bless my Ummah in their early mornings.',
      narrator: 'Sakhr al-Ghamidi (RA)',
      source: 'Sunan Abi Dawud & Tirmidhi',
    },
    practicalAction: 'Spend 10 minutes right after Fajr in Dhikr, Quran reading, or planning your day before opening social media.',
    dailyDua: {
      arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ',
      transliteration: 'Asbahna wa asbahal-mulku lillah, wal-hamdu lillah',
      translation: 'We have entered the morning and the dominion belongs to Allah, and all praise is for Allah.',
    },
    reflection: 'The angels of the night and day descend together at the time of Fajr. Those who master their mornings find serenity and divine barakah overflowing in their time.',
  },
  {
    id: 'dt-8',
    dayNumber: 8,
    title: 'Honoring Parents with Compassion (Birr al-Walidayn)',
    titleArabic: 'بِرُّ الْوَالِدَيْنِ وَالْإِحْسَانُ إِلَيْهِمَا',
    category: 'Family & Brotherhood',
    themeIcon: '🤍',
    quranAyah: {
      arabic: 'وَاخْفِضْ لَهُمَا جَنَاحَ الذُّلِّ مِنَ الرَّحْمَةِ وَقُل رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
      translation: 'And lower to them the wing of humility out of mercy and say, "My Lord, have mercy upon them as they brought me up [when I was] small."',
      reference: "Qur'an 17:24",
    },
    hadith: {
      arabic: 'رِضَا الرَّبِّ فِي رِضَا الْوَالِدِ، وَسَخَطُ الرَّبِّ فِي سَخَطِ الْوَالِدِ',
      translation: 'The pleasure of the Lord is in the pleasure of the parents, and the displeasure of the Lord is in their displeasure.',
      narrator: 'Abdullah ibn Amr (RA)',
      source: 'Jami\' at-Tirmidhi',
    },
    practicalAction: 'Call or visit your parents today to ask how they are doing and ask for their Dua. If they have passed away, give Sadaqah on their behalf.',
    dailyDua: {
      arabic: 'رَّبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
      transliteration: 'Rabbighfir li wa liwalidayya warhamhuma kama rabbayani saghira',
      translation: 'My Lord, forgive me and my parents, and have mercy upon them as they raised me when I was small.',
    },
    reflection: 'Your parents are your easiest gateway to Paradise. Serving them with joy rather than duty is one of the highest acts of devotion in Islam.',
  },
  {
    id: 'dt-9',
    dayNumber: 9,
    title: 'Seeking Knowledge with Humility',
    titleArabic: 'طَلَبُ الْعِلْمِ وَالتَّوَاضُعُ فِيهِ',
    category: 'Seeking Knowledge',
    themeIcon: '📖',
    quranAyah: {
      arabic: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
      translation: 'And say: "My Lord, increase me in knowledge."',
      reference: "Qur'an 20:114",
    },
    hadith: {
      arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
      translation: 'Whoever treads a path seeking knowledge, Allah makes easy for him a path to Paradise.',
      narrator: 'Abu Hurairah (RA)',
      source: 'Sahih Muslim',
    },
    practicalAction: 'Learn the meaning of one new Surah or Hadith today and share it with someone you love.',
    dailyDua: {
      arabic: 'اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي، وَعَلِّمْنِي مَا يَنْفَعُنِي، وَزِدْنِي عِلْمًا',
      transliteration: 'Allahumma infa\'ni bima \'allamtani, wa \'allimni ma yanfa\'uni, wa zidni \'ilma',
      translation: 'O Allah, benefit me with what You have taught me, teach me that which will benefit me, and increase me in knowledge.',
    },
    reflection: 'True knowledge makes the soul humble, not arrogant. As the tree bears more fruit, its branches bow lower to the earth.',
  },
  {
    id: 'dt-10',
    dayNumber: 10,
    title: 'The Power of Repentance (Tawbah & Istighfar)',
    titleArabic: 'التَّوْبَةُ وَالِاسْتِغْفَارُ وَتَجْدِيدُ الْعَهْدِ',
    category: 'Heart Purification',
    themeIcon: '🌧️',
    quranAyah: {
      arabic: 'إِنَّ اللَّهَ يُحِبُّ التَّوَّابِينَ وَيُحِبُّ الْمُتَطَهِّرِينَ',
      translation: 'Indeed, Allah loves those who are constantly repentant and loves those who purify themselves.',
      reference: "Qur'an 2:222",
    },
    hadith: {
      arabic: 'وَاللَّهِ إِنِّي لَأَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ فِي الْيَوْمِ أَكْثَرَ مِنْ سَبْعِينَ مَرَّةً',
      translation: 'By Allah, I seek the forgiveness of Allah and turn to Him in repentance more than seventy times a day.',
      narrator: 'Abu Hurairah (RA)',
      source: 'Sahih al-Bukhari',
    },
    practicalAction: 'Recite "Astaghfirullah wa atubu ilayh" 100 times mindfully today, letting tears or regret wash away inner burdens.',
    dailyDua: {
      arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ',
      transliteration: 'Sayyid al-Istighfar: Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana \'abduk...',
      translation: 'O Allah, You are my Lord; there is none worthy of worship except You. You created me and I am Your servant...',
    },
    reflection: 'No sin is too great for the ocean of Allah\'s mercy. The moment you turn back with sincere sorrow, your past mistakes can be transformed into good deeds.',
  },
  {
    id: 'dt-11',
    dayNumber: 11,
    title: 'Guarding the Tongue from Backbiting (Gheebah)',
    titleArabic: 'حِفْظُ اللِّسَانِ عَنِ الْغِيبَةِ وَالنَّمِيمَةِ',
    category: 'Prophetic Akhlaq',
    themeIcon: '🔒',
    quranAyah: {
      arabic: 'وَلَا يَغْتَب بَّعْضُكُم بَعْضًا ۚ أَيُحِبُّ أَحَدُكُمْ أَن يَأْكُلَ لَحْمَ أَخِيهِ مَيْتًا فَكَرِهْتُمُوهُ',
      translation: 'And do not backbite each other. Would one of you like to eat the flesh of his brother when dead? You would detest it.',
      reference: "Qur'an 49:12",
    },
    hadith: {
      arabic: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ',
      translation: 'Whoever believes in Allah and the Last Day, let him speak good or remain silent.',
      narrator: 'Abu Hurairah (RA)',
      source: 'Sahih al-Bukhari & Muslim',
    },
    practicalAction: 'If someone starts speaking ill of another in a conversation today, gently steer the topic to something beneficial or defend their honor.',
    dailyDua: {
      arabic: 'اللَّهُمَّ طَهِّرْ لِسَانِي مِنَ الْكَذِبِ، وَقَلْبِي مِنَ النِّفَاقِ، وَعَمَلِي مِنَ الرِّيَاءِ',
      transliteration: 'Allahumma tahhir lisani minal-kadhib, wa qalbi minan-nifaq, wa \'amali minar-riya\'',
      translation: 'O Allah, purify my tongue from falsehood, my heart from hypocrisy, and my deeds from showing off.',
    },
    reflection: 'A slip of the foot can bruise the knee, but a slip of the tongue can destroy a lifetime of good deeds. Guard your speech as you guard your treasures.',
  },
  {
    id: 'dt-12',
    dayNumber: 12,
    title: 'Trusting in Divine Decree (Tawakkul)',
    titleArabic: 'التَّوَكُّلُ عَلَى اللَّهِ وَتَفْوِيضُ الْأَمْرِ إِلَيْهِ',
    category: 'Patience & Ease',
    themeIcon: '⚓',
    quranAyah: {
      arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ ۚ إِنَّ اللَّهَ بَالِغُ أَمْرِهِ',
      translation: 'And whoever relies upon Allah - then He is sufficient for him. Indeed, Allah will accomplish His purpose.',
      reference: "Qur'an 65:3",
    },
    hadith: {
      arabic: 'لَوْ أَنَّكُمْ كُنْتُمْ تَوَكَّلُونَ عَلَى اللَّهِ حَقَّ تَوَكُّلِهِ لَرُزِقْتُمْ كَمَا تُرْزَقُ الطَّيْرُ',
      translation: 'If you were to rely upon Allah with true reliance, He would provide for you just as He provides for the birds: they go out hungry in the morning and return full at dusk.',
      narrator: 'Umar ibn al-Khattab (RA)',
      source: 'Jami\' at-Tirmidhi',
    },
    practicalAction: 'Take the necessary steps (tie your camel), then consciously release your anxiety by placing the outcome in Allah\'s wise hands.',
    dailyDua: {
      arabic: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
      transliteration: 'Hasbiyallahu la ilaha illa Huwa, \'alayhi tawakkaltu wa Huwa Rabbul-\'Arshil-\'Adhim',
      translation: 'Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.',
    },
    reflection: 'Tawakkul is not laziness; it is exerting your full human effort while understanding that the ultimate results rest solely in Allah\'s mercy.',
  },
];

/**
 * Get the teaching of the day for any given date
 */
export function getDailyTeaching(date: Date = new Date()): DailyIslamicTeaching {
  // Use day of the year + day of month for a steady, rotating daily wisdom
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);

  const index = Math.abs(dayOfYear) % DAILY_TEACHINGS.length;
  return DAILY_TEACHINGS[index];
}
