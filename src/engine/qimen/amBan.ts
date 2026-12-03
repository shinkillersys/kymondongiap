import {
  BRANCH_NUMBER,
  CLOCKWISE_DOORS,
  CLOCKWISE_RING,
  CLOCKWISE_STARS,
  DEITY_SEQUENCE,
  DeityName,
  DoorName,
  DunType,
  HEAVENLY_STEMS,
  HORSE_PALACE_BY_BRANCH,
  OuterPalaceNumber,
  PALACE_META,
  PalaceNumber,
  QIMEN_STEM_SEQUENCE,
  QimenStem,
  StarName,
  getXunForGanZhi,
} from './constants';
import { calculateTrueSolarTime, LocalDateTime } from '../calendar/astronomy';
import { getCalendarInfo } from '../calendar/lunar';
import { computeHiddenStems } from './hiddenStems';
import { buildPhiBanLayout, computeChaiBuJu, computeZhiRunJu } from './yangBan';
import {
  evaluatePalaceStructures,
  evaluateTuHai,
  getDoorSeasonalStrength,
  getStarSeasonalStrength,
  getStemLifeStageInPalace,
} from './diagnostics';
import { ChartInput, PalaceCell, QimenChart } from './types';

function wrapPalace1To9(n: number): PalaceNumber {
  const r = ((n - 1) % 9 + 9) % 9 + 1;
  return r as PalaceNumber;
}

/**
 * Lập tinh bàn Kỳ Môn Độn Giáp (Mặc định: Đạo Gia Âm Bàn — Vương Phượng Lân, Chương III tr. 67–90).
 * Hỗ trợ thêm Sách Bổ, Trí Nhuận, Phi Bàn và Phi Toàn Bàn.
 */
export function createQimenChart(rawInput: ChartInput): QimenChart {
  const input: QimenChart['input'] = {
    year: rawInput.year,
    month: rawInput.month,
    day: rawInput.day,
    hour: rawInput.hour,
    minute: rawInput.minute,
    second: rawInput.second ?? 0,
    tzOffset: rawInput.tzOffset ?? 7,
    useTrueSolarTime: rawInput.useTrueSolarTime ?? false,
    longitude: rawInput.longitude ?? 105.8542,
    rollDayAt23: rawInput.rollDayAt23 ?? true,
    juMethod: rawInput.juMethod ?? 'am_ban',
    panStyle: rawInput.panStyle ?? 'chuyen_ban',
    hiddenStemMode: rawInput.hiddenStemMode ?? 'auto',
    overrideDun: rawInput.overrideDun ?? null,
    overrideJu: rawInput.overrideJu ?? null,
    phiBanIncludeDoorDeity: rawInput.phiBanIncludeDoorDeity ?? true,
  };

  let effectiveDateTime: LocalDateTime = {
    year: input.year,
    month: input.month,
    day: input.day,
    hour: input.hour,
    minute: input.minute,
    second: input.second,
  };

  let trueSolarTime = null;
  if (input.useTrueSolarTime) {
    trueSolarTime = calculateTrueSolarTime(effectiveDateTime, input.longitude, input.tzOffset);
    effectiveDateTime = trueSolarTime.adjusted;
  }

  const calendar = getCalendarInfo(
    effectiveDateTime.year,
    effectiveDateTime.month,
    effectiveDateTime.day,
    effectiveDateTime.hour,
    effectiveDateTime.minute,
    effectiveDateTime.second ?? 0,
    { tzOffset: input.tzOffset, rollDayAt23: input.rollDayAt23 }
  );

  // Bước 2: Định Cục (Âm/Dương và Cục số)
  let dun: DunType = calendar.solarTerm.isYangDun ? 'yang' : 'yin';
  let ju = 1;
  let yuanName: string | null = null;

  if (input.juMethod === 'am_ban') {
    const sum =
      calendar.yearBranchNum +
      calendar.lunar.month +
      calendar.lunar.day +
      calendar.hourBranchNum;
    ju = sum % 9 || 9;
  } else if (input.juMethod === 'chai_bu') {
    const res = computeChaiBuJu(calendar.solarTerm, calendar.pillars);
    dun = res.dun;
    ju = res.ju;
    yuanName = res.yuanName;
  } else {
    const res = computeZhiRunJu(
      effectiveDateTime.year,
      effectiveDateTime.month,
      effectiveDateTime.day,
      calendar.solarTerm,
      calendar.pillars
    );
    dun = res.dun;
    ju = res.ju;
    yuanName = res.yuanName;
  }

  if (input.overrideDun) {
    dun = input.overrideDun;
  }
  if (input.overrideJu && input.overrideJu >= 1 && input.overrideJu <= 9) {
    ju = input.overrideJu;
  }

  // Bước 4: Bố Địa Bàn Tam Kỳ Lục Nghi
  const earthStems: Record<PalaceNumber, QimenStem | null> = {
    1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null,
  };
  const step = dun === 'yang' ? 1 : -1;
  for (let i = 0; i < 9; i++) {
    const p = wrapPalace1To9(ju + i * step);
    earthStems[p] = QIMEN_STEM_SEQUENCE[i];
  }

  const centerEarthStem = earthStems[5]!;
  const earthKyiHost: PalaceNumber = input.panStyle === 'chuyen_ban' ? 2 : 5;
  const earthKyiStem: QimenStem | null = input.panStyle === 'chuyen_ban' ? centerEarthStem : null;

  // Bước 5 & 6: Tuần Thủ, Trị Phù, Trị Sử
  const hourXun = getXunForGanZhi(calendar.pillars.hour.stem, calendar.pillars.hour.branch);
  const dayXun = getXunForGanZhi(calendar.pillars.day.stem, calendar.pillars.day.branch);

  const findEarthPalace = (stem: QimenStem): PalaceNumber => {
    for (let p = 1; p <= 9; p++) {
      if (earthStems[p as PalaceNumber] === stem) return p as PalaceNumber;
    }
    return 2;
  };

  const rawXunPalace = findEarthPalace(hourXun.hideStem);
  const effectiveXunPalace: OuterPalaceNumber =
    rawXunPalace === 5 ? 2 : (rawXunPalace as OuterPalaceNumber);

  // Trong Đạo Gia Âm Bàn, Thiên Cầm ở Trung 5 ký Khôn 2 -> nếu Tuần Thủ ở 5, Trị Phù = Thiên Nhuế (mang Thiên Cầm) hoặc ghi chú Thiên Cầm, Trị Sử = Tử Môn (tr. 76)
  const zhiFuStar: StarName = PALACE_META[effectiveXunPalace].originalStar;
  const zhiShiDoor: DoorName = PALACE_META[effectiveXunPalace].originalDoor!;

  // Thời Can hiện tại (nếu Giáp -> dùng Lục Nghi của Tuần Thủ)
  const effectiveHourStem: QimenStem =
    calendar.pillars.hour.stem === 'Giáp' ? hourXun.hideStem : calendar.pillars.hour.stem;

  const rawHourStemPalace = findEarthPalace(effectiveHourStem);
  const effectiveHourStemPalace: OuterPalaceNumber =
    rawHourStemPalace === 5 ? 2 : (rawHourStemPalace as OuterPalaceNumber);

  // Bước 7: Thiên Bàn Cửu Tinh & Tam Kỳ Lục Nghi (Hoạt/Chuyển Bàn)
  const stars: Record<PalaceNumber, StarName | null> = {
    1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null,
  };
  const heavenStems: Record<PalaceNumber, QimenStem | null> = {
    1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null,
  };

  const starOriginalStem = {} as Record<StarName, QimenStem>;
  for (const p of CLOCKWISE_RING) {
    starOriginalStem[PALACE_META[p].originalStar] = earthStems[p]!;
  }

  const zhiFuStarIdx = CLOCKWISE_STARS.indexOf(zhiFuStar);
  const hourRingIdx = CLOCKWISE_RING.indexOf(effectiveHourStemPalace);
  let heavenKyiHost: PalaceNumber = 2;

  for (let i = 0; i < 8; i++) {
    const targetPalace = CLOCKWISE_RING[(hourRingIdx + i) % 8];
    const star = CLOCKWISE_STARS[(zhiFuStarIdx + i) % 8];
    stars[targetPalace] = star;
    heavenStems[targetPalace] = starOriginalStem[star];
    if (star === 'Thiên Nhuế') {
      heavenKyiHost = targetPalace;
    }
  }
  const heavenKyiStem: QimenStem = centerEarthStem;

  // Bước 8: Bát Thần (Dương thuận, Âm nghịch)
  const deities: Record<PalaceNumber, DeityName | null> = {
    1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null,
  };
  const deityStep = dun === 'yang' ? 1 : -1;
  for (let i = 0; i < 8; i++) {
    const p = CLOCKWISE_RING[((hourRingIdx + i * deityStep) % 8 + 8) % 8];
    deities[p] = DEITY_SEQUENCE[i];
  }

  // Bước 9: Bát Môn (Đếm bước từ Tuần Thủ đến Thời Chi theo số cung 1..9, sau đó xoay luôn thuận chiều kim đồng hồ)
  const hourStemIdx = HEAVENLY_STEMS.indexOf(calendar.pillars.hour.stem);
  const stepsFromXun = hourStemIdx; // Giáp=0 .. Quý=9
  const rawZhiShiPalace = wrapPalace1To9(rawXunPalace + stepsFromXun * step);
  const effectiveZhiShiPalace: OuterPalaceNumber =
    rawZhiShiPalace === 5 ? 2 : (rawZhiShiPalace as OuterPalaceNumber);

  const doors: Record<PalaceNumber, DoorName | null> = {
    1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null,
  };
  const zhiShiDoorIdx = CLOCKWISE_DOORS.indexOf(zhiShiDoor);
  const doorRingStart = CLOCKWISE_RING.indexOf(effectiveZhiShiPalace);
  for (let i = 0; i < 8; i++) {
    const p = CLOCKWISE_RING[(doorRingStart + i) % 8];
    doors[p] = CLOCKWISE_DOORS[(zhiShiDoorIdx + i) % 8];
  }

  // Áp dụng Phi Bàn / Phi Toàn Bàn nếu người dùng chọn (tuvivietnam.vn / thayungkhiem.vn)
  let finalStars = stars;
  let finalDoors = doors;
  let finalDeities = deities;
  let finalHeavenStems = heavenStems;
  let finalHeavenKyiStem: QimenStem | null = heavenKyiStem;
  let finalHeavenKyiHost: PalaceNumber = heavenKyiHost;
  let finalZhiFuPalace: PalaceNumber = effectiveHourStemPalace;
  let finalZhiShiPalace: PalaceNumber = effectiveZhiShiPalace;

  if (input.panStyle !== 'chuyen_ban') {
    const phi = buildPhiBanLayout({
      panStyle: input.panStyle,
      dun,
      earthStems,
      zhiFuStar,
      zhiShiDoor,
      zhiFuPalace: rawHourStemPalace,
      zhiShiPalace: rawZhiShiPalace,
      phiBanIncludeDoorDeity: input.phiBanIncludeDoorDeity,
      clockwiseDoors: doors,
      clockwiseDeities: deities,
    });
    finalStars = phi.stars;
    finalDoors = phi.doors;
    finalDeities = phi.deities;
    finalHeavenStems = phi.heavenStems;
    finalHeavenKyiStem = phi.heavenKyiStem;
    finalHeavenKyiHost = phi.heavenKyiHost;
    finalZhiFuPalace = rawHourStemPalace;
    finalZhiShiPalace = rawZhiShiPalace;
  }

  // Kiểm tra Phục Ngâm / Phản Ngâm
  const isFuYinStars = zhiFuStar === PALACE_META[effectiveHourStemPalace].originalStar;
  const isFuYinDoors = zhiShiDoor === PALACE_META[effectiveZhiShiPalace].originalDoor;
  const OPPOSITE_PALACE: Record<OuterPalaceNumber, OuterPalaceNumber> = {
    1: 9, 9: 1, 2: 8, 8: 2, 3: 7, 7: 3, 4: 6, 6: 4,
  };
  const isFanYinStars =
    finalStars[effectiveHourStemPalace] ===
    PALACE_META[OPPOSITE_PALACE[effectiveHourStemPalace]].originalStar;
  const isFanYinDoors =
    finalDoors[effectiveZhiShiPalace] ===
    PALACE_META[OPPOSITE_PALACE[effectiveZhiShiPalace]].originalDoor;

  // Bước 10: Ẩn Can
  const hiddenMap = computeHiddenStems({
    effectiveHourStem,
    zhiShiPalace: effectiveZhiShiPalace,
    earthStems,
    earthKyiStem,
    earthKyiHost,
    heavenStems: finalHeavenStems,
    heavenKyiStem: finalHeavenKyiStem,
    heavenKyiHost: finalHeavenKyiHost,
    isFuYin: isFuYinStars || isFuYinDoors,
    mode: input.hiddenStemMode,
  });

  // Bước 11: Mã Tinh & Không Vong
  const horsePalace = HORSE_PALACE_BY_BRANCH[calendar.pillars.hour.branch];

  const palaces = {} as Record<PalaceNumber, PalaceCell>;
  for (let n = 1; n <= 9; n++) {
    const p = n as PalaceNumber;
    const meta = PALACE_META[p];
    const hStem = finalHeavenStems[p];
    const hKyi = p === finalHeavenKyiHost ? finalHeavenKyiStem : null;
    const eStem = earthStems[p];
    const eKyi = p === earthKyiHost ? earthKyiStem : null;
    const star = finalStars[p];
    const starKyi: StarName | null = star === 'Thiên Nhuế' && input.panStyle === 'chuyen_ban' ? 'Thiên Cầm' : null;
    const door = finalDoors[p];

    palaces[p] = {
      palace: p,
      trigram: meta.trigram,
      direction: meta.direction,
      element: meta.element,
      deity: finalDeities[p],
      star,
      starKyi,
      door,
      heavenStem: hStem,
      heavenKyiStem: hKyi,
      earthStem: eStem,
      earthKyiStem: eKyi,
      hiddenStems: p === 5 ? [] : hiddenMap[p as OuterPalaceNumber],
      lifeStage: getStemLifeStageInPalace(hStem, p),
      starStrength: getStarSeasonalStrength(star, calendar.pillars.month.branch),
      doorStrength: getDoorSeasonalStrength(door, calendar.pillars.month.branch),
      tuHai: evaluateTuHai({
        palace: p,
        heavenStem: hStem,
        heavenKyiStem: hKyi,
        door,
        voidPalaces: hourXun.voidPalaces,
        dayVoidPalaces: dayXun.voidPalaces,
        horsePalace,
      }),
      structures: evaluatePalaceStructures(hStem, hKyi, eStem, eKyi),
      isZhiFu: p === finalZhiFuPalace,
      isZhiShi: p === finalZhiShiPalace,
    };
  }

  // Tìm cung Nhật Can & Thời Can trên Thiên Bàn
  const effectiveDayStem: QimenStem =
    calendar.pillars.day.stem === 'Giáp' ? dayXun.hideStem : calendar.pillars.day.stem;

  const findHeavenPalace = (stem: QimenStem): PalaceNumber => {
    for (const p of CLOCKWISE_RING) {
      const cell = palaces[p];
      if (cell.heavenStem === stem || cell.heavenKyiStem === stem) return p;
    }
    for (let n = 1; n <= 9; n++) {
      const cell = palaces[n as PalaceNumber];
      if (cell.heavenStem === stem || cell.heavenKyiStem === stem) return n as PalaceNumber;
    }
    return 2;
  };

  return {
    input,
    effectiveDateTime,
    trueSolarTime,
    calendar,
    dun,
    ju,
    yuanName,
    hourXun,
    dayXun,
    effectiveHourStem,
    zhiFuStar,
    zhiShiDoor,
    zhiFuPalace: finalZhiFuPalace,
    zhiShiPalace: finalZhiShiPalace,
    centerEarthStem,
    horsePalace,
    isFuYinStars,
    isFuYinDoors,
    isFanYinStars,
    isFanYinDoors,
    palaces,
    dayStemPalace: findHeavenPalace(effectiveDayStem),
    hourStemPalace: findHeavenPalace(effectiveHourStem),
  };
}

export function findStemHeavenPalace(chart: QimenChart, stem: QimenStem): PalaceNumber {
  for (const p of CLOCKWISE_RING) {
    const c = chart.palaces[p];
    if (c.heavenStem === stem || c.heavenKyiStem === stem) return p;
  }
  for (let n = 1; n <= 9; n++) {
    const c = chart.palaces[n as PalaceNumber];
    if (c.heavenStem === stem || c.heavenKyiStem === stem) return n as PalaceNumber;
  }
  return 2;
}

export { BRANCH_NUMBER };
