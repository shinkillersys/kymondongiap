import { describe, expect, it } from 'vitest';
import { calculateTrueSolarTime, getSolarTermSpan, localPartsToJdUT } from '../engine/calendar/astronomy';
import { getCalendarInfo, solarToLunar } from '../engine/calendar/lunar';

describe('Calendar, Lunar, Solar Terms & True Solar Time', () => {
  it('converts solar to lunar accurately for book case p. 69/89 (2006-05-23)', () => {
    const lunar = solarToLunar(2006, 5, 23, 7);
    expect(lunar.month).toBe(4);
    expect(lunar.day).toBe(26);
    expect(lunar.isLeapMonth).toBe(false);
  });

  it('computes exact Four Pillars for all 5 golden book dates', () => {
    // 1) p. 89: 19h45 ngày 23/05/2006 -> Bính Tuất · Quý Tị · Nhâm Tý · Canh Tuất
    const c1 = getCalendarInfo(2006, 5, 23, 19, 45);
    expect(c1.pillars.year.name).toBe('Bính Tuất');
    expect(c1.pillars.month.name).toBe('Quý Tị');
    expect(c1.pillars.day.name).toBe('Nhâm Tý');
    expect(c1.pillars.hour.name).toBe('Canh Tuất');

    // 2) p. 195: 12h28 ngày 10/03/2005 -> Ất Dậu · Kỷ Mão · Quý Tị · Mậu Ngọ
    const c2 = getCalendarInfo(2005, 3, 10, 12, 28);
    expect(c2.pillars.year.name).toBe('Ất Dậu');
    expect(c2.pillars.month.name).toBe('Kỷ Mão');
    expect(c2.pillars.day.name).toBe('Quý Tị');
    expect(c2.pillars.hour.name).toBe('Mậu Ngọ');

    // 3) p. 197: 10h35 ngày 15/06/2005 -> Ất Dậu · Nhâm Ngọ · Canh Ngọ · Tân Tị
    const c3 = getCalendarInfo(2005, 6, 15, 10, 35);
    expect(c3.pillars.year.name).toBe('Ất Dậu');
    expect(c3.pillars.month.name).toBe('Nhâm Ngọ');
    expect(c3.pillars.day.name).toBe('Canh Ngọ');
    expect(c3.pillars.hour.name).toBe('Tân Tị');

    // 4) p. 201: 09h35 ngày 11/05/2005 -> Ất Dậu · Tân Tị · Ất Mùi · Tân Tị
    const c4 = getCalendarInfo(2005, 5, 11, 9, 35);
    expect(c4.pillars.year.name).toBe('Ất Dậu');
    expect(c4.pillars.month.name).toBe('Tân Tị');
    expect(c4.pillars.day.name).toBe('Ất Mùi');
    expect(c4.pillars.hour.name).toBe('Tân Tị');

    // 5) p. 439: 09h55 ngày 04/03/2006 -> Bính Tuất · Canh Dần · Nhâm Thìn · Ất Tị
    const c5 = getCalendarInfo(2006, 3, 4, 9, 55);
    expect(c5.pillars.year.name).toBe('Bính Tuất');
    expect(c5.pillars.month.name).toBe('Canh Dần');
    expect(c5.pillars.day.name).toBe('Nhâm Thìn');
    expect(c5.pillars.hour.name).toBe('Ất Tị');
  });

  it('determines Yang Dun vs Yin Dun around Solstices', () => {
    const mayJd = localPartsToJdUT(2006, 5, 23, 19, 45, 0, 7);
    expect(getSolarTermSpan(mayJd, 7).isYangDun).toBe(true);

    const augJd = localPartsToJdUT(2006, 8, 15, 12, 0, 0, 7);
    expect(getSolarTermSpan(augJd, 7).isYangDun).toBe(false);
  });

  it('calculates True Solar Time offset for Hanoi (105.8542°E in UTC+7)', () => {
    const res = calculateTrueSolarTime({ year: 2026, month: 6, day: 1, hour: 12, minute: 0 }, 105.8542, 7);
    // 4 * (105.8542 - 105) = +3.4168 min longitude + ~2 min EoT -> ~ +5.5 min
    expect(res.longitudeOffsetMinutes).toBeCloseTo(3.4168, 2);
    expect(res.totalOffsetMinutes).toBeGreaterThan(3);
    expect(res.totalOffsetMinutes).toBeLessThan(8);
  });
});
