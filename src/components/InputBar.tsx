import { useState } from 'react';
import {
  Briefcase,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Coins,
  Compass,
  Heart,
  HeartPulse,
  Home,
  Navigation,
  Plus,
  Search,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { VIETNAM_LOCATIONS } from '../engine/calendar/astronomy';
import { TOPICS, TopicId } from '../engine/knowledge/topics';
import {
  DunType,
  HiddenStemMode,
  JuMethod,
  OuterPalaceNumber,
  PALACE_META,
  PalaceNumber,
  PanStyle,
} from '../engine/qimen/constants';
import { NienMenhPerson } from '../engine/qimen/types';
import { SavedNienMenhInput, UiMode } from '../utils/storage';

export interface FormState {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  useTrueSolarTime: boolean;
  locationId: string;
  longitude: number;
  rollDayAt23: boolean;
  juMethod: JuMethod;
  panStyle: PanStyle;
  hiddenStemMode: HiddenStemMode;
  overrideDun: DunType | null;
  overrideJu: number | null;
}

interface Props {
  uiMode: UiMode;
  form: FormState;
  onChange: (next: FormState) => void;
  selfBirthYear: number | null;
  onSelfBirthYearChange: (yr: number | null) => void;
  selfPerson: NienMenhPerson | null;
  nienMenhInputs: SavedNienMenhInput[];
  nienMenhResolved: NienMenhPerson[];
  onNienMenhChange: (next: SavedNienMenhInput[]) => void;
  selectedPalace: PalaceNumber;
  onSelectPalace: (p: PalaceNumber) => void;
  topic: TopicId;
  onTopicChange: (t: TopicId) => void;
  userQuestion: string;
  onUserQuestionChange: (q: string) => void;
  onSubmitQuestion: (qOverride?: string) => void;
  onStepHour: (deltaHours: number) => void;
  onResetNow: () => void;
  onLoadBookSample: (presetKey: string) => void;
}

const TOPIC_ICON_MAP: Record<TopicId, typeof Home> = {
  phong_thuy: Home,
  cong_viec: Briefcase,
  tai_loc: Coins,
  tinh_duyen: Heart,
  suc_khoe: HeartPulse,
  tim_do: Search,
  xuat_hanh_chung: Navigation,
};

const COMPASS_OPTIONS: Array<{ palace: OuterPalaceNumber; label: string }> = [
  { palace: 4, label: '☴ Đông Nam (Tốn 4)' },
  { palace: 9, label: '☲ Nam (Ly 9)' },
  { palace: 2, label: '☷ Tây Nam (Khôn 2)' },
  { palace: 3, label: '☳ Đông (Chấn 3)' },
  { palace: 7, label: '☱ Tây (Đoài 7)' },
  { palace: 8, label: '☶ Đông Bắc (Cấn 8)' },
  { palace: 1, label: '☵ Bắc (Khảm 1)' },
  { palace: 6, label: '☰ Tây Bắc (Càn 6)' },
];

function toDateValue(f: FormState): string {
  const y = String(f.year).padStart(4, '0');
  const m = String(f.month).padStart(2, '0');
  const d = String(f.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toTimeValue(f: FormState): string {
  return `${String(f.hour).padStart(2, '0')}:${String(f.minute).padStart(2, '0')}`;
}

export function InputBar({
  uiMode,
  form,
  onChange,
  selfBirthYear,
  onSelfBirthYearChange,
  selfPerson,
  nienMenhInputs,
  nienMenhResolved,
  onNienMenhChange,
  selectedPalace,
  onSelectPalace,
  topic,
  onTopicChange,
  userQuestion,
  onUserQuestionChange,
  onSubmitQuestion,
  onStepHour,
  onResetNow,
  onLoadBookSample,
}: Props) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showOthers, setShowOthers] = useState(false);
  const [selfYearDraft, setSelfYearDraft] = useState<string>(
    selfBirthYear ? String(selfBirthYear) : ''
  );
  const [newLabel, setNewLabel] = useState('Đối tác / Người thân');
  const [newYear, setNewYear] = useState('1996');

  // Keep draft synced if parent loads a saved record
  const displaySelfYear =
    selfBirthYear !== null &&
    selfYearDraft !== String(selfBirthYear) &&
    (selfYearDraft === '' || Number(selfYearDraft) !== selfBirthYear) &&
    document.activeElement?.id !== 'self-birth-year-input'
      ? String(selfBirthYear)
      : selfYearDraft;

  const handleSelfYearInput = (raw: string) => {
    setSelfYearDraft(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      onSelfBirthYearChange(null);
      return;
    }
    const yr = Number(trimmed);
    if (!Number.isNaN(yr) && yr >= 1900 && yr <= 2100 && trimmed.length === 4) {
      onSelfBirthYearChange(yr);
    }
  };

  const handleDateChange = (val: string) => {
    const parts = val.split('-').map(Number);
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      onChange({ ...form, year: parts[0], month: parts[1], day: parts[2] });
    }
  };

  const handleTimeChange = (val: string) => {
    const parts = val.split(':').map(Number);
    if (parts.length >= 2 && !parts.some(Number.isNaN)) {
      onChange({ ...form, hour: parts[0], minute: parts[1], second: 0 });
    }
  };

  const handleLocationChange = (locId: string) => {
    if (locId === 'custom') {
      onChange({ ...form, locationId: 'custom' });
      return;
    }
    const found = VIETNAM_LOCATIONS.find((l) => l.id === locId);
    if (found) {
      onChange({ ...form, locationId: found.id, longitude: found.longitude });
    }
  };

  const addOtherPerson = () => {
    const yr = parseInt(newYear, 10);
    if (Number.isNaN(yr) || yr < 1900 || yr > 2100) return;
    const item: SavedNienMenhInput = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: newLabel.trim() || `Người ${nienMenhInputs.length + 1}`,
      birthYear: yr,
    };
    onNienMenhChange([...nienMenhInputs, item]);
    setNewLabel('');
  };

  const isAdvancedVisible = uiMode === 'advanced' || showAdvanced;

  return (
    <section className="tao-card p-3 sm:p-4 space-y-3.5">
      {/* STEP 1: Thời gian, Bản mệnh & Hướng muốn soi */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              1
            </span>
            <h2 className="text-xs sm:text-sm font-bold">
              Thời gian lập quẻ & Năm sinh của bạn (Bản mệnh)
            </h2>
          </div>

          {uiMode === 'basic' && (
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md border cursor-pointer"
              style={{
                borderColor: showAdvanced ? 'var(--accent-secondary)' : 'var(--border-subtle)',
                backgroundColor: showAdvanced ? 'var(--accent-soft)' : 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>{showAdvanced ? 'Ẩn tùy chọn nâng cao' : 'Tùy chọn nâng cao (Sách Bổ / Phi Bàn)'}</span>
              {showAdvanced ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-end">
          {/* Date + Time + Steppers */}
          <div className="lg:col-span-5 flex flex-wrap items-end gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Ngày xem (Dương lịch)
              </label>
              <input
                type="date"
                className="tao-input"
                value={toDateValue(form)}
                onChange={(e) => handleDateChange(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Giờ : Phút
              </label>
              <input
                type="time"
                className="tao-input"
                value={toTimeValue(form)}
                onChange={(e) => handleTimeChange(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onStepHour(-2)}
                className="tao-input flex items-center gap-0.5 text-xs hover:opacity-85 cursor-pointer"
                title="Lùi 1 canh giờ (2 tiếng)"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>-2h</span>
              </button>
              <button
                type="button"
                onClick={onResetNow}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Hiện tại</span>
              </button>
              <button
                type="button"
                onClick={() => onStepHour(2)}
                className="tao-input flex items-center gap-0.5 text-xs hover:opacity-85 cursor-pointer"
                title="Tăng 1 canh giờ (2 tiếng)"
              >
                <span>+2h</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Live Self Birth Year (Bản Mệnh) */}
          <div className="lg:col-span-4 flex flex-col gap-1">
            <label
              htmlFor="self-birth-year-input"
              className="text-[11px] font-medium flex items-center gap-1"
              style={{ color: 'var(--text-muted)' }}
            >
              <User className="h-3 w-3" style={{ color: 'var(--el-moc)' }} />
              <span>Năm sinh của bạn (đánh dấu ★ Bản Mệnh)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="self-birth-year-input"
                type="number"
                min={1900}
                max={2100}
                placeholder="VD: 1995"
                className="tao-input w-28 font-semibold"
                value={displaySelfYear}
                onChange={(e) => handleSelfYearInput(e.target.value)}
              />
              {selfPerson ? (
                <button
                  type="button"
                  onClick={() => onSelectPalace(selfPerson.palace)}
                  className="flex-1 text-left rounded-lg px-2.5 py-1.5 text-xs font-medium border cursor-pointer transition hover:opacity-90"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                    borderColor: 'rgba(16, 185, 129, 0.4)',
                    color: 'var(--el-moc)',
                  }}
                  title="Bấm để nhảy tới cung Bản Mệnh của bạn"
                >
                  ★ {selfPerson.stem} {selfPerson.branch} →{' '}
                  <strong>
                    {PALACE_META[selfPerson.palace].trigram} {selfPerson.palace} (
                    {PALACE_META[selfPerson.palace].direction})
                  </strong>
                </button>
              ) : (
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Nhập 4 số (vd 1995) để tự động tìm cung của bạn
                </span>
              )}
            </div>
          </div>

          {/* Quick Direction / Target Palace */}
          <div className="lg:col-span-3 flex flex-col gap-1">
            <label className="text-[11px] font-medium flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
              <Compass className="h-3 w-3" style={{ color: 'var(--accent-secondary)' }} />
              <span>Hướng / Khu vực muốn soi</span>
            </label>
            <select
              className="tao-input w-full"
              value={selectedPalace === 5 ? 2 : selectedPalace}
              onChange={(e) => onSelectPalace(Number(e.target.value) as PalaceNumber)}
            >
              {COMPASS_OPTIONS.map((opt) => (
                <option key={opt.palace} value={opt.palace}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Plain-language explanation for Bản Mệnh + optional multi-person toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <span>
            💡 <em>Tinh bàn cố định theo ngày giờ lập quẻ; đổi <strong>Năm sinh</strong> sẽ di chuyển dấu <strong>★ Bản Mệnh</strong> sang cung chứa Can năm sinh của bạn để luận riêng cho bạn.</em>
          </span>

          <button
            type="button"
            onClick={() => setShowOthers((v) => !v)}
            className="underline hover:opacity-80 cursor-pointer shrink-0"
            style={{ color: 'var(--accent-secondary)' }}
          >
            {showOthers
              ? 'Ẩn thêm người liên quan'
              : `+ So sánh thêm người khác (${nienMenhResolved.filter((x) => x.id !== 'self').length})`}
          </button>
        </div>

        {/* Multi-person Niên Mệnh (optional) */}
        {(showOthers || nienMenhInputs.length > 0) && (
          <div
            className="flex flex-wrap items-center gap-2 pt-2 border-t text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
              Người liên quan (vợ/chồng/đối tác):
            </span>
            {nienMenhResolved
              .filter((x) => x.id !== 'self')
              .map((nm) => (
                <span
                  key={nm.id}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
                  style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectPalace(nm.palace)}
                    className="hover:underline cursor-pointer"
                  >
                    <strong>{nm.label}</strong> ({nm.birthYear} · {nm.stem} {nm.branch}) → Cung {nm.palace}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNienMenhChange(nienMenhInputs.filter((x) => x.id !== nm.id))}
                    className="hover:opacity-70 cursor-pointer"
                    title="Xóa"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            <div className="inline-flex items-center gap-1">
              <input
                type="text"
                placeholder="Nhãn (vd: Vợ, Sếp)"
                className="tao-input !py-1 !px-2 text-xs w-32"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
              <input
                type="number"
                min={1900}
                max={2100}
                placeholder="Năm sinh"
                className="tao-input !py-1 !px-2 text-xs w-20"
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
              />
              <button
                type="button"
                onClick={addOtherPerson}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium border cursor-pointer"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
              >
                <Plus className="h-3 w-3" />
                Thêm
              </button>
            </div>
          </div>
        )}
      </div>

      {/* STEP 2: Chọn việc muốn xem + Câu hỏi cụ thể */}
      <div className="pt-2.5 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              2
            </span>
            <h2 className="text-xs sm:text-sm font-bold">
              Bạn muốn xem việc gì? <span className="font-normal" style={{ color: 'var(--text-muted)' }}>(hệ thống tự tìm đúng Dụng Thần)</span>
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
          {TOPICS.map((t) => {
            const Icon = TOPIC_ICON_MAP[t.id];
            const active = t.id === topic;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTopicChange(t.id)}
                className="flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition cursor-pointer"
                style={{
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                }}
                title={t.shortDesc}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitQuestion();
          }}
          className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center"
        >
          <input
            type="text"
            className="tao-input flex-1 text-xs"
            placeholder="Nhập câu hỏi rồi bấm Enter (vd: Tháng mấy có việc? · Góc Đông Nam Tốn 4 có đồ gì? · Có nên đầu tư lúc này?)"
            value={userQuestion}
            onChange={(e) => onUserQuestionChange(e.target.value)}
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition cursor-pointer shrink-0 hover:opacity-90"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Search className="h-3.5 w-3.5" />
            <span>Hỏi & Luận ngay</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span style={{ color: 'var(--text-muted)' }}>Thử nhanh:</span>
          {[
            'Tháng mấy có việc?',
            'Góc Đông Nam Tốn 4 đang có đồ gì?',
            'Tài lộc tháng này có ổn không?',
          ].map((sampleQ) => (
            <button
              key={sampleQ}
              type="button"
              onClick={() => {
                onUserQuestionChange(sampleQ);
                onSubmitQuestion(sampleQ);
              }}
              className="rounded-full px-2.5 py-0.5 border cursor-pointer hover:opacity-85"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              {sampleQ}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced School / Pan / Astronomical Settings */}
      {isAdvancedVisible && (
        <div
          className="pt-3 border-t space-y-3 text-xs"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold uppercase tracking-wider text-[11px]" style={{ color: 'var(--accent-secondary)' }}>
              Cài đặt Chuyên Sâu (Trường phái & Thiên văn)
            </span>
            <div className="flex items-center gap-1.5">
              <span style={{ color: 'var(--text-muted)' }}>Ví dụ sách VPL:</span>
              <select
                className="tao-input !py-1 !px-2 text-xs"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    onLoadBookSample(e.target.value);
                    e.target.value = '';
                  }
                }}
              >
                <option value="" disabled>
                  Nạp quẻ mẫu...
                </option>
                <option value="p89">tr. 89 · 23/05/2006 19:45 (Dương 7)</option>
                <option value="p195">tr. 195 · 10/03/2005 12:28 (Dương 2 · Cận Không)</option>
                <option value="p197">tr. 197 · 15/06/2005 10:35 (Dương 3 · Viễn Không)</option>
                <option value="p201">tr. 201 · 11/05/2005 09:35 (Dương 6 · Phiên Cung)</option>
                <option value="p439">tr. 439 · 04/03/2006 09:55 (Dương 6 · Phong thủy)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Pháp Định Cục
              </label>
              <select
                className="tao-input !py-1.5 text-xs"
                value={form.juMethod}
                onChange={(e) => onChange({ ...form, juMethod: e.target.value as JuMethod })}
              >
                <option value="am_ban">Đạo Gia Âm Bàn (VPL)</option>
                <option value="chai_bu">Sách Bổ Pháp</option>
                <option value="zhi_run">Trí Nhuận Pháp</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Dạng Bàn
              </label>
              <select
                className="tao-input !py-1.5 text-xs"
                value={form.panStyle}
                onChange={(e) => onChange({ ...form, panStyle: e.target.value as PanStyle })}
              >
                <option value="chuyen_ban">Hoạt / Chuyển Bàn</option>
                <option value="phi_ban">Phi Bàn (9 Cung)</option>
                <option value="phi_toan_ban">Phi Toàn Bàn</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Đổi Cục thủ công
              </label>
              <div className="flex gap-1">
                <select
                  className="tao-input !py-1 text-xs flex-1"
                  value={form.overrideDun ?? ''}
                  onChange={(e) =>
                    onChange({ ...form, overrideDun: (e.target.value || null) as DunType | null })
                  }
                >
                  <option value="">Tự động</option>
                  <option value="yang">Dương</option>
                  <option value="yin">Âm</option>
                </select>
                <select
                  className="tao-input !py-1 text-xs w-20"
                  value={form.overrideJu ?? ''}
                  onChange={(e) =>
                    onChange({ ...form, overrideJu: e.target.value ? Number(e.target.value) : null })
                  }
                >
                  <option value="">Cục</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Quy tắc an Ẩn Can
              </label>
              <select
                className="tao-input !py-1.5 text-xs"
                value={form.hiddenStemMode}
                onChange={(e) =>
                  onChange({ ...form, hiddenStemMode: e.target.value as HiddenStemMode })
                }
              >
                <option value="auto">Tự động (Thiên/Địa VPL)</option>
                <option value="heaven">Vòng Thiên Bàn</option>
                <option value="earth">Vòng Địa Bàn</option>
              </select>
            </div>

            <div className="flex flex-col gap-1 justify-center">
              <label className="flex items-center gap-1.5 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.useTrueSolarTime}
                  onChange={(e) => onChange({ ...form, useTrueSolarTime: e.target.checked })}
                />
                <span>Chân Thái Dương Thời</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={form.rollDayAt23}
                  onChange={(e) => onChange({ ...form, rollDayAt23: e.target.checked })}
                />
                <span>23h sang ngày mới</span>
              </label>
            </div>
          </div>

          {form.useTrueSolarTime && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span style={{ color: 'var(--text-muted)' }}>Địa điểm tính giờ Mặt Trời:</span>
              <select
                className="tao-input !py-1 text-xs"
                value={form.locationId}
                onChange={(e) => handleLocationChange(e.target.value)}
              >
                {VIETNAM_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.longitude.toFixed(2)}°E)
                  </option>
                ))}
                <option value="custom">Kinh độ tùy chỉnh</option>
              </select>
              <input
                type="number"
                step="0.01"
                className="tao-input !py-1 text-xs w-24"
                value={form.longitude}
                onChange={(e) =>
                  onChange({
                    ...form,
                    locationId: 'custom',
                    longitude: parseFloat(e.target.value) || 105.85,
                  })
                }
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
