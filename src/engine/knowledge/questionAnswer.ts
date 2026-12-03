import {
  DoorName,
  EarthlyBranch,
  PALACE_META,
  PalaceNumber,
  describeElementRelation,
  getElementRelation,
} from '../qimen/constants';
import { computePhienCung, getVoidTransfer, VoidTransferMode } from '../qimen/transfer';
import { NienMenhPerson, PalaceCell, QimenChart } from '../qimen/types';
import { analyzePalaceFengShui } from './fengshui';
import { TopicId, TOPICS, analyzeTopic } from './topics';

export type QuestionType = 'timing' | 'yes_no' | 'location_object' | 'general';

export interface TimingWindow {
  windowLabel: string;
  reason: string;
  priority: 'primary' | 'secondary';
  monthsAhead: number;
}

export interface QuestionAnswerResult {
  question: string;
  detectedTopic: TopicId;
  detectedTopicLabel: string;
  questionType: QuestionType;
  verdict: 'Cát lợi' | 'Trung bình / Cần khéo xử lý' | 'Hung / Nhiều trở ngại';
  headline: string;
  timingWindows: TimingWindow[];
  evidence: string[];
  actionAdvice: string[];
  focusPalace: PalaceNumber;
}

const BRANCH_TO_LUNAR_MONTH: Record<EarthlyBranch, number> = {
  Dần: 1,
  Mão: 2,
  Thìn: 3,
  Tị: 4,
  Ngọ: 5,
  Mùi: 6,
  Thân: 7,
  Dậu: 8,
  Tuất: 9,
  Hợi: 10,
  Tý: 11,
  Sửu: 12,
};

const CLASH_BRANCH: Record<EarthlyBranch, EarthlyBranch> = {
  Tý: 'Ngọ',
  Ngọ: 'Tý',
  Sửu: 'Mùi',
  Mùi: 'Sửu',
  Dần: 'Thân',
  Thân: 'Dần',
  Mão: 'Dậu',
  Dậu: 'Mão',
  Thìn: 'Tuất',
  Tuất: 'Thìn',
  Tị: 'Hợi',
  Hợi: 'Tị',
};

function normalizeVi(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function detectPalaceFromQuestion(question: string): PalaceNumber | null {
  const n = normalizeVi(question);
  if (n.includes('dong nam') || n.includes('ton 4') || n.includes('cung ton')) return 4;
  if (n.includes('tay nam') || n.includes('khon 2') || n.includes('cung khon')) return 2;
  if (n.includes('dong bac') || n.includes('can 8') || n.includes('cung can 8')) return 8;
  if (n.includes('tay bac') || n.includes('can 6') || n.includes('cung can 6')) return 6;
  if (n.includes('ly 9') || n.includes('cung ly') || /\bphuong nam\b|\bhuong nam\b|\bgoc nam\b/.test(n)) return 9;
  if (n.includes('kham 1') || n.includes('cung kham') || /\bbac\b/.test(n)) return 1;
  if (n.includes('chan 3') || n.includes('cung chan') || /\bdong\b/.test(n)) return 3;
  if (n.includes('doai 7') || n.includes('cung doai') || /\btay\b/.test(n)) return 7;
  return null;
}

export function detectQuestionIntent(
  question: string,
  fallbackTopic: TopicId
): { topic: TopicId; questionType: QuestionType; palaceHint: PalaceNumber | null } {
  const n = normalizeVi(question);
  const palaceHint = detectPalaceFromQuestion(question);

  let topic: TopicId = fallbackTopic;
  if (/(tim|mat|roi|that lac|trom|de quen)/.test(n)) {
    topic = 'tim_do';
  } else if (/(phong thuy|nha|phong|ban cat|ban lam viec|giuong|bep|cua|do vat|do gi|co gi|goc )/.test(n) || palaceHint !== null) {
    topic = 'phong_thuy';
  } else if (/(viec|cong viec|xin viec|co viec|phong van|job|thang chuc|nghi viec|su nghiep|luong|sep|cong ty|lam an)/.test(n)) {
    topic = 'cong_viec';
  } else if (/(tien|tai loc|kinh doanh|dau tu|lai|lo|no|ban hang|buon ban|giau|tai chinh)/.test(n)) {
    topic = 'tai_loc';
  } else if (/(yeu|tinh|cuoi|vo|chong|nguoi yeu|hon nhan|chia tay|crush|hen ho)/.test(n)) {
    topic = 'tinh_duyen';
  } else if (/(benh|om|dau|suc khoe|kham|khoi|thuoc|phau thuat)/.test(n)) {
    topic = 'suc_khoe';
  }

  let questionType: QuestionType = 'general';
  if (/(thang may|khi nao|bao gio|luc nao|ngay nao|nam nao|may thang|bao lau|bao gio co)/.test(n)) {
    questionType = 'timing';
  } else if (/(o dau|cho nao|huong nao|co gi|do gi|vi tri nao|la gi)/.test(n)) {
    questionType = 'location_object';
  } else if (/(co duoc khong|duoc khong|co nen|nen khong|on khong|tot khong|co viec khong|thanh cong khong|co kha quan|hop khong)/.test(n)) {
    questionType = 'yes_no';
  }

  return { topic, questionType, palaceHint };
}

function findDoorPalace(chart: QimenChart, door: DoorName): PalaceNumber {
  for (let n = 1; n <= 9; n++) {
    if (chart.palaces[n as PalaceNumber].door === door) return n as PalaceNumber;
  }
  return 2;
}

function formatLunarWindow(
  branch: EarthlyBranch,
  currentLunarMonth: number,
  currentSolarYear: number,
  currentSolarMonth: number
): { label: string; monthsAhead: number } {
  const targetLunarMonth = BRANCH_TO_LUNAR_MONTH[branch];
  let diff = targetLunarMonth - currentLunarMonth;
  if (diff <= 0) diff += 12;

  const approxDate = new Date(currentSolarYear, currentSolarMonth - 1 + diff, 15);
  const approxSolar = `${String(approxDate.getMonth() + 1).padStart(2, '0')}/${approxDate.getFullYear()}`;
  return {
    label: `Tháng ${targetLunarMonth} Âm (${branch}) · khoảng ${approxSolar} DL`,
    monthsAhead: diff,
  };
}

function addTimingCandidate(
  map: Map<number, TimingWindow>,
  branch: EarthlyBranch,
  reason: string,
  priority: 'primary' | 'secondary',
  chart: QimenChart
) {
  const targetLunarMonth = BRANCH_TO_LUNAR_MONTH[branch];
  const { label, monthsAhead } = formatLunarWindow(
    branch,
    chart.calendar.lunar.month,
    chart.effectiveDateTime.year,
    chart.effectiveDateTime.month
  );
  const existing = map.get(targetLunarMonth);
  if (!existing) {
    map.set(targetLunarMonth, { windowLabel: label, reason, priority, monthsAhead });
  } else if (priority === 'primary' && existing.priority === 'secondary') {
    map.set(targetLunarMonth, {
      windowLabel: label,
      reason: `${reason}; ${existing.reason}`,
      priority: 'primary',
      monthsAhead,
    });
  } else if (!existing.reason.includes(reason)) {
    existing.reason = `${existing.reason}; ${reason}`;
  }
}

function collectCellHazardSummary(cell: PalaceCell): string {
  const items: string[] = [];
  if (cell.tuHai.isVoid) items.push('Không Vong (chưa tụ lực ngay, chờ xung/điền thực)');
  if (cell.tuHai.kichHinh.length) items.push(`Kích Hình (${cell.tuHai.kichHinh.join(',')})`);
  if (cell.tuHai.nhapMo.length) items.push(`Nhập Mộ (${cell.tuHai.nhapMo.join(',')}) — đang bị nén/kẹt`);
  if (cell.tuHai.monBuc) items.push('Môn Bức — dễ tốn sức hoặc có cản trở');
  return items.length ? items.join('; ') : 'Không phạm Tứ Hại';
}

export function answerQuestion(
  chart: QimenChart,
  question: string,
  options: {
    fallbackTopic?: TopicId;
    selectedPalace?: PalaceNumber;
    nienMenhList?: NienMenhPerson[];
    voidMode?: VoidTransferMode;
  } = {}
): QuestionAnswerResult {
  const voidMode = options.voidMode ?? 'can_khong';
  const nienMenhList = options.nienMenhList ?? [];
  const selfPerson = nienMenhList.find((p) => p.id === 'self') ?? null;

  const { topic, questionType, palaceHint } = detectQuestionIntent(
    question,
    options.fallbackTopic ?? 'xuat_hanh_chung'
  );

  let focusPalace: PalaceNumber = palaceHint ?? options.selectedPalace ?? chart.hourStemPalace;
  if (!palaceHint) {
    if (topic === 'cong_viec') focusPalace = findDoorPalace(chart, 'Khai Môn');
    else if (topic === 'tai_loc') focusPalace = findDoorPalace(chart, 'Sinh Môn');
    else if (topic === 'tinh_duyen') {
      for (let n = 1; n <= 9; n++) {
        if (chart.palaces[n as PalaceNumber].deity === 'Lục Hợp') {
          focusPalace = n as PalaceNumber;
          break;
        }
      }
    } else if (topic === 'suc_khoe') {
      for (let n = 1; n <= 9; n++) {
        const c = chart.palaces[n as PalaceNumber];
        if (c.star === 'Thiên Nhuế' || c.starKyi === 'Thiên Nhuế') {
          focusPalace = n as PalaceNumber;
          break;
        }
      }
    } else if (topic === 'tim_do' || topic === 'xuat_hanh_chung') {
      focusPalace = chart.hourStemPalace;
    }
  }
  if (focusPalace === 5) focusPalace = 2;

  const focusMeta = PALACE_META[focusPalace];
  const focusCell = chart.palaces[focusPalace];
  const subjectPalace = selfPerson ? selfPerson.palace : chart.dayStemPalace;
  const subjectCell = chart.palaces[subjectPalace];
  const subjectLabel = selfPerson
    ? `Bản mệnh ${selfPerson.birthYear} (${selfPerson.stem} ${selfPerson.branch}) tại ${PALACE_META[subjectPalace].trigram} ${subjectPalace}`
    : `Nhật Can (${chart.calendar.pillars.day.stem}) tại ${PALACE_META[subjectPalace].trigram} ${subjectPalace}`;

  const topicReading = analyzeTopic(chart, topic, {
    selectedPalace: focusPalace,
    nienMenhList,
    voidMode,
  });

  // Compute Ứng Kỳ timing windows
  const timingMap = new Map<number, TimingWindow>();

  // 1) Dụng Thần palace branches (Trị Thực & Xung Thực / Xung Mộ / Xung Không)
  for (const br of focusMeta.branches) {
    if (focusCell.tuHai.isVoid) {
      addTimingCandidate(
        timingMap,
        CLASH_BRANCH[br],
        `Xung giải Không Vong của ${focusMeta.trigram} ${focusPalace}`,
        'primary',
        chart
      );
      addTimingCandidate(
        timingMap,
        br,
        `Điền thực cung ${focusMeta.trigram} ${focusPalace}`,
        'secondary',
        chart
      );
    } else if (focusCell.tuHai.nhapMo.length > 0) {
      addTimingCandidate(
        timingMap,
        CLASH_BRANCH[br],
        `Xung mở Mộ tại ${focusMeta.trigram} ${focusPalace}`,
        'primary',
        chart
      );
      addTimingCandidate(
        timingMap,
        br,
        `Đến kỳ cung ${focusMeta.trigram} ${focusPalace}`,
        'primary',
        chart
      );
    } else {
      addTimingCandidate(
        timingMap,
        br,
        `Ứng kỳ trực tiếp tại cung ${focusMeta.trigram} ${focusPalace}`,
        'primary',
        chart
      );
    }
  }

  // 2) Subject (Bản Mệnh / Nhật Can) void or clash release
  if (subjectCell.tuHai.isVoid || subjectCell.tuHai.nhapMo.length > 0) {
    for (const br of PALACE_META[subjectPalace].branches) {
      addTimingCandidate(
        timingMap,
        CLASH_BRANCH[br],
        `Xung giải ${subjectCell.tuHai.isVoid ? 'Không Vong' : 'Nhập Mộ'} cho ${selfPerson ? 'Bản mệnh của bạn' : 'Nhật Can'} (${PALACE_META[subjectPalace].trigram} ${subjectPalace})`,
        'secondary',
        chart
      );
    }
  }

  // 3) Mã Tinh (fast movement / news trigger)
  for (const br of PALACE_META[chart.horsePalace].branches) {
    addTimingCandidate(
      timingMap,
      br,
      `Động Mã Tinh tại ${PALACE_META[chart.horsePalace].trigram} ${chart.horsePalace} (tin mới / dịch chuyển nhanh)`,
      'secondary',
      chart
    );
  }

  const allWindows = Array.from(timingMap.values()).sort((a, b) => a.monthsAhead - b.monthsAhead);
  const primaries = allWindows.filter((w) => w.priority === 'primary').slice(0, 2);
  const secondaries = allWindows.filter((w) => w.priority === 'secondary').slice(0, 2);
  const timingWindows = [...primaries, ...secondaries].sort((a, b) => a.monthsAhead - b.monthsAhead);

  const relFocusToSubject = getElementRelation(focusMeta.element, PALACE_META[subjectPalace].element);
  const phien = computePhienCung(chart, focusPalace, { voidMode });
  const vt = getVoidTransfer(chart, focusPalace, voidMode);

  let headline = '';
  const evidence: string[] = [];
  const actionAdvice: string[] = [];

  if (questionType === 'location_object') {
    const fs = analyzePalaceFengShui(chart, focusPalace, voidMode);
    headline = `Tại ${fs.label}: nổi bật nhóm "${fs.zones.join(', ')}". Đồ vật/tượng dễ thấy: ${fs.detectedObjects.slice(0, 5).join(', ')}.`;
    evidence.push(
      `Cung ${focusMeta.trigram} ${focusPalace} có ${focusCell.deity ?? '-'} · ${focusCell.star ?? '-'} · ${focusCell.door ?? '-'} · Thiên ${focusCell.heavenStem ?? '-'} / Địa ${focusCell.earthStem ?? '-'}.`,
      `Trạng thái Tứ Hại: ${collectCellHazardSummary(focusCell)}.`
    );
    if (phien.repeatedStems.length > 0) {
      evidence.push(
        `Lặp Can qua các tầng: ${phien.repeatedStems.map((r) => `${r.count} chữ ${r.stem} (${r.sources.join(' + ')})`).join('; ')}.`
      );
    }
    if (vt.applicable) evidence.push(vt.explanation);
    actionAdvice.push(...fs.remedies.slice(0, 2));
  } else if (questionType === 'timing') {
    const primaryWin = timingWindows.find((w) => w.priority === 'primary') ?? timingWindows[0];
    const earliestWin = timingWindows[0];
    const currentStatus =
      focusCell.tuHai.nhapMo.length || focusCell.tuHai.isVoid || focusCell.tuHai.monBuc
        ? 'hiện tại đang có lực nén/chờ'
        : 'nền tảng hiện tại tương đối thông';

    headline =
      earliestWin && primaryWin && earliestWin.windowLabel !== primaryWin.windowLabel
        ? `Tín hiệu chuyển biến sớm từ ${earliestWin.windowLabel}; mốc dễ chốt/rõ nét nhất rơi vào ${primaryWin.windowLabel} (${currentStatus}).`
        : primaryWin
        ? `Mốc thời gian dễ ứng nhất là ${primaryWin.windowLabel} (${currentStatus}).`
        : topicReading.summary;

    evidence.push(
      `Dụng thần chính (${focusMeta.trigram} ${focusPalace} · ${focusCell.door ?? '-'}): ${collectCellHazardSummary(focusCell)}.`,
      `${subjectLabel} tương quan với cung Dụng thần ở thế "${describeElementRelation(relFocusToSubject)}".`
    );
    if (phien.futureSteps[0]) {
      evidence.push(`Phiên Cung tương lai bước 1: ${phien.futureSteps[0].description}.`);
    }
    if (vt.applicable) {
      evidence.push(vt.explanation);
    }
    actionAdvice.push(
      focusCell.tuHai.nhapMo.length || focusCell.tuHai.isVoid || focusCell.tuHai.monBuc
        ? `Giai đoạn hiện tại chưa bứt phá ngay được: nên chuẩn bị hồ sơ/kỹ năng kỹ lưỡng trước mốc ${earliestWin?.windowLabel ?? 'tới'} và giữ hướng ${focusMeta.direction} gọn gàng.`
        : `Dụng thần tương đối thuận, có thể chủ động hành động ngay từ tuần/tháng này và đón cơ hội vào ${primaryWin?.windowLabel ?? 'mốc tới'}.`
    );
  } else if (questionType === 'yes_no') {
    const isPositive = topicReading.verdict === 'Cát lợi';
    const isBlocked = topicReading.verdict.startsWith('Hung');
    headline = isPositive
      ? `Khả quan (${topicReading.verdict}): ${topicReading.summary}`
      : isBlocked
      ? `Chưa thuận lợi ngay (${topicReading.verdict}): ${topicReading.summary}`
      : `Có thể làm được nhưng cần khéo léo (${topicReading.verdict}): ${topicReading.summary}`;

    evidence.push(
      `Cung Dụng thần ${focusMeta.trigram} ${focusPalace} (${focusCell.door ?? '-'} · ${focusCell.star ?? '-'}): ${collectCellHazardSummary(focusCell)}.`,
      `${subjectLabel} vs Dụng thần: ${describeElementRelation(relFocusToSubject)}.`
    );
    if (phien.futureSteps[0]) {
      evidence.push(`Xu hướng tiếp theo (Phiên Cung): ${phien.futureSteps[0].description}.`);
    }
    actionAdvice.push(
      isPositive
        ? 'Tín hiệu ủng hộ, nên triển khai dứt khoát và tận dụng quý nhân từ hướng ' + focusMeta.direction + '.'
        : 'Cần tháo gỡ nút thắt ở cung ' + focusMeta.trigram + ' ' + focusPalace + ' trước khi quyết định lớn.'
    );
  } else {
    headline = topicReading.summary;
    evidence.push(
      `Trọng tâm tại ${focusMeta.trigram} ${focusPalace} (${focusCell.deity ?? '-'} · ${focusCell.star ?? '-'} · ${focusCell.door ?? '-'}): ${collectCellHazardSummary(focusCell)}.`,
      `${subjectLabel} đối chiếu Dụng thần: ${describeElementRelation(relFocusToSubject)}.`
    );
    if (phien.pastSteps[0]) evidence.push(`Tiền căn: ${phien.pastSteps[0].description}.`);
    if (phien.futureSteps[0]) evidence.push(`Hậu quả: ${phien.futureSteps[0].description}.`);
    actionAdvice.push(
      'Xem chi tiết từng mục bên dưới hoặc chuyển sang tab "Xuất Form LLM" để copy câu hỏi + toàn bộ tinh bàn cho ChatGPT/Gemini.'
    );
  }

  const detectedTopicLabel = TOPICS.find((t) => t.id === topic)?.label ?? topic;

  return {
    question: question.trim(),
    detectedTopic: topic,
    detectedTopicLabel,
    questionType,
    verdict: topicReading.verdict,
    headline,
    timingWindows,
    evidence,
    actionAdvice,
    focusPalace,
  };
}
