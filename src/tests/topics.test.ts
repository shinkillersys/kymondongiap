import { describe, expect, it } from 'vitest';
import { analyzePalaceFengShui } from '../engine/knowledge/fengshui';
import { buildLlmPrompt } from '../engine/knowledge/llmPrompt';
import { answerQuestion } from '../engine/knowledge/questionAnswer';
import { analyzeTopic, TOPICS } from '../engine/knowledge/topics';
import { createQimenChart } from '../engine/qimen/amBan';

describe('7-Topic Knowledge Engine, Feng Shui & LLM Prompt Form', () => {
  const chart = createQimenChart({ year: 2006, month: 3, day: 4, hour: 9, minute: 55 });

  it('generates structured readings for all 7 core topics', () => {
    for (const t of TOPICS) {
      const res = analyzeTopic(chart, t.id, { selectedPalace: 4 });
      expect(res.topic).toBe(t.id);
      expect(res.sections.length).toBeGreaterThanOrEqual(2);
      expect(res.summary.length).toBeGreaterThan(10);
    }
  });

  it('detects Feng Shui clues and remedies for a palace', () => {
    const fs = analyzePalaceFengShui(chart, 4);
    expect(fs.detectedObjects.length).toBeGreaterThan(0);
    expect(fs.remedies.length).toBeGreaterThan(0);
  });

  it('builds complete LLM Prompt Form without requiring any API key', () => {
    const prompt = buildLlmPrompt({
      chart,
      topic: 'phong_thuy',
      selectedPalace: 4,
      voidMode: 'can_khong',
      nienMenhList: [],
      userQuestion: 'Soi bàn cắt đặt ở Đông Nam Tốn 4',
      style: 'chi_tiet',
    });
    expect(prompt).toContain('ĐẠO GIA ÂM BÀN');
    expect(prompt).toContain('Tốn 4');
    expect(prompt).toContain('Soi bàn cắt đặt ở Đông Nam Tốn 4');
    expect(prompt).toContain('Phiên Cung Tiền căn');
  });

  it('answers timing, object, and yes/no questions directly offline', () => {
    const q1 = answerQuestion(chart, 'Tháng mấy có việc');
    expect(q1.detectedTopic).toBe('cong_viec');
    expect(q1.questionType).toBe('timing');
    expect(q1.timingWindows.length).toBeGreaterThan(0);
    expect(q1.headline.length).toBeGreaterThan(15);

    const q2 = answerQuestion(chart, 'Góc Đông Nam Tốn 4 đang có đồ gì?');
    expect(q2.detectedTopic).toBe('phong_thuy');
    expect(q2.questionType).toBe('location_object');
    expect(q2.focusPalace).toBe(4);

    const q3 = answerQuestion(chart, 'Có nên đầu tư lúc này không?');
    expect(q3.detectedTopic).toBe('tai_loc');
    expect(q3.questionType).toBe('yes_no');
  });
});
