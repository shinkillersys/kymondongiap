import { useEffect, useMemo, useRef, useState } from 'react';
import { HelpCircle, History, Sparkles } from 'lucide-react';
import { getYearCanChi } from './engine/calendar/lunar';
import { detectQuestionIntent } from './engine/knowledge/questionAnswer';
import { TopicId, TOPICS } from './engine/knowledge/topics';
import { createQimenChart, findStemHeavenPalace } from './engine/qimen/amBan';
import { PalaceNumber, QimenStem } from './engine/qimen/constants';
import { computePhienCung, getVoidTransfer, VoidTransferMode } from './engine/qimen/transfer';
import { NienMenhPerson } from './engine/qimen/types';
import { BaguaIcon } from './components/BaguaIcon';
import { BeginnerGuideModal } from './components/BeginnerGuideModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { FormState, InputBar } from './components/InputBar';
import { PalaceGrid } from './components/PalaceGrid';
import { PillarHeader } from './components/PillarHeader';
import { ReadingPanel } from './components/ReadingPanel';
import { ThemeToggle } from './components/ThemeToggle';
import { TransferPanel } from './components/TransferPanel';
import { exportChartElementToPng } from './utils/exportPng';
import {
  loadHistory,
  loadTheme,
  loadUiMode,
  SavedChartRecord,
  SavedNienMenhInput,
  saveHistory,
  saveTheme,
  saveUiMode,
  UiMode,
} from './utils/storage';

function buildNowFormState(): FormState {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
    hour: now.getHours(),
    minute: now.getMinutes(),
    second: 0,
    useTrueSolarTime: false,
    locationId: 'hanoi',
    longitude: 105.8542,
    rollDayAt23: true,
    juMethod: 'am_ban',
    panStyle: 'chuyen_ban',
    hiddenStemMode: 'auto',
    overrideDun: null,
    overrideJu: null,
  };
}

const BOOK_SAMPLES: Record<
  string,
  { year: number; month: number; day: number; hour: number; minute: number; voidMode?: VoidTransferMode; topic?: TopicId; palace?: PalaceNumber }
> = {
  p89: { year: 2006, month: 5, day: 23, hour: 19, minute: 45 },
  p195: { year: 2005, month: 3, day: 10, hour: 12, minute: 28, voidMode: 'can_khong', palace: 8 },
  p197: { year: 2005, month: 6, day: 15, hour: 10, minute: 35, voidMode: 'vien_khong', palace: 2 },
  p201: { year: 2005, month: 5, day: 11, hour: 9, minute: 35, palace: 4 },
  p439: { year: 2006, month: 3, day: 4, hour: 9, minute: 55, topic: 'phong_thuy', palace: 4 },
};

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [uiMode, setUiMode] = useState<UiMode>(() => loadUiMode());
  const [guideOpen, setGuideOpen] = useState(false);

  const [form, setForm] = useState<FormState>(() => buildNowFormState());
  const [selfBirthYear, setSelfBirthYear] = useState<number | null>(null);
  const [nienMenhInputs, setNienMenhInputs] = useState<SavedNienMenhInput[]>([]);
  const [selectedPalace, setSelectedPalace] = useState<PalaceNumber>(4);
  const [voidMode, setVoidMode] = useState<VoidTransferMode>('can_khong');

  // Start clean without cluttering SVG arrows on initial load; toggle on demand
  const [showPastArrows, setShowPastArrows] = useState(false);
  const [showFutureArrows, setShowFutureArrows] = useState(false);
  const [showVoidArrow, setShowVoidArrow] = useState(false);

  const [topic, setTopic] = useState<TopicId>('phong_thuy');
  const [userQuestion, setUserQuestion] = useState('');
  const [questionSubmitTick, setQuestionSubmitTick] = useState(0);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [records, setRecords] = useState<SavedChartRecord[]>(() => loadHistory());
  const [exportingPng, setExportingPng] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const exportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveUiMode(uiMode);
  }, [uiMode]);

  useEffect(() => {
    saveHistory(records);
  }, [records]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const chart = useMemo(() => {
    return createQimenChart({
      year: form.year,
      month: form.month,
      day: form.day,
      hour: form.hour,
      minute: form.minute,
      second: form.second,
      useTrueSolarTime: form.useTrueSolarTime,
      longitude: form.longitude,
      rollDayAt23: form.rollDayAt23,
      juMethod: form.juMethod,
      panStyle: form.panStyle,
      hiddenStemMode: form.hiddenStemMode,
      overrideDun: form.overrideDun,
      overrideJu: form.overrideJu,
    });
  }, [form]);

  const resolveBirthYear = (id: string, label: string, birthYear: number): NienMenhPerson => {
    const p = getYearCanChi(birthYear);
    const effectiveStem: QimenStem = p.stem === 'Giáp' ? 'Mậu' : p.stem;
    const palace = findStemHeavenPalace(chart, effectiveStem);
    return {
      id,
      label,
      birthYear,
      stem: p.stem,
      branch: p.branch,
      effectiveStem,
      palace,
    };
  };

  const selfPerson: NienMenhPerson | null = useMemo(() => {
    if (!selfBirthYear || selfBirthYear < 1900 || selfBirthYear > 2100) return null;
    return resolveBirthYear('self', 'Bản mệnh', selfBirthYear);
  }, [selfBirthYear, chart]);

  const nienMenhList: NienMenhPerson[] = useMemo(() => {
    const others = nienMenhInputs.map((item) =>
      resolveBirthYear(item.id, item.label, item.birthYear)
    );
    return selfPerson ? [selfPerson, ...others] : others;
  }, [selfPerson, nienMenhInputs, chart]);

  const handleSelfBirthYearChange = (yr: number | null) => {
    setSelfBirthYear(yr);
    if (yr && yr >= 1900 && yr <= 2100) {
      const p = getYearCanChi(yr);
      const effectiveStem: QimenStem = p.stem === 'Giáp' ? 'Mậu' : p.stem;
      const palace = findStemHeavenPalace(chart, effectiveStem);
      setSelectedPalace(palace);
    }
  };

  const phienCung = useMemo(
    () => computePhienCung(chart, selectedPalace, { voidMode }),
    [chart, selectedPalace, voidMode]
  );

  const voidTransfer = useMemo(
    () => getVoidTransfer(chart, selectedPalace, voidMode),
    [chart, selectedPalace, voidMode]
  );

  const handleStepHour = (deltaHours: number) => {
    const d = new Date(form.year, form.month - 1, form.day, form.hour, form.minute, 0);
    d.setHours(d.getHours() + deltaHours);
    setForm((prev) => ({
      ...prev,
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
      hour: d.getHours(),
      minute: d.getMinutes(),
    }));
  };

  const handleResetNow = () => {
    const now = new Date();
    setForm((prev) => ({
      ...prev,
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      second: 0,
      overrideDun: null,
      overrideJu: null,
    }));
  };

  const handleLoadBookSample = (key: string) => {
    const sample = BOOK_SAMPLES[key];
    if (!sample) return;
    setForm((prev) => ({
      ...prev,
      year: sample.year,
      month: sample.month,
      day: sample.day,
      hour: sample.hour,
      minute: sample.minute,
      second: 0,
      juMethod: 'am_ban',
      panStyle: 'chuyen_ban',
      hiddenStemMode: 'auto',
      overrideDun: null,
      overrideJu: null,
      useTrueSolarTime: false,
    }));
    if (sample.voidMode) setVoidMode(sample.voidMode);
    if (sample.topic) setTopic(sample.topic);
    if (sample.palace) setSelectedPalace(sample.palace);
    showToast(`Đã nạp quẻ mẫu sách (${key.replace('p', 'tr. ')})`);
  };

  const handleSaveHistory = () => {
    const dt = chart.effectiveDateTime;
    const defaultTitle = `${chart.dun === 'yang' ? 'Dương' : 'Âm'} ${chart.ju} Cục · ${String(dt.hour).padStart(2, '0')}:${String(dt.minute).padStart(2, '0')} ${String(dt.day).padStart(2, '0')}/${String(dt.month).padStart(2, '0')}/${dt.year}`;
    const newRec: SavedChartRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      title: userQuestion.trim() ? userQuestion.trim().slice(0, 60) : defaultTitle,
      question: userQuestion,
      topic,
      verificationNote: '',
      selfBirthYear,
      nienMenhList: nienMenhInputs,
      chartInput: { ...form },
    };
    setRecords((prev) => [newRec, ...prev]);
    showToast('Đã lưu lá số vào Lịch sử');
  };

  const handleExportPng = async () => {
    if (!exportRef.current) return;
    setExportingPng(true);
    try {
      const dt = chart.effectiveDateTime;
      const filename = `kymon-${dt.year}${String(dt.month).padStart(2, '0')}${String(dt.day).padStart(2, '0')}-${String(dt.hour).padStart(2, '0')}${String(dt.minute).padStart(2, '0')}.png`;
      const bg = theme === 'dark' ? '#141210' : '#f7f3e9';
      await exportChartElementToPng(exportRef.current, filename, bg);
      showToast('Đã tải ảnh PNG tinh bàn');
    } catch {
      showToast('Không thể xuất PNG, thử lại sau');
    } finally {
      setExportingPng(false);
    }
  };

  const handleToggleAllArrows = (enable: boolean) => {
    setShowPastArrows(enable);
    setShowFutureArrows(enable);
    setShowVoidArrow(enable);
  };

  const handleSubmitQuestion = (qOverride?: string) => {
    const q = (qOverride ?? userQuestion).trim();
    if (!q) {
      setQuestionSubmitTick((t) => t + 1);
      return;
    }
    const intent = detectQuestionIntent(q, topic);
    if (intent.topic !== topic) {
      setTopic(intent.topic);
      const label = TOPICS.find((t) => t.id === intent.topic)?.label ?? intent.topic;
      showToast(`Đã nhận diện chủ đề: ${label}`);
    }
    if (intent.palaceHint) {
      setSelectedPalace(intent.palaceHint);
    }
    setQuestionSubmitTick((t) => t + 1);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: theme === 'dark' ? 'rgba(20, 18, 16, 0.9)' : 'rgba(247, 243, 233, 0.9)',
        }}
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BaguaIcon size={34} className="shrink-0" />
            <div>
              <h1 className="font-serif-tao text-sm sm:text-base font-bold leading-tight">
                Kỳ Môn Độn Giáp Âm Bàn
              </h1>
              <p className="text-[11px] leading-tight hidden sm:block" style={{ color: 'var(--text-muted)' }}>
                Lập bàn & Luận giải Đạo Gia Vương Phượng Lân · Dễ dùng cho người mới
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Beginner / Advanced Segmented Control */}
            <div
              className="inline-flex rounded-lg border p-0.5 text-xs"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
            >
              <button
                type="button"
                onClick={() => setUiMode('basic')}
                className="rounded-md px-2.5 py-1 font-medium transition cursor-pointer"
                style={{
                  backgroundColor: uiMode === 'basic' ? 'var(--accent-primary)' : 'transparent',
                  color: uiMode === 'basic' ? '#ffffff' : 'var(--text-secondary)',
                }}
              >
                Người mới
              </button>
              <button
                type="button"
                onClick={() => setUiMode('advanced')}
                className="rounded-md px-2.5 py-1 font-medium transition cursor-pointer"
                style={{
                  backgroundColor: uiMode === 'advanced' ? 'var(--accent-primary)' : 'transparent',
                  color: uiMode === 'advanced' ? '#ffffff' : 'var(--text-secondary)',
                }}
              >
                Chuyên sâu
              </button>
            </div>

            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-secondary)',
              }}
            >
              <HelpCircle className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
              <span>Hướng dẫn 3 phút</span>
            </button>

            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-secondary)',
              }}
            >
              <History className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
              <span>Lịch sử ({records.length})</span>
            </button>

            <ThemeToggle theme={theme} onToggle={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 sm:px-5 py-4 space-y-4">
        <InputBar
          uiMode={uiMode}
          form={form}
          onChange={setForm}
          selfBirthYear={selfBirthYear}
          onSelfBirthYearChange={handleSelfBirthYearChange}
          selfPerson={selfPerson}
          nienMenhInputs={nienMenhInputs}
          nienMenhResolved={nienMenhList}
          onNienMenhChange={setNienMenhInputs}
          selectedPalace={selectedPalace}
          onSelectPalace={setSelectedPalace}
          topic={topic}
          onTopicChange={setTopic}
          userQuestion={userQuestion}
          onUserQuestionChange={setUserQuestion}
          onSubmitQuestion={handleSubmitQuestion}
          onStepHour={handleStepHour}
          onResetNow={handleResetNow}
          onLoadBookSample={handleLoadBookSample}
        />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left Column: Chart + Transfer */}
          <div className="xl:col-span-7 space-y-3">
            <div ref={exportRef} className="space-y-3">
              <PillarHeader
                chart={chart}
                onSaveHistory={handleSaveHistory}
                onExportPng={handleExportPng}
                exportingPng={exportingPng}
              />
              <PalaceGrid
                uiMode={uiMode}
                chart={chart}
                selectedPalace={selectedPalace}
                onSelectPalace={setSelectedPalace}
                nienMenhList={nienMenhList}
                phienCung={phienCung}
                voidTransfer={voidTransfer}
                showPastArrows={showPastArrows}
                showFutureArrows={showFutureArrows}
                showVoidArrow={showVoidArrow}
              />
            </div>

            <TransferPanel
              chart={chart}
              selectedPalace={selectedPalace}
              onSelectPalace={setSelectedPalace}
              voidMode={voidMode}
              onVoidModeChange={setVoidMode}
              phienCung={phienCung}
              voidTransfer={voidTransfer}
              showPastArrows={showPastArrows}
              onTogglePast={() => setShowPastArrows((v) => !v)}
              showFutureArrows={showFutureArrows}
              onToggleFuture={() => setShowFutureArrows((v) => !v)}
              showVoidArrow={showVoidArrow}
              onToggleVoid={() => setShowVoidArrow((v) => !v)}
              onToggleAllArrows={handleToggleAllArrows}
            />
          </div>

          {/* Right Column: Reading & LLM Prompt */}
          <div className="xl:col-span-5">
            <ReadingPanel
              chart={chart}
              selectedPalace={selectedPalace}
              onSelectPalace={setSelectedPalace}
              voidMode={voidMode}
              nienMenhList={nienMenhList}
              topic={topic}
              onTopicChange={setTopic}
              userQuestion={userQuestion}
              onUserQuestionChange={setUserQuestion}
              questionSubmitTick={questionSubmitTick}
            />
          </div>
        </div>
      </main>

      <BeginnerGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        records={records}
        onLoadRecord={(rec) => {
          setForm({ ...rec.chartInput });
          setSelfBirthYear(rec.selfBirthYear ?? null);
          setNienMenhInputs(rec.nienMenhList ?? []);
          setTopic(rec.topic);
          setUserQuestion(rec.question ?? '');
          showToast('Đã tải lá số từ lịch sử');
        }}
        onDeleteRecord={(id) => setRecords((prev) => prev.filter((r) => r.id !== id))}
        onUpdateNote={(id, note) =>
          setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, verificationNote: note } : r)))
        }
        onImportRecords={(incoming) => {
          setRecords((prev) => {
            const existingIds = new Set(prev.map((x) => x.id));
            const merged = [...incoming.filter((x) => x?.id && !existingIds.has(x.id)), ...prev];
            return merged;
          });
          showToast('Đã nhập dữ liệu lịch sử JSON');
        }}
      />

      {toastMsg && (
        <div
          className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

export default App;
