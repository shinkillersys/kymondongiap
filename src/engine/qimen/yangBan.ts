import { SolarTermSpan } from '../calendar/astronomy';
import { calendarDateToJdn } from '../calendar/astronomy';
import { FourPillars } from '../calendar/lunar';
import {
  CLOCKWISE_DOORS,
  CLOCKWISE_RING,
  DEITY_SEQUENCE,
  DoorName,
  DunType,
  EARTHLY_BRANCHES,
  FLYING_ORDER,
  FLYING_STARS,
  HEAVENLY_STEMS,
  OuterPalaceNumber,
  PALACE_META,
  PalaceNumber,
  PanStyle,
  QIMEN_STEM_SEQUENCE,
  QimenStem,
  StarName,
  DeityName,
} from './constants';

/**
 * Bảng Cục số 24 Tiết Khí (Dương Độn / Âm Độn — Thượng / Trung / Hạ Nguyên)
 * Dùng cho Sách Bổ Pháp và Trí Nhuận Pháp (tham chiếu tuvivietnam.vn & thayungkhiem.vn)
 */
const TERM_JU_TABLE: Record<number, { isYang: boolean; yuans: [number, number, number] }> = {
  // Dương Độn (Đông Chí 23 -> Mang Chủng 10)
  23: { isYang: true, yuans: [1, 7, 4] }, // Đông Chí
  0: { isYang: true, yuans: [2, 8, 5] }, // Tiểu Hàn
  1: { isYang: true, yuans: [3, 9, 6] }, // Đại Hàn
  2: { isYang: true, yuans: [8, 5, 2] }, // Lập Xuân
  3: { isYang: true, yuans: [9, 6, 3] }, // Vũ Thủy
  4: { isYang: true, yuans: [1, 7, 4] }, // Kinh Trập
  5: { isYang: true, yuans: [3, 9, 6] }, // Xuân Phân
  6: { isYang: true, yuans: [4, 1, 7] }, // Thanh Minh
  7: { isYang: true, yuans: [5, 2, 8] }, // Cốc Vũ
  8: { isYang: true, yuans: [4, 1, 7] }, // Lập Hạ
  9: { isYang: true, yuans: [5, 2, 8] }, // Tiểu Mãn
  10: { isYang: true, yuans: [6, 3, 9] }, // Mang Chủng
  // Âm Độn (Hạ Chí 11 -> Đại Tuyết 22)
  11: { isYang: false, yuans: [9, 3, 6] }, // Hạ Chí
  12: { isYang: false, yuans: [8, 2, 5] }, // Tiểu Thử
  13: { isYang: false, yuans: [7, 1, 4] }, // Đại Thử
  14: { isYang: false, yuans: [2, 5, 8] }, // Lập Thu
  15: { isYang: false, yuans: [1, 4, 7] }, // Xử Thử
  16: { isYang: false, yuans: [9, 3, 6] }, // Bạch Lộ
  17: { isYang: false, yuans: [7, 1, 4] }, // Thu Phân
  18: { isYang: false, yuans: [6, 9, 3] }, // Hàn Lộ
  19: { isYang: false, yuans: [5, 8, 2] }, // Sương Giáng
  20: { isYang: false, yuans: [6, 9, 3] }, // Lập Đông
  21: { isYang: false, yuans: [5, 8, 2] }, // Tiểu Tuyết
  22: { isYang: false, yuans: [4, 7, 1] }, // Đại Tuyết
};

const YUAN_NAMES = ['Thượng Nguyên', 'Trung Nguyên', 'Hạ Nguyên'] as const;

/** Determine Yuan index (0=Thượng, 1=Trung, 2=Hạ) from Day Can Chi (Phù Đầu: Giáp/Kỷ × Tý/Ngọ/Mão/Dậu -> Thượng, Dần/Thân/Tị/Hợi -> Trung, Thìn/Tuất/Sửu/Mùi -> Hạ) */
function getYuanIndexFromDayPillar(pillars: FourPillars): 0 | 1 | 2 {
  const sIdx = HEAVENLY_STEMS.indexOf(pillars.day.stem);
  const bIdx = EARTHLY_BRANCHES.indexOf(pillars.day.branch);
  const posInCycle = ((sIdx % 5) + 15) % 5; // days since Giáp or Kỷ
  const fuTouBranchIdx = ((bIdx - posInCycle) % 12 + 12) % 12;
  // 0,3,6,9 = Tý, Mão, Ngọ, Dậu -> Thượng (0)
  // 2,5,8,11 = Dần, Tị, Thân, Hợi -> Trung (1)
  // 1,4,7,10 = Sửu, Thìn, Mùi, Tuất -> Hạ (2)
  const mod3 = fuTouBranchIdx % 3;
  if (mod3 === 0) return 0;
  if (mod3 === 2) return 1;
  return 2;
}

/** Sách Bổ Pháp: Uses current solar term + Day Pillar's Phù Đầu Yuan directly */
export function computeChaiBuJu(
  solarTerm: SolarTermSpan,
  pillars: FourPillars
): { dun: DunType; ju: number; yuanName: string } {
  const entry = TERM_JU_TABLE[solarTerm.current.index];
  const yuanIdx = getYuanIndexFromDayPillar(pillars);
  return {
    dun: entry.isYang ? 'yang' : 'yin',
    ju: entry.yuans[yuanIdx],
    yuanName: YUAN_NAMES[yuanIdx],
  };
}

/** Trí Nhuận Pháp (Siêu Thần Tiếp Khí): aligns 60-day cycle with Dong Zhi / Xia Zhi Phù Đầu */
export function computeZhiRunJu(
  year: number,
  month: number,
  day: number,
  solarTerm: SolarTermSpan,
  pillars: FourPillars
): { dun: DunType; ju: number; yuanName: string } {
  const entry = TERM_JU_TABLE[solarTerm.current.index];
  const currentJdn = calendarDateToJdn(day, month, year);
  const termLocal = solarTerm.current.local;
  const termJdn = calendarDateToJdn(termLocal.day, termLocal.month, termLocal.year);
  const daysSinceTerm = Math.max(0, currentJdn - termJdn);

  // If daysSinceTerm > 9 near Solstice, Trí Nhuận inserts/jumps yuan; standard approximation uses 5-day blocks with Phù Đầu
  const yuanIdx = daysSinceTerm >= 15 ? getYuanIndexFromDayPillar(pillars) : (Math.min(2, Math.floor(daysSinceTerm / 5)) as 0 | 1 | 2);
  return {
    dun: entry.isYang ? 'yang' : 'yin',
    ju: entry.yuans[yuanIdx],
    yuanName: YUAN_NAMES[yuanIdx],
  };
}

export interface PhiBanLayout {
  stars: Record<PalaceNumber, StarName | null>;
  doors: Record<PalaceNumber, DoorName | null>;
  deities: Record<PalaceNumber, DeityName | null>;
  heavenStems: Record<PalaceNumber, QimenStem | null>;
  heavenKyiStem: QimenStem | null;
  heavenKyiHost: PalaceNumber;
}

/**
 * Phi Bàn / Phi Toàn Bàn layout (Lường Thiên Xích 9 cung 1..9, dùng cả Trung Cung 5).
 * Tham chiếu tuvivietnam.vn & thayungkhiem.vn.
 */
export function buildPhiBanLayout(params: {
  panStyle: Exclude<PanStyle, 'chuyen_ban'>;
  dun: DunType;
  earthStems: Record<PalaceNumber, QimenStem | null>;
  zhiFuStar: StarName;
  zhiShiDoor: DoorName;
  zhiFuPalace: PalaceNumber;
  zhiShiPalace: PalaceNumber;
  phiBanIncludeDoorDeity: boolean;
  clockwiseDoors: Record<PalaceNumber, DoorName | null>;
  clockwiseDeities: Record<PalaceNumber, DeityName | null>;
}): PhiBanLayout {
  const {
    panStyle,
    dun,
    earthStems,
    zhiFuStar,
    zhiShiDoor,
    zhiFuPalace,
    zhiShiPalace,
    phiBanIncludeDoorDeity,
    clockwiseDoors,
    clockwiseDeities,
  } = params;

  const step = dun === 'yang' ? 1 : -1;
  const stars = {} as Record<PalaceNumber, StarName | null>;
  const heavenStems = {} as Record<PalaceNumber, QimenStem | null>;

  // Map each star back to its original Earth Stem
  const starOrigStem = {} as Record<StarName, QimenStem | null>;
  for (const p of FLYING_ORDER) {
    starOrigStem[PALACE_META[p].originalStar] = earthStems[p];
  }

  // Fly 9 stars in order [Bồng, Nhuế, Xung, Phụ, Cầm, Tâm, Trụ, Nhâm, Anh]
  const zhiFuFlyIdx = FLYING_STARS.indexOf(zhiFuStar);
  const startPalaceIdx = FLYING_ORDER.indexOf(zhiFuPalace);
  for (let i = 0; i < 9; i++) {
    const p = FLYING_ORDER[((startPalaceIdx + i * step) % 9 + 9) % 9];
    const s = FLYING_STARS[(zhiFuFlyIdx + i) % 9];
    stars[p] = s;
    heavenStems[p] = starOrigStem[s];
  }

  let doors = { ...clockwiseDoors };
  let deities = { ...clockwiseDeities };

  if (panStyle === 'phi_toan_ban' || phiBanIncludeDoorDeity) {
    // Fly 8 doors across 9 palaces skipping 5 or flying in 8-ring? In Phi Bàn (tuvivietnam), Phi Bát Môn flies 8 doors around 8 outer palaces in Lường Thiên Xích order (1,2,3,4,6,7,8,9),
    // while Phi Toàn Bàn flies deities & doors across the 8 outer palaces in Lường Thiên Xích order.
    const flyingOuter: OuterPalaceNumber[] = [1, 2, 3, 4, 6, 7, 8, 9];
    const zhiShiOuter: OuterPalaceNumber = zhiShiPalace === 5 ? 2 : (zhiShiPalace as OuterPalaceNumber);
    const doorStartIdx = CLOCKWISE_DOORS.indexOf(zhiShiDoor);
    const palaceDoorIdx = flyingOuter.indexOf(zhiShiOuter);

    doors = { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null };
    for (let i = 0; i < 8; i++) {
      const p = flyingOuter[((palaceDoorIdx + i * step) % 8 + 8) % 8];
      doors[p] = CLOCKWISE_DOORS[(doorStartIdx + i) % 8];
    }

    if (panStyle === 'phi_toan_ban' || phiBanIncludeDoorDeity) {
      const zhiFuOuter: OuterPalaceNumber = zhiFuPalace === 5 ? 2 : (zhiFuPalace as OuterPalaceNumber);
      const palaceDeityIdx = flyingOuter.indexOf(zhiFuOuter);
      deities = { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null };
      for (let i = 0; i < 8; i++) {
        const p = flyingOuter[((palaceDeityIdx + i * step) % 8 + 8) % 8];
        deities[p] = DEITY_SEQUENCE[i];
      }
    }
  }

  return {
    stars,
    doors,
    deities,
    heavenStems,
    heavenKyiStem: null,
    heavenKyiHost: 5,
  };
}

export { CLOCKWISE_RING, QIMEN_STEM_SEQUENCE };
