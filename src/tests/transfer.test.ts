import { describe, expect, it } from 'vitest';
import { createQimenChart } from '../engine/qimen/amBan';
import { computePhienCung, getVoidTransfer } from '../engine/qimen/transfer';

describe('Chuyển Cung Không Vong & Phiên Cung Pháp (Book Chapter VI)', () => {
  it('matches Cận Không mapping (p. 195: Cấn 8 -> Chấn 3)', () => {
    const chart = createQimenChart({ year: 2005, month: 3, day: 10, hour: 12, minute: 28 });
    const vt = getVoidTransfer(chart, 8, 'can_khong');
    expect(vt.applicable).toBe(true);
    expect(vt.originWeight).toBe(20);
    expect(vt.targetPalace).toBe(3);
    expect(vt.targetWeight).toBe(80);
  });

  it('matches Viễn Không mapping (p. 197: Khôn 2 -> Khảm 1)', () => {
    const chart = createQimenChart({ year: 2005, month: 6, day: 15, hour: 10, minute: 35 });
    const vt = getVoidTransfer(chart, 2, 'vien_khong');
    expect(vt.applicable).toBe(true);
    expect(vt.originWeight).toBe(20);
    expect(vt.targetPalace).toBe(1);
    expect(vt.targetWeight).toBe(80);
  });

  it('matches exact 3-step Phiên Cung chain on p. 201–202 (Tốn 4)', () => {
    const chart = createQimenChart({ year: 2005, month: 5, day: 11, hour: 9, minute: 35 });
    // At Tốn 4 (Ất ký Thiên):
    // Past (useKyiStem=true): Thiên Ất (4) -> Địa Ất (2 Khôn) -> Thiên Mậu (2) -> Địa Mậu (6 Càn)
    const chainPastKyi = computePhienCung(chart, 4, { useKyiStem: true });
    expect(chainPastKyi.pastSteps[0].toPalace).toBe(2);
    expect(chainPastKyi.pastSteps[1].toPalace).toBe(6);

    // Future from Tốn 4 (Earth = Bính): Địa Bính (4) -> Thiên Bính (8 Cấn) -> Địa Canh (8) -> Thiên Canh (6 Càn)
    expect(chainPastKyi.futureSteps[0].toPalace).toBe(8);
    expect(chainPastKyi.futureSteps[1].toPalace).toBe(6);
  });
});
