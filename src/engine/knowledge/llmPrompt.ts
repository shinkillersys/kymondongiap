import { PALACE_META, PalaceNumber } from '../qimen/constants';
import { computePhienCung, getVoidTransfer, VoidTransferMode } from '../qimen/transfer';
import { NienMenhPerson, QimenChart } from '../qimen/types';
import { analyzePalaceFengShui } from './fengshui';
import { TOPICS, TopicId } from './topics';

export type PromptDetailStyle = 'chi_tiet' | 'ngan_gon' | 'phong_thuy_chuyen_sau';

export interface LlmPromptOptions {
  chart: QimenChart;
  topic: TopicId;
  selectedPalace: PalaceNumber;
  voidMode: VoidTransferMode;
  nienMenhList: NienMenhPerson[];
  userQuestion: string;
  style: PromptDetailStyle;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function buildLlmPrompt(opts: LlmPromptOptions): string {
  const { chart, topic, selectedPalace, voidMode, nienMenhList, userQuestion, style } = opts;
  const dt = chart.effectiveDateTime;
  const lunar = chart.calendar.lunar;
  const p = chart.calendar.pillars;
  const topicLabel = TOPICS.find((t) => t.id === topic)?.label ?? topic;
  const focusPalace: PalaceNumber = selectedPalace === 5 ? 2 : selectedPalace;
  const voidTransfer = getVoidTransfer(chart, focusPalace, voidMode);
  const phienCung = computePhienCung(chart, focusPalace, { voidMode });
  const fs = analyzePalaceFengShui(chart, focusPalace, voidMode);

  const palaceRows: string[] = [];
  for (const num of [4, 9, 2, 3, 5, 7, 8, 1, 6] as PalaceNumber[]) {
    const c = chart.palaces[num];
    const meta = PALACE_META[num];
    const flags: string[] = [];
    if (c.isZhiFu) flags.push('Trị Phù');
    if (c.isZhiShi) flags.push('Trị Sử');
    if (c.tuHai.isVoid) flags.push('Không Vong (○)');
    if (c.tuHai.isHorse) flags.push('Mã Tinh');
    if (c.tuHai.kichHinh.length) flags.push(`Kích Hình(${c.tuHai.kichHinh.join(',')})`);
    if (c.tuHai.nhapMo.length) flags.push(`Nhập Mộ(${c.tuHai.nhapMo.join(',')})`);
    if (c.tuHai.monBuc) flags.push('Môn Bức');

    const hStemStr = `${c.heavenStem ?? '-'}${c.heavenKyiStem ? `/${c.heavenKyiStem}` : ''}`;
    const eStemStr = `${c.earthStem ?? '-'}${c.earthKyiStem ? `/${c.earthKyiStem}` : ''}`;
    const hiddenStr = c.hiddenStems.length ? c.hiddenStems.join(' ') : '-';
    const stStr = c.structures.map((s) => `${s.code}: ${s.name} [${s.rating}]`).join('; ') || '-';

    palaceRows.push(
      `| ${meta.trigram} ${num} (${meta.direction}) | ${c.deity ?? '-'} | ${c.star ?? '-'}${c.starKyi ? ` + ${c.starKyi}` : ''} (${c.starStrength ?? '-'}) | ${c.door ?? '-'} (${c.doorStrength ?? '-'}) | ${hStemStr} | ${eStemStr} | ${hiddenStr} | ${c.lifeStage ?? '-'} | ${flags.join(', ') || 'Không'} | ${stStr} |`
    );
  }

  const methodLabel =
    chart.input.juMethod === 'am_ban'
      ? 'Đạo Gia Âm Bàn (Vương Phượng Lân)'
      : chart.input.juMethod === 'chai_bu'
      ? 'Sách Bổ Pháp'
      : 'Trí Nhuận Pháp';
  const panLabel =
    chart.input.panStyle === 'chuyen_ban'
      ? 'Hoạt Bàn / Chuyển Bàn'
      : chart.input.panStyle === 'phi_ban'
      ? 'Phi Bàn'
      : 'Phi Toàn Bàn';

  const nienMenhBlock =
    nienMenhList.length > 0
      ? nienMenhList
          .map(
            (nm) =>
              `- **${nm.label}**: Sinh năm ${nm.birthYear} (${nm.stem} ${nm.branch}) → Lạc cung **${PALACE_META[nm.palace].trigram} ${nm.palace} (${PALACE_META[nm.palace].direction})**`
          )
          .join('\n')
      : '- Chưa nhập Niên Mệnh cụ thể (xét theo Nhật Can, Thời Can và Dụng Thần chuyên đề).';

  const styleInstruction =
    style === 'ngan_gon'
      ? 'Trình bày súc tích, đi thẳng vào kết luận và từng gạch đầu dòng cụ thể (mô tả rõ đồ vật/hướng/nguyên nhân/hành động).'
      : style === 'phong_thuy_chuyen_sau'
      ? 'Phân tích cực sâu về Phong thủy Đạo Gia Âm Bàn (Nội cảnh, Ngoại cảnh, đọc đồ vật từng tầng Thiên-Địa-Ẩn Can, lặp chữ Can, Phiên Cung 3 bước, Tứ Hại và phương án Di Tinh Hoán Đấu cụ thể từng vật).'
      : 'Phân tích đầy đủ, mạch lạc theo 5 phần: (1) Tổng quan Cục & Toàn bàn, (2) Phân tích Dụng Thần & Niên Mệnh, (3) Phiên Cung Tiền căn – Hậu quả & Chuyển Cung Không Vong, (4) Luận giải chi tiết câu hỏi/vấn đề, (5) Lời khuyên & Hóa giải (Di Tinh Hoán Đấu).';

  return `# YÊU CẦU LUẬN GIẢI KỲ MÔN ĐỘN GIÁP (${methodLabel.toUpperCase()})

Bạn là chuyên gia Kỳ Môn Độn Giáp theo hệ phái **Đạo Gia Âm Bàn — Vương Phượng Lân**.
Hãy luận giải hoàn toàn dựa trên dữ liệu tinh bàn dưới đây (KHÔNG tự ý an lại bàn hay nhầm lẫn sang Dương Bàn nếu tinh bàn là Âm Bàn).

## 1. BỐI CẢNH & CÂU HỎI CẦN LUẬN
- **Chuyên đề:** ${topicLabel}
- **Câu hỏi / Bối cảnh thực tế:** ${userQuestion.trim() || '(Chưa ghi câu hỏi cụ thể — hãy luận tổng quan chuyên đề đã chọn và điểm nổi bật nhất trên bàn)'}
- **Cung đang tập trung soi:** ${PALACE_META[focusPalace].trigram} ${focusPalace} (${PALACE_META[focusPalace].direction})

## 2. THÔNG TIN LẬP BÀN
- **Thời gian áp dụng:** ${pad2(dt.hour)}:${pad2(dt.minute)}:${pad2(dt.second ?? 0)} ngày ${pad2(dt.day)}/${pad2(dt.month)}/${dt.year} (Dương lịch)${chart.trueSolarTime ? ` — *Chân Thái Dương Thời (lệch ${chart.trueSolarTime.totalOffsetMinutes.toFixed(1)} phút)*` : ''}
- **Âm lịch:** Ngày ${lunar.day} tháng ${lunar.month}${lunar.isLeapMonth ? ' (nhuận)' : ''} năm ${lunar.year}
- **Tứ Trụ (Niên - Nguyệt - Nhật - Thời):** \`${p.year.name}\` · \`${p.month.name}\` · \`${p.day.name}\` · \`${p.hour.name}\`
- **Tiết khí:** ${chart.calendar.solarTerm.current.name} (Tiếp theo: ${chart.calendar.solarTerm.next.name})
- **Pháp & Bàn:** ${methodLabel} · ${panLabel}
- **Cục số:** **${chart.dun === 'yang' ? 'Dương' : 'Âm'} ${chart.ju} Cục**${chart.yuanName ? ` (${chart.yuanName})` : ''}
- **Tuần Thủ:** ${chart.hourXun.leader} (${chart.hourXun.hideStem}) | **Trị Phù:** ${chart.zhiFuStar} (tại ${PALACE_META[chart.zhiFuPalace].trigram} ${chart.zhiFuPalace}) | **Trị Sử:** ${chart.zhiShiDoor} (tại ${PALACE_META[chart.zhiShiPalace].trigram} ${chart.zhiShiPalace})
- **Không Vong (Tuần Giờ):** ${chart.hourXun.voidBranches.join(', ')} (Cung ${chart.hourXun.voidPalaces.map((x) => `${PALACE_META[x].trigram} ${x}`).join(', ')}) | **Mã Tinh:** ${PALACE_META[chart.horsePalace].trigram} ${chart.horsePalace}
- **Trạng thái đặc biệt:** ${chart.isFuYinStars && chart.isFuYinDoors ? 'Toàn bàn Phục Ngâm' : chart.isFanYinStars || chart.isFanYinDoors ? 'Gặp Phản Ngâm' : 'Bình thường'}
- **Vị trí Nhật Can (${p.day.stem}):** ${PALACE_META[chart.dayStemPalace].trigram} ${chart.dayStemPalace} | **Vị trí Thời Can (${chart.effectiveHourStem}):** ${PALACE_META[chart.hourStemPalace].trigram} ${chart.hourStemPalace}

### Niên Mệnh liên quan
${nienMenhBlock}

## 3. BẢNG CỬU CUNG CHI TIẾT
| Cung (Phương vị) | Bát Thần | Cửu Tinh | Bát Môn | Thiên Bàn | Địa Bàn | Ẩn Can | Trường Sinh | Trạng thái / Tứ Hại | Cách Cục |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${palaceRows.join('\n')}

## 4. DỮ LIỆU CHUYỂN CUNG & PHIÊN CUNG TẠI ${PALACE_META[focusPalace].trigram.toUpperCase()} ${focusPalace}
- **Chuyển Cung Không Vong / Phục Ngâm (${voidMode === 'can_khong' ? 'Cận Không' : 'Viễn Không'}):** ${voidTransfer.explanation}
- **Phiên Cung Tiền căn (Quá khứ 3 bước):**
${phienCung.pastSteps.length ? phienCung.pastSteps.map((s) => `  - ${s.description}`).join('\n') : '  - Không dịch tiếp.'}
- **Phiên Cung Hậu quả (Tương lai 3 bước):**
${phienCung.futureSteps.length ? phienCung.futureSteps.map((s) => `  - ${s.description}`).join('\n') : '  - Không dịch tiếp.'}
- **Can lặp khí / Tượng vật nhận diện nhanh:** ${phienCung.repeatedStems.length ? phienCung.repeatedStems.map((r) => `${r.stem} (×${r.count}: ${r.sources.join(', ')})`).join('; ') : 'Không có Can lặp nổi bật'}; Đồ vật gợi ý: ${fs.detectedObjects.slice(0, 8).join(', ')}.

## 5. YÊU CẦU TRÌNH BÀY
${styleInstruction}
`;
}
