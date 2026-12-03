import { useEffect, useMemo, useRef, useState } from 'react';
import { History, Sparkles } from 'lucide-react';
import { getYearCanChi } from './engine/calendar/lunar';
import { TopicId } from './engine/knowledge/topics';
import { createQimenChart, findStemHeavenPalace } from './engine/qimen/amBan';
import { PalaceNumber, QimenStem } from './engine/qimen/constants';
import { computePhienCung, getVoidTransfer, VoidTransferMode } from './engine/qimen/transfer';
import { NienMenhPerson } from './engine/qimen/types';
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
  SavedChartRecord,
  SavedNienMenhInput,
  saveHistory,
  saveTheme,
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
  const [form, setForm] = useState<FormState>(() => buildNowFormState());
  const [nienMenhInputs, setNienMenhInputs] = useState<SavedNienMenhInput[]>([]);
  const [selectedPalace, setSelectedPalace] = useState<PalaceNumber>(4);
  const [voidMode, setVoidMode] = useState<VoidTransferMode>('can_khong');
  const [showPastArrows, setShowPastArrows] = useState(true);
  const [showFutureArrows, setShowFutureArrows] = useState(true);
  const [showVoidArrow, setShowVoidArrow] = useState(true);
  const [topic, setTopic] = useState<TopicId>('phong_thuy');
  const [userQuestion, setUserQuestion] = useState('');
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
    saveHistory(records);
  }, [records]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2400);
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

  const nienMenhList: NienMenhPerson[] = useMemo(() => {
    return nienMenhInputs.map((item) => {
      const p = getYearCanChi(item.birthYear);
      // Giáp niên mệnh ký Lục Nghi của Tuần Giáp năm sinh? Trong Đạo Gia Âm Bàn, Giáp thường quy về Mậu (Giáp Tý) hoặc lấy Tuần Thủ năm sinh.
      const effectiveStem: QimenStem = p.stem === 'Giáp' ? 'Mậu' : p.stem;
      const palace = findStemHeavenPalace(chart, effectiveStem);
      return {
        id: item.id,
        label: item.label,
        birthYear: item.birthYear,
        stem: p.stem,
        branch: p.branch,
        effectiveStem,
        palace,
      };
    });
  }, [nienMenhInputs, chart]);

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

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: theme === 'dark' ? 'rgba(20, 18, 16, 0.88)' : 'rgba(247, 243, 233, 0.88)',
        }}
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg font-serif-tao font-bold text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              奇
            </div>
            <div>
              <h1 className="font-serif-tao text-sm sm:text-base font-bold leading-tight">
                Kỳ Môn Độn Giáp Âm Bàn
              </h1>
              <p className="text-[11px] leading-tight hidden sm:block" style={{ color: 'var(--text-muted)' }}>
                Đạo Gia Vương Phượng Lân · Phiên Cung Lục Nhâm · Sách Bổ / Phi Bàn · Xuất Form LLM
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
          form={form}
          onChange={setForm}
          nienMenhInputs={nienMenhInputs}
          nienMenhResolved={nienMenhList}
          onNienMenhChange={setNienMenhInputs}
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
            />
          </div>
        </div>
      </main>

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        records={records}
        onLoadRecord={(rec) => {
          setForm({ ...rec.chartInput });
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
