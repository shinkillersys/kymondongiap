import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  Layers,
  MessageSquareText,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { analyzePalaceFengShui } from '../engine/knowledge/fengshui';
import { buildLlmPrompt, PromptDetailStyle } from '../engine/knowledge/llmPrompt';
import { answerQuestion } from '../engine/knowledge/questionAnswer';
import { DEITY_KNOWLEDGE, DOOR_KNOWLEDGE, STAR_KNOWLEDGE, STEM_KNOWLEDGE } from '../engine/knowledge/symbols';
import { analyzeTopic, TOPICS, TopicId } from '../engine/knowledge/topics';
import { OuterPalaceNumber, PALACE_META, PalaceNumber } from '../engine/qimen/constants';
import { VoidTransferMode } from '../engine/qimen/transfer';
import { NienMenhPerson, QimenChart } from '../engine/qimen/types';

export type ReadingTab = 'topics' | 'palace' | 'structures' | 'llm';

interface Props {
  chart: QimenChart;
  selectedPalace: PalaceNumber;
  onSelectPalace: (p: PalaceNumber) => void;
  voidMode: VoidTransferMode;
  nienMenhList: NienMenhPerson[];
  topic: TopicId;
  onTopicChange: (t: TopicId) => void;
  userQuestion: string;
  onUserQuestionChange: (q: string) => void;
  questionSubmitTick?: number;
}

export function ReadingPanel({
  chart,
  selectedPalace,
  onSelectPalace,
  voidMode,
  nienMenhList,
  topic,
  onTopicChange,
  userQuestion,
  onUserQuestionChange,
  questionSubmitTick = 0,
}: Props) {
  const [activeTab, setActiveTab] = useState<ReadingTab>('topics');
  const [promptStyle, setPromptStyle] = useState<PromptDetailStyle>('chi_tiet');
  const [copied, setCopied] = useState(false);
  const answerCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (questionSubmitTick > 0) {
      setActiveTab('topics');
      setTimeout(() => {
        answerCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }, [questionSubmitTick]);

  const effectivePalace: PalaceNumber = selectedPalace === 5 ? 2 : selectedPalace;
  const cell = chart.palaces[effectivePalace];

  const questionAnswer = useMemo(() => {
    if (!userQuestion.trim()) return null;
    return answerQuestion(chart, userQuestion, {
      fallbackTopic: topic,
      selectedPalace: effectivePalace,
      nienMenhList,
      voidMode,
    });
  }, [chart, userQuestion, topic, effectivePalace, nienMenhList, voidMode]);

  const topicReading = useMemo(
    () => analyzeTopic(chart, topic, { selectedPalace: effectivePalace, nienMenhList, voidMode }),
    [chart, topic, effectivePalace, nienMenhList, voidMode]
  );

  const fengShuiReport = useMemo(
    () => analyzePalaceFengShui(chart, effectivePalace, voidMode),
    [chart, effectivePalace, voidMode]
  );

  const llmPromptText = useMemo(
    () =>
      buildLlmPrompt({
        chart,
        topic,
        selectedPalace: effectivePalace,
        voidMode,
        nienMenhList,
        userQuestion,
        style: promptStyle,
      }),
    [chart, topic, effectivePalace, voidMode, nienMenhList, userQuestion, promptStyle]
  );

  const selfPerson = nienMenhList.find((m) => m.id === 'self') ?? null;

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(llmPromptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleDownloadMd = () => {
    const dt = chart.effectiveDateTime;
    const fname = `kymon-prompt-${dt.year}${String(dt.month).padStart(2, '0')}${String(dt.day).padStart(2, '0')}-${String(dt.hour).padStart(2, '0')}${String(dt.minute).padStart(2, '0')}.md`;
    const blob = new Blob([llmPromptText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fname;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="tao-card flex flex-col overflow-hidden">
      {/* Tab Headers */}
      <div
        className="flex flex-wrap border-b px-2 pt-2 gap-1"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
      >
        {[
          { id: 'topics' as const, label: 'Luận Giải Tổng Quan', icon: BookOpen },
          { id: 'palace' as const, label: `Soi ${PALACE_META[effectivePalace].trigram} ${effectivePalace}`, icon: Eye },
          { id: 'structures' as const, label: 'Cách Cục & Tứ Hại', icon: Layers },
          { id: 'llm' as const, label: 'Xuất Form LLM', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="inline-flex items-center gap-1.5 rounded-t-lg px-3 py-2 text-xs font-semibold transition cursor-pointer border-b-2"
              style={{
                borderColor: active ? 'var(--accent-primary)' : 'transparent',
                backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="p-3 sm:p-4 space-y-4">
        {activeTab === 'topics' && (
          <div className="space-y-4">
            {/* Direct Answer Card when user enters a question */}
            {questionAnswer && (
              <div
                ref={answerCardRef}
                className="rounded-xl border-2 p-3.5 space-y-2.5 shadow-sm"
                style={{
                  borderColor: 'var(--accent-primary)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    <MessageSquareText className="h-4 w-4" />
                    <span>Trả lời câu hỏi: “{questionAnswer.question}”</span>
                  </div>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                  >
                    Chủ đề: {questionAnswer.detectedTopicLabel}
                  </span>
                </div>

                <p className="text-xs sm:text-[13px] font-semibold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {questionAnswer.headline}
                </p>

                {questionAnswer.timingWindows.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1 text-[11px] font-bold" style={{ color: 'var(--accent-secondary)' }}>
                      <CalendarClock className="h-3.5 w-3.5" />
                      <span>Dự báo mốc thời gian (Ứng Kỳ theo Âm Bàn):</span>
                    </div>
                    <div className="space-y-1">
                      {questionAnswer.timingWindows.map((tw, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg px-2.5 py-1.5 text-xs border"
                          style={{
                            backgroundColor: 'var(--bg-card)',
                            borderColor: tw.priority === 'primary' ? 'var(--accent-secondary)' : 'var(--border-subtle)',
                          }}
                        >
                          <span className="font-bold">{tw.windowLabel}:</span>{' '}
                          <span style={{ color: 'var(--text-secondary)' }}>{tw.reason}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Căn cứ trên tinh bàn:
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {questionAnswer.evidence.map((ev, idx) => (
                      <li key={idx}>{ev}</li>
                    ))}
                    {questionAnswer.actionAdvice.map((ad, idx) => (
                      <li key={`ad-${idx}`}>
                        <strong>Gợi ý:</strong> {ad}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <button
                    type="button"
                    onClick={() => onSelectPalace(questionAnswer.focusPalace)}
                    className="text-[11px] font-medium underline cursor-pointer"
                    style={{ color: 'var(--accent-secondary)' }}
                  >
                    Nhảy tới cung Dụng Thần ({PALACE_META[questionAnswer.focusPalace].trigram} {questionAnswer.focusPalace})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('llm')}
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                  >
                    <span>Xuất Form gửi ChatGPT / Gemini luận sâu hơn</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}

            {/* Quick Self Bản Mệnh Card if entered */}
            {selfPerson && (
              <div
                className="rounded-lg p-3 text-xs flex flex-wrap items-center justify-between gap-2 border"
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.08)',
                  borderColor: 'rgba(16, 185, 129, 0.35)',
                }}
              >
                <div>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    ★ Cung Bản Mệnh của bạn ({selfPerson.birthYear} · {selfPerson.stem} {selfPerson.branch}):
                  </span>{' '}
                  Đang đóng tại <strong>{PALACE_META[selfPerson.palace].trigram} {selfPerson.palace} ({PALACE_META[selfPerson.palace].direction})</strong> —{' '}
                  {chart.palaces[selfPerson.palace].deity}, {chart.palaces[selfPerson.palace].star}, {chart.palaces[selfPerson.palace].door}.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPalace(selfPerson.palace);
                    setActiveTab('palace');
                  }}
                  className="rounded px-2 py-1 text-[11px] font-semibold bg-emerald-600 text-white cursor-pointer hover:opacity-90"
                >
                  Soi cung của tôi
                </button>
              </div>
            )}

            {/* Topic pills */}
            <div className="flex flex-wrap gap-1.5">
              {TOPICS.map((t) => {
                const active = t.id === topic;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onTopicChange(t.id)}
                    className="rounded-full px-3 py-1 text-xs font-medium border transition cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: active ? '#ffffff' : 'var(--text-secondary)',
                    }}
                    title={t.shortDesc}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Verdict banner */}
            <div
              className="rounded-lg p-3 space-y-2"
              style={{
                backgroundColor:
                  topicReading.verdict === 'Cát lợi'
                    ? 'var(--badge-cat-bg)'
                    : topicReading.verdict.startsWith('Hung')
                    ? 'var(--badge-hung-bg)'
                    : 'var(--badge-binh-bg)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-serif-tao text-base font-bold">
                  {topicReading.topicLabel} — {topicReading.verdict}
                </span>
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Bấm thẻ bên dưới để nhảy tới cung:
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {topicReading.primaryPalaces.map((pp, i) => (
                  <button
                    key={`${pp.role}-${i}`}
                    type="button"
                    onClick={() => onSelectPalace(pp.palace)}
                    className="rounded px-2 py-0.5 text-[11px] font-medium bg-black/10 dark:bg-white/10 hover:opacity-80 cursor-pointer"
                  >
                    {pp.role}: {PALACE_META[pp.palace].trigram} {pp.palace}
                  </button>
                ))}
              </div>
              <p className="text-xs leading-relaxed">{topicReading.summary}</p>
            </div>

            {/* Sections */}
            <div className="space-y-3">
              {topicReading.sections.map((sec) => (
                <div key={sec.title} className="tao-surface rounded-lg p-3 space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-secondary)' }}>
                    {sec.title}
                  </h4>
                  <ul className="space-y-1 text-xs leading-relaxed list-disc pl-4">
                    {sec.items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'palace' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif-tao text-base font-bold">
                  Soi cung {fengShuiReport.label}
                </h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Công năng dễ ứng: {fengShuiReport.zones.join(' · ')}
                </p>
              </div>
              <div className="flex flex-wrap gap-1 text-[11px]">
                {cell.structures.map((s) => (
                  <span
                    key={s.code}
                    className="rounded-full px-2.5 py-0.5 font-semibold"
                    style={{
                      backgroundColor:
                        s.rating === 'cat'
                          ? 'var(--badge-cat-bg)'
                          : s.rating === 'hung'
                          ? 'var(--badge-hung-bg)'
                          : 'var(--badge-binh-bg)',
                      color:
                        s.rating === 'cat'
                          ? 'var(--badge-cat-text)'
                          : s.rating === 'hung'
                          ? 'var(--badge-hung-text)'
                          : 'var(--badge-binh-text)',
                    }}
                  >
                    {s.code}: {s.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Detected Objects */}
            <div className="tao-surface rounded-lg p-3 space-y-1.5">
              <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                <Sparkles className="h-3.5 w-3.5" />
                Đồ vật & Hình tượng nhận diện tại cung / tầng chuyển
              </div>
              <div className="flex flex-wrap gap-1.5">
                {fengShuiReport.detectedObjects.map((obj, idx) => (
                  <span
                    key={idx}
                    className="rounded-md px-2 py-1 text-xs"
                    style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}
                  >
                    {obj}
                  </span>
                ))}
              </div>
            </div>

            {/* Clues */}
            <div className="space-y-2">
              {fengShuiReport.clues.map((c, idx) => (
                <div
                  key={idx}
                  className="rounded-lg p-2.5 text-xs border"
                  style={{
                    borderColor:
                      c.severity === 'warn'
                        ? 'var(--accent-primary)'
                        : c.severity === 'good'
                        ? 'var(--el-moc)'
                        : 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                  }}
                >
                  <div className="font-bold">{c.title}</div>
                  <p className="mt-0.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {c.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Remedies */}
            <div className="tao-surface rounded-lg p-3 space-y-1.5">
              <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--el-moc)' }}>
                <ShieldAlert className="h-3.5 w-3.5" />
                Hóa giải & Di Tinh Hoán Đấu
              </div>
              <ul className="space-y-1 text-xs leading-relaxed list-disc pl-4">
                {fengShuiReport.remedies.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            {/* Symbol Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {cell.deity && (
                <div className="tao-surface rounded-lg p-2.5">
                  <div className="font-bold">{DEITY_KNOWLEDGE[cell.deity].name}</div>
                  <div className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {DEITY_KNOWLEDGE[cell.deity].keywords.join(' · ')}
                  </div>
                </div>
              )}
              {cell.star && (
                <div className="tao-surface rounded-lg p-2.5">
                  <div className="font-bold">
                    {STAR_KNOWLEDGE[cell.star].name} ({cell.starStrength})
                  </div>
                  <div className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {STAR_KNOWLEDGE[cell.star].keywords.join(' · ')}
                  </div>
                </div>
              )}
              {cell.door && (
                <div className="tao-surface rounded-lg p-2.5">
                  <div className="font-bold">
                    {DOOR_KNOWLEDGE[cell.door].name} ({cell.doorStrength})
                  </div>
                  <div className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {DOOR_KNOWLEDGE[cell.door].keywords.join(' · ')}
                  </div>
                </div>
              )}
              {cell.heavenStem && (
                <div className="tao-surface rounded-lg p-2.5">
                  <div className="font-bold">
                    Thiên {STEM_KNOWLEDGE[cell.heavenStem].name} ({cell.lifeStage})
                  </div>
                  <div className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {STEM_KNOWLEDGE[cell.heavenStem].keywords.join(' · ')}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'structures' && (
          <div className="space-y-3">
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Tổng hợp toàn bộ 8 cung ngoại biên về <strong>Cách Cục (Thập Can Khắc Ứng)</strong> và cảnh báo <strong>Tứ Hại</strong> (bấm vào từng cung để soi chi tiết):
            </div>
            <div className="space-y-2">
              {([4, 9, 2, 3, 7, 8, 1, 6] as OuterPalaceNumber[]).map((num) => {
                const c = chart.palaces[num];
                const meta = PALACE_META[num];
                const haiList: string[] = [];
                if (c.tuHai.isVoid) haiList.push('Không Vong');
                if (c.tuHai.kichHinh.length) haiList.push(`Kích Hình(${c.tuHai.kichHinh.join(',')})`);
                if (c.tuHai.nhapMo.length) haiList.push(`Nhập Mộ(${c.tuHai.nhapMo.join(',')})`);
                if (c.tuHai.monBuc) haiList.push('Môn Bức');

                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      onSelectPalace(num);
                      setActiveTab('palace');
                    }}
                    className="w-full text-left tao-surface rounded-lg p-2.5 hover:opacity-90 transition cursor-pointer space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold">
                        {meta.trigram} {num} ({meta.direction}) — {c.deity} · {c.star} · {c.door}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {haiList.map((h) => (
                          <span
                            key={h}
                            className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                            style={{ backgroundColor: 'var(--badge-hung-bg)', color: 'var(--badge-hung-text)' }}
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-0.5 text-xs">
                      {c.structures.map((s) => (
                        <div key={s.code}>
                          <span
                            className="font-semibold"
                            style={{
                              color:
                                s.rating === 'cat'
                                  ? 'var(--badge-cat-text)'
                                  : s.rating === 'hung'
                                  ? 'var(--badge-hung-text)'
                                  : 'var(--badge-binh-text)',
                            }}
                          >
                            [{s.code}] {s.name}:
                          </span>{' '}
                          <span style={{ color: 'var(--text-secondary)' }}>{s.summary}</span>
                        </div>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'llm' && (
          <div className="space-y-3">
            <div className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Không cần API key — công cụ đóng gói sẵn <strong>toàn bộ tinh bàn, Tứ Hại, Cách Cục, Bản Mệnh và chuỗi Chuyển Cung / Phiên Cung 3 bước</strong> thành Form Prompt chuẩn Đạo Gia Âm Bàn (Vương Phượng Lân) để bạn dán trực tiếp vào Gemini, ChatGPT hoặc Claude.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Câu hỏi / Bối cảnh thực tế cần AI luận
                </label>
                <textarea
                  rows={2}
                  className="tao-input w-full text-xs"
                  placeholder="Ví dụ: Bàn cắt may của tôi đặt ở Đông Nam Tốn 4, hãy soi kỹ đồ vật, tình hình công việc hiện tại và tiền căn hậu quả..."
                  value={userQuestion}
                  onChange={(e) => onUserQuestionChange(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Kiểu xuất câu trả lời
                </label>
                <select
                  className="tao-input w-full text-xs"
                  value={promptStyle}
                  onChange={(e) => setPromptStyle(e.target.value as PromptDetailStyle)}
                >
                  <option value="chi_tiet">Đầy đủ 5 phần (Khuyên dùng)</option>
                  <option value="phong_thuy_chuyen_sau">Phong thủy & Đồ vật chuyên sâu</option>
                  <option value="ngan_gon">Súc tích đi thẳng kết luận</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Đã copy Prompt!' : 'Copy Form Prompt'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadMd}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium hover:opacity-85 cursor-pointer"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>Tải file .md</span>
              </button>
            </div>

            <div className="space-y-1">
              <div className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Xem trước nội dung Prompt sẽ xuất:
              </div>
              <pre
                className="tao-surface rounded-lg p-3 text-[11px] leading-relaxed overflow-auto max-h-80 whitespace-pre-wrap font-mono"
                style={{ color: 'var(--text-secondary)' }}
              >
                {llmPromptText}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
