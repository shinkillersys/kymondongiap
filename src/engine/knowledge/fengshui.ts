import { PALACE_META, PalaceNumber, QimenStem } from '../qimen/constants';
import { computePhienCung, getVoidTransfer, VoidTransferMode } from '../qimen/transfer';
import { PalaceCell, QimenChart } from '../qimen/types';
import { DEITY_KNOWLEDGE, DOOR_KNOWLEDGE, STAR_KNOWLEDGE, STEM_KNOWLEDGE } from './symbols';

export interface FengShuiClue {
  category: 'noi_canh' | 'ngoai_canh' | 'do_vat' | 'hoa_giai';
  title: string;
  detail: string;
  severity: 'info' | 'warn' | 'good';
}

export interface PalaceFengShuiReport {
  palace: PalaceNumber;
  label: string;
  zones: string[];
  detectedObjects: string[];
  clues: FengShuiClue[];
  remedies: string[];
}

function collectCellStems(cell: PalaceCell): QimenStem[] {
  const stems: QimenStem[] = [];
  if (cell.heavenStem) stems.push(cell.heavenStem);
  if (cell.heavenKyiStem) stems.push(cell.heavenKyiStem);
  if (cell.earthStem) stems.push(cell.earthStem);
  if (cell.earthKyiStem) stems.push(cell.earthKyiStem);
  return stems;
}

export function analyzePalaceFengShui(
  chart: QimenChart,
  palace: PalaceNumber,
  voidMode: VoidTransferMode = 'can_khong'
): PalaceFengShuiReport {
  const effectivePalace: PalaceNumber = palace === 5 ? 2 : palace;
  const cell = chart.palaces[effectivePalace];
  const meta = PALACE_META[effectivePalace];
  const voidTransfer = getVoidTransfer(chart, effectivePalace, voidMode);
  const phienCung = computePhienCung(chart, effectivePalace, { voidMode });

  const allStems = [...collectCellStems(cell), ...cell.hiddenStems];
  const transferCell = voidTransfer.applicable ? chart.palaces[voidTransfer.targetPalace] : null;
  const combinedStems = transferCell
    ? [...allStems, ...collectCellStems(transferCell)]
    : allStems;

  const hasStem = (s: QimenStem) => combinedStems.includes(s);
  const countStem = (s: QimenStem) => combinedStems.filter((x) => x === s).length;

  const zones: string[] = [];
  const detectedObjects: string[] = [];
  const clues: FengShuiClue[] = [];
  const remedies: string[] = [];

  // 1. Nhận diện Nội cảnh (Book tr. 432)
  if (cell.door === 'Hưu Môn' || (hasStem('Ất') && cell.deity === 'Lục Hợp')) {
    zones.push('Phòng ngủ / Chỗ nghỉ ngơi');
    clues.push({
      category: 'noi_canh',
      title: 'Dấu hiệu Giường ngủ / Nơi nghỉ ngơi',
      detail: 'Hưu Môn / Ất Mộc / Lục Hợp tụ tại cung này (theo tr. 432: Hưu Môn, Ất lâm đào hoa đại biểu giường ngủ).',
      severity: 'good',
    });
  }
  if (cell.door === 'Khai Môn' || cell.deity === 'Trị Phù' || cell.star === 'Thiên Phụ') {
    zones.push('Bàn làm việc / Góc học tập / Công việc');
    clues.push({
      category: 'noi_canh',
      title: 'Dấu hiệu Khu vực làm việc / Học tập',
      detail: 'Khai Môn, Trị Phù hoặc Thiên Phụ chủ về bàn làm việc, sổ sách, thiết bị xử lý công việc.',
      severity: 'good',
    });
  }
  if (
    (cell.isZhiShi && (cell.tuHai.isHorse || hasStem('Nhâm') || hasStem('Quý'))) ||
    cell.star === 'Thiên Xung'
  ) {
    zones.push('Cửa ra vào / Lối đi chính');
    clues.push({
      category: 'noi_canh',
      title: 'Dấu hiệu Cửa / Lối đi',
      detail: 'Trị Sử lâm Mã Tinh hoặc Nhâm/Quý Thủy là tượng cửa ra vào, hành lang di chuyển (tr. 432).',
      severity: 'info',
    });
  }
  if ((hasStem('Nhâm') || hasStem('Quý')) && (cell.door === 'Kinh Môn' || cell.deity === 'Huyền Vũ')) {
    zones.push('Phòng tắm / WC / Khu vực nước');
    clues.push({
      category: 'noi_canh',
      title: 'Dấu hiệu Phòng tắm / Nhà vệ sinh / Nguồn nước',
      detail: 'Nhâm, Quý Thủy gặp Kinh Môn hoặc Huyền Vũ đại biểu phòng tắm, toilet, bồn rửa hoặc đường ống nước (tr. 432).',
      severity: 'info',
    });
  }
  if ((hasStem('Bính') || hasStem('Đinh')) && (cell.star === 'Thiên Anh' || cell.deity === 'Đằng Xà')) {
    zones.push('Bếp / Khu vực thiết bị điện – chiếu sáng');
  }
  if (cell.door === 'Tử Môn' || (hasStem('Kỷ') && cell.deity === 'Cửu Địa')) {
    zones.push('Kho chứa đồ / Góc ít dùng');
  }

  // 2. Nhận diện Đồ vật & Số lượng lặp (vd: 2 chữ Canh!)
  const canhCount = countStem('Canh');
  if (canhCount >= 2 || (hasStem('Canh') && (cell.deity === 'Bạch Hổ' || cell.star === 'Thiên Trụ'))) {
    detectedObjects.push('Nhiều đồ kim loại lỉnh kỉnh, kéo, dao, dụng cụ sắt thép, vật sắc nhọn');
    clues.push({
      category: 'do_vat',
      title: `Tụ khí Kim mạnh (${canhCount} chữ Canh${cell.deity === 'Bạch Hổ' ? ' + Bạch Hổ' : ''})`,
      detail:
        'Canh là kim loại cứng, kéo, dao, máy móc, vật sắc nhọn. Khi xuất hiện từ 2 chữ Canh trở lên (hoặc qua Phiên Cung/Chuyển Cung) phản ánh khu vực này đang để nhiều kim loại lỉnh kỉnh, kéo cắt hoặc khung sắt.',
      severity: 'warn',
    });
  } else if (hasStem('Canh')) {
    detectedObjects.push('Vật dụng kim loại lớn, khung sắt hoặc đồ cắt gọt');
  }

  if (hasStem('Tân')) {
    detectedObjects.push('Kim loại nhỏ (chìa khóa, ốc vít, trang sức), hoặc đồ bị sứt mẻ/hư hỏng');
  }
  if (hasStem('Đinh')) {
    detectedObjects.push('Đèn bàn, điện thoại/laptop, giấy tờ chứng từ, kim/vật nhọn nhỏ');
  }
  if (hasStem('Bính')) {
    detectedObjects.push('Nguồn sáng mạnh, đồ điện tỏa nhiệt, đồ vật màu đỏ/nổi bật');
  }
  if (hasStem('Ất')) {
    detectedObjects.push('Vải vóc, cây cảnh nhỏ, hoa lá, thuốc men hoặc đồ gỗ cong mềm');
  }
  if (hasStem('Mậu')) {
    detectedObjects.push('Tủ/bàn dày chắc, hộp/thùng đồ, ví tiền/két hoặc đồ gốm sứ');
  }
  if (hasStem('Kỷ')) {
    detectedObjects.push('Đồ lặt vặt xếp lộn xộn, vật nhỏ nhiều mảnh hoặc góc khuất bụi');
  }
  if (hasStem('Nhâm') || hasStem('Quý')) {
    detectedObjects.push('Bình nước, ống dẫn, đồ uống, khăn ướt hoặc góc hơi ẩm');
  }

  // Thêm gợi ý từ Tinh / Môn / Thần
  if (cell.star) detectedObjects.push(...STAR_KNOWLEDGE[cell.star].objects.slice(0, 2));
  if (cell.door) detectedObjects.push(...DOOR_KNOWLEDGE[cell.door].objects.slice(0, 2));
  if (cell.deity) detectedObjects.push(...DEITY_KNOWLEDGE[cell.deity].objects.slice(0, 2));

  // 3. Ngoại cảnh (Book tr. 431–432)
  if (hasStem('Đinh') && hasStem('Mậu') && cell.deity === 'Bạch Hổ') {
    clues.push({
      category: 'ngoai_canh',
      title: 'Ngoại cảnh: Góc tường xung chiếu',
      detail: 'Đinh + Mậu lâm Bạch Hổ đại biểu bên ngoài hướng này dễ có góc tường nhọn chĩa tới (tr. 431).',
      severity: 'warn',
    });
  }
  if (cell.star === 'Thiên Trụ' && (cell.deity === 'Đằng Xà' || hasStem('Bính') || hasStem('Đinh'))) {
    clues.push({
      category: 'ngoai_canh',
      title: 'Ngoại cảnh: Cột điện / Trụ dây điện / Đèn đường',
      detail: 'Thiên Trụ lâm Đằng Xà, Bính hoặc Đinh đại biểu cột điện, tháp phát sóng hoặc dây điện chằng chịt (tr. 432).',
      severity: 'warn',
    });
  }
  if (cell.star === 'Thiên Trụ' && hasStem('Ất')) {
    clues.push({
      category: 'ngoai_canh',
      title: 'Ngoại cảnh: Cây lớn',
      detail: 'Thiên Trụ lâm Giáp/Ất đại biểu bên ngoài có cây cao to (tr. 432).',
      severity: 'info',
    });
  }
  if ((hasStem('Canh') || hasStem('Tân')) && cell.tuHai.isVoid) {
    clues.push({
      category: 'ngoai_canh',
      title: 'Ngoại cảnh: Con đường / Lối đi bên ngoài',
      detail: 'Canh, Tân lạc cung lâm Không Vong thường ứng với con đường chạy qua hướng này (tr. 432).',
      severity: 'info',
    });
  }
  if ((hasStem('Nhâm') || hasStem('Quý')) && cell.tuHai.isVoid) {
    clues.push({
      category: 'ngoai_canh',
      title: 'Ngoại cảnh: Dòng nước / Cống thoát nước',
      detail: 'Nhâm, Quý lạc cung lâm Không Vong ứng với ao hồ, kênh rạch hoặc đường nước chảy (tr. 432).',
      severity: 'info',
    });
  }

  // 4. Tứ Hại & Di Tinh Hoán Đấu (Hóa giải)
  if (cell.tuHai.kichHinh.length > 0) {
    const stemsStr = cell.tuHai.kichHinh.join(', ');
    clues.push({
      category: 'hoa_giai',
      title: `Kích Hình (${stemsStr}) — Xung đột / Sứt mẻ`,
      detail: `Can ${stemsStr} bị Kích Hình tại cung ${meta.trigram} ${effectivePalace}, dễ sinh căng thẳng, va chạm hoặc đồ vật tại góc này gây bất ổn khí trường.`,
      severity: 'warn',
    });
    for (const s of cell.tuHai.kichHinh) {
      if (s === 'Canh') {
        remedies.push('Hóa giải Kích Hình Canh (Cấn 8): Dọn bớt kéo, dao, đồ kim loại sắc nhọn lỉnh kỉnh ở hướng Đông Bắc; lau sạch và cất vào hộp gỗ kín hoặc chuyển sang dùng vật phẩm Thổ/Hỏa ấm (đèn vàng, gốm sứ).');
      } else if (s === 'Tân') {
        remedies.push('Hóa giải Kích Hình Tân (Ly 9): Loại bỏ đồ kim loại nhỏ rạn nứt/hư hỏng tại hướng Nam, giảm ánh sáng gắt hoặc thay bóng đèn bị nhấp nháy.');
      } else if (s === 'Mậu') {
        remedies.push('Hóa giải Kích Hình Mậu (Chấn 3): Tránh chất đống đồ nặng/thùng giấy/túi tiền bừa bộn ở hướng Đông; đặt cây xanh khỏe mạnh hoặc dọn thông thoáng.');
      } else if (s === 'Kỷ') {
        remedies.push('Hóa giải Kích Hình Kỷ (Khôn 2): Dọn sạch rác thải, đồ cũ ẩm mốc ở hướng Tây Nam; giữ khu vực khô ráo sáng sủa.');
      } else {
        remedies.push(`Hóa giải Kích Hình ${s} (Tốn 4): Kiểm tra đường ống nước, vật ẩm ướt tại hướng Đông Nam; dọn gọn và thông khí.`);
      }
    }
  }

  if (cell.tuHai.nhapMo.length > 0) {
    const stemsStr = cell.tuHai.nhapMo.join(', ');
    clues.push({
      category: 'hoa_giai',
      title: `Nhập Mộ (${stemsStr}) — Ứ đọng / Bị che lấp`,
      detail: `Can ${stemsStr} Nhập Mộ tại ${meta.trigram} ${effectivePalace}: năng lượng bị đóng kín, dễ thiếu ánh sáng hoặc bị đồ đạc đè lấp.`,
      severity: 'warn',
    });
    remedies.push(
      `Mở khí Nhập Mộ (${stemsStr}) tại ${meta.direction}: Tăng ánh sáng, dọn bỏ đồ đạc xếp kín/bụi bẩn, không cất giữ giấy tờ quan trọng hoặc tiền bạc vào góc tối bị đóng kín này.`
    );
  }

  if (cell.tuHai.monBuc) {
    clues.push({
      category: 'hoa_giai',
      title: `Môn Bức (${cell.door} khắc cung ${meta.trigram})`,
      detail: 'Cửa khắc cung gây tiêu hao, đồ đạc trong khu vực dễ hư hỏng hoặc trục trặc (Book tr. 432: cung môn bách đại biểu vật phá).',
      severity: 'warn',
    });
    remedies.push(
      `Hóa giải Môn Bức tại ${meta.direction}: Kiểm tra sửa chữa hoặc thay thế vật dụng bị nứt, rò rỉ, kẹt cửa; dùng vật phẩm trung gian điều hòa Ngũ Hành giữa ${cell.door} và cung ${meta.trigram}.`
    );
  }

  if (cell.tuHai.isVoid) {
    clues.push({
      category: 'hoa_giai',
      title: `Không Vong (○) — Khí rỗng, chuyển sang ${PALACE_META[voidTransfer.targetPalace].trigram} ${voidTransfer.targetPalace}`,
      detail: voidTransfer.explanation,
      severity: 'info',
    });
    remedies.push(
      `Cung ${meta.direction} gặp Không Vong: Không nên đặt bàn làm việc chính hoặc két tiền cố định ở đây nếu đang cần sự ổn định chắc chắn; xét đồng thời cung chuyển tới (${PALACE_META[voidTransfer.targetPalace].direction}) chiếm 80% thực khí.`
    );
  }

  // Thêm thông tin Phiên Cung lặp Can
  for (const rep of phienCung.repeatedStems) {
    if (rep.stem !== 'Canh') {
      clues.push({
        category: 'do_vat',
        title: `Lặp khí ${rep.stem} (${rep.count} lần: ${rep.sources.join(', ')})`,
        detail: `Tượng ý của ${rep.stem} (${STEM_KNOWLEDGE[rep.stem].objects.slice(0, 3).join(', ')}) được nhấn mạnh nhiều lần qua các tầng.`,
        severity: 'info',
      });
    }
  }

  if (remedies.length === 0) {
    remedies.push(
      `Cung ${meta.trigram} ${effectivePalace} (${meta.direction}) không phạm Tứ Hại nặng: giữ gọn gàng, thông thoáng và tận dụng đúng công năng ${zones[0] ?? 'sinh hoạt'} theo tượng ${cell.door ?? 'của cung'}.`
    );
  }

  // Deduplicate detectedObjects
  const uniqueObjects = Array.from(new Set(detectedObjects));

  return {
    palace: effectivePalace,
    label: `${meta.trigram} ${effectivePalace} (${meta.direction})`,
    zones: zones.length > 0 ? zones : ['Khu vực sinh hoạt chung'],
    detectedObjects: uniqueObjects,
    clues,
    remedies,
  };
}
