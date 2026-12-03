import { describe, expect, it } from 'vitest';
import { createQimenChart } from '../engine/qimen/amBan';
import { OuterPalaceNumber } from '../engine/qimen/constants';

describe('Đạo Gia Âm Bàn — 5 Golden Book Test Cases (Vương Phượng Lân)', () => {
  it('Case 1 (Book p. 89): 19h45 ngày 23/05/2006 — Dương 7 cục', () => {
    const chart = createQimenChart({ year: 2006, month: 5, day: 23, hour: 19, minute: 45 });

    expect(chart.dun).toBe('yang');
    expect(chart.ju).toBe(7);
    expect(chart.hourXun.leader).toBe('Giáp Thìn');
    expect(chart.hourXun.hideStem).toBe('Nhâm');
    expect(chart.zhiFuStar).toBe('Thiên Nhuế');
    expect(chart.zhiShiDoor).toBe('Tử Môn');
    expect(chart.zhiFuPalace).toBe(9);
    expect(chart.zhiShiPalace).toBe(8);
    expect(chart.hourXun.voidPalaces).toEqual([8, 3]);
    expect(chart.horsePalace).toBe(2);

    // Check every outer palace against scanned diagram p. 89
    expect(chart.palaces[4]).toMatchObject({
      deity: 'Cửu Thiên',
      heavenStem: 'Canh',
      star: 'Thiên Anh',
      earthStem: 'Đinh',
      door: 'Khai Môn',
      hiddenStems: ['Mậu'],
    });
    expect(chart.palaces[9]).toMatchObject({
      deity: 'Trị Phù',
      heavenStem: 'Nhâm',
      heavenKyiStem: 'Bính',
      star: 'Thiên Nhuế',
      starKyi: 'Thiên Cầm',
      earthStem: 'Canh',
      door: 'Hưu Môn',
      hiddenStems: ['Ất'],
    });
    expect(chart.palaces[2]).toMatchObject({
      deity: 'Đằng Xà',
      heavenStem: 'Mậu',
      star: 'Thiên Trụ',
      earthStem: 'Nhâm',
      earthKyiStem: 'Bính',
      door: 'Sinh Môn',
      hiddenStems: ['Tân'],
    });
    expect(chart.palaces[3]).toMatchObject({
      deity: 'Cửu Địa',
      heavenStem: 'Đinh',
      star: 'Thiên Phụ',
      earthStem: 'Quý',
      door: 'Kinh Môn',
      hiddenStems: ['Nhâm', 'Bính'],
    });
    expect(chart.palaces[7]).toMatchObject({
      deity: 'Thái Âm',
      heavenStem: 'Ất',
      star: 'Thiên Tâm',
      earthStem: 'Mậu',
      door: 'Thương Môn',
      hiddenStems: ['Kỷ'],
    });
    expect(chart.palaces[8]).toMatchObject({
      deity: 'Huyền Vũ',
      heavenStem: 'Quý',
      star: 'Thiên Xung',
      earthStem: 'Kỷ',
      door: 'Tử Môn',
      hiddenStems: ['Canh'],
    });
    expect(chart.palaces[1]).toMatchObject({
      deity: 'Bạch Hổ',
      heavenStem: 'Kỷ',
      star: 'Thiên Nhâm',
      earthStem: 'Tân',
      door: 'Cảnh Môn',
      hiddenStems: ['Đinh'],
    });
    expect(chart.palaces[6]).toMatchObject({
      deity: 'Lục Hợp',
      heavenStem: 'Tân',
      star: 'Thiên Bồng',
      earthStem: 'Ất',
      door: 'Đỗ Môn',
      hiddenStems: ['Quý'],
    });
  });

  it('Case 2 (Book p. 195): 12h28 ngày 10/03/2005 — Dương 2 cục (Ẩn Can Địa bàn)', () => {
    const chart = createQimenChart({ year: 2005, month: 3, day: 10, hour: 12, minute: 28 });

    expect(chart.dun).toBe('yang');
    expect(chart.ju).toBe(2);
    expect(chart.hourXun.leader).toBe('Giáp Dần');
    expect(chart.hourXun.hideStem).toBe('Quý');
    expect(chart.zhiFuStar).toBe('Thiên Trụ');
    expect(chart.zhiShiDoor).toBe('Kinh Môn');
    expect(chart.hourXun.voidPalaces).toEqual([1, 8]);
    expect(chart.horsePalace).toBe(2);

    expect(chart.palaces[4]).toMatchObject({
      deity: 'Cửu Địa',
      heavenStem: 'Bính',
      star: 'Thiên Anh',
      earthStem: 'Canh',
      door: 'Cảnh Môn',
      hiddenStems: ['Canh'],
    });
    expect(chart.palaces[9]).toMatchObject({
      deity: 'Cửu Thiên',
      heavenStem: 'Mậu',
      heavenKyiStem: 'Tân',
      star: 'Thiên Nhuế',
      earthStem: 'Bính',
      door: 'Tử Môn',
      hiddenStems: ['Bính'],
    });
    expect(chart.palaces[2]).toMatchObject({
      deity: 'Trị Phù',
      heavenStem: 'Quý',
      star: 'Thiên Trụ',
      earthStem: 'Mậu',
      earthKyiStem: 'Tân',
      door: 'Kinh Môn',
      hiddenStems: ['Mậu', 'Tân'],
    });
    expect(chart.palaces[7].hiddenStems).toEqual(['Quý']);
    expect(chart.palaces[6].hiddenStems).toEqual(['Nhâm']);
    expect(chart.palaces[1].hiddenStems).toEqual(['Ất']);
    expect(chart.palaces[8].hiddenStems).toEqual(['Đinh']);
    expect(chart.palaces[3].hiddenStems).toEqual(['Kỷ']);
  });

  it('Case 3 (Book p. 197): 10h35 ngày 15/06/2005 — Dương 3 cục', () => {
    const chart = createQimenChart({ year: 2005, month: 6, day: 15, hour: 10, minute: 35 });

    expect(chart.dun).toBe('yang');
    expect(chart.ju).toBe(3);
    expect(chart.hourXun.leader).toBe('Giáp Tuất');
    expect(chart.zhiFuStar).toBe('Thiên Phụ');
    expect(chart.zhiShiDoor).toBe('Đỗ Môn');
    expect(chart.hourXun.voidPalaces).toEqual([2, 7]);
    expect(chart.horsePalace).toBe(6);

    expect(chart.palaces[4]).toMatchObject({
      deity: 'Bạch Hổ',
      heavenStem: 'Tân',
      star: 'Thiên Tâm',
      earthStem: 'Kỷ',
      door: 'Sinh Môn',
      hiddenStems: ['Ất', 'Canh'],
    });
    expect(chart.palaces[2]).toMatchObject({
      deity: 'Cửu Địa',
      heavenStem: 'Quý',
      star: 'Thiên Nhâm',
      earthStem: 'Ất',
      earthKyiStem: 'Canh',
      door: 'Đỗ Môn',
      hiddenStems: ['Tân'],
    });
    expect(chart.palaces[8]).toMatchObject({
      deity: 'Thái Âm',
      heavenStem: 'Ất',
      heavenKyiStem: 'Canh',
      star: 'Thiên Nhuế',
      earthStem: 'Quý',
      door: 'Khai Môn',
      hiddenStems: ['Kỷ'],
    });
  });

  it('Case 4 (Book p. 201): 09h35 ngày 11/05/2005 — Dương 6 cục', () => {
    const chart = createQimenChart({ year: 2005, month: 5, day: 11, hour: 9, minute: 35 });

    expect(chart.dun).toBe('yang');
    expect(chart.ju).toBe(6);
    expect(chart.hourXun.leader).toBe('Giáp Tuất');
    expect(chart.zhiFuStar).toBe('Thiên Trụ');
    expect(chart.zhiShiDoor).toBe('Kinh Môn');

    expect(chart.palaces[4]).toMatchObject({
      deity: 'Cửu Thiên',
      heavenStem: 'Quý',
      heavenKyiStem: 'Ất',
      star: 'Thiên Nhuế',
      earthStem: 'Bính',
      door: 'Cảnh Môn',
      hiddenStems: ['Đinh'],
    });
    expect(chart.palaces[9]).toMatchObject({
      deity: 'Trị Phù',
      heavenStem: 'Kỷ',
      star: 'Thiên Trụ',
      earthStem: 'Tân',
      door: 'Tử Môn',
      hiddenStems: ['Bính'],
    });
    expect(chart.palaces[2]).toMatchObject({
      deity: 'Đằng Xà',
      heavenStem: 'Mậu',
      star: 'Thiên Tâm',
      earthStem: 'Quý',
      earthKyiStem: 'Ất',
      door: 'Kinh Môn',
      hiddenStems: ['Tân'],
    });
    expect(chart.palaces[7].hiddenStems).toEqual(['Quý', 'Ất']);
  });

  it('Case 5 (Book p. 439): 09h55 ngày 04/03/2006 — Dương 6 cục (Ẩn Can Địa bàn khi ký Can trùng)', () => {
    const chart = createQimenChart({ year: 2006, month: 3, day: 4, hour: 9, minute: 55 });

    expect(chart.dun).toBe('yang');
    expect(chart.ju).toBe(6);
    expect(chart.zhiFuStar).toBe('Thiên Bồng');
    expect(chart.zhiShiDoor).toBe('Hưu Môn');
    expect(chart.hourXun.voidPalaces).toEqual([8, 3]);
    expect(chart.horsePalace).toBe(6);

    expect(chart.palaces[2]).toMatchObject({
      deity: 'Trị Phù',
      heavenStem: 'Nhâm',
      star: 'Thiên Bồng',
      earthStem: 'Quý',
      earthKyiStem: 'Ất',
      door: 'Hưu Môn',
      hiddenStems: ['Quý', 'Ất'],
    });
    expect(chart.palaces[4]).toMatchObject({
      deity: 'Cửu Địa',
      heavenStem: 'Kỷ',
      star: 'Thiên Trụ',
      earthStem: 'Bính',
      door: 'Kinh Môn',
      hiddenStems: ['Bính'],
    });
    expect(chart.palaces[9].hiddenStems).toEqual(['Tân']);
    expect(chart.palaces[7].hiddenStems).toEqual(['Kỷ']);
    expect(chart.palaces[6].hiddenStems).toEqual(['Mậu']);
  });

  it('supports Sách Bổ, Trí Nhuận, manual Ju override, and Phi Bàn modes', () => {
    const chaiBu = createQimenChart({
      year: 2026,
      month: 8,
      day: 10,
      hour: 14,
      minute: 30,
      juMethod: 'chai_bu',
    });
    expect(chaiBu.dun).toBe('yin');
    expect(chaiBu.yuanName).toBeTruthy();

    const phiBan = createQimenChart({
      year: 2006,
      month: 5,
      day: 23,
      hour: 19,
      minute: 45,
      panStyle: 'phi_ban',
    });
    expect(phiBan.palaces[5].star).not.toBeNull();
    expect(phiBan.palaces[5].heavenStem).not.toBeNull();

    const override = createQimenChart({
      year: 2006,
      month: 5,
      day: 23,
      hour: 19,
      minute: 45,
      overrideDun: 'yin',
      overrideJu: 4,
    });
    expect(override.dun).toBe('yin');
    expect(override.ju).toBe(4);
    for (const p of [1, 2, 3, 4, 6, 7, 8, 9] as OuterPalaceNumber[]) {
      expect(override.palaces[p].star).not.toBeNull();
    }
  });
});
