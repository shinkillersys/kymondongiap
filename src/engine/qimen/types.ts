import { CalendarInfo, LocalDateTime, TrueSolarTimeResult } from '../calendar/lunarExports';
import {
  DeityName,
  DoorName,
  DunType,
  EarthlyBranch,
  FiveElement,
  HeavenlyStem,
  HiddenStemMode,
  JuMethod,
  OuterPalaceNumber,
  PalaceNumber,
  PanStyle,
  QimenStem,
  StarName,
  XunInfo,
} from './constants';

export type TwelveLifeStage =
  | 'Trường Sinh'
  | 'Mộc Dục'
  | 'Quan Đới'
  | 'Lâm Quan'
  | 'Đế Vượng'
  | 'Suy'
  | 'Bệnh'
  | 'Tử'
  | 'Mộ'
  | 'Tuyệt'
  | 'Thai'
  | 'Dưỡng';

export type SeasonalStrength = 'Vượng' | 'Tướng' | 'Hưu' | 'Tù' | 'Tử';

export interface TuHaiFlags {
  isVoid: boolean;
  isDayVoid: boolean;
  isHorse: boolean;
  kichHinh: QimenStem[];
  nhapMo: QimenStem[];
  monBuc: boolean;
}

export interface StructureMatch {
  code: string; // e.g. "Mậu + Bính"
  name: string;
  rating: 'cat' | 'binh' | 'hung';
  summary: string;
}

export interface PalaceCell {
  palace: PalaceNumber;
  trigram: string;
  direction: string;
  element: FiveElement;
  deity: DeityName | null;
  star: StarName | null;
  starKyi: StarName | null; // Thiên Cầm when riding with Thiên Nhuế
  door: DoorName | null;
  heavenStem: QimenStem | null;
  heavenKyiStem: QimenStem | null;
  earthStem: QimenStem | null;
  earthKyiStem: QimenStem | null;
  hiddenStems: QimenStem[];
  lifeStage: TwelveLifeStage | null;
  starStrength: SeasonalStrength | null;
  doorStrength: SeasonalStrength | null;
  tuHai: TuHaiFlags;
  structures: StructureMatch[];
  isZhiFu: boolean;
  isZhiShi: boolean;
}

export interface ChartInput {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second?: number;
  tzOffset?: number;
  useTrueSolarTime?: boolean;
  longitude?: number;
  rollDayAt23?: boolean;
  juMethod?: JuMethod;
  panStyle?: PanStyle;
  hiddenStemMode?: HiddenStemMode;
  overrideDun?: DunType | null;
  overrideJu?: number | null;
  phiBanIncludeDoorDeity?: boolean;
}

export interface QimenChart {
  input: Required<Omit<ChartInput, 'overrideDun' | 'overrideJu'>> & {
    overrideDun: DunType | null;
    overrideJu: number | null;
  };
  effectiveDateTime: LocalDateTime;
  trueSolarTime: TrueSolarTimeResult | null;
  calendar: CalendarInfo;
  dun: DunType;
  ju: number;
  yuanName: string | null; // Thượng / Trung / Hạ Nguyên for Sách Bổ / Trí Nhuận
  hourXun: XunInfo;
  dayXun: XunInfo;
  effectiveHourStem: QimenStem;
  zhiFuStar: StarName;
  zhiShiDoor: DoorName;
  zhiFuPalace: PalaceNumber;
  zhiShiPalace: PalaceNumber;
  centerEarthStem: QimenStem;
  horsePalace: OuterPalaceNumber;
  isFuYinStars: boolean;
  isFuYinDoors: boolean;
  isFanYinStars: boolean;
  isFanYinDoors: boolean;
  palaces: Record<PalaceNumber, PalaceCell>;
  dayStemPalace: PalaceNumber;
  hourStemPalace: PalaceNumber;
}

export interface NienMenhPerson {
  id: string;
  label: string;
  birthYear: number;
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  effectiveStem: QimenStem;
  palace: PalaceNumber;
}
