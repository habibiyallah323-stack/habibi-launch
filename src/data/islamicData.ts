import { CityOption, QuranAyah, NoorTalkPost, HadithItem, SupplicationItem, SouqProduct, ForumTopic } from '../types';

export const CITIES_DATA: CityOption[] = [
  {
    id: 'makkah',
    name: 'Makkah Al-Mukarramah',
    country: 'Saudi Arabia',
    lat: 21.4225,
    lng: 39.8262,
    timezone: 'Asia/Riyadh',
    times: {
      fajr: '05:08 AM',
      sunrise: '06:27 AM',
      dhuhr: '12:28 PM',
      asr: '03:52 PM',
      maghrib: '06:31 PM',
      isha: '08:01 PM',
    }
  },
  {
    id: 'madinah',
    name: 'Madinah Al-Munawwarah',
    country: 'Saudi Arabia',
    lat: 24.4672,
    lng: 39.6111,
    timezone: 'Asia/Riyadh',
    times: {
      fajr: '05:09 AM',
      sunrise: '06:30 AM',
      dhuhr: '12:30 PM',
      asr: '03:55 PM',
      maghrib: '06:32 PM',
      isha: '08:02 PM',
    }
  },
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom',
    lat: 51.5074,
    lng: -0.1278,
    timezone: 'Europe/London',
    times: {
      fajr: '04:22 AM',
      sunrise: '06:05 AM',
      dhuhr: '01:06 PM',
      asr: '04:54 PM',
      maghrib: '08:05 PM',
      isha: '09:44 PM',
    }
  },
  {
    id: 'newyork',
    name: 'New York City',
    country: 'United States',
    lat: 40.7128,
    lng: -74.0060,
    timezone: 'America/New_York',
    times: {
      fajr: '05:02 AM',
      sunrise: '06:21 AM',
      dhuhr: '01:02 PM',
      asr: '04:47 PM',
      maghrib: '07:44 PM',
      isha: '09:03 PM',
    }
  },
  {
    id: 'istanbul',
    name: 'Istanbul',
    country: 'Türkiye',
    lat: 41.0082,
    lng: 28.9784,
    timezone: 'Europe/Istanbul',
    times: {
      fajr: '04:52 AM',
      sunrise: '06:24 AM',
      dhuhr: '01:14 PM',
      asr: '04:59 PM',
      maghrib: '08:02 PM',
      isha: '09:28 PM',
    }
  },
  {
    id: 'cairo',
    name: 'Cairo',
    country: 'Egypt',
    lat: 30.0444,
    lng: 31.2357,
    timezone: 'Africa/Cairo',
    times: {
      fajr: '04:58 AM',
      sunrise: '06:23 AM',
      dhuhr: '12:59 PM',
      asr: '04:33 PM',
      maghrib: '07:33 PM',
      isha: '08:52 PM',
    }
  },
  {
    id: 'dubai',
    name: 'Dubai',
    country: 'United Arab Emirates',
    lat: 25.2048,
    lng: 55.2708,
    timezone: 'Asia/Dubai',
    times: {
      fajr: '04:49 AM',
      sunrise: '06:05 AM',
      dhuhr: '12:26 PM',
      asr: '03:52 PM',
      maghrib: '06:46 PM',
      isha: '08:06 PM',
    }
  },
  {
    id: 'kualalumpur',
    name: 'Kuala Lumpur',
    country: 'Malaysia',
    lat: 3.1390,
    lng: 101.6869,
    timezone: 'Asia/Kuala_Lumpur',
    times: {
      fajr: '05:54 AM',
      sunrise: '07:08 AM',
      dhuhr: '01:19 PM',
      asr: '04:29 PM',
      maghrib: '07:28 PM',
      isha: '08:38 PM',
    }
  }
];

export const QURAN_REMINDERS: QuranAyah[] = [
  {
    surahNumber: 2,
    surahName: 'Al-Baqarah',
    surahNameArabic: 'البقرة',
    ayahNumber: 152,
    arabicText: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    transliteration: 'Fathkuroonee athkurkum washkuroo lee wala takfuroon',
    translation: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    tafsirSummary: 'A sublime divine promise: Whenever a servant turns their heart toward Allah in remembrance, Allah mentions them with honor among the highest angels.',
    theme: 'Divine Remembrance & Peace',
    audioUrl: 'https://everyayah.com/data/Alafasy_128kbps/002152.mp3'
  },
  {
    surahNumber: 94,
    surahName: 'Ash-Sharh',
    surahNameArabic: 'الشرح',
    ayahNumber: 6,
    arabicText: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    transliteration: 'Inna maAAa alAAusri yusra',
    translation: 'Indeed, with hardship [will be] ease.',
    tafsirSummary: 'Notice that ease does not merely follow hardship—it accompanies it intimately. No single hardship can ever overpower twofold divine ease.',
    theme: 'Hope, Resilience & Healing',
    audioUrl: 'https://everyayah.com/data/Alafasy_128kbps/094006.mp3'
  },
  {
    surahNumber: 13,
    surahName: 'Ar-Ra\'d',
    surahNameArabic: 'الرعد',
    ayahNumber: 28,
    arabicText: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    transliteration: 'Ala bithikri Allahi tatma-innu alquloob',
    translation: 'Unquestionably, by the remembrance of Allah hearts are assured.',
    tafsirSummary: 'The soul was created to find tranquility in its Maker. Material possessions may quiet the mind briefly, but true serenity resides in dhikr.',
    theme: 'Inner Serenity & Tranquility',
    audioUrl: 'https://everyayah.com/data/Alafasy_128kbps/013028.mp3'
  },
  {
    surahNumber: 65,
    surahName: 'At-Talaq',
    surahNameArabic: 'الطلاق',
    ayahNumber: 3,
    arabicText: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    transliteration: 'Wa man yatawakkal AAala Allahi fahuwa hasbuh',
    translation: 'And whoever relies upon Allah - then He is sufficient for him.',
    tafsirSummary: 'Tawakkul is taking your best practical actions while trusting the outcome unconditionally to the Best of Planners.',
    theme: 'Trust in Divine Providence',
    audioUrl: 'https://everyayah.com/data/Alafasy_128kbps/065003.mp3'
  },
  {
    surahNumber: 3,
    surahName: 'Ali \'Imran',
    surahNameArabic: 'آل عمران',
    ayahNumber: 139,
    arabicText: 'وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنتُمُ الْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ',
    transliteration: 'Wala tahinoo wala tahzanoo waantumu al-aAAlawna in kuntum mu/mineen',
    translation: 'So do not weaken and do not grieve, and you will be superior if you are [true] believers.',
    tafsirSummary: 'A gentle uplifting comfort to every weary believer. Lift your head with dignity and hold onto your faith through trials.',
    theme: 'Strength & Courage',
    audioUrl: 'https://everyayah.com/data/Alafasy_128kbps/003139.mp3'
  }
];

export const NOOR_TALK_POSTS: NoorTalkPost[] = [
  {
    id: 'post-1',
    author: {
      name: 'Dr. Tariq Al-Mansoor',
      handle: '@tariq_deen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      verified: true,
      location: 'Medina, KSA'
    },
    content: 'A gentle reminder for the week: Do not let a single day pass without quietly sending Salawat upon our beloved Prophet ﷺ. It is light in the heart, ease in affairs, and forgiveness for sins.',
    arabicSnippet: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
    tag: '#SpiritualHabits',
    trait: 'Mindfulness',
    timestamp: '18m ago',
    likes: 342,
    liked: false,
    repliesCount: 48,
    sharesCount: 91,
    comments: [
      { id: 'c1', author: 'Sister Amina', text: 'JazakAllah Khair! Made my daily goal 100 times today.', time: '12m ago' },
      { id: 'c2', author: 'Brother Bilal', text: 'SubhanAllah, needed this reminder right now.', time: '5m ago' }
    ]
  },
  {
    id: 'post-2',
    author: {
      name: 'Maryam Noor',
      handle: '@maryam.reflects',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      verified: true,
      location: 'London, UK'
    },
    content: 'My daily Noor trait goal: practicing "Silent Patience" (Sabr Jameel) during commute delays and busy work deadlines. Instead of frustration, turning each pause into Astaghfirullah. It has completely transformed my stress levels! ✨',
    tag: '#SabrChallenge',
    trait: 'Patience',
    timestamp: '1h ago',
    likes: 512,
    liked: true,
    repliesCount: 64,
    sharesCount: 130
  },
  {
    id: 'post-3',
    author: {
      name: 'Yusuf Rahman',
      handle: '@yusuf_journey',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      verified: false,
      location: 'Toronto, Canada'
    },
    content: 'Woke up for Tahajjud 15 minutes before Fajr today through the Muslim Habibi gentle chime. Prayed 2 rakahs in quiet darkness. The peace that entered my soul cannot be described in words. May Allah invite all of us to this intimacy with Him.',
    tag: '#TahajjudPeace',
    trait: 'Mindfulness',
    timestamp: '3h ago',
    likes: 820,
    liked: false,
    repliesCount: 112,
    sharesCount: 205
  },
  {
    id: 'post-4',
    author: {
      name: 'Fatima Al-Zahra Foundation',
      handle: '@noor_initiatives',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      verified: true,
      location: 'Global Ummah'
    },
    content: 'Weekly Sadaqah Circle: We just completed funding clean water wells for 3 remote villages! A huge shoutout to everyone who connected via Muslim Habibi Marketplace & Community charities. 💧',
    tag: '#SadaqahJariyah',
    trait: 'Generosity',
    timestamp: '5h ago',
    likes: 1240,
    liked: true,
    repliesCount: 95,
    sharesCount: 310
  }
];

export const HADITH_COLLECTION: HadithItem[] = [
  {
    id: 'h1',
    category: 'Anxiety & Peace',
    title: 'On Dealing with Worries and Seeking Allah\'s Relief',
    arabic: 'مَا أَصَابَ أَحَدًا قَطُّ هَمٌّ وَلا حَزَنٌ فَقَالَ : اللَّهُمَّ إِنِّي عَبْدُكَ ابْنُ عَبْدِكَ ابْنُ أَمَتِكَ...',
    english: 'No person is afflicted with anxiety or sadness and recites this supplication, except that Allah will remove their worry and replace their sadness with joy.',
    narrator: 'Narrated by Abdullah ibn Mas\'ud (RA)',
    source: 'Musnad Ahmad (3712)',
    grade: 'Sahih',
    practicalAction: 'Recite when feeling overwhelmed by life transitions or uncertainties.'
  },
  {
    id: 'h2',
    category: 'Gratitude',
    title: 'Looking at Those Who Have Less in Worldly Matters',
    arabic: 'انْظُرُوا إِلَى مَنْ أَسْفَلَ مِنْكُمْ وَلا تَنْظُرُوا إِلَى مَنْ هُوَ فَوْقَكُمْ فَهُوَ أَجْدَرُ أَنْ لا تَزْدَرُوا نِعْمَةَ اللَّهِ',
    english: 'Look at those who are beneath you [in worldly wealth], and do not look at those who are above you, for it is more suitable that you do not underestimate Allah\'s blessings upon you.',
    narrator: 'Narrated by Abu Hurairah (RA)',
    source: 'Sahih Muslim (2963)',
    grade: 'Sahih',
    practicalAction: 'List 3 blessings each evening that money cannot buy.'
  },
  {
    id: 'h3',
    category: 'Good Character',
    title: 'The Weight of Good Character on the Scale',
    arabic: 'مَا مِنْ شَيْءٍ أَثْقَلُ فِي مِيزَانِ الْمُؤْمِنِ يَوْمَ الْقِيَامَةِ مِنْ حُسْنِ الْخُلُقِ',
    english: 'Nothing is heavier on the scale of a believer on the Day of Resurrection than good character.',
    narrator: 'Narrated by Abu Darda (RA)',
    source: 'Sunan At-Tirmidhi (2002)',
    grade: 'Sahih',
    practicalAction: 'Respond to annoyance with gentle words and a courteous smile.'
  },
  {
    id: 'h4',
    category: 'Patience & Trials',
    title: 'The Amazing Affair of the Believer',
    arabic: 'عَجَبًا لأَمْرِ الْمُؤْمِنِ إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ...',
    english: 'Wondrous is the affair of the believer! For all of his affairs are good: if good happens to him, he gives thanks and that is good for him; and if harm touches him, he shows patience and that is good for him.',
    narrator: 'Narrated by Suhayb (RA)',
    source: 'Sahih Muslim (2999)',
    grade: 'Sahih',
    practicalAction: 'Embrace life with Shukr (gratitude) in ease and Sabr (patience) in difficulty.'
  },
  {
    id: 'h5',
    category: 'Seeking Knowledge',
    title: 'Path to Paradise through Learning',
    arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
    english: 'Whoever treads a path in pursuit of knowledge, Allah will facilitate for him a path to Paradise.',
    narrator: 'Narrated by Abu Hurairah (RA)',
    source: 'Sahih Muslim (2699)',
    grade: 'Sahih',
    practicalAction: 'Dedicate 10 minutes every day to studying an ayah or beneficial Islamic book.'
  }
];

export const SUPPLICATIONS_LIST: SupplicationItem[] = [
  {
    id: 'dua-1',
    title: 'Morning & Evening Master Forgiveness (Sayyid al-Istighfar)',
    category: 'Morning & Evening',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ ، خَلَقْتَنِي وَأَنَا عَبْدُكَ ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ',
    transliteration: 'Allahumma anta Rabbi la ilaha illa anta, khalaqtani wa ana \'abduka, wa ana \'ala \'ahdika wa wa\'dika mastata\'t...',
    translation: 'O Allah! You are my Lord! None has the right to be worshipped but You. You created me and I am Your servant, and I am faithful to my covenant and my promise to You as much as I can.',
    benefit: 'The Prophet ﷺ said whoever recites it with firm faith in the morning and dies before evening will be among the people of Paradise.',
    repeatCount: 1,
    reference: 'Sahih Al-Bukhari (6306)'
  },
  {
    id: 'dua-2',
    title: 'Dua for Immediate Relief from Distress & Anxiety (Dua Yunus)',
    category: 'For Distress & Sorrow',
    arabic: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    transliteration: 'La ilaha illa Anta, Subhanaka, inni kuntu minaz-zalimin',
    translation: 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
    benefit: 'No Muslim supplicates with this in any situation of hardship except that Allah responds to their call and dispels the darkness.',
    repeatCount: 3,
    reference: 'Surah Al-Anbiya (21:87) & Tirmidhi'
  },
  {
    id: 'dua-3',
    title: 'Protection from Evil & Harmonious Living',
    category: 'Morning & Evening',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: 'Bismillahil-ladhi la yadurru ma\'as-mihi shay\'un fil-ardi wa la fis-sama\'i wa Huwas-Sami\'ul-\'Alim',
    translation: 'In the Name of Allah, with Whose Name nothing can cause harm in the earth nor in the heavens, and He is the All-Hearing, the All-Knowing.',
    benefit: 'Recited 3 times in the morning and evening, nothing shall harm the believer.',
    repeatCount: 3,
    reference: 'Abu Dawud (5088)'
  },
  {
    id: 'dua-4',
    title: 'Dua for Divine Guidance in Choices (Salat Al-Istikhara)',
    category: 'For Guidance & Decision (Istikhara)',
    arabic: 'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ',
    transliteration: 'Allahumma inni astakhiruka bi\'ilmika wa astaqdiruka bi-qudratika wa as\'aluka min fadlikal-\'azim...',
    translation: 'O Allah, I seek Your guidance [in making a choice] by virtue of Your knowledge, and I seek ability by virtue of Your power, and I ask You of Your great bounty...',
    benefit: 'Brings immense tranquility and divine alignment to marriage, career, and personal decisions.',
    repeatCount: 1,
    reference: 'Sahih Al-Bukhari (1166)'
  },
  {
    id: 'dua-5',
    title: 'Dua for Parents and Family Mercy',
    category: 'For Parents & Family',
    arabic: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    transliteration: 'Rabbi irhamhuma kama rabbayani sagheera',
    translation: 'My Lord, have mercy upon them as they brought me up [when I was] small.',
    benefit: 'A continuous stream of honor, mercy, and elevation for our parents in this life and the next.',
    repeatCount: 7,
    reference: 'Surah Al-Isra (17:24)'
  }
];

export const SOUQ_PRODUCTS: SouqProduct[] = [
  {
    id: 'prod-1',
    title: 'Royal Taif Rose & Black Oud Pure Attar (12ml)',
    category: 'Attar & Fragrance',
    price: 49.00,
    originalPrice: 65.00,
    rating: 4.9,
    reviewsCount: 148,
    seller: 'Madinah Artisan Perfumers',
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&auto=format&fit=crop&q=80',
    description: '100% alcohol-free pure oil distillation of Taif mountain roses blended with aged Cambodian agarwood. Long-lasting, calming sillage ideal for Friday prayers and daily contemplation.',
    inStock: true,
    featured: true
  },
  {
    id: 'prod-2',
    title: 'Luxury Memory Foam Orthopedic Prayer Mat',
    category: 'Prayer Essentials',
    price: 58.00,
    originalPrice: 75.00,
    rating: 5.0,
    reviewsCount: 312,
    seller: 'Rawdah Heritage Goods',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600&auto=format&fit=crop&q=80',
    description: 'Crafted with premium high-density memory foam to relieve pressure on knees and joints during Sujood. Finished with embroidered floral arabesque motifs inspired by the Prophet\'s Mosque.',
    inStock: true,
    featured: true
  },
  {
    id: 'prod-3',
    title: 'Noor Smart Bluetooth Digital Tasbih Ring',
    category: 'Prayer Essentials',
    price: 34.00,
    originalPrice: 45.00,
    rating: 4.8,
    reviewsCount: 220,
    seller: 'Habibi Tech Innovations',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80',
    description: 'Sleek matte zinc-alloy smart ring that vibrates on prayer times, syncs daily dhikr counts to your Muslim Habibi profile, and features an OLED touch screen with 15-day battery life.',
    inStock: true,
    featured: true
  },
  {
    id: 'prod-4',
    title: 'The Clear Quran (Deluxe Embossed Hardcover + Audio QR)',
    category: 'Books & Journals',
    price: 39.00,
    originalPrice: 48.00,
    rating: 5.0,
    reviewsCount: 580,
    seller: 'Furqan Book House',
    image: 'https://images.unsplash.com/photo-1584281722572-887413693e50?w=600&auto=format&fit=crop&q=80',
    description: 'Renowned, highly eloquent modern English translation by Dr. Mustafa Khattab. Side-by-side Arabic Uthmani script with themed headings and audio recitation access.',
    inStock: true,
    featured: false
  },
  {
    id: 'prod-5',
    title: 'Ayat al-Kursi Handcrafted Stainless Steel Wall Art',
    category: 'Islamic Art',
    price: 89.00,
    originalPrice: 120.00,
    rating: 4.9,
    reviewsCount: 97,
    seller: 'Nur Calligraphy Studio',
    image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
    description: 'Precision laser-cut 3D Arabic calligraphy with electrostatically coated brushed gold finish. Transforms living rooms into serene spaces of remembrance.',
    inStock: true,
    featured: false
  },
  {
    id: 'prod-6',
    title: 'Breathable Premium Linen Jubbah & Thobe',
    category: 'Modest Lifestyle',
    price: 72.00,
    originalPrice: 90.00,
    rating: 4.8,
    reviewsCount: 164,
    seller: 'Sakinah Apparel Co.',
    image: 'https://images.unsplash.com/photo-1564859228273-274232fdb516?w=600&auto=format&fit=crop&q=80',
    description: 'Tailored from organic Egyptian linen with concealed mother-of-pearl buttons and breathable side pockets. Elegant, airy, and modest for Jummah and festivities.',
    inStock: true,
    featured: false
  }
];

export const FORUM_TOPICS: ForumTopic[] = [
  {
    id: 'f1',
    title: 'Building a consistent Fajr routine: Practical tips that actually worked for you?',
    category: 'Spiritual Habits & Discipline',
    author: 'Zayd Al-Husseini',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    responses: 38,
    views: 1420,
    lastActive: '5m ago',
    preview: 'I used to struggle waking up during winter. The game changer was keeping phone across the room + sleeping with wudu. What habits transformed your mornings?',
    solved: true
  },
  {
    id: 'f2',
    title: 'Halal Career Transitions: How to navigate tech investments & ethical equity compensation?',
    category: 'Halal Living & Finance',
    author: 'Samira Khan, CFA',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    responses: 52,
    views: 2100,
    lastActive: '22m ago',
    preview: 'Sharing a structured breakdown of screening tech company RSUs, options, and interest-bearing instruments according to AAOIFI shariah standards.',
    solved: false
  },
  {
    id: 'f3',
    title: 'Tajweed Study Circle: Weekly Surah Al-Mulk recitation feedback',
    category: 'Quran & Memorization',
    author: 'Ustadh Omar Qureshi',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    responses: 84,
    views: 3450,
    lastActive: '1h ago',
    preview: 'Upload your 60-second voice snippet for gentle corrections on Madd and Ghunnah rules before sleep.',
    solved: false
  },
  {
    id: 'f4',
    title: 'New to Islam: Recommended daily roadmap for learning prayer step-by-step',
    category: 'New Muslims Welcome',
    author: 'Sarah Jenkins (Sakinah)',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    responses: 67,
    views: 1890,
    lastActive: '2h ago',
    preview: 'Alhamdulillah took my Shahadah 2 months ago. Muslim Habibi prayer step visuals have been a blessing. Any book recommendations for foundational Aqeedah?',
    solved: true
  }
];
