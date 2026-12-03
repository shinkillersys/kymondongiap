import {
  BRANCH_ELEMENT,
  DOOR_ELEMENT,
  DoorName,
  EarthlyBranch,
  FiveElement,
  PALACE_META,
  PalaceNumber,
  QimenStem,
  STAR_ELEMENT,
  StarName,
  getElementRelation,
} from './constants';
import { getStructure } from '../knowledge/structures';
import { SeasonalStrength, StructureMatch, TwelveLifeStage, TuHaiFlags } from './types';

/** Lục Nghi Kích Hình (Book & Đạo Gia Âm Bàn standard) */
const KICH_HINH_PALACE: Partial<Record<QimenStem, PalaceNumber>> = {
  Mậu: 3, // Giáp Tý Mậu tại Chấn 3 (Tý Mão hình)
  Kỷ: 2, // Giáp Tuất Kỷ tại Khôn 2 (Tuất Mùi hình)
  Canh: 8, // Giáp Thân Canh tại Cấn 8 (Thân Dần xung/hình)
  Tân: 9, // Giáp Ngọ Tân tại Ly 9 (Ngọ tự hình)
  Nhâm: 4, // Giáp Thìn Nhâm tại Tốn 4 (Thìn tự hình)
  Quý: 4, // Giáp Dần Quý tại Tốn 4 (Dần Tị hình)
};

/** Thập Can Nhập Mộ tại 4 cung Tứ Duy */
const NHAP_MO_PALACE: Partial<Record<QimenStem, PalaceNumber>> = {
  Bính: 6, // Bính Tuất mộ tại Càn 6
  Mậu: 6, // Mậu Tuất mộ tại Càn 6
  Đinh: 8, // Đinh Sửu mộ tại Cấn 8
  Kỷ: 8, // Kỷ Sửu mộ tại Cấn 8
  Canh: 8, // Canh Sửu mộ tại Cấn 8
  Tân: 4, // Tân Thìn mộ tại Tốn 4
  Nhâm: 4, // Nhâm Thìn mộ tại Tốn 4
  Ất: 2, // Ất Mùi mộ tại Khôn 2
  Quý: 2, // Quý Mùi mộ tại Khôn 2
};

const LIFE_STAGE_NAMES: readonly TwelveLifeStage[] = [
  'Trường Sinh',
  'Mộc Dục',
  'Quan Đới',
  'Lâm Quan',
  'Đế Vượng',
  'Suy',
  'Bệnh',
  'Tử',
  'Mộ',
  'Tuyệt',
  'Thai',
  'Dưỡng',
];

const STEM_TRANG_SINH_START: Record<QimenStem, { startBranch: number; dir: 1 | -1 }> = {
  Ất: { startBranch: 6, dir: -1 }, // Ngọ nghịch
  Bính: { startBranch: 2, dir: 1 }, // Dần thuận
  Đinh: { startBranch: 9, dir: -1 }, // Dậu nghịch
  Mậu: { startBranch: 2, dir: 1 }, // Dần thuận (Hỏa Thổ đồng hành)
  Kỷ: { startBranch: 9, dir: -1 }, // Dậu nghịch
  Canh: { startBranch: 5, dir: 1 }, // Tị thuận
  Tân: { startBranch: 0, dir: -1 }, // Tý nghịch
  Nhâm: { startBranch: 8, dir: 1 }, // Thân thuận
  Quý: { startBranch: 3, dir: -1 }, // Mão nghịch
};

const BRANCH_TO_NUM: Record<EarthlyBranch, number> = {
  Tý: 0,
  Sửu: 1,
  Dần: 2,
  Mão: 3,
  Thìn: 4,
  Tị: 5,
  Ngọ: 6,
  Mùi: 7,
  Thân: 8,
  Dậu: 9,
  Tuất: 10,
  Hợi: 11,
};

export function getStemLifeStageInPalace(
  stem: QimenStem | null,
  palace: PalaceNumber
): TwelveLifeStage | null {
  if (!stem || palace === 5) return null;
  const info = STEM_TRANG_SINH_START[stem];
  const branches = PALACE_META[palace].branches;
  if (branches.length === 0) return null;
  // Use primary/strongest branch for the palace (for dual-branch palaces use main earth branch)
  const bNum = BRANCH_TO_NUM[branches[branches.length - 1]];
  const steps = ((bNum - info.startBranch) * info.dir % 12 + 12) % 12;
  return LIFE_STAGE_NAMES[steps];
}

/** Vượng / Tướng / Hưu / Tù / Tử of an element under Month Branch */
export function getSeasonalStrength(
  subjectElement: FiveElement,
  monthBranch: EarthlyBranch
): SeasonalStrength {
  const monthEl = BRANCH_ELEMENT[monthBranch];
  const rel = getElementRelation(monthEl, subjectElement);
  // monthEl is current season:
  // ty_hoa -> Vượng (same element)
  // sinh_xuat (month produces subject) -> Tướng
  // sinh_nhap (subject produces month) -> Hưu
  // khac_nhap (subject controls month) -> Tù
  // khac_xuat (month controls subject) -> Tử
  switch (rel) {
    case 'ty_hoa':
      return 'Vượng';
    case 'sinh_xuat':
      return 'Tướng';
    case 'sinh_nhap':
      return 'Hưu';
    case 'khac_nhap':
      return 'Tù';
    case 'khac_xuat':
      return 'Tử';
  }
}

export function evaluateTuHai(params: {
  palace: PalaceNumber;
  heavenStem: QimenStem | null;
  heavenKyiStem: QimenStem | null;
  door: DoorName | null;
  voidPalaces: readonly number[];
  dayVoidPalaces: readonly number[];
  horsePalace: number;
}): TuHaiFlags {
  const { palace, heavenStem, heavenKyiStem, door, voidPalaces, dayVoidPalaces, horsePalace } = params;

  const kichHinh: QimenStem[] = [];
  const nhapMo: QimenStem[] = [];

  for (const s of [heavenStem, heavenKyiStem]) {
    if (!s) continue;
    if (KICH_HINH_PALACE[s] === palace) kichHinh.push(s);
    if (NHAP_MO_PALACE[s] === palace) nhapMo.push(s);
  }

  let monBuc = false;
  if (door && palace !== 5) {
    const doorEl = DOOR_ELEMENT[door];
    const palaceEl = PALACE_META[palace].element;
    // Môn Bức = Door controls Palace
    monBuc = getElementRelation(doorEl, palaceEl) === 'khac_xuat';
  }

  return {
    isVoid: voidPalaces.includes(palace),
    isDayVoid: dayVoidPalaces.includes(palace),
    isHorse: horsePalace === palace,
    kichHinh,
    nhapMo,
    monBuc,
  };
}

export function evaluatePalaceStructures(
  heavenStem: QimenStem | null,
  heavenKyiStem: QimenStem | null,
  earthStem: QimenStem | null,
  earthKyiStem: QimenStem | null
): StructureMatch[] {
  const results: StructureMatch[] = [];
  const seen = new Set<string>();
  const hList = [heavenStem, heavenKyiStem].filter((x): x is QimenStem => Boolean(x));
  const eList = [earthStem, earthKyiStem].filter((x): x is QimenStem => Boolean(x));

  for (const h of hList) {
    for (const e of eList) {
      const key = `${h}+${e}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push(getStructure(h, e));
    }
  }
  return results;
}

export function getStarSeasonalStrength(
  star: StarName | null,
  monthBranch: EarthlyBranch
): SeasonalStrength | null {
  if (!star) return null;
  // Traditional 9-Star seasonal strength is slightly shifted (Vượng when Star produces Month or same? Wait: standard uses Ngũ Hành of Star vs Month)
  return getSeasonalStrength(STAR_ELEMENT[star], monthBranch);
}

export function getDoorSeasonalStrength(
  door: DoorName | null,
  monthBranch: EarthlyBranch
): SeasonalStrength | null {
  if (!door) return null;
  return getSeasonalStrength(DOOR_ELEMENT[door], monthBranch);
}
