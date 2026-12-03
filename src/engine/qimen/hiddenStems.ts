import {
  CLOCKWISE_RING,
  OuterPalaceNumber,
  PalaceNumber,
  QimenStem,
} from './constants';
import { HiddenStemMode } from './constants';

export interface HiddenStemInput {
  effectiveHourStem: QimenStem;
  zhiShiPalace: OuterPalaceNumber;
  earthStems: Record<PalaceNumber, QimenStem | null>;
  earthKyiStem: QimenStem | null;
  earthKyiHost: PalaceNumber;
  heavenStems: Record<PalaceNumber, QimenStem | null>;
  heavenKyiStem: QimenStem | null;
  heavenKyiHost: PalaceNumber;
  isFuYin: boolean;
  mode: HiddenStemMode;
}

/**
 * Sắp xếp Ẩn Can (Đạo Gia Âm Bàn — Vương Phượng Lân, tr. 86–89, 195, 197, 201, 439):
 * - Đặt Thời Can tại cung Trị Sử Môn (ngoài khung 9 cung), đi thuận chiều kim đồng hồ.
 * - Quy tắc dùng Thiên Bàn hay Địa Bàn:
 *   Nếu Thời Can trùng với Địa Bàn Can (hoặc Địa Bàn ký Can) tại cung Trị Sử Môn (hoặc Phục Ngâm),
 *   thì chạy theo vòng Địa Bàn từ cung Trị Sử Môn; ngược lại chạy theo vòng Thiên Bàn từ cung có Thời Can.
 */
export function computeHiddenStems(input: HiddenStemInput): Record<OuterPalaceNumber, QimenStem[]> {
  const {
    effectiveHourStem,
    zhiShiPalace,
    earthStems,
    earthKyiStem,
    earthKyiHost,
    heavenStems,
    heavenKyiStem,
    heavenKyiHost,
    isFuYin,
    mode,
  } = input;

  const zhiShiEarth = earthStems[zhiShiPalace];
  const zhiShiEarthKyi = zhiShiPalace === earthKyiHost ? earthKyiStem : null;
  const coincidesAtZhiShi =
    effectiveHourStem === zhiShiEarth || effectiveHourStem === zhiShiEarthKyi;

  let useEarthRing = false;
  if (mode === 'earth') {
    useEarthRing = true;
  } else if (mode === 'heaven') {
    useEarthRing = false;
  } else {
    useEarthRing = coincidesAtZhiShi || isFuYin;
  }

  const ringStartIdx = CLOCKWISE_RING.indexOf(zhiShiPalace);
  const sequence: QimenStem[][] = [];

  if (useEarthRing) {
    for (let i = 0; i < 8; i++) {
      const p = CLOCKWISE_RING[(ringStartIdx + i) % 8];
      const list: QimenStem[] = [];
      const main = earthStems[p];
      if (main) list.push(main);
      if (p === earthKyiHost && earthKyiStem) list.push(earthKyiStem);
      sequence.push(list);
    }
  } else {
    let startPalace: OuterPalaceNumber | null = null;
    for (const p of CLOCKWISE_RING) {
      if (heavenStems[p] === effectiveHourStem || (p === heavenKyiHost && heavenKyiStem === effectiveHourStem)) {
        startPalace = p;
        break;
      }
    }
    const startIdx = startPalace ? CLOCKWISE_RING.indexOf(startPalace) : ringStartIdx;
    for (let i = 0; i < 8; i++) {
      const p = CLOCKWISE_RING[(startIdx + i) % 8];
      const list: QimenStem[] = [];
      const main = heavenStems[p];
      if (main) list.push(main);
      if (p === heavenKyiHost && heavenKyiStem) list.push(heavenKyiStem);
      sequence.push(list);
    }
  }

  const result = {} as Record<OuterPalaceNumber, QimenStem[]>;
  for (let i = 0; i < 8; i++) {
    const targetPalace = CLOCKWISE_RING[(ringStartIdx + i) % 8];
    result[targetPalace] = sequence[i];
  }
  return result;
}
