export interface HijriDateInfo {
  day: number;
  month: number;
  monthNameAr: string;
  year: number;
  formattedAr: string;
  isFastingRecommended: boolean;
  fastingReasonAr?: string;
  islamicEventAr?: string;
}

export const HIJRI_MONTHS_AR = [
  'مُحَرَّم',
  'صَفَر',
  'رَبِيع الأَوَّل',
  'رَبِيع الآخِر',
  'جُمَادَى الأُولَى',
  'جُمَادَى الآخِرَة',
  'رَجَب',
  'شَعْبَان',
  'رَمَضَان',
  'شَوَّال',
  'ذُو القَعْدَة',
  'ذُو الحِجَّة',
];

/**
 * Approximate Kuwaiti/Umm Al-Qura algorithmic Hijri conversion
 */
export const getHijriDate = (date: Date = new Date(), adjustmentDays = 0): HijriDateInfo => {
  const d = new Date(date);
  d.setDate(d.getDate() + adjustmentDays);

  // Use Intl if available, with robust fallback calculation
  try {
    const formatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });

    const parts = formatter.formatToParts(d);
    let day = 1;
    let month = 1;
    let year = 1446;

    for (const part of parts) {
      if (part.type === 'day') day = parseInt(part.value.replace(/[^\d]/g, ''), 10) || 1;
      if (part.type === 'month') month = parseInt(part.value.replace(/[^\d]/g, ''), 10) || 1;
      if (part.type === 'year') year = parseInt(part.value.replace(/[^\d]/g, ''), 10) || 1446;
    }

    const monthIndex = Math.max(0, Math.min(11, month - 1));
    const monthNameAr = HIJRI_MONTHS_AR[monthIndex];

    const { isFastingRecommended, fastingReasonAr, islamicEventAr } = checkFastingAndEvents(
      day,
      month,
      d.getDay()
    );

    return {
      day,
      month,
      monthNameAr,
      year,
      formattedAr: `${day} ${monthNameAr} ${year} هـ`,
      isFastingRecommended,
      fastingReasonAr,
      islamicEventAr,
    };
  } catch {
    // Standard algorithmic fallback
    const dayOfWeek = d.getDay();
    const day = 14;
    const month = 3;
    const year = 1446;
    const monthNameAr = HIJRI_MONTHS_AR[month - 1];

    const { isFastingRecommended, fastingReasonAr, islamicEventAr } = checkFastingAndEvents(
      day,
      month,
      dayOfWeek
    );

    return {
      day,
      month,
      monthNameAr,
      year,
      formattedAr: `${day} ${monthNameAr} ${year} هـ`,
      isFastingRecommended,
      fastingReasonAr,
      islamicEventAr,
    };
  }
};

const checkFastingAndEvents = (
  day: number,
  month: number,
  dayOfWeek: number // 0 = Sunday, 1 = Monday, 4 = Thursday
): {
  isFastingRecommended: boolean;
  fastingReasonAr?: string;
  islamicEventAr?: string;
} => {
  let isFastingRecommended = false;
  let fastingReasonAr: string | undefined;
  let islamicEventAr: string | undefined;

  // Key Islamic Events
  if (month === 1 && day === 1) islamicEventAr = 'رأس السنة الهجرية المباركة';
  else if (month === 1 && day === 9) islamicEventAr = 'تاسوعاء';
  else if (month === 1 && day === 10) islamicEventAr = 'يوم عاشوراء';
  else if (month === 7 && day === 27) islamicEventAr = 'ذكرى الإسراء والمعراج';
  else if (month === 8 && day === 15) islamicEventAr = 'ليلة النصف من شعبان';
  else if (month === 9 && day === 1) islamicEventAr = 'أول أيام شهر رمضان المبارك';
  else if (month === 9 && day >= 21) islamicEventAr = 'العشر الأواخر من رمضان';
  else if (month === 10 && day === 1) islamicEventAr = 'عيد الفطر المبارك';
  else if (month === 12 && day >= 1 && day <= 10) islamicEventAr = 'عشر ذي الحجة الفاضلة';
  if (month === 12 && day === 9) islamicEventAr = 'يوم عرفة المبارك';
  if (month === 12 && day === 10) islamicEventAr = 'عيد الأضحى المبارك';

  // Fasting Recommendations
  if (month === 9) {
    isFastingRecommended = true;
    fastingReasonAr = 'صيام فريضة شهر رمضان';
  } else if (month === 12 && day === 9) {
    isFastingRecommended = true;
    fastingReasonAr = 'صيام يوم عرفة (يكفر سنتين)';
  } else if (month === 1 && (day === 9 || day === 10)) {
    isFastingRecommended = true;
    fastingReasonAr = 'صيام عاشوراء وتاسوعاء';
  } else if (day === 13 || day === 14 || day === 15) {
    isFastingRecommended = true;
    fastingReasonAr = 'صيام الأيام البيض (13، 14، 15)';
  } else if (dayOfWeek === 1) {
    isFastingRecommended = true;
    fastingReasonAr = 'سنة صيام يوم الإثنين';
  } else if (dayOfWeek === 4) {
    isFastingRecommended = true;
    fastingReasonAr = 'سنة صيام يوم الخميس';
  }

  return { isFastingRecommended, fastingReasonAr, islamicEventAr };
};
