import { OuterPalaceNumber, PALACE_META, PalaceNumber, QimenStem } from './constants';
import { QimenChart } from './types';

export type VoidTransferMode = 'can_khong' | 'vien_khong';

/**
 * Cận Không (người ở trước mặt — Tiên Thiên -> Hậu Thiên, Book p. 195–196)
 * Khảm 1 -> Khôn 2; Cấn 8 -> Chấn 3; Chấn 3 -> Ly 9; Tốn 4 -> Đoài 7;
 * Ly 9 -> Càn 6; Khôn 2 -> Tốn 4; Đoài 7 -> Khảm 1; Càn 6 -> Cấn 8.
 */
export const CAN_KHONG_MAP: Record<OuterPalaceNumber, OuterPalaceNumber> = {
  1: 2,
  8: 3,
  3: 9,
  4: 7,
  9: 6,
  2: 4,
  7: 1,
  6: 8,
};

/**
 * Viễn Không (người không ở trước mặt / hỏi từ xa — Hậu Thiên -> Tiên Thiên, Book p. 196–198)
 * Đảo ngược của Cận Không.
 */
export const VIEN_KHONG_MAP: Record<OuterPalaceNumber, OuterPalaceNumber> = {
  2: 1,
  3: 8,
  9: 3,
  7: 4,
  6: 9,
  4: 2,
  1: 7,
  8: 6,
};

export interface VoidTransferResult {
  applicable: boolean;
  reason: 'void' | 'fu_yin' | 'none';
  mode: VoidTransferMode;
  originPalace: PalaceNumber;
  targetPalace: OuterPalaceNumber;
  originWeight: number; // 20%
  targetWeight: number; // 80%
  explanation: string;
}

export function getVoidTransfer(
  chart: QimenChart,
  palace: PalaceNumber,
  mode: VoidTransferMode = 'can_khong'
): VoidTransferResult {
  const outer: OuterPalaceNumber = palace === 5 ? 2 : (palace as OuterPalaceNumber);
  const cell = chart.palaces[outer];
  const isVoid = cell.tuHai.isVoid;
  const isFuYin = chart.isFuYinStars && chart.isFuYinDoors;

  const map = mode === 'can_khong' ? CAN_KHONG_MAP : VIEN_KHONG_MAP;
  const target = map[outer];
  const originMeta = PALACE_META[outer];
  const targetMeta = PALACE_META[target];

  const reason: VoidTransferResult['reason'] = isVoid ? 'void' : isFuYin ? 'fu_yin' : 'none';
  const modeLabel =
    mode === 'can_khong'
      ? 'Cận Không (Tiên Thiên → Hậu Thiên)'
      : 'Viễn Không (Hậu Thiên → Tiên Thiên)';

  return {
    applicable: reason !== 'none',
    reason,
    mode,
    originPalace: outer,
    targetPalace: target,
    originWeight: reason === 'none' ? 100 : 20,
    targetWeight: reason === 'none' ? 0 : 80,
    explanation:
      reason === 'none'
        ? `Cung ${originMeta.trigram} ${outer} không gặp Không Vong hay Phục Ngâm; vẫn giữ 100% tin tức tại cung gốc (có thể tham chiếu thêm phép chuyển ${modeLabel} → ${targetMeta.trigram} ${target} nếu muốn soi sâu).`
        : `${reason === 'void' ? 'Gặp Không Vong' : 'Gặp Phục Ngâm'} theo ${modeLabel}: Cung ${originMeta.trigram} ${outer} giữ 20% tin tức, 80% tin tức thực tế dịch chuyển sang cung ${targetMeta.trigram} ${target} (${targetMeta.direction}).`,
  };
}

export interface PhienCungStep {
  stepIndex: number; // 1, 2, 3
  direction: 'past' | 'future';
  fromPalace: PalaceNumber;
  toPalace: PalaceNumber;
  viaStem: QimenStem;
  description: string;
}

export interface RepeatedStemAlert {
  stem: QimenStem;
  count: number;
  sources: string[];
}

export interface PhienCungChain {
  startPalace: PalaceNumber;
  pastSteps: PhienCungStep[];
  futureSteps: PhienCungStep[];
  repeatedStems: RepeatedStemAlert[];
}

function findEarthStemPalace(chart: QimenChart, stem: QimenStem): PalaceNumber | null {
  for (const n of [1, 2, 3, 4, 6, 7, 8, 9] as OuterPalaceNumber[]) {
    const c = chart.palaces[n];
    if (c.earthStem === stem || c.earthKyiStem === stem) return n;
  }
  return null;
}

function findHeavenStemPalace(chart: QimenChart, stem: QimenStem): PalaceNumber | null {
  for (const n of [1, 2, 3, 4, 6, 7, 8, 9] as OuterPalaceNumber[]) {
    const c = chart.palaces[n];
    if (c.heavenStem === stem || c.heavenKyiStem === stem) return n;
  }
  return null;
}

/**
 * Phiên Cung Pháp (Kỳ Môn thông Lục Nhâm — Book tr. 200–202):
 * - Tiền căn (Quá khứ, tối đa 3 bước): Lấy Thiên Bàn Can của cung hiện tại → tìm cung có Địa Bàn Can cùng tên.
 * - Hậu quả (Tương lai, tối đa 3 bước): Lấy Địa Bàn Can của cung hiện tại → tìm cung có Thiên Bàn Can cùng tên.
 */
export function computePhienCung(
  chart: QimenChart,
  startPalace: PalaceNumber,
  options: { useKyiStem?: boolean; voidMode?: VoidTransferMode } = {}
): PhienCungChain {
  const effectiveStart: OuterPalaceNumber =
    startPalace === 5 ? 2 : (startPalace as OuterPalaceNumber);

  // Tiền căn (Past — tối đa 3 bước)
  const pastSteps: PhienCungStep[] = [];
  let curPast: PalaceNumber = effectiveStart;
  const visitedPast = new Set<PalaceNumber>([curPast]);

  for (let step = 1; step <= 3; step++) {
    const cell = chart.palaces[curPast];
    const stem = options.useKyiStem && cell.heavenKyiStem ? cell.heavenKyiStem : cell.heavenStem;
    if (!stem) break;
    const nextPalace = findEarthStemPalace(chart, stem);
    if (!nextPalace || nextPalace === curPast) break;

    const fromMeta = PALACE_META[curPast];
    const toMeta = PALACE_META[nextPalace];
    pastSteps.push({
      stepIndex: step,
      direction: 'past',
      fromPalace: curPast,
      toPalace: nextPalace,
      viaStem: stem,
      description: `Bước ${step} (Tiền căn): Thiên bàn ${stem} tại ${fromMeta.trigram} ${curPast} → Địa bàn ${stem} tại ${toMeta.trigram} ${nextPalace} (${toMeta.direction})`,
    });

    if (visitedPast.has(nextPalace)) break;
    visitedPast.add(nextPalace);
    curPast = nextPalace;
  }

  // Hậu quả (Future — tối đa 3 bước)
  const futureSteps: PhienCungStep[] = [];
  let curFuture: PalaceNumber = effectiveStart;
  const visitedFuture = new Set<PalaceNumber>([curFuture]);

  for (let step = 1; step <= 3; step++) {
    const cell = chart.palaces[curFuture];
    const stem = options.useKyiStem && cell.earthKyiStem ? cell.earthKyiStem : cell.earthStem;
    if (!stem) break;
    const nextPalace = findHeavenStemPalace(chart, stem);
    if (!nextPalace || nextPalace === curFuture) break;

    const fromMeta = PALACE_META[curFuture];
    const toMeta = PALACE_META[nextPalace];
    futureSteps.push({
      stepIndex: step,
      direction: 'future',
      fromPalace: curFuture,
      toPalace: nextPalace,
      viaStem: stem,
      description: `Bước ${step} (Hậu quả): Địa bàn ${stem} tại ${fromMeta.trigram} ${curFuture} → Thiên bàn ${stem} tại ${toMeta.trigram} ${nextPalace} (${toMeta.direction})`,
    });

    if (visitedFuture.has(nextPalace)) break;
    visitedFuture.add(nextPalace);
    curFuture = nextPalace;
  }

  // Kiểm tra các Can lặp lại trong cung gốc + cung chuyển (ví dụ: 2 chữ Canh!)
  const stemSources = new Map<QimenStem, string[]>();
  const addSource = (s: QimenStem | null | undefined, label: string) => {
    if (!s) return;
    const arr = stemSources.get(s) ?? [];
    arr.push(label);
    stemSources.set(s, arr);
  };

  const startCell = chart.palaces[effectiveStart];
  const startLabel = `${PALACE_META[effectiveStart].trigram} ${effectiveStart}`;
  addSource(startCell.heavenStem, `Thiên bàn ${startLabel}`);
  addSource(startCell.heavenKyiStem, `Thiên ký ${startLabel}`);
  addSource(startCell.earthStem, `Địa bàn ${startLabel}`);
  addSource(startCell.earthKyiStem, `Địa ký ${startLabel}`);
  for (const hs of startCell.hiddenStems) {
    addSource(hs, `Ẩn can ${startLabel}`);
  }

  // Nếu có Không Vong chuyển cung, xét thêm Can ở cung chuyển tới
  const vt = getVoidTransfer(chart, effectiveStart, options.voidMode ?? 'can_khong');
  if (vt.applicable) {
    const tCell = chart.palaces[vt.targetPalace];
    const tLabel = `${PALACE_META[vt.targetPalace].trigram} ${vt.targetPalace} (Chuyển cung)`;
    addSource(tCell.heavenStem, `Thiên bàn ${tLabel}`);
    addSource(tCell.earthStem, `Địa bàn ${tLabel}`);
    for (const hs of tCell.hiddenStems) {
      addSource(hs, `Ẩn can ${tLabel}`);
    }
  }

  // Nếu bước 1 Phiên Cung có trùng Can nổi bật giữa các tầng
  const repeatedStems: RepeatedStemAlert[] = [];
  for (const [stem, sources] of stemSources.entries()) {
    if (sources.length >= 2) {
      repeatedStems.push({ stem, count: sources.length, sources });
    }
  }

  return {
    startPalace: effectiveStart,
    pastSteps,
    futureSteps,
    repeatedStems,
  };
}
