export type NarratorStyle = 'storyteller' | 'warm-guide' | 'scholar';

export interface CinemaScene {
  id: number;
  title: string;
  arabicTitle: string;
  subtitle: string;
  narration: string;
  icon: string;
  badge: string;
  lightTone: string;
}

export const CINEMA_SCENES: CinemaScene[] = [
  {
    id: 1,
    title: 'Everyday Worship, Told the Habibi Way',
    arabicTitle: 'أوقات الصلاة والأذان بروح حَبيبي',
    subtitle: 'How a daily Islamic app works—elevated with calm unity on Web & Play Store',
    narration:
      'Imagine waking before dawn to a quiet breeze, instead of a jarring alarm. Muslim Habibi welcomes you in, aligns your heart with the sun and moon, gently calls you to Fajr, and gathers believers across the earth into one warm sanctuary—on the web and as an Android APK on Google Play.',
    icon: '🕌',
    badge: 'THE HABIBI WAY',
    lightTone: 'from-[#34d399]/18 via-[#dfb15b]/12 to-transparent',
  },
  {
    id: 2,
    title: 'Aliyah Memorize: Live Ayah Highlighting',
    arabicTitle: 'تعلّم وحفظ عالية • تمييز الآيات الصحيحة والخاطئة',
    subtitle: 'Recite aloud and see correct and wrong ayahs highlighted as you learn',
    narration:
      'In Aliyah Memorize, reciting and memorizing the Quran becomes clear and effortless. As you recite aloud, Aliyah Memorize highlights both correct and wrong ayahs in real time—so you instantly spot mistakes, refine your pronunciation alongside renowned reciters, and build confident memorization one ayah at a time.',
    icon: '🎧',
    badge: 'ALIYAH MEMORIZE',
    lightTone: 'from-[#dfb15b]/18 via-[#1b4332]/20 to-transparent',
  },
  {
    id: 9,
    title: 'Quran Recitation: Calm Voices, Every Day',
    arabicTitle: 'تلاوة القرآن الكريم • سكينة ونور للقلب',
    subtitle: 'Listen to soothing recitations, follow every ayah, and reflect in peace',
    narration:
      'And when your heart craves stillness, open Quran Recitation inside Muslim Habibi. Listen to clear, soothing recitations from beloved Qaris across every Surah, follow each ayah calmly as it plays, and turn your commute, quiet evening, or morning coffee into a peaceful moment with the words of Allah.',
    icon: '📖',
    badge: 'QURAN RECITATION',
    lightTone: 'from-[#dfb15b]/20 via-[#34d399]/16 to-transparent',
  },
  {
    id: 3,
    title: 'Footsteps to Makkah: Hajj, Umrah & Qibla',
    arabicTitle: 'دليل الحج والعمرة وبوصلة القبلة',
    subtitle: 'Sacred pilgrimage guidance paired with Kaaba orientation',
    narration:
      'Close your eyes and picture the white marble courtyard around the Holy Kaaba. Whether you are kneeling upon your prayer rug at home or preparing your Ihram bags for pilgrimage... Muslim Habibi blends a living Qibla compass with a calm, step-by-step Hajj and Umrah guide, whispering the prayers of Tawaf and Sa’i right at your side.',
    icon: '🕋',
    badge: 'HAJJ & UMRAH',
    lightTone: 'from-[#34d399]/18 via-[#0e1e17]/20 to-transparent',
  },
  {
    id: 4,
    title: 'NoorTalk Feed: Words That Lift the Heart',
    arabicTitle: 'نور توك • تواصل بالخير والنور',
    subtitle: 'A serene Islamic social feed to share reflections, reminders, and inspiration',
    narration:
      'Scroll through a place where every post brings peace instead of noise. Inside the NoorTalk Feed, our community social space, Muslims share uplifting reminders, daily reflections, kind words, and meaningful moments—turning everyday connection into a stream of light for the heart.',
    icon: '✨',
    badge: 'NOORTALK FEED',
    lightTone: 'from-[#dfb15b]/18 via-[#34d399]/15 to-transparent',
  },
  {
    id: 5,
    title: 'Kids Corner: Faith Made Joyful',
    arabicTitle: 'ركن الأطفال • تعلم بإيمان وفرح',
    subtitle: 'A gentle, safe space created for young hearts to learn and smile',
    narration:
      'And for the youngest members of the family, there is a bright corner made just for them. In the Kids section, children explore engaging Islamic stories, playful learning activities, and gentle lessons of kindness—growing their love for faith in a safe, joyful space parents can trust.',
    icon: '🌟',
    badge: 'KIDS CORNER',
    lightTone: 'from-[#85e3b3]/20 via-[#dfb15b]/14 to-transparent',
  },
  {
    id: 6,
    title: 'Halal Marketplace: Share & Sell Your Goods',
    arabicTitle: 'السوق الحلال • بيع وشراء بثقة',
    subtitle: 'A trusted community marketplace for believers to buy and sell goods',
    narration:
      'Faith also thrives in honest work and supporting one another. Inside the Muslim Habibi Marketplace, members can showcase and sell their goods—from modest essentials and Islamic books to handcrafted treasures—connecting directly with buyers across the community with trust and blessing.',
    icon: '🛍️',
    badge: 'MARKETPLACE',
    lightTone: 'from-[#dfb15b]/18 via-[#1b4332]/20 to-transparent',
  },
  {
    id: 7,
    title: 'One Global Ummah Around the Earth',
    arabicTitle: 'ساحة التواصل • أمة واحدة',
    subtitle: 'Connecting Muslims across continents in faith and brotherhood',
    narration:
      'From lanterns glowing in Madinah to quiet courtyards in London, Cairo, Jakarta, and Kuala Lumpur... no believer was meant to walk alone. Step into the Muslim Habibi Chat Area, share sincere prayers across oceans, support Firdaws Charity, and discover our global centre of unity built for Muslims everywhere.',
    icon: '🌍',
    badge: 'UNITY & CHAT',
    lightTone: 'from-[#85e3b3]/18 via-[#dfb15b]/12 to-transparent',
  },
  {
    id: 8,
    title: 'Your Free 1-Month Code at muslimhabibi.netlify.app',
    arabicTitle: 'شهر مجاني بكود خاص لحسابك',
    subtitle: 'Sign in with Google at muslimhabibi.netlify.app for one protected code',
    narration:
      'And before our story pauses, here is a gift kept especially for you. Visit muslimhabibi.netlify.app and sign in with Google to receive your own unique one-month free access code—protected in our secure database so every account gets one exclusive code with no repeats, across both the Web App and Google Play.',
    icon: '🌙',
    badge: '1-MONTH FREE PASS',
    lightTone: 'from-[#dfb15b]/20 via-[#1b4332]/20 to-transparent',
  },
];
