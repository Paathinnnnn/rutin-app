export type DateLocale = 'id' | 'en' | 'ms' | 'zh' | 'ja' | 'ko' | 'es' | 'fr';

export interface CalendarCell {
  date: Date;
  isoDate: string;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export const INDONESIAN_DAYS_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;

const MONTHS_BY_LOCALE: Record<DateLocale, readonly string[]> = {
  id: INDONESIAN_MONTHS,
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  ms: [
    'Januari',
    'Februari',
    'Mac',
    'April',
    'Mei',
    'Jun',
    'Julai',
    'Ogos',
    'September',
    'Oktober',
    'November',
    'Disember',
  ],
  zh: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
  ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  ko: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
  es: [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
  ],
  fr: [
    'Janvier',
    'Février',
    'Mars',
    'Avril',
    'Mai',
    'Juin',
    'Juillet',
    'Août',
    'Septembre',
    'Octobre',
    'Novembre',
    'Décembre',
  ],
};

const DAYS_SHORT_BY_LOCALE: Record<DateLocale, readonly string[]> = {
  id: INDONESIAN_DAYS_SHORT,
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  ms: ['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'],
  zh: ['一', '二', '三', '四', '五', '六', '日'],
  ja: ['月', '火', '水', '木', '金', '土', '日'],
  ko: ['월', '화', '수', '목', '금', '토', '일'],
  es: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  fr: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
};

const DAYS_LONG_BY_LOCALE: Record<DateLocale, readonly string[]> = {
  id: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ms: ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'],
  zh: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
  ja: ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'],
  ko: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
  es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  fr: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
};

export function getShortWeekdays(locale: DateLocale = 'id'): readonly string[] {
  return DAYS_SHORT_BY_LOCALE[locale] ?? DAYS_SHORT_BY_LOCALE.id;
}

export function getLongWeekday(dayIndex: number, locale: DateLocale = 'id'): string {
  const list = DAYS_LONG_BY_LOCALE[locale] ?? DAYS_LONG_BY_LOCALE.id;
  return list[dayIndex] ?? list[0];
}

export function getGreeting(hour: number, locale: DateLocale = 'id'): string {
  if (locale === 'en') {
    if (hour >= 4 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 18) return 'Good afternoon';
    return 'Good evening';
  }
  if (locale === 'ms') {
    if (hour >= 4 && hour < 11) return 'Selamat pagi';
    if (hour >= 11 && hour < 15) return 'Selamat tengah hari';
    if (hour >= 15 && hour < 19) return 'Selamat petang';
    return 'Selamat malam';
  }
  if (locale === 'zh') {
    if (hour >= 4 && hour < 11) return '早上好';
    if (hour >= 11 && hour < 14) return '中午好';
    if (hour >= 14 && hour < 18) return '下午好';
    return '晚上好';
  }
  if (locale === 'ja') {
    if (hour >= 4 && hour < 11) return 'おはようございます';
    if (hour >= 11 && hour < 18) return 'こんにちは';
    return 'こんばんは';
  }
  if (locale === 'ko') {
    if (hour >= 4 && hour < 12) return '좋은 아침이에요';
    if (hour >= 12 && hour < 18) return '좋은 오후예요';
    return '좋은 저녁이에요';
  }
  if (locale === 'es') {
    if (hour >= 4 && hour < 12) return 'Buenos días';
    if (hour >= 12 && hour < 20) return 'Buenas tardes';
    return 'Buenas noches';
  }
  if (locale === 'fr') {
    if (hour >= 4 && hour < 18) return 'Bonjour';
    return 'Bonsoir';
  }
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export type TimePeriod = 'morning' | 'afternoon' | 'evening' | 'night';

export function getTimePeriod(hour: number): TimePeriod {
  if (hour >= 4 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 15) return 'afternoon';
  if (hour >= 15 && hour < 18) return 'evening';
  return 'night';
}

export function formatTimeClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatLocalizedDate(date: Date, locale: DateLocale = 'id'): string {
  const dayName = (DAYS_LONG_BY_LOCALE[locale] ?? DAYS_LONG_BY_LOCALE.id)[date.getDay()];
  const dayNum = date.getDate();
  const monthName = (MONTHS_BY_LOCALE[locale] ?? MONTHS_BY_LOCALE.id)[date.getMonth()];
  const year = date.getFullYear();

  if (locale === 'zh' || locale === 'ja') {
    return `${year}年${date.getMonth() + 1}月${dayNum}日 ${dayName}`;
  }
  if (locale === 'ko') {
    return `${year}년 ${date.getMonth() + 1}월 ${dayNum}일 ${dayName}`;
  }
  if (locale === 'en') {
    return `${dayName}, ${monthName} ${dayNum}, ${year}`;
  }
  if (locale === 'es') {
    return `${dayName}, ${dayNum} de ${monthName} de ${year}`;
  }
  return `${dayName}, ${dayNum} ${monthName} ${year}`;
}

export function formatIndonesianDate(date: Date): string {
  return formatLocalizedDate(date, 'id');
}

export function toISODateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatMonthYear(year: number, monthIndex: number, locale: DateLocale = 'id'): string {
  if (locale === 'zh' || locale === 'ja') {
    return `${year}年 ${monthIndex + 1}月`;
  }
  if (locale === 'ko') {
    return `${year}년 ${monthIndex + 1}월`;
  }
  const list = MONTHS_BY_LOCALE[locale] ?? MONTHS_BY_LOCALE.id;
  return `${list[monthIndex]} ${year}`;
}

/**
 * Generates a 6-row (42-cell) Monday-first monthly calendar matrix.
 */
export function buildMonthMatrix(
  year: number,
  monthIndex: number,
  today: Date = new Date()
): CalendarCell[] {
  const todayIso = toISODateLocal(today);
  const firstOfMonth = new Date(year, monthIndex, 1);
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const cells: CalendarCell[] = [];

  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(year, monthIndex, 1 - startOffset + i);
    const isoDate = toISODateLocal(cellDate);
    cells.push({
      date: cellDate,
      isoDate,
      day: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex && cellDate.getFullYear() === year,
      isToday: isoDate === todayIso,
    });
  }

  return cells;
}

export function getBcp47Locale(locale: DateLocale): string {
  const map: Record<DateLocale, string> = {
    id: 'id-ID',
    en: 'en-US',
    ms: 'ms-MY',
    zh: 'zh-CN',
    ja: 'ja-JP',
    ko: 'ko-KR',
    es: 'es-ES',
    fr: 'fr-FR',
  };
  return map[locale] ?? 'id-ID';
}
