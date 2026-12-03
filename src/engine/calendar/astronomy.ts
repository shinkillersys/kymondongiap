export interface LocationOption {
  id: string;
  name: string;
  longitude: number;
  tzOffset: number;
}

export const VIETNAM_LOCATIONS: readonly LocationOption[] = [
  { id: 'hanoi', name: 'Hà Nội', longitude: 105.8542, tzOffset: 7 },
  { id: 'hcm', name: 'TP. Hồ Chí Minh', longitude: 106.6297, tzOffset: 7 },
  { id: 'danang', name: 'Đà Nẵng', longitude: 108.2208, tzOffset: 7 },
  { id: 'haiphong', name: 'Hải Phòng', longitude: 106.6881, tzOffset: 7 },
  { id: 'hue', name: 'Huế', longitude: 107.5909, tzOffset: 7 },
  { id: 'cantho', name: 'Cần Thơ', longitude: 105.7851, tzOffset: 7 },
  { id: 'nhatrang', name: 'Nha Trang', longitude: 109.1967, tzOffset: 7 },
  { id: 'vinh', name: 'Vinh', longitude: 105.6922, tzOffset: 7 },
  { id: 'dalat', name: 'Đà Lạt', longitude: 108.4583, tzOffset: 7 },
];

export interface SolarTermDef {
  index: number;
  name: string;
  longitude: number;
  isJie: boolean; // Tiết khí (chuyển tháng) vs Trung khí
}

/** 24 Solar Terms ordered from Tiểu Hàn (285°) or Xuân Phân (0°). Here index 0 = Tiểu Hàn (285°) for clean calendar year order. */
export const SOLAR_TERMS_24: readonly SolarTermDef[] = [
  { index: 0, name: 'Tiểu Hàn', longitude: 285, isJie: true },
  { index: 1, name: 'Đại Hàn', longitude: 300, isJie: false },
  { index: 2, name: 'Lập Xuân', longitude: 315, isJie: true },
  { index: 3, name: 'Vũ Thủy', longitude: 330, isJie: false },
  { index: 4, name: 'Kinh Trập', longitude: 345, isJie: true },
  { index: 5, name: 'Xuân Phân', longitude: 0, isJie: false },
  { index: 6, name: 'Thanh Minh', longitude: 15, isJie: true },
  { index: 7, name: 'Cốc Vũ', longitude: 30, isJie: false },
  { index: 8, name: 'Lập Hạ', longitude: 45, isJie: true },
  { index: 9, name: 'Tiểu Mãn', longitude: 60, isJie: false },
  { index: 10, name: 'Mang Chủng', longitude: 75, isJie: true },
  { index: 11, name: 'Hạ Chí', longitude: 90, isJie: false },
  { index: 12, name: 'Tiểu Thử', longitude: 105, isJie: true },
  { index: 13, name: 'Đại Thử', longitude: 120, isJie: false },
  { index: 14, name: 'Lập Thu', longitude: 135, isJie: true },
  { index: 15, name: 'Xử Thử', longitude: 150, isJie: false },
  { index: 16, name: 'Bạch Lộ', longitude: 165, isJie: true },
  { index: 17, name: 'Thu Phân', longitude: 180, isJie: false },
  { index: 18, name: 'Hàn Lộ', longitude: 195, isJie: true },
  { index: 19, name: 'Sương Giáng', longitude: 210, isJie: false },
  { index: 20, name: 'Lập Đông', longitude: 225, isJie: true },
  { index: 21, name: 'Tiểu Tuyết', longitude: 240, isJie: false },
  { index: 22, name: 'Đại Tuyết', longitude: 255, isJie: true },
  { index: 23, name: 'Đông Chí', longitude: 270, isJie: false },
];

const RAD = Math.PI / 180;

function normalizeDeg(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

/** Integer Julian Day Number for Gregorian calendar date (0h UT noon convention for day pillar) */
export function calendarDateToJdn(day: number, month: number, year: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/** Convert local wall-clock components in tzOffset (e.g., +7) to UTC Julian Day */
export function localPartsToJdUT(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  tzOffset = 7
): number {
  const utcMs = Date.UTC(year, month - 1, day, hour, minute, second) - tzOffset * 3600_000;
  return utcMs / 86400_000 + 2440587.5;
}

export function jdUTToLocalParts(
  jdUT: number,
  tzOffset = 7
): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  const utcMs = (jdUT - 2440587.5) * 86400_000;
  const local = new Date(utcMs + tzOffset * 3600_000);
  return {
    year: local.getUTCFullYear(),
    month: local.getUTCMonth() + 1,
    day: local.getUTCDate(),
    hour: local.getUTCHours(),
    minute: local.getUTCMinutes(),
    second: local.getUTCSeconds(),
  };
}

/** Approximate Delta-T in days for years 1900..2100 */
function deltaTDays(jdUT: number): number {
  const year = 2000 + (jdUT - 2451545.0) / 365.25;
  const t = year - 2000;
  const sec = 62.92 + 0.32217 * t + 0.005589 * t * t;
  return sec / 86400;
}

/** Apparent Solar Ecliptic Longitude in degrees [0, 360), Jean Meeus Ch. 25 */
export function sunApparentLongitude(jdUT: number): number {
  const jdTT = jdUT + deltaTDays(jdUT);
  const T = (jdTT - 2451545.0) / 36525.0;
  const T2 = T * T;

  const L0 = normalizeDeg(280.46646 + 36000.76983 * T + 0.0003032 * T2);
  const M = normalizeDeg(357.52911 + 35999.05029 * T - 0.0001537 * T2);
  const Mrad = M * RAD;

  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T2) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);

  const trueLong = L0 + C;
  const omega = (125.04 - 1934.136 * T) * RAD;
  const apparent = trueLong - 0.00569 - 0.00478 * Math.sin(omega);
  return normalizeDeg(apparent);
}

/** Shortest signed angular difference target - current in (-180, 180] */
function signedAngleDiff(targetDeg: number, currentDeg: number): number {
  let d = normalizeDeg(targetDeg - currentDeg);
  if (d > 180) d -= 360;
  return d;
}

/**
 * Exact UT Julian Day when Sun reaches `targetLongitudeDeg` near `year`
 * (where `termIndex` 0..23 maps to Tiểu Hàn..Đông Chí within that Gregorian year).
 */
export function getSolarTermJdUT(year: number, termIndex: number): number {
  const def = SOLAR_TERMS_24[((termIndex % 24) + 24) % 24];
  // Rough day-of-year estimate: Tiểu Hàn ~ Jan 5, step ~ 15.218 days
  const approxDayOffset = 5 + def.index * 15.2184;
  let jd = localPartsToJdUT(year, 1, 1, 12, 0, 0, 0) + approxDayOffset;

  // Newton / secant refinement (converges to < 0.1s in 4 iterations)
  for (let i = 0; i < 6; i++) {
    const lon = sunApparentLongitude(jd);
    const diff = signedAngleDiff(def.longitude, lon);
    // Sun moves ~0.985647 deg/day
    jd += diff / 0.98564736;
    if (Math.abs(diff) < 1e-6) break;
  }
  return jd;
}

export interface SolarTermSpan {
  current: {
    name: string;
    index: number;
    longitude: number;
    jdUT: number;
    local: { year: number; month: number; day: number; hour: number; minute: number; second: number };
  };
  next: {
    name: string;
    index: number;
    longitude: number;
    jdUT: number;
    local: { year: number; month: number; day: number; hour: number; minute: number; second: number };
  };
  isYangDun: boolean;
}

/** Find current and next solar term for any UT Julian Day, plus Yang/Yin Dun status */
export function getSolarTermSpan(jdUT: number, tzOffset = 7): SolarTermSpan {
  const approxLocal = jdUTToLocalParts(jdUT, tzOffset);
  const y = approxLocal.year;

  const candidates: Array<{ def: SolarTermDef; jdUT: number }> = [];
  for (const yr of [y - 1, y, y + 1]) {
    for (const def of SOLAR_TERMS_24) {
      candidates.push({ def, jdUT: getSolarTermJdUT(yr, def.index) });
    }
  }
  candidates.sort((a, b) => a.jdUT - b.jdUT);

  let curIdx = 0;
  for (let i = 0; i < candidates.length; i++) {
    if (candidates[i].jdUT <= jdUT) {
      curIdx = i;
    } else {
      break;
    }
  }
  const cur = candidates[curIdx];
  const nxt = candidates[Math.min(curIdx + 1, candidates.length - 1)];

  // Dương Độn: từ Đông Chí (index 23, 270°) đến trước Hạ Chí (index 11, 90°)
  // Nghĩa là các tiết có index: 23, 0, 1, ..., 10 thuộc Dương Độn; 11..22 thuộc Âm Độn.
  const isYangDun = cur.def.index === 23 || cur.def.index < 11;

  return {
    current: {
      name: cur.def.name,
      index: cur.def.index,
      longitude: cur.def.longitude,
      jdUT: cur.jdUT,
      local: jdUTToLocalParts(cur.jdUT, tzOffset),
    },
    next: {
      name: nxt.def.name,
      index: nxt.def.index,
      longitude: nxt.def.longitude,
      jdUT: nxt.jdUT,
      local: jdUTToLocalParts(nxt.jdUT, tzOffset),
    },
    isYangDun,
  };
}

/** Equation of Time in minutes (Jean Meeus Ch. 28) */
export function equationOfTimeMinutes(jdUT: number): number {
  const T = (jdUT - 2451545.0) / 36525.0;
  const eps = (23.439291 - 0.0130042 * T) * RAD;
  const L0 = normalizeDeg(280.46646 + 36000.76983 * T + 0.0003032 * T * T) * RAD;
  const e = 0.016708634 - 0.000042037 * T;
  const M = normalizeDeg(357.52911 + 35999.05029 * T - 0.0001537 * T * T) * RAD;
  const y = Math.pow(Math.tan(eps / 2), 2);

  const E =
    y * Math.sin(2 * L0) -
    2 * e * Math.sin(M) +
    4 * e * y * Math.sin(M) * Math.cos(2 * L0) -
    0.5 * y * y * Math.sin(4 * L0) -
    1.25 * e * e * Math.sin(2 * M);

  return (E * 180) / Math.PI * 4;
}

export interface LocalDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second?: number;
}

export interface TrueSolarTimeResult {
  adjusted: Required<LocalDateTime>;
  longitudeOffsetMinutes: number;
  eotMinutes: number;
  totalOffsetMinutes: number;
}

export function calculateTrueSolarTime(
  dt: LocalDateTime,
  longitude: number,
  tzOffset = 7
): TrueSolarTimeResult {
  const sec = dt.second ?? 0;
  const jdUT = localPartsToJdUT(dt.year, dt.month, dt.day, dt.hour, dt.minute, sec, tzOffset);
  const longitudeOffsetMinutes = 4 * (longitude - tzOffset * 15);
  const eotMinutes = equationOfTimeMinutes(jdUT);
  const totalOffsetMinutes = longitudeOffsetMinutes + eotMinutes;
  const adjJd = jdUT + totalOffsetMinutes / 1440;
  const adjusted = jdUTToLocalParts(adjJd, tzOffset);
  return {
    adjusted,
    longitudeOffsetMinutes,
    eotMinutes,
    totalOffsetMinutes,
  };
}

/** Sun apparent longitude based New Moon JD UT (Jean Meeus Ch. 49) */
export function newMoonJdUT(k: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = Math.PI / 180;
  let Jd1 =
    2415020.75933 +
    29.53058868 * k +
    0.0001178 * T2 -
    0.000000155 * T3 +
    0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 =
    (0.1734 - 0.000393 * T) * Math.sin(M * dr) +
    0.0021 * Math.sin(2 * dr * M) -
    0.4068 * Math.sin(Mpr * dr) +
    0.0161 * Math.sin(dr * 2 * Mpr) -
    0.0004 * Math.sin(dr * 3 * Mpr) +
    0.0104 * Math.sin(dr * 2 * F) -
    0.0051 * Math.sin(dr * (M + Mpr)) -
    0.0074 * Math.sin(dr * (M - Mpr)) +
    0.0004 * Math.sin(dr * (2 * F + M)) -
    0.0004 * Math.sin(dr * (2 * F - M)) -
    0.0006 * Math.sin(dr * (2 * F + Mpr)) +
    0.001 * Math.sin(dr * (2 * F - Mpr)) +
    0.0005 * Math.sin(dr * (M + 2 * Mpr));
  let deltaT: number;
  if (T < -11) {
    deltaT = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
  } else {
    deltaT = -0.000278 + 0.000265 * T + 0.000262 * T2;
  }
  return Jd1 + C1 - deltaT;
}
