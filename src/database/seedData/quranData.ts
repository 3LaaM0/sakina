import { Surah, Verse, Tafseer } from '../types';

export const normalizeArabicText = (text: string): string => {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // Remove Tashkeel and Quranic symbols
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\s]+/g, ' ')
    .trim();
};

export const surahsSeed: Surah[] = [
  { id: 1, nameAr: 'الفَاتِحَة', nameEn: 'Al-Faatiha', revelationPlace: 'مكية', totalVerses: 7, startPage: 1 },
  { id: 2, nameAr: 'البَقَرَة', nameEn: 'Al-Baqara', revelationPlace: 'مدنية', totalVerses: 286, startPage: 2 },
  { id: 3, nameAr: 'آل عِمْرَان', nameEn: 'Aal-i-Imraan', revelationPlace: 'مدنية', totalVerses: 200, startPage: 50 },
  { id: 4, nameAr: 'النِّسَاء', nameEn: 'An-Nisaa', revelationPlace: 'مدنية', totalVerses: 176, startPage: 77 },
  { id: 5, nameAr: 'المَائِدَة', nameEn: 'Al-Maaida', revelationPlace: 'مدنية', totalVerses: 120, startPage: 106 },
  { id: 6, nameAr: 'الأَنْعَام', nameEn: 'Al-An\'aam', revelationPlace: 'مكية', totalVerses: 165, startPage: 128 },
  { id: 7, nameAr: 'الأَعْرَاف', nameEn: 'Al-A\'raaf', revelationPlace: 'مكية', totalVerses: 206, startPage: 151 },
  { id: 8, nameAr: 'الأَنْفَال', nameEn: 'Al-Anfaal', revelationPlace: 'مدنية', totalVerses: 75, startPage: 177 },
  { id: 9, nameAr: 'التَّوْبَة', nameEn: 'At-Tawba', revelationPlace: 'مدنية', totalVerses: 129, startPage: 187 },
  { id: 10, nameAr: 'يُونُس', nameEn: 'Yunus', revelationPlace: 'مكية', totalVerses: 109, startPage: 208 },
  { id: 11, nameAr: 'هُود', nameEn: 'Hud', revelationPlace: 'مكية', totalVerses: 123, startPage: 221 },
  { id: 12, nameAr: 'يُوسُف', nameEn: 'Yusuf', revelationPlace: 'مكية', totalVerses: 111, startPage: 235 },
  { id: 13, nameAr: 'الرَّعْد', nameEn: 'Ar-Ra\'d', revelationPlace: 'مدنية', totalVerses: 43, startPage: 249 },
  { id: 14, nameAr: 'إِبْرَاهِيم', nameEn: 'Ibrahim', revelationPlace: 'مكية', totalVerses: 52, startPage: 255 },
  { id: 15, nameAr: 'الحِجْر', nameEn: 'Al-Hijr', revelationPlace: 'مكية', totalVerses: 99, startPage: 262 },
  { id: 16, nameAr: 'النَّحْل', nameEn: 'An-Nahl', revelationPlace: 'مكية', totalVerses: 128, startPage: 267 },
  { id: 17, nameAr: 'الإِسْرَاء', nameEn: 'Al-Israa', revelationPlace: 'مكية', totalVerses: 111, startPage: 282 },
  { id: 18, nameAr: 'الكَهْف', nameEn: 'Al-Kahf', revelationPlace: 'مكية', totalVerses: 110, startPage: 293 },
  { id: 19, nameAr: 'مَرْيَم', nameEn: 'Maryam', revelationPlace: 'مكية', totalVerses: 98, startPage: 305 },
  { id: 20, nameAr: 'طه', nameEn: 'Taa-Haa', revelationPlace: 'مكية', totalVerses: 135, startPage: 312 },
  { id: 21, nameAr: 'الأَنْبِيَاء', nameEn: 'Al-Anbiyaa', revelationPlace: 'مكية', totalVerses: 112, startPage: 322 },
  { id: 22, nameAr: 'الحَجّ', nameEn: 'Al-Hajj', revelationPlace: 'مدنية', totalVerses: 78, startPage: 332 },
  { id: 23, nameAr: 'المُؤْمِنُون', nameEn: 'Al-Muminoon', revelationPlace: 'مكية', totalVerses: 118, startPage: 342 },
  { id: 24, nameAr: 'النُّور', nameEn: 'An-Noor', revelationPlace: 'مدنية', totalVerses: 64, startPage: 350 },
  { id: 25, nameAr: 'الفُرْقَان', nameEn: 'Al-Furqaan', revelationPlace: 'مكية', totalVerses: 77, startPage: 359 },
  { id: 26, nameAr: 'الشُّعَرَاء', nameEn: 'Ash-Shu\'araa', revelationPlace: 'مكية', totalVerses: 227, startPage: 367 },
  { id: 27, nameAr: 'النَّمْل', nameEn: 'An-Naml', revelationPlace: 'مكية', totalVerses: 93, startPage: 377 },
  { id: 28, nameAr: 'القَصَص', nameEn: 'Al-Qasas', revelationPlace: 'مكية', totalVerses: 88, startPage: 385 },
  { id: 29, nameAr: 'العَنْكَبُوت', nameEn: 'Al-Ankaboot', revelationPlace: 'مكية', totalVerses: 69, startPage: 396 },
  { id: 30, nameAr: 'الرُّوم', nameEn: 'Ar-Room', revelationPlace: 'مكية', totalVerses: 60, startPage: 404 },
  { id: 31, nameAr: 'لُقْمَان', nameEn: 'Luqman', revelationPlace: 'مكية', totalVerses: 34, startPage: 411 },
  { id: 32, nameAr: 'السَّجْدَة', nameEn: 'As-Sajda', revelationPlace: 'مكية', totalVerses: 30, startPage: 415 },
  { id: 33, nameAr: 'الأَحْزَاب', nameEn: 'Al-Ahzaab', revelationPlace: 'مدنية', totalVerses: 73, startPage: 418 },
  { id: 34, nameAr: 'سَبَأ', nameEn: 'Saba', revelationPlace: 'مكية', totalVerses: 54, startPage: 428 },
  { id: 35, nameAr: 'فَاطِر', nameEn: 'Faatir', revelationPlace: 'مكية', totalVerses: 45, startPage: 434 },
  { id: 36, nameAr: 'يس', nameEn: 'Yaseen', revelationPlace: 'مكية', totalVerses: 83, startPage: 440 },
  { id: 37, nameAr: 'الصَّافَّات', nameEn: 'As-Saaffaat', revelationPlace: 'مكية', totalVerses: 182, startPage: 446 },
  { id: 38, nameAr: 'ص', nameEn: 'Saad', revelationPlace: 'مكية', totalVerses: 88, startPage: 453 },
  { id: 39, nameAr: 'الزُّمَر', nameEn: 'Az-Zumar', revelationPlace: 'مكية', totalVerses: 75, startPage: 458 },
  { id: 40, nameAr: 'غَافِر', nameEn: 'Ghafir', revelationPlace: 'مكية', totalVerses: 85, startPage: 467 },
  { id: 41, nameAr: 'فُصِّلَت', nameEn: 'Fussilat', revelationPlace: 'مكية', totalVerses: 54, startPage: 477 },
  { id: 42, nameAr: 'الشُّورَى', nameEn: 'Ash-Shura', revelationPlace: 'مكية', totalVerses: 53, startPage: 483 },
  { id: 43, nameAr: 'الزُّخْرُف', nameEn: 'Az-Zukhruf', revelationPlace: 'مكية', totalVerses: 89, startPage: 489 },
  { id: 44, nameAr: 'الدُّخَان', nameEn: 'Ad-Dukhaan', revelationPlace: 'مكية', totalVerses: 59, startPage: 496 },
  { id: 45, nameAr: 'الجَاثِيَة', nameEn: 'Al-Jaathiya', revelationPlace: 'مكية', totalVerses: 37, startPage: 499 },
  { id: 46, nameAr: 'الأَحْقَاف', nameEn: 'Al-Ahqaaf', revelationPlace: 'مكية', totalVerses: 35, startPage: 502 },
  { id: 47, nameAr: 'مُحَمَّد', nameEn: 'Muhammad', revelationPlace: 'مدنية', totalVerses: 38, startPage: 507 },
  { id: 48, nameAr: 'الفَتْح', nameEn: 'Al-Fath', revelationPlace: 'مدنية', totalVerses: 29, startPage: 511 },
  { id: 49, nameAr: 'الحُجُرَات', nameEn: 'Al-Hujuraat', revelationPlace: 'مدنية', totalVerses: 18, startPage: 515 },
  { id: 50, nameAr: 'ق', nameEn: 'Qaaf', revelationPlace: 'مكية', totalVerses: 45, startPage: 518 },
  { id: 51, nameAr: 'الذَّارِيَات', nameEn: 'Adh-Dhaariyaat', revelationPlace: 'مكية', totalVerses: 60, startPage: 520 },
  { id: 52, nameAr: 'الطُّور', nameEn: 'At-Toor', revelationPlace: 'مكية', totalVerses: 49, startPage: 523 },
  { id: 53, nameAr: 'النَّجْم', nameEn: 'An-Najm', revelationPlace: 'مكية', totalVerses: 62, startPage: 526 },
  { id: 54, nameAr: 'القَمَر', nameEn: 'Al-Qamar', revelationPlace: 'مكية', totalVerses: 55, startPage: 528 },
  { id: 55, nameAr: 'الرَّحْمَن', nameEn: 'Ar-Rahmaan', revelationPlace: 'مدنية', totalVerses: 78, startPage: 531 },
  { id: 56, nameAr: 'الوَاقِعَة', nameEn: 'Al-Waaqia', revelationPlace: 'مكية', totalVerses: 96, startPage: 534 },
  { id: 57, nameAr: 'الحَدِيد', nameEn: 'Al-Hadeed', revelationPlace: 'مدنية', totalVerses: 29, startPage: 537 },
  { id: 58, nameAr: 'المُجَادِلَة', nameEn: 'Al-Mujaadila', revelationPlace: 'مدنية', totalVerses: 22, startPage: 542 },
  { id: 59, nameAr: 'الحَشْر', nameEn: 'Al-Hashr', revelationPlace: 'مدنية', totalVerses: 24, startPage: 545 },
  { id: 60, nameAr: 'المُمْتَحَنَة', nameEn: 'Al-Mumtahana', revelationPlace: 'مدنية', totalVerses: 13, startPage: 549 },
  { id: 61, nameAr: 'الصَّفّ', nameEn: 'As-Saff', revelationPlace: 'مدنية', totalVerses: 14, startPage: 551 },
  { id: 62, nameAr: 'الجُمُعَة', nameEn: 'Al-Jumu\'a', revelationPlace: 'مدنية', totalVerses: 11, startPage: 553 },
  { id: 63, nameAr: 'المُنَافِقُون', nameEn: 'Al-Munaafiqoon', revelationPlace: 'مدنية', totalVerses: 11, startPage: 554 },
  { id: 64, nameAr: 'التَّغَابُن', nameEn: 'At-Taghaabun', revelationPlace: 'مدنية', totalVerses: 18, startPage: 556 },
  { id: 65, nameAr: 'الطَّلَاق', nameEn: 'At-Talaaq', revelationPlace: 'مدنية', totalVerses: 12, startPage: 558 },
  { id: 66, nameAr: 'التَّحْرِيم', nameEn: 'At-Tahreem', revelationPlace: 'مدنية', totalVerses: 12, startPage: 560 },
  { id: 67, nameAr: 'المُلْك', nameEn: 'Al-Mulk', revelationPlace: 'مكية', totalVerses: 30, startPage: 562 },
  { id: 68, nameAr: 'القَلَم', nameEn: 'Al-Qalam', revelationPlace: 'مكية', totalVerses: 52, startPage: 564 },
  { id: 69, nameAr: 'الحَاقَّة', nameEn: 'Al-Haaqqa', revelationPlace: 'مكية', totalVerses: 52, startPage: 566 },
  { id: 70, nameAr: 'المَعَارِج', nameEn: 'Al-Ma\'aarij', revelationPlace: 'مكية', totalVerses: 44, startPage: 568 },
  { id: 71, nameAr: 'نُوح', nameEn: 'Nooh', revelationPlace: 'مكية', totalVerses: 28, startPage: 570 },
  { id: 72, nameAr: 'الجِنّ', nameEn: 'Al-Jinn', revelationPlace: 'مكية', totalVerses: 28, startPage: 572 },
  { id: 73, nameAr: 'المُزَّمِّل', nameEn: 'Al-Muzzammil', revelationPlace: 'مكية', totalVerses: 20, startPage: 574 },
  { id: 74, nameAr: 'المُدَّثِّر', nameEn: 'Al-Muddaththir', revelationPlace: 'مكية', totalVerses: 56, startPage: 575 },
  { id: 75, nameAr: 'القِيَامَة', nameEn: 'Al-Qiyaama', revelationPlace: 'مكية', totalVerses: 40, startPage: 577 },
  { id: 76, nameAr: 'الإِنْسَان', nameEn: 'Al-Insaan', revelationPlace: 'مدنية', totalVerses: 31, startPage: 578 },
  { id: 77, nameAr: 'المُرْسَلَات', nameEn: 'Al-Mursalaat', revelationPlace: 'مكية', totalVerses: 50, startPage: 580 },
  { id: 78, nameAr: 'النَّبَأ', nameEn: 'An-Naba', revelationPlace: 'مكية', totalVerses: 40, startPage: 582 },
  { id: 79, nameAr: 'النَّازِعَات', nameEn: 'An-Naazi\'aat', revelationPlace: 'مكية', totalVerses: 46, startPage: 583 },
  { id: 80, nameAr: 'عَبَسَ', nameEn: 'Abasa', revelationPlace: 'مكية', totalVerses: 42, startPage: 585 },
  { id: 81, nameAr: 'التَّكْوِير', nameEn: 'At-Takweer', revelationPlace: 'مكية', totalVerses: 29, startPage: 586 },
  { id: 82, nameAr: 'الانْفِطَار', nameEn: 'Al-Infitaar', revelationPlace: 'مكية', totalVerses: 19, startPage: 587 },
  { id: 83, nameAr: 'المُطَفِّفِين', nameEn: 'Al-Mutaffifeen', revelationPlace: 'مكية', totalVerses: 36, startPage: 587 },
  { id: 84, nameAr: 'الانْشِقَاق', nameEn: 'Al-Inshiqaaq', revelationPlace: 'مكية', totalVerses: 25, startPage: 589 },
  { id: 85, nameAr: 'البُرُوج', nameEn: 'Al-Burooj', revelationPlace: 'مكية', totalVerses: 22, startPage: 590 },
  { id: 86, nameAr: 'الطَّارِق', nameEn: 'At-Taariq', revelationPlace: 'مكية', totalVerses: 17, startPage: 591 },
  { id: 87, nameAr: 'الأَعْلَى', nameEn: 'Al-A\'laa', revelationPlace: 'مكية', totalVerses: 19, startPage: 591 },
  { id: 88, nameAr: 'الغَاشِيَة', nameEn: 'Al-Ghaashiya', revelationPlace: 'مكية', totalVerses: 26, startPage: 592 },
  { id: 89, nameAr: 'الفَجْر', nameEn: 'Al-Fajr', revelationPlace: 'مكية', totalVerses: 30, startPage: 593 },
  { id: 90, nameAr: 'البَلَد', nameEn: 'Al-Balad', revelationPlace: 'مكية', totalVerses: 20, startPage: 594 },
  { id: 91, nameAr: 'الشَّمْس', nameEn: 'Ash-Shams', revelationPlace: 'مكية', totalVerses: 15, startPage: 595 },
  { id: 92, nameAr: 'اللَّيْل', nameEn: 'Al-Layl', revelationPlace: 'مكية', totalVerses: 21, startPage: 595 },
  { id: 93, nameAr: 'الضُّحَى', nameEn: 'Ad-Dhuhaa', revelationPlace: 'مكية', totalVerses: 11, startPage: 596 },
  { id: 94, nameAr: 'الشَّرْح', nameEn: 'Ash-Sharh', revelationPlace: 'مكية', totalVerses: 8, startPage: 596 },
  { id: 95, nameAr: 'التِّين', nameEn: 'At-Teen', revelationPlace: 'مكية', totalVerses: 8, startPage: 597 },
  { id: 96, nameAr: 'العَلَق', nameEn: 'Al-Alaq', revelationPlace: 'مكية', totalVerses: 19, startPage: 597 },
  { id: 97, nameAr: 'القَدْر', nameEn: 'Al-Qadr', revelationPlace: 'مكية', totalVerses: 5, startPage: 598 },
  { id: 98, nameAr: 'البَيِّنَة', nameEn: 'Al-Bayyina', revelationPlace: 'مدنية', totalVerses: 8, startPage: 598 },
  { id: 99, nameAr: 'الزَّلْزَلَة', nameEn: 'Az-Zalzala', revelationPlace: 'مدنية', totalVerses: 8, startPage: 599 },
  { id: 100, nameAr: 'العَادِيَات', nameEn: 'Al-Aadiyaat', revelationPlace: 'مكية', totalVerses: 11, startPage: 599 },
  { id: 101, nameAr: 'القَارِعَة', nameEn: 'Al-Qaari\'a', revelationPlace: 'مكية', totalVerses: 11, startPage: 600 },
  { id: 102, nameAr: 'التَّكَاثُر', nameEn: 'At-Takaathur', revelationPlace: 'مكية', totalVerses: 8, startPage: 600 },
  { id: 103, nameAr: 'العَصْر', nameEn: 'Al-Asr', revelationPlace: 'مكية', totalVerses: 3, startPage: 601 },
  { id: 104, nameAr: 'الهُمَزَة', nameEn: 'Al-Humaza', revelationPlace: 'مكية', totalVerses: 9, startPage: 601 },
  { id: 105, nameAr: 'الفِيل', nameEn: 'Al-Feel', revelationPlace: 'مكية', totalVerses: 5, startPage: 601 },
  { id: 106, nameAr: 'قُرَيْش', nameEn: 'Quraysh', revelationPlace: 'مكية', totalVerses: 4, startPage: 602 },
  { id: 107, nameAr: 'المَاعُون', nameEn: 'Al-Maa\'oon', revelationPlace: 'مكية', totalVerses: 7, startPage: 602 },
  { id: 108, nameAr: 'الكَوْثَر', nameEn: 'Al-Kawthar', revelationPlace: 'مكية', totalVerses: 3, startPage: 602 },
  { id: 109, nameAr: 'الكَافِرُون', nameEn: 'Al-Kaafiroon', revelationPlace: 'مكية', totalVerses: 6, startPage: 603 },
  { id: 110, nameAr: 'النَّصْر', nameEn: 'An-Nasr', revelationPlace: 'مدنية', totalVerses: 3, startPage: 603 },
  { id: 111, nameAr: 'المَسَد', nameEn: 'Al-Masad', revelationPlace: 'مكية', totalVerses: 5, startPage: 603 },
  { id: 112, nameAr: 'الإِخْلَاص', nameEn: 'Al-Ikhlaas', revelationPlace: 'مكية', totalVerses: 4, startPage: 604 },
  { id: 113, nameAr: 'الفَلَق', nameEn: 'Al-Falaq', revelationPlace: 'مكية', totalVerses: 5, startPage: 604 },
  { id: 114, nameAr: 'النَّاس', nameEn: 'An-Naas', revelationPlace: 'مكية', totalVerses: 6, startPage: 604 }
];

export const versesSeed: Verse[] = [
  // Surah Al-Fatiha (1)
  { id: 1, surahId: 1, verseNumber: 1, textUthmani: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', textSimple: 'بسم الله الرحمن الرحيم', pageNumber: 1, juzNumber: 1, hizbQuarter: 1, sajda: false },
  { id: 2, surahId: 1, verseNumber: 2, textUthmani: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', textSimple: 'الحمد لله رب العالمين', pageNumber: 1, juzNumber: 1, hizbQuarter: 1, sajda: false },
  { id: 3, surahId: 1, verseNumber: 3, textUthmani: 'الرَّحْمَٰنِ الرَّحِيمِ', textSimple: 'الرحمن الرحيم', pageNumber: 1, juzNumber: 1, hizbQuarter: 1, sajda: false },
  { id: 4, surahId: 1, verseNumber: 4, textUthmani: 'مَالِكِ يَوْمِ الدِّينِ', textSimple: 'مالك يوم الدين', pageNumber: 1, juzNumber: 1, hizbQuarter: 1, sajda: false },
  { id: 5, surahId: 1, verseNumber: 5, textUthmani: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', textSimple: 'إياك نعبد وإياك نستعين', pageNumber: 1, juzNumber: 1, hizbQuarter: 1, sajda: false },
  { id: 6, surahId: 1, verseNumber: 6, textUthmani: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', textSimple: 'اهدنا الصراط المستقيم', pageNumber: 1, juzNumber: 1, hizbQuarter: 1, sajda: false },
  { id: 7, surahId: 1, verseNumber: 7, textUthmani: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', textSimple: 'صراط الذين أنعمت عليهم غير المغضوب عليهم ولا الضالين', pageNumber: 1, juzNumber: 1, hizbQuarter: 1, sajda: false },

  // Surah Al-Baqarah highlights (Ayat Al-Kursi)
  { id: 8, surahId: 2, verseNumber: 255, textUthmani: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ', textSimple: 'الله لا إله إلا هو الحي القيوم لا تأخذه سنة ولا نوم له ما في السماوات وما في الأرض من ذا الذي يشفع عنده إلا بإذنه يعلم ما بين أيديهم وما خلفهم ولا يحيطون بشيء من علمه إلا بما شاء وسع كرسيه السماوات والأرض ولا يئوده حفظهما وهو العلي العظيم', pageNumber: 42, juzNumber: 3, hizbQuarter: 17, sajda: false },

  // Surah Al-Ikhlas (112)
  { id: 9, surahId: 112, verseNumber: 1, textUthmani: 'قُلْ هُوَ اللَّهُ أَحَدٌ', textSimple: 'قل هو الله أحد', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 10, surahId: 112, verseNumber: 2, textUthmani: 'اللَّهُ الصَّمَدُ', textSimple: 'الله الصمد', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 11, surahId: 112, verseNumber: 3, textUthmani: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', textSimple: 'لم يلد ولم يولد', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 12, surahId: 112, verseNumber: 4, textUthmani: 'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', textSimple: 'ولم يكن له كفوا أحد', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },

  // Surah Al-Falaq (113)
  { id: 13, surahId: 113, verseNumber: 1, textUthmani: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', textSimple: 'قل أعوذ برب الفلق', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 14, surahId: 113, verseNumber: 2, textUthmani: 'مِنْ شَرِّ مَا خَلَقَ', textSimple: 'من شر ما خلق', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 15, surahId: 113, verseNumber: 3, textUthmani: 'وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ', textSimple: 'ومن شر غاسق إذا وقب', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 16, surahId: 113, verseNumber: 4, textUthmani: 'وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', textSimple: 'ومن شر النفاثات في العقد', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 17, surahId: 113, verseNumber: 5, textUthmani: 'وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', textSimple: 'ومن شر حاسد إذا حسد', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },

  // Surah An-Nas (114)
  { id: 18, surahId: 114, verseNumber: 1, textUthmani: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', textSimple: 'قل أعوذ برب الناس', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 19, surahId: 114, verseNumber: 2, textUthmani: 'مَلِكِ النَّاسِ', textSimple: 'ملك الناس', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 20, surahId: 114, verseNumber: 3, textUthmani: 'إِلَٰهِ النَّاسِ', textSimple: 'إله الناس', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 21, surahId: 114, verseNumber: 4, textUthmani: 'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', textSimple: 'من شر الوسواس الخناس', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 22, surahId: 114, verseNumber: 5, textUthmani: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', textSimple: 'الذي يوسوس في صدور الناس', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 23, surahId: 114, verseNumber: 6, textUthmani: 'مِنَ الْجِنَّةِ وَالنَّاسِ', textSimple: 'من الجنة والناس', pageNumber: 604, juzNumber: 30, hizbQuarter: 240, sajda: false },

  // Surah Al-Asr (103)
  { id: 24, surahId: 103, verseNumber: 1, textUthmani: 'وَالْعَصْرِ', textSimple: 'والعصر', pageNumber: 601, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 25, surahId: 103, verseNumber: 2, textUthmani: 'إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ', textSimple: 'إن الإنسان لفي خسر', pageNumber: 601, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 26, surahId: 103, verseNumber: 3, textUthmani: 'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ', textSimple: 'إلا الذين آمنوا وعملوا الصالحات وتواصوا بالحق وتواصوا بالصبر', pageNumber: 601, juzNumber: 30, hizbQuarter: 240, sajda: false },

  // Surah Al-Kawthar (108)
  { id: 27, surahId: 108, verseNumber: 1, textUthmani: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ', textSimple: 'إنا أعطيناك الكوثر', pageNumber: 602, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 28, surahId: 108, verseNumber: 2, textUthmani: 'فَصَلِّ لِرَبِّكَ وَانْحَرْ', textSimple: 'فصل لربك وانحر', pageNumber: 602, juzNumber: 30, hizbQuarter: 240, sajda: false },
  { id: 29, surahId: 108, verseNumber: 3, textUthmani: 'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ', textSimple: 'إن شانئك هو الأبتر', pageNumber: 602, juzNumber: 30, hizbQuarter: 240, sajda: false },

  // Surah Al-Mulk opening (67)
  { id: 30, surahId: 67, verseNumber: 1, textUthmani: 'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', textSimple: 'تبارك الذي بيده الملك وهو على كل شيء قدير', pageNumber: 562, juzNumber: 29, hizbQuarter: 225, sajda: false },
  { id: 31, surahId: 67, verseNumber: 2, textUthmani: 'الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ', textSimple: 'الذي خلق الموت والحياة ليبلوكم أيكم أحسن عملا وهو العزيز الغفور', pageNumber: 562, juzNumber: 29, hizbQuarter: 225, sajda: false }
];

export const tafseerSeed: Tafseer[] = [
  {
    surahId: 1,
    verseNumber: 1,
    tafseerMuyassar: 'أبدأ قراءتي مستعينا باسم الله، مستحضرا كل أسمائه الحسنى، المتصف بالرحمة الواسعة العظيمة التي وسعت كل شيء.',
    tafseerSaadi: 'أي: أبتدئ بكل اسم لله تعالى، لأن لفظ (اسم) مفرد مضاف، فيعُم جميع الأسماء الحسنى، (الله) هو المألوه المعبود، المستحق لإفراده بالعبادة، (الرحمن الرحيم) اسمان دالان على أنه تعالى ذو الرحمة الواسعة العظيمة التي وسعت كل شيء.'
  },
  {
    surahId: 1,
    verseNumber: 2,
    tafseerMuyassar: 'الثناء الكامل المطلق لله تعالى المتفرد بربوبية الخلائق كلهم، المربي لهم بإنعامه وإحسانه.',
    tafseerSaadi: '(الحمد لله) هو الثناء على الله بصفات كماله، وبأفعاله الدائرة بين الفضل والعدل، فله الحمد الكامل بجميع الوجوه، (رب العالمين) الرب: هو المربي كافة العالمين بخلقه إياهم، وإعداده لهم الآلات، وإنعامه عليهم بالنعم العظيمة.'
  },
  {
    surahId: 2,
    verseNumber: 255,
    tafseerMuyassar: 'الله الذي لا يستحق الألوهية والعبادة أحد سواه، الحي بذاته الذي لا يموت، القيوم القائم بنفسه والمقيم لغيره، لا يعتريه نعاس ولا نوم.',
    tafseerSaadi: 'هذه الآية الكريمة أعظم آيات القرآن وأفضلها وأجلها، وذلك لما اشتملت عليه من الأمور العظيمة والصفات الكريمة، ففيها توحيد الإلهية والربوبية والأسماء والصفات، وإحاطة ملكه وعلمه وقدرته وعظمته وسعة كرسيه.'
  },
  {
    surahId: 112,
    verseNumber: 1,
    tafseerMuyassar: 'قل أيها الرسول: الله هو المتفرد بالألوهية والربوبية والأسماء والصفات، لا شريك له.',
    tafseerSaadi: 'أي: قل قولاً جازماً به، معتقداً له، عارفاً بمعناه، (هو الله أحد) أي: قد انحصرت فيه الأحدية، فهو الأحد المنفرد بالكمال، الذي له الأسماء الحسنى، والصفات الكاملة العليا.'
  },
  {
    surahId: 112,
    verseNumber: 2,
    tafseerMuyassar: 'الله الذي يصمد إليه الخلائق ويفزعون إليه في قضاء حوائجهم ومسائلهم، لكمال صفاته وغناه عن خلقه.',
    tafseerSaadi: 'أي: المقصود في جميع الحوائج، فأهل العالم العلوي والسفلي مفتقرون إليه غاية الافتقار، يسألونه حوائجهم، ويرغبون إليه في مهماتهم، لأنه الكامل في أوصافه، العليم الذي كمل في علمه، الحليم الذي كمل في حلمه.'
  }
];
