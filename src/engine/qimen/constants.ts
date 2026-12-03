export type HeavenlyStem =
  | 'Giáp'
  | 'Ất'
  | 'Bính'
  | 'Đinh'
  | 'Mậu'
  | 'Kỷ'
  | 'Canh'
  | 'Tân'
  | 'Nhâm'
  | 'Quý';

export type QimenStem = Exclude<HeavenlyStem, 'Giáp'>;

export type EarthlyBranch =
  | 'Tý'
  | 'Sửu'
  | 'Dần'
  | 'Mão'
  | 'Thìn'
  | 'Tị'
  | 'Ngọ'
  | 'Mùi'
  | 'Thân'
  | 'Dậu'
  | 'Tuất'
  | 'Hợi';

export type FiveElement = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';

export type PalaceNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type OuterPalaceNumber = 1 | 2 | 3 | 4 | 6 | 7 | 8 | 9;

export type StarName =
  | 'Thiên Bồng'
  | 'Thiên Nhuế'
  | 'Thiên Xung'
  | 'Thiên Phụ'
  | 'Thiên Cầm'
  | 'Thiên Tâm'
  | 'Thiên Trụ'
  | 'Thiên Nhâm'
  | 'Thiên Anh';

export type DoorName =
  | 'Hưu Môn'
  | 'Sinh Môn'
  | 'Thương Môn'
  | 'Đỗ Môn'
  | 'Cảnh Môn'
  | 'Tử Môn'
  | 'Kinh Môn'
  | 'Khai Môn';

export type DeityName =
  | 'Trị Phù'
  | 'Đằng Xà'
  | 'Thái Âm'
  | 'Lục Hợp'
  | 'Bạch Hổ'
  | 'Huyền Vũ'
  | 'Cửu Địa'
  | 'Cửu Thiên';

export type DunType = 'yang' | 'yin';

export type JuMethod = 'am_ban' | 'chai_bu' | 'zhi_run';

export type PanStyle = 'chuyen_ban' | 'phi_ban' | 'phi_toan_ban';

export type HiddenStemMode = 'auto' | 'heaven' | 'earth';

export const HEAVENLY_STEMS: readonly HeavenlyStem[] = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
];

export const QIMEN_STEM_SEQUENCE: readonly QimenStem[] = [
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
  'Đinh',
  'Bính',
  'Ất',
];

export const EARTHLY_BRANCHES: readonly EarthlyBranch[] = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tị',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
];

export const BRANCH_NUMBER: Record<EarthlyBranch, number> = {
  Tý: 1,
  Sửu: 2,
  Dần: 3,
  Mão: 4,
  Thìn: 5,
  Tị: 6,
  Ngọ: 7,
  Mùi: 8,
  Thân: 9,
  Dậu: 10,
  Tuất: 11,
  Hợi: 12,
};

/** Lo Shu display grid top-left to bottom-right */
export const LOSHU_GRID_ORDER: readonly PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];

/** Clockwise ring around the 8 outer palaces (Book p. 82, 84) */
export const CLOCKWISE_RING: readonly OuterPalaceNumber[] = [1, 8, 3, 4, 9, 2, 7, 6];

/** Flying Nine-Palace sequence (Lường Thiên Xích) */
export const FLYING_ORDER: readonly PalaceNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export interface PalaceMeta {
  number: PalaceNumber;
  trigram: string;
  trigramSymbol: string;
  direction: string;
  shortDir: string;
  element: FiveElement;
  branches: readonly EarthlyBranch[];
  originalStar: StarName;
  originalDoor: DoorName | null;
}

export const PALACE_META: Record<PalaceNumber, PalaceMeta> = {
  1: {
    number: 1,
    trigram: 'Khảm',
    trigramSymbol: '☵',
    direction: 'Bắc',
    shortDir: 'B',
    element: 'Thủy',
    branches: ['Tý'],
    originalStar: 'Thiên Bồng',
    originalDoor: 'Hưu Môn',
  },
  2: {
    number: 2,
    trigram: 'Khôn',
    trigramSymbol: '☷',
    direction: 'Tây Nam',
    shortDir: 'TN',
    element: 'Thổ',
    branches: ['Mùi', 'Thân'],
    originalStar: 'Thiên Nhuế',
    originalDoor: 'Tử Môn',
  },
  3: {
    number: 3,
    trigram: 'Chấn',
    trigramSymbol: '☳',
    direction: 'Đông',
    shortDir: 'Đ',
    element: 'Mộc',
    branches: ['Mão'],
    originalStar: 'Thiên Xung',
    originalDoor: 'Thương Môn',
  },
  4: {
    number: 4,
    trigram: 'Tốn',
    trigramSymbol: '☴',
    direction: 'Đông Nam',
    shortDir: 'ĐN',
    element: 'Mộc',
    branches: ['Thìn', 'Tị'],
    originalStar: 'Thiên Phụ',
    originalDoor: 'Đỗ Môn',
  },
  5: {
    number: 5,
    trigram: 'Trung',
    trigramSymbol: '☯',
    direction: 'Trung Cung',
    shortDir: 'Trung',
    element: 'Thổ',
    branches: [],
    originalStar: 'Thiên Cầm',
    originalDoor: null,
  },
  6: {
    number: 6,
    trigram: 'Càn',
    trigramSymbol: '☰',
    direction: 'Tây Bắc',
    shortDir: 'TB',
    element: 'Kim',
    branches: ['Tuất', 'Hợi'],
    originalStar: 'Thiên Tâm',
    originalDoor: 'Khai Môn',
  },
  7: {
    number: 7,
    trigram: 'Đoài',
    trigramSymbol: '☱',
    direction: 'Tây',
    shortDir: 'T',
    element: 'Kim',
    branches: ['Dậu'],
    originalStar: 'Thiên Trụ',
    originalDoor: 'Kinh Môn',
  },
  8: {
    number: 8,
    trigram: 'Cấn',
    trigramSymbol: '☶',
    direction: 'Đông Bắc',
    shortDir: 'ĐB',
    element: 'Thổ',
    branches: ['Sửu', 'Dần'],
    originalStar: 'Thiên Nhâm',
    originalDoor: 'Sinh Môn',
  },
  9: {
    number: 9,
    trigram: 'Ly',
    trigramSymbol: '☲',
    direction: 'Nam',
    shortDir: 'N',
    element: 'Hỏa',
    branches: ['Ngọ'],
    originalStar: 'Thiên Anh',
    originalDoor: 'Cảnh Môn',
  },
};

export const CLOCKWISE_STARS: readonly StarName[] = [
  'Thiên Bồng',
  'Thiên Nhâm',
  'Thiên Xung',
  'Thiên Phụ',
  'Thiên Anh',
  'Thiên Nhuế',
  'Thiên Trụ',
  'Thiên Tâm',
];

export const FLYING_STARS: readonly StarName[] = [
  'Thiên Bồng',
  'Thiên Nhuế',
  'Thiên Xung',
  'Thiên Phụ',
  'Thiên Cầm',
  'Thiên Tâm',
  'Thiên Trụ',
  'Thiên Nhâm',
  'Thiên Anh',
];

export const CLOCKWISE_DOORS: readonly DoorName[] = [
  'Hưu Môn',
  'Sinh Môn',
  'Thương Môn',
  'Đỗ Môn',
  'Cảnh Môn',
  'Tử Môn',
  'Kinh Môn',
  'Khai Môn',
];

export const DEITY_SEQUENCE: readonly DeityName[] = [
  'Trị Phù',
  'Đằng Xà',
  'Thái Âm',
  'Lục Hợp',
  'Bạch Hổ',
  'Huyền Vũ',
  'Cửu Địa',
  'Cửu Thiên',
];

export const STAR_SHORT_NAME: Record<StarName, string> = {
  'Thiên Bồng': 'Bồng',
  'Thiên Nhuế': 'Nhuế',
  'Thiên Xung': 'Xung',
  'Thiên Phụ': 'Phụ',
  'Thiên Cầm': 'Cầm',
  'Thiên Tâm': 'Tâm',
  'Thiên Trụ': 'Trụ',
  'Thiên Nhâm': 'Nhâm',
  'Thiên Anh': 'Anh',
};

export const DOOR_SHORT_NAME: Record<DoorName, string> = {
  'Hưu Môn': 'Hưu',
  'Sinh Môn': 'Sinh',
  'Thương Môn': 'Thương',
  'Đỗ Môn': 'Đỗ',
  'Cảnh Môn': 'Cảnh',
  'Tử Môn': 'Tử',
  'Kinh Môn': 'Kinh',
  'Khai Môn': 'Khai',
};

export const DEITY_SHORT_NAME: Record<DeityName, string> = {
  'Trị Phù': 'Phù',
  'Đằng Xà': 'Xà',
  'Thái Âm': 'Âm',
  'Lục Hợp': 'Lục',
  'Bạch Hổ': 'Bạch',
  'Huyền Vũ': 'Huyền',
  'Cửu Địa': 'Địa',
  'Cửu Thiên': 'Thiên',
};

export interface XunInfo {
  leader: string;
  hideStem: QimenStem;
  voidBranches: readonly [EarthlyBranch, EarthlyBranch];
  voidPalaces: readonly OuterPalaceNumber[];
}

/** 6 Tuần Thủ Lục Giáp -> Lục Nghi ẩn Giáp -> Không Vong (Book p. 74, 88) */
export const XUN_TABLE: readonly XunInfo[] = [
  {
    leader: 'Giáp Tý',
    hideStem: 'Mậu',
    voidBranches: ['Tuất', 'Hợi'],
    voidPalaces: [6],
  },
  {
    leader: 'Giáp Tuất',
    hideStem: 'Kỷ',
    voidBranches: ['Thân', 'Dậu'],
    voidPalaces: [2, 7],
  },
  {
    leader: 'Giáp Thân',
    hideStem: 'Canh',
    voidBranches: ['Ngọ', 'Mùi'],
    voidPalaces: [9],
  },
  {
    leader: 'Giáp Ngọ',
    hideStem: 'Tân',
    voidBranches: ['Thìn', 'Tị'],
    voidPalaces: [4],
  },
  {
    leader: 'Giáp Thìn',
    hideStem: 'Nhâm',
    voidBranches: ['Dần', 'Mão'],
    voidPalaces: [8, 3],
  },
  {
    leader: 'Giáp Dần',
    hideStem: 'Quý',
    voidBranches: ['Tý', 'Sửu'],
    voidPalaces: [1, 8],
  },
];

/** Horse Star (Mã Tinh) by Branch (Book p. 88–89) */
export const HORSE_PALACE_BY_BRANCH: Record<EarthlyBranch, OuterPalaceNumber> = {
  Hợi: 4,
  Mão: 4,
  Mùi: 4,
  Thân: 8,
  Tý: 8,
  Thìn: 8,
  Dần: 2,
  Ngọ: 2,
  Tuất: 2,
  Tị: 6,
  Dậu: 6,
  Sửu: 6,
};

export const STEM_ELEMENT: Record<HeavenlyStem, FiveElement> = {
  Giáp: 'Mộc',
  Ất: 'Mộc',
  Bính: 'Hỏa',
  Đinh: 'Hỏa',
  Mậu: 'Thổ',
  Kỷ: 'Thổ',
  Canh: 'Kim',
  Tân: 'Kim',
  Nhâm: 'Thủy',
  Quý: 'Thủy',
};

export const BRANCH_ELEMENT: Record<EarthlyBranch, FiveElement> = {
  Tý: 'Thủy',
  Sửu: 'Thổ',
  Dần: 'Mộc',
  Mão: 'Mộc',
  Thìn: 'Thổ',
  Tị: 'Hỏa',
  Ngọ: 'Hỏa',
  Mùi: 'Thổ',
  Thân: 'Kim',
  Dậu: 'Kim',
  Tuất: 'Thổ',
  Hợi: 'Thủy',
};

export const STAR_ELEMENT: Record<StarName, FiveElement> = {
  'Thiên Bồng': 'Thủy',
  'Thiên Nhuế': 'Thổ',
  'Thiên Xung': 'Mộc',
  'Thiên Phụ': 'Mộc',
  'Thiên Cầm': 'Thổ',
  'Thiên Tâm': 'Kim',
  'Thiên Trụ': 'Kim',
  'Thiên Nhâm': 'Thổ',
  'Thiên Anh': 'Hỏa',
};

export const DOOR_ELEMENT: Record<DoorName, FiveElement> = {
  'Hưu Môn': 'Thủy',
  'Sinh Môn': 'Thổ',
  'Thương Môn': 'Mộc',
  'Đỗ Môn': 'Mộc',
  'Cảnh Môn': 'Hỏa',
  'Tử Môn': 'Thổ',
  'Kinh Môn': 'Kim',
  'Khai Môn': 'Kim',
};

export const DEITY_ELEMENT: Record<DeityName, FiveElement> = {
  'Trị Phù': 'Thổ',
  'Đằng Xà': 'Hỏa',
  'Thái Âm': 'Kim',
  'Lục Hợp': 'Mộc',
  'Bạch Hổ': 'Kim',
  'Huyền Vũ': 'Thủy',
  'Cửu Địa': 'Thổ',
  'Cửu Thiên': 'Kim',
};

export type ElementRelation = 'sinh_xuat' | 'sinh_nhap' | 'khac_xuat' | 'khac_nhap' | 'ty_hoa';

const SHENG_CYCLE: Record<FiveElement, FiveElement> = {
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim',
  Kim: 'Thủy',
  Thủy: 'Mộc',
};

const KE_CYCLE: Record<FiveElement, FiveElement> = {
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
  Kim: 'Mộc',
};

/** Relation of `subject` toward `target` (e.g. subject sinh_xuat target = subject produces target) */
export function getElementRelation(subject: FiveElement, target: FiveElement): ElementRelation {
  if (subject === target) return 'ty_hoa';
  if (SHENG_CYCLE[subject] === target) return 'sinh_xuat';
  if (SHENG_CYCLE[target] === subject) return 'sinh_nhap';
  if (KE_CYCLE[subject] === target) return 'khac_xuat';
  return 'khac_nhap';
}

export function describeElementRelation(rel: ElementRelation): string {
  switch (rel) {
    case 'sinh_nhap':
      return 'Được sinh (Đại cát)';
    case 'ty_hoa':
      return 'Tỷ hòa (Hợp lực)';
    case 'sinh_xuat':
      return 'Sinh xuất (Tiết khí / hao lực)';
    case 'khac_xuat':
      return 'Khắc xuất (Chế ngự được)';
    case 'khac_nhap':
      return 'Bị khắc (Áp lực / bất lợi)';
  }
}

/** Find Xun index (0..5) for any Stem + Branch pair */
export function getXunForGanZhi(stem: HeavenlyStem, branch: EarthlyBranch): XunInfo {
  const sIdx = HEAVENLY_STEMS.indexOf(stem);
  const bIdx = EARTHLY_BRANCHES.indexOf(branch);
  const diff = ((bIdx - sIdx) % 12 + 12) % 12;
  // diff maps: 0->Giáp Tý (0), 10->Giáp Tuất (1), 8->Giáp Thân (2), 6->Giáp Ngọ (3), 4->Giáp Thìn (4), 2->Giáp Dần (5)
  const map: Record<number, number> = { 0: 0, 10: 1, 8: 2, 6: 3, 4: 4, 2: 5 };
  return XUN_TABLE[map[diff] ?? 0];
}
