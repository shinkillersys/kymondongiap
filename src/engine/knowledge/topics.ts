import {
  DOOR_ELEMENT,
  DoorName,
  PALACE_META,
  PalaceNumber,
  QimenStem,
  STAR_ELEMENT,
  StarName,
  STEM_ELEMENT,
  describeElementRelation,
  getElementRelation,
} from '../qimen/constants';
import { computePhienCung, getVoidTransfer, VoidTransferMode } from '../qimen/transfer';
import { NienMenhPerson, PalaceCell, QimenChart } from '../qimen/types';
import { analyzePalaceFengShui } from './fengshui';
import {
  DEITY_KNOWLEDGE,
  PALACE_BODY_PARTS,
  STEM_KNOWLEDGE,
} from './symbols';

export type TopicId =
  | 'phong_thuy'
  | 'cong_viec'
  | 'tai_loc'
  | 'tinh_duyen'
  | 'suc_khoe'
  | 'tim_do'
  | 'xuat_hanh_chung';

export interface TopicDef {
  id: TopicId;
  label: string;
  shortDesc: string;
}

export const TOPICS: readonly TopicDef[] = [
  { id: 'phong_thuy', label: 'Phong thủy & Đồ vật', shortDesc: 'Nội ngoại cảnh, vị trí ngủ/làm việc, hóa giải Tứ Hại' },
  { id: 'cong_viec', label: 'Công việc & Sự nghiệp', shortDesc: 'Khai Môn, Nhật/Thời Can, thăng tiến & áp lực' },
  { id: 'tai_loc', label: 'Tài lộc & Kinh doanh', shortDesc: 'Sinh Môn (lợi nhuận), Mậu (vốn), dòng tiền' },
  { id: 'tinh_duyen', label: 'Tình duyên & Hôn nhân', shortDesc: 'Lục Hợp, Ất (nữ), Canh (nam), đối chiếu Niên Mệnh' },
  { id: 'suc_khoe', label: 'Sức khỏe & Bệnh tật', shortDesc: 'Thiên Nhuế (bệnh), Thiên Tâm (thuốc), bộ vị cơ thể' },
  { id: 'tim_do', label: 'Tìm đồ & Tìm người', shortDesc: 'Thời Can, phương vị, Không Vong chuyển cung' },
  { id: 'xuat_hanh_chung', label: 'Xuất hành & Hỏi việc', shortDesc: 'Nhật vs Thời, Trị Phù/Trị Sử, hướng cát hung' },
];

export interface ReadingSection {
  title: string;
  items: string[];
}

export interface TopicReadingResult {
  topic: TopicId;
  topicLabel: string;
  verdict: 'Cát lợi' | 'Trung bình / Cần khéo xử lý' | 'Hung / Nhiều trở ngại';
  summary: string;
  primaryPalaces: Array<{ role: string; palace: PalaceNumber }>;
  sections: ReadingSection[];
}

function findDoorPalace(chart: QimenChart, door: DoorName): PalaceNumber {
  for (let n = 1; n <= 9; n++) {
    if (chart.palaces[n as PalaceNumber].door === door) return n as PalaceNumber;
  }
  return 2;
}

function findStarPalace(chart: QimenChart, star: StarName): PalaceNumber {
  for (let n = 1; n <= 9; n++) {
    const c = chart.palaces[n as PalaceNumber];
    if (c.star === star || c.starKyi === star) return n as PalaceNumber;
  }
  return 2;
}

function findDeityPalace(chart: QimenChart, deity: PalaceCell['deity']): PalaceNumber {
  for (let n = 1; n <= 9; n++) {
    if (chart.palaces[n as PalaceNumber].deity === deity) return n as PalaceNumber;
  }
  return 2;
}

function findStemPalace(chart: QimenChart, stem: QimenStem): PalaceNumber {
  for (let n = 1; n <= 9; n++) {
    const c = chart.palaces[n as PalaceNumber];
    if (c.heavenStem === stem || c.heavenKyiStem === stem) return n as PalaceNumber;
  }
  return 2;
}

function describeCellBrief(cell: PalaceCell): string {
  const meta = PALACE_META[cell.palace];
  const flags: string[] = [];
  if (cell.tuHai.isVoid) flags.push('Không Vong');
  if (cell.tuHai.isHorse) flags.push('Mã Tinh');
  if (cell.tuHai.kichHinh.length) flags.push(`Kích Hình(${cell.tuHai.kichHinh.join(',')})`);
  if (cell.tuHai.nhapMo.length) flags.push(`Nhập Mộ(${cell.tuHai.nhapMo.join(',')})`);
  if (cell.tuHai.monBuc) flags.push('Môn Bức');
  const flagStr = flags.length ? ` · ⚠ ${flags.join(', ')}` : '';
  const st = cell.structures[0];
  return `Cung ${meta.trigram} ${cell.palace} (${meta.direction}): ${cell.deity ?? '-'} | ${cell.star ?? '-'}${cell.starKyi ? `+${cell.starKyi}` : ''} | ${cell.door ?? '-'} | Thiên ${cell.heavenStem ?? '-'}/Địa ${cell.earthStem ?? '-'}${st ? ` (${st.name})` : ''}${flagStr}`;
}

function scorePalace(cell: PalaceCell): number {
  let score = 0;
  if (cell.door === 'Hưu Môn' || cell.door === 'Sinh Môn' || cell.door === 'Khai Môn') score += 2;
  if (cell.door === 'Tử Môn' || cell.door === 'Kinh Môn' || cell.door === 'Thương Môn') score -= 2;
  if (cell.deity === 'Trị Phù' || cell.deity === 'Thái Âm' || cell.deity === 'Lục Hợp' || cell.deity === 'Cửu Thiên') score += 1;
  if (cell.deity === 'Bạch Hổ' || cell.deity === 'Huyền Vũ' || cell.deity === 'Đằng Xà') score -= 1;
  const st = cell.structures[0];
  if (st?.rating === 'cat') score += 2;
  if (st?.rating === 'hung') score -= 2;
  if (cell.tuHai.kichHinh.length) score -= 2;
  if (cell.tuHai.nhapMo.length) score -= 1;
  if (cell.tuHai.monBuc) score -= 2;
  if (cell.tuHai.isVoid) score -= 1;
  return score;
}

export function analyzeTopic(
  chart: QimenChart,
  topic: TopicId,
  options: {
    selectedPalace?: PalaceNumber;
    nienMenhList?: NienMenhPerson[];
    voidMode?: VoidTransferMode;
  } = {}
): TopicReadingResult {
  const voidMode = options.voidMode ?? 'can_khong';
  const nienMenhList = options.nienMenhList ?? [];
  const dayPalace = chart.dayStemPalace;
  const hourPalace = chart.hourStemPalace;
  const dayCell = chart.palaces[dayPalace];
  const hourCell = chart.palaces[hourPalace];

  const primaryPalaces: Array<{ role: string; palace: PalaceNumber }> = [];
  const sections: ReadingSection[] = [];
  let verdict: TopicReadingResult['verdict'] = 'Trung bình / Cần khéo xử lý';
  let summary = '';

  const globalFlags: string[] = [];
  if (chart.isFuYinStars && chart.isFuYinDoors) {
    globalFlags.push('Toàn bàn Phục Ngâm: sự việc tĩnh tại, chậm chuyển biến, nên dùng Chuyển Cung để xem diễn biến sâu.');
  } else if (chart.isFanYinStars || chart.isFanYinDoors) {
    globalFlags.push('Bàn gặp Phản Ngâm: sự việc biến động nhanh, dễ đảo chiều hoặc đi rồi quay lại.');
  }

  const nienMenhNotes = nienMenhList.map((p) => {
    const c = chart.palaces[p.palace];
    const vt = getVoidTransfer(chart, p.palace, voidMode);
    return `Niên mệnh ${p.label} (${p.stem} ${p.branch} ${p.birthYear}) → ${describeCellBrief(c)}${vt.applicable ? ` → Chuyển cung ${PALACE_META[vt.targetPalace].trigram} ${vt.targetPalace} (80%)` : ''}`;
  });

  if (topic === 'phong_thuy') {
    const focusPalace = options.selectedPalace && options.selectedPalace !== 5 ? options.selectedPalace : hourPalace;
    const fsReport = analyzePalaceFengShui(chart, focusPalace, voidMode);
    const bedPalace = findDoorPalace(chart, 'Hưu Môn');
    const workPalace = findDoorPalace(chart, 'Khai Môn');
    const doorPalace = chart.zhiShiPalace;
    const wealthPalace = findDoorPalace(chart, 'Sinh Môn');

    primaryPalaces.push(
      { role: 'Cung đang soi', palace: focusPalace },
      { role: 'Phòng ngủ (Hưu)', palace: bedPalace },
      { role: 'Bàn làm việc (Khai)', palace: workPalace },
      { role: 'Cửa chính (Trị Sử)', palace: doorPalace }
    );

    const sc = scorePalace(chart.palaces[focusPalace]);
    verdict = sc >= 2 ? 'Cát lợi' : sc <= -2 ? 'Hung / Nhiều trở ngại' : 'Trung bình / Cần khéo xử lý';
    summary = `Soi phong thủy tại ${fsReport.label}: khu vực mang dấu hiệu ${fsReport.zones.join(', ')}. ${fsReport.clues[0]?.title ?? 'Khí trường tương đối ổn định'}.`;

    sections.push({
      title: `1. Chi tiết cung đang soi — ${fsReport.label}`,
      items: [
        describeCellBrief(chart.palaces[focusPalace]),
        `Công năng dễ ứng: ${fsReport.zones.join(' · ')}`,
        `Đồ vật / hình tượng dễ thấy: ${fsReport.detectedObjects.join(', ')}`,
      ],
    });
    sections.push({
      title: '2. Phân vùng Nội Cảnh & Ngoại Cảnh toàn nhà',
      items: [
        `Vị trí Ngủ / Nghỉ (Hưu Môn): ${PALACE_META[bedPalace].direction} (${PALACE_META[bedPalace].trigram} ${bedPalace}) — ${describeCellBrief(chart.palaces[bedPalace])}`,
        `Vị trí Làm việc (Khai Môn): ${PALACE_META[workPalace].direction} (${PALACE_META[workPalace].trigram} ${workPalace}) — ${describeCellBrief(chart.palaces[workPalace])}`,
        `Tài vị / Tụ khí (Sinh Môn): ${PALACE_META[wealthPalace].direction} (${PALACE_META[wealthPalace].trigram} ${wealthPalace})`,
        `Cửa / Luồng khí vào (Trị Sử ${chart.zhiShiDoor}): ${PALACE_META[doorPalace].direction} (${PALACE_META[doorPalace].trigram} ${doorPalace})`,
      ],
    });
    sections.push({
      title: '3. Hóa giải Tứ Hại (Di Tinh Hoán Đấu)',
      items: fsReport.remedies,
    });
  } else if (topic === 'cong_viec') {
    const khaiPalace = findDoorPalace(chart, 'Khai Môn');
    const triPhuPalace = chart.zhiFuPalace;
    const khaiCell = chart.palaces[khaiPalace];
    const relDayToKhai = getElementRelation(PALACE_META[dayPalace].element, PALACE_META[khaiPalace].element);
    const relKhaiToDay = getElementRelation(PALACE_META[khaiPalace].element, PALACE_META[dayPalace].element);

    primaryPalaces.push(
      { role: 'Bản thân (Nhật Can)', palace: dayPalace },
      { role: 'Công việc (Khai Môn)', palace: khaiPalace },
      { role: 'Cấp trên (Trị Phù)', palace: triPhuPalace },
      { role: 'Diễn biến (Thời Can)', palace: hourPalace }
    );

    const sc = scorePalace(khaiCell) + scorePalace(dayCell) + (relKhaiToDay === 'sinh_xuat' || relDayToKhai === 'ty_hoa' ? 2 : 0);
    verdict = sc >= 2 ? 'Cát lợi' : sc <= -2 ? 'Hung / Nhiều trở ngại' : 'Trung bình / Cần khéo xử lý';
    summary = `Khai Môn (công việc) đóng tại ${PALACE_META[khaiPalace].trigram} ${khaiPalace} (${PALACE_META[khaiPalace].direction}); cung Công việc đối với Nhật Can là "${describeElementRelation(relKhaiToDay)}".`;

    const phien = computePhienCung(chart, khaiPalace, { voidMode });
    sections.push({
      title: '1. Dụng Thần Công Việc & Bản Thân',
      items: [
        `Nhật Can (${chart.calendar.pillars.day.stem}): ${describeCellBrief(dayCell)}`,
        `Khai Môn (Công việc): ${describeCellBrief(khaiCell)}`,
        `Trị Phù (Lãnh đạo/Quý nhân): ${describeCellBrief(chart.palaces[triPhuPalace])}`,
        `Tương quan Khai Môn → Nhật Can: ${describeElementRelation(relKhaiToDay)} (${PALACE_META[khaiPalace].element} vs ${PALACE_META[dayPalace].element}).`,
        ...nienMenhNotes,
      ],
    });
    sections.push({
      title: '2. Diễn biến quá khứ – tương lai (Phiên Cung Khai Môn)',
      items: [
        ...(phien.pastSteps.length ? phien.pastSteps.map((s) => s.description) : ['Không có bước Phiên Cung Tiền căn nổi bật.']),
        ...(phien.futureSteps.length ? phien.futureSteps.map((s) => s.description) : ['Không có bước Phiên Cung Hậu quả nổi bật.']),
      ],
    });
    sections.push({
      title: '3. Khuyến nghị hành động',
      items: [
        khaiCell.tuHai.isVoid
          ? `Khai Môn gặp Không Vong → Công việc hiện tại dễ biến động hoặc sắp chuyển hướng sang ${PALACE_META[getVoidTransfer(chart, khaiPalace, voidMode).targetPalace].direction}.`
          : 'Khai Môn thực khí, giữ đúng nhịp độ và bám sát đầu việc chính.',
        khaiCell.tuHai.kichHinh.length || khaiCell.tuHai.monBuc
          ? 'Cung công việc có Tứ Hại: tránh đối đầu trực diện, rà soát kỹ giấy tờ và dọn gọn khu vực hướng ' + PALACE_META[khaiPalace].direction + '.'
          : 'Ít cản trở nội tại; có thể chủ động đề xuất, mở rộng hoặc ứng tuyển.',
      ],
    });
  } else if (topic === 'tai_loc') {
    const sinhPalace = findDoorPalace(chart, 'Sinh Môn');
    const mauPalace = findStemPalace(chart, 'Mậu');
    const sinhCell = chart.palaces[sinhPalace];
    const mauCell = chart.palaces[mauPalace];
    const relSinhToDay = getElementRelation(PALACE_META[sinhPalace].element, PALACE_META[dayPalace].element);

    primaryPalaces.push(
      { role: 'Lợi nhuận (Sinh Môn)', palace: sinhPalace },
      { role: 'Tiền vốn (Mậu)', palace: mauPalace },
      { role: 'Bản thân (Nhật Can)', palace: dayPalace }
    );

    const sc = scorePalace(sinhCell) + scorePalace(mauCell);
    verdict = sc >= 2 ? 'Cát lợi' : sc <= -2 ? 'Hung / Nhiều trở ngại' : 'Trung bình / Cần khéo xử lý';
    summary = `Sinh Môn (lợi nhuận) tại ${PALACE_META[sinhPalace].trigram} ${sinhPalace}, Mậu (vốn) tại ${PALACE_META[mauPalace].trigram} ${mauPalace}. Sinh Môn đối Nhật Can: ${describeElementRelation(relSinhToDay)}.`;

    sections.push({
      title: '1. Phân tích Vốn (Mậu) & Lợi Nhuận (Sinh Môn)',
      items: [
        `Sinh Môn (Lợi nhuận): ${describeCellBrief(sinhCell)}`,
        `Giáp Tý Mậu (Tiền vốn): ${describeCellBrief(mauCell)}`,
        `Nhật Can (Người cầu tài): ${describeCellBrief(dayCell)}`,
        ...nienMenhNotes,
      ],
    });
    sections.push({
      title: '2. Đánh giá dòng tiền & rủi ro',
      items: [
        relSinhToDay === 'sinh_xuat' || relSinhToDay === 'ty_hoa'
          ? 'Sinh Môn sinh/hòa Nhật Can: tiền có xu hướng chảy về phía mình, thuận lợi thu lợi.'
          : 'Sinh Môn chưa sinh trực tiếp Nhật Can: cần bỏ công sức, xoay vòng vốn khéo hoặc hợp tác thêm bên thứ ba.',
        mauCell.tuHai.kichHinh.length || mauCell.tuHai.nhapMo.length
          ? '⚠ Mậu (Tiền vốn) gặp Kích Hình hoặc Nhập Mộ: cẩn thận vốn bị kẹt, giải ngân chậm hoặc hao hụt do sai sót.'
          : 'Tiền vốn (Mậu) tương đối an toàn, có thể cân nhắc xoay vòng.',
      ],
    });
  } else if (topic === 'tinh_duyen') {
    const lucHopPalace = findDeityPalace(chart, 'Lục Hợp');
    const atPalace = findStemPalace(chart, 'Ất');
    const canhPalace = findStemPalace(chart, 'Canh');
    const lucHopCell = chart.palaces[lucHopPalace];
    const relAtCanh = getElementRelation(PALACE_META[atPalace].element, PALACE_META[canhPalace].element);

    primaryPalaces.push(
      { role: 'Mối quan hệ (Lục Hợp)', palace: lucHopPalace },
      { role: 'Nữ / Vợ (Ất)', palace: atPalace },
      { role: 'Nam / Chồng (Canh)', palace: canhPalace }
    );

    const sc = scorePalace(lucHopCell) + (relAtCanh === 'ty_hoa' || relAtCanh === 'sinh_nhap' || relAtCanh === 'sinh_xuat' ? 2 : -1);
    verdict = sc >= 2 ? 'Cát lợi' : sc <= -2 ? 'Hung / Nhiều trở ngại' : 'Trung bình / Cần khéo xử lý';
    summary = `Lục Hợp tại ${PALACE_META[lucHopPalace].trigram} ${lucHopPalace}; Ất (${PALACE_META[atPalace].trigram} ${atPalace}) và Canh (${PALACE_META[canhPalace].trigram} ${canhPalace}) tương tác theo thế ${describeElementRelation(relAtCanh)}.`;

    sections.push({
      title: '1. Dụng Thần Hôn Nhân & Hai Phía',
      items: [
        `Lục Hợp (Duyên/Kết nối): ${describeCellBrief(lucHopCell)}`,
        `Ất Kỳ (Nữ giới/Vợ): ${describeCellBrief(chart.palaces[atPalace])}`,
        `Canh Kim (Nam giới/Chồng): ${describeCellBrief(chart.palaces[canhPalace])}`,
        ...nienMenhNotes,
      ],
    });
    sections.push({
      title: '2. Dấu hiệu hòa hợp & lưu ý',
      items: [
        lucHopCell.tuHai.isVoid
          ? 'Lục Hợp gặp Không Vong: tình cảm dễ có khoảng cách, người hỏi cần kiểm tra thêm cung Chuyển Cung để thấy bản chất.'
          : 'Lục Hợp đứng cung thực: mối quan hệ có nền tảng rõ ràng.',
        chart.palaces[atPalace].door === 'Đỗ Môn' || chart.palaces[canhPalace].door === 'Đỗ Môn'
          ? 'Có Đỗ Môn tham gia: một trong hai người đang giữ tâm sự riêng hoặc ngại chia sẻ thẳng.'
          : 'Giao tiếp hai bên cởi mở theo tính chất của cửa hiện diện.',
      ],
    });
  } else if (topic === 'suc_khoe') {
    const nhuePalace = findStarPalace(chart, 'Thiên Nhuế');
    const tamPalace = findStarPalace(chart, 'Thiên Tâm');
    const atPalace = findStemPalace(chart, 'Ất');
    const nhueCell = chart.palaces[nhuePalace];
    const relTamToNhue = getElementRelation(PALACE_META[tamPalace].element, PALACE_META[nhuePalace].element);

    primaryPalaces.push(
      { role: 'Bệnh tinh (Thiên Nhuế)', palace: nhuePalace },
      { role: 'Thầy thuốc (Thiên Tâm)', palace: tamPalace },
      { role: 'Thuốc/Điều trị (Ất)', palace: atPalace },
      { role: 'Người bệnh (Nhật Can)', palace: dayPalace }
    );

    verdict = relTamToNhue === 'khac_xuat' ? 'Cát lợi' : nhueCell.door === 'Tử Môn' ? 'Hung / Nhiều trở ngại' : 'Trung bình / Cần khéo xử lý';
    summary = `Bệnh tinh Thiên Nhuế đóng tại ${PALACE_META[nhuePalace].trigram} ${nhuePalace} (bộ vị: ${PALACE_BODY_PARTS[nhuePalace]}). Thiên Tâm tại ${PALACE_META[tamPalace].trigram} ${tamPalace}.`;

    sections.push({
      title: '1. Vị trí bệnh (Thiên Nhuế) & Điều trị (Thiên Tâm / Ất)',
      items: [
        `Thiên Nhuế (Ổ bệnh): ${describeCellBrief(nhueCell)}`,
        `Bộ vị liên quan tại cung bệnh: ${PALACE_BODY_PARTS[nhuePalace]} — kết hợp Thiên Can ${nhueCell.heavenStem ?? '-'}: ${nhueCell.heavenStem ? STEM_KNOWLEDGE[nhueCell.heavenStem].bodyParts.join(', ') : ''}.`,
        `Thiên Tâm (Bác sĩ): ${describeCellBrief(chart.palaces[tamPalace])}`,
        `Ất Kỳ (Thuốc/Đông y): ${describeCellBrief(chart.palaces[atPalace])}`,
        ...nienMenhNotes,
      ],
    });
    sections.push({
      title: '2. Tiên lượng điều trị',
      items: [
        relTamToNhue === 'khac_xuat'
          ? 'Thiên Tâm khắc Thiên Nhuế: phương pháp điều trị / bác sĩ chế ngự được bệnh, tín hiệu hồi phục tốt.'
          : 'Thiên Tâm chưa khắc trực tiếp Thiên Nhuế: nên thăm khám kỹ lưỡng hoặc kết hợp thêm hướng điều trị từ cung Ất Kỳ.',
        nhueCell.tuHai.isVoid
          ? 'Thiên Nhuế gặp Không Vong: bệnh mới dễ tự lui hoặc triệu chứng thực sự nằm ở cung chuyển tới (Chuyển Cung).'
          : 'Bệnh tình thể hiện rõ tại cung Thiên Nhuế.',
      ],
    });
  } else if (topic === 'tim_do') {
    const hourVt = getVoidTransfer(chart, hourPalace, voidMode);
    primaryPalaces.push(
      { role: 'Vật/Người cần tìm (Thời Can)', palace: hourPalace },
      { role: 'Người tìm (Nhật Can)', palace: dayPalace }
    );
    if (hourVt.applicable) {
      primaryPalaces.push({ role: 'Chuyển Cung 80%', palace: hourVt.targetPalace });
    }

    verdict = hourCell.tuHai.isVoid ? 'Trung bình / Cần khéo xử lý' : 'Cát lợi';
    summary = `Thời Can (${chart.effectiveHourStem}) đại diện vật/người cần tìm ở ${PALACE_META[hourPalace].trigram} ${hourPalace} (${PALACE_META[hourPalace].direction})${hourVt.applicable ? ` → Không Vong chuyển ${PALACE_META[hourVt.targetPalace].direction}` : ''}.`;

    const fsHour = analyzePalaceFengShui(chart, hourPalace, voidMode);
    sections.push({
      title: '1. Phương vị & Hình dáng nơi đồ vật đang ở',
      items: [
        `Cung Thời Can: ${describeCellBrief(hourCell)}`,
        `Gợi ý khu vực: ${fsHour.zones.join(' · ')} (hướng ${PALACE_META[hourPalace].direction}).`,
        `Đồ vật xung quanh dễ thấy: ${fsHour.detectedObjects.slice(0, 6).join(', ')}.`,
        ...(hourVt.applicable ? [hourVt.explanation] : []),
      ],
    });
    sections.push({
      title: '2. Khả năng tìm lại',
      items: [
        hourCell.deity === 'Huyền Vũ'
          ? 'Lâm Huyền Vũ: vật bị che khuất sau đồ tối màu/chất lỏng hoặc có người cầm nhầm, cần tìm ở góc khuất.'
          : `Lâm ${hourCell.deity ?? 'cát thần'}: ${hourCell.deity ? DEITY_KNOWLEDGE[hourCell.deity].places.join(', ') : ''}.`,
        hourCell.tuHai.nhapMo.length
          ? 'Gặp Nhập Mộ: vật đang nằm trong hộp, ngăn kéo, tủ kín hoặc bị vật khác đè lên.'
          : 'Không bị Nhập Mộ đè lấp nặng.',
      ],
    });
  } else {
    // xuat_hanh_chung
    const relTimeToDay = getElementRelation(PALACE_META[hourPalace].element, PALACE_META[dayPalace].element);
    primaryPalaces.push(
      { role: 'Người hỏi (Nhật Can)', palace: dayPalace },
      { role: 'Sự việc (Thời Can)', palace: hourPalace },
      { role: 'Trị Sử Môn', palace: chart.zhiShiPalace }
    );

    const sc = scorePalace(hourCell) + (relTimeToDay === 'sinh_xuat' || relTimeToDay === 'ty_hoa' ? 2 : -1);
    verdict = sc >= 2 ? 'Cát lợi' : sc <= -2 ? 'Hung / Nhiều trở ngại' : 'Trung bình / Cần khéo xử lý';
    summary = `Nhật Can (${PALACE_META[dayPalace].trigram} ${dayPalace}) gặp Thời Can (${PALACE_META[hourPalace].trigram} ${hourPalace}): Sự việc đối với Người hỏi ở thế ${describeElementRelation(relTimeToDay)}.`;

    const phienHour = computePhienCung(chart, hourPalace, { voidMode });
    sections.push({
      title: '1. Chủ (Nhật Can) vs Khách / Sự Việc (Thời Can)',
      items: [
        `Người hỏi (Nhật Can ${chart.calendar.pillars.day.stem}): ${describeCellBrief(dayCell)}`,
        `Sự việc (Thời Can ${chart.effectiveHourStem}): ${describeCellBrief(hourCell)}`,
        `Trị Sử Môn (${chart.zhiShiDoor}): ${describeCellBrief(chart.palaces[chart.zhiShiPalace])}`,
        `Tương quan Thời → Nhật: ${describeElementRelation(relTimeToDay)}.`,
        ...nienMenhNotes,
      ],
    });
    sections.push({
      title: '2. Phiên Cung Thời Can (Tiền căn & Hậu quả)',
      items: [
        ...(phienHour.pastSteps.length ? phienHour.pastSteps.map((s) => s.description) : ['Tiền căn: Khởi phát trực tiếp từ cung hiện tại.']),
        ...(phienHour.futureSteps.length ? phienHour.futureSteps.map((s) => s.description) : ['Hậu quả: Kết thúc/ổn định tại cung hiện tại.']),
      ],
    });
    sections.push({
      title: '3. Gợi ý phương hướng cát',
      items: [
        'Ưu tiên hướng có Hưu Môn, Sinh Môn, Khai Môn không phạm Tứ Hại khi xuất hành hoặc bàn việc.',
        `Mã Tinh tại ${PALACE_META[chart.horsePalace].trigram} ${chart.horsePalace} (${PALACE_META[chart.horsePalace].direction}): dễ có yếu tố di chuyển, tin tức nhanh hoặc thay đổi ở hướng này.`,
      ],
    });
  }

  if (globalFlags.length > 0) {
    sections.unshift({
      title: 'Lưu ý toàn bàn',
      items: globalFlags,
    });
  }

  const topicDef = TOPICS.find((t) => t.id === topic)!;
  return {
    topic,
    topicLabel: topicDef.label,
    verdict,
    summary,
    primaryPalaces,
    sections,
  };
}

export { DOOR_ELEMENT, STAR_ELEMENT, STEM_ELEMENT };
