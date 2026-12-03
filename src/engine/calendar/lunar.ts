import {
  BRANCH_NUMBER,
  EARTHLY_BRANCHES,
  EarthlyBranch,
  HEAVENLY_STEMS,
  HeavenlyStem,
} from '../qimen/constants';
import {
  calendarDateToJdn,
  getSolarTermJdUT,
  getSolarTermSpan,
  localPartsToJdUT,
  newMoonJdUT,
  SolarTermSpan,
  sunApparentLongitude,
} from './astronomy';

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  isLeapMonth: boolean;
}

export interface Pillar {
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  name: string;
}

export interface FourPillars {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar;
}

export interface CalendarInfo {
  lunar: LunarDate;
  pillars: FourPillars;
  solarTerm: SolarTermSpan;
  yearBranchNum: number;
  hourBranchNum: number;
}

function getNewMoonDay(k: number, tzOffset: number): number {
  return Math.floor(newMoonJdUT(k) + 0.5 + tzOffset / 24);
}

function getSunLongitudeSector(dayNumber: number, tzOffset: number): number {
  const jdUT = dayNumber - 0.5 - tzOffset / 24;
  return Math.floor(sunApparentLongitude(jdUT) / 30);
}

function getLunarMonth11(year: number, tzOffset: number): number {
  const off = calendarDateToJdn(31, 12, year) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, tzOffset);
  const sunLong = getSunLongitudeSector(nm, tzOffset);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, tzOffset);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, tzOffset: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitudeSector(getNewMoonDay(k + i, tzOffset), tzOffset);
  do {
    last = arc;
    i++;
    arc = getSunLongitudeSector(getNewMoonDay(k + i, tzOffset), tzOffset);
  } while (arc !== last && i < 14);
  return i - 1;
}

/**
 * Convert Gregorian date (year, month 1..12, day 1..31) to Vietnamese Lunar Date (Hồ Ngọc Đức algorithm).
 */
export function solarToLunar(year: number, month: number, day: number, tzOffset = 7): LunarDate {
  const dayNumber = calendarDateToJdn(day, month, year);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, tzOffset);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, tzOffset);
  }
  let a11 = getLunarMonth11(year, tzOffset);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = year;
    a11 = getLunarMonth11(year - 1, tzOffset);
  } else {
    lunarYear = year + 1;
    b11 = getLunarMonth11(year + 1, tzOffset);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let isLeapMonth = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, tzOffset);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        isLeapMonth = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth -= 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }
  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    isLeapMonth,
  };
}

export function getYearCanChi(year: number): Pillar {
  const stem = HEAVENLY_STEMS[((year + 6) % 10 + 10) % 10];
  const branch = EARTHLY_BRANCHES[((year + 8) % 12 + 12) % 12];
  return { stem, branch, name: `${stem} ${branch}` };
}

export interface FourPillarsOptions {
  tzOffset?: number;
  /** True (default for Qimen): 23:00–23:59 advances Day Pillar to next day (Early/Late Tý merged). False: keeps same Day Pillar for Dạ Tý. */
  rollDayAt23?: boolean;
}

export function getCalendarInfo(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0,
  options: FourPillarsOptions = {}
): CalendarInfo {
  const tzOffset = options.tzOffset ?? 7;
  const rollDayAt23 = options.rollDayAt23 ?? true;

  const jdUT = localPartsToJdUT(year, month, day, hour, minute, second, tzOffset);
  const solarTerm = getSolarTermSpan(jdUT, tzOffset);

  // Lunar date (uses civil day; if hour >= 23 and rollDayAt23, some schools advance lunar day, others keep civil day.
  // In Vương Phượng Lân book, civil calendar date is used for solarToLunar.)
  const lunar = solarToLunar(year, month, day, tzOffset);

  // Year Pillar changes at exact Lập Xuân (term index 2)
  const lichunJd = getSolarTermJdUT(year, 2);
  const pillarYearNum = jdUT < lichunJd ? year - 1 : year;
  const yearPillar = getYearCanChi(pillarYearNum);

  // Month Pillar: Ngũ Hổ Độn based on Solar Term index
  const jieMonthOffset = Math.floor(((solarTerm.current.index - 2 + 24) % 24) / 2); // 0 = Dần .. 11 = Sửu
  const yearStemIdx = HEAVENLY_STEMS.indexOf(yearPillar.stem);
  const firstMonthStemIdx = ((yearStemIdx % 5) * 2 + 2) % 10;
  const monthStem = HEAVENLY_STEMS[(firstMonthStemIdx + jieMonthOffset) % 10];
  const monthBranch = EARTHLY_BRANCHES[(2 + jieMonthOffset) % 12];
  const monthPillar: Pillar = {
    stem: monthStem,
    branch: monthBranch,
    name: `${monthStem} ${monthBranch}`,
  };

  // Day Pillar
  const baseJdn = calendarDateToJdn(day, month, year);
  const effectiveJdn = hour >= 23 && rollDayAt23 ? baseJdn + 1 : baseJdn;
  const dayStemIdx = ((effectiveJdn + 9) % 10 + 10) % 10;
  const dayBranchIdx = ((effectiveJdn + 1) % 12 + 12) % 12;
  const dayPillar: Pillar = {
    stem: HEAVENLY_STEMS[dayStemIdx],
    branch: EARTHLY_BRANCHES[dayBranchIdx],
    name: `${HEAVENLY_STEMS[dayStemIdx]} ${EARTHLY_BRANCHES[dayBranchIdx]}`,
  };

  // Hour Pillar (Ngũ Thử Độn)
  const hourBranchIdx = Math.floor(((hour + 1) % 24) / 2); // 0 = Tý .. 11 = Hợi
  const hourStemBaseDayIdx =
    hour >= 23 && !rollDayAt23 ? ((baseJdn + 1 + 9) % 10 + 10) % 10 : dayStemIdx;
  const ziHourStemIdx = (hourStemBaseDayIdx % 5) * 2;
  const hourStem = HEAVENLY_STEMS[(ziHourStemIdx + hourBranchIdx) % 10];
  const hourBranch = EARTHLY_BRANCHES[hourBranchIdx];
  const hourPillar: Pillar = {
    stem: hourStem,
    branch: hourBranch,
    name: `${hourStem} ${hourBranch}`,
  };

  return {
    lunar,
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    solarTerm,
    yearBranchNum: BRANCH_NUMBER[yearPillar.branch],
    hourBranchNum: BRANCH_NUMBER[hourPillar.branch],
  };
}
