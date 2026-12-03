import { useState } from 'react';
import { Clock, ChevronLeft, ChevronRight, SlidersHorizontal, Plus, X, Compass } from 'lucide-react';
import { VIETNAM_LOCATIONS } from '../engine/calendar/astronomy';
import { DunType, HiddenStemMode, JuMethod, PanStyle } from '../engine/qimen/constants';
import { NienMenhPerson } from '../engine/qimen/types';
import { SavedNienMenhInput } from '../utils/storage';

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
  form: FormState;
  onChange: (next: FormState) => void;
  nienMenhInputs: SavedNienMenhInput[];
  nienMenhResolved: NienMenhPerson[];
  onNienMenhChange: (next: SavedNienMenhInput[]) => void;
  onStepHour: (deltaHours: number) => void;
  onResetNow: () => void;
  onLoadBookSample: (presetKey: string) => void;
}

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
  form,
  onChange,
  nienMenhInputs,
  nienMenhResolved,
  onNienMenhChange,
  onStepHour,
  onResetNow,
  onLoadBookSample,
}: Props) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [newLabel, setNewLabel] = useState('Bản thân');
  const [newYear, setNewYear] = useState('1995');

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

  const addNienMenh = () => {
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

  return (
    <section className="tao-card p-3 sm:p-4 space-y-3">
      {/* Row 1: Date/time + Step + School/Pan */}
      <div className="flex flex-wrap items-end gap-2.5">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Ngày Dương lịch
          </label>
          <input
            type="date"
            className="tao-input"
            value={toDateValue(form)}
            onChange={(e) => handleDateChange(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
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

        <div className="flex flex-col gap-1 min-w-[165px]">
          <label className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Pháp Định Cục
          </label>
          <select
            className="tao-input"
            value={form.juMethod}
            onChange={(e) => onChange({ ...form, juMethod: e.target.value as JuMethod })}
          >
            <option value="am_ban">Đạo Gia Âm Bàn (VPL)</option>
            <option value="chai_bu">Sách Bổ Pháp</option>
            <option value="zhi_run">Trí Nhuận Pháp</option>
          </select>
        </div>

        <div className="flex flex-col gap-1 min-w-[145px]">
          <label className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Dạng Bàn
          </label>
          <select
            className="tao-input"
            value={form.panStyle}
            onChange={(e) => onChange({ ...form, panStyle: e.target.value as PanStyle })}
          >
            <option value="chuyen_ban">Hoạt / Chuyển Bàn</option>
            <option value="phi_ban">Phi Bàn (9 Cung)</option>
            <option value="phi_toan_ban">Phi Toàn Bàn</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition cursor-pointer"
          style={{
            borderColor: showAdvanced ? 'var(--accent-secondary)' : 'var(--border-subtle)',
            backgroundColor: showAdvanced ? 'var(--accent-soft)' : 'var(--bg-surface)',
            color: 'var(--text-primary)',
          }}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Tùy chỉnh & Niên mệnh</span>
        </button>
      </div>

      {/* Quick Niên Mệnh pills */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <span className="text-xs font-medium inline-flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
          <Compass className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
          Niên Mệnh:
        </span>
        {nienMenhResolved.map((nm) => (
          <span
            key={nm.id}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <span>
              <strong>{nm.label}</strong> ({nm.birthYear} · {nm.stem} {nm.branch}) → Cung {nm.palace}
            </span>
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
            className="tao-input !py-1 !px-2 text-xs w-28"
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
            onClick={addNienMenh}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium border cursor-pointer"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <Plus className="h-3 w-3" />
            Thêm
          </button>
        </div>

        <div className="ml-auto flex items-center gap-1.5 text-xs">
          <span style={{ color: 'var(--text-muted)' }}>Ví dụ sách:</span>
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
              Chọn quẻ mẫu...
            </option>
            <option value="p89">tr. 89 · 23/05/2006 19:45 (Dương 7)</option>
            <option value="p195">tr. 195 · 10/03/2005 12:28 (Dương 2 · Cận Không)</option>
            <option value="p197">tr. 197 · 15/06/2005 10:35 (Dương 3 · Viễn Không)</option>
            <option value="p201">tr. 201 · 11/05/2005 09:35 (Dương 6 · Phiên Cung)</option>
            <option value="p439">tr. 439 · 04/03/2006 09:55 (Dương 6 · Phong thủy)</option>
          </select>
        </div>
      </div>

      {/* Advanced options */}
      {showAdvanced && (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2.5 border-t text-xs"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {/* True Solar Time */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.useTrueSolarTime}
                onChange={(e) => onChange({ ...form, useTrueSolarTime: e.target.checked })}
              />
              <span>Chân Thái Dương Thời</span>
            </label>
            {form.useTrueSolarTime && (
              <div className="flex gap-1.5">
                <select
                  className="tao-input !py-1 text-xs flex-1"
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
                  className="tao-input !py-1 text-xs w-20"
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

          {/* Manual Ju Override */}
          <div className="space-y-1.5">
            <div className="font-medium" style={{ color: 'var(--text-secondary)' }}>
              Đổi Cục thủ công (tùy chọn)
            </div>
            <div className="flex gap-1.5">
              <select
                className="tao-input !py-1 text-xs flex-1"
                value={form.overrideDun ?? ''}
                onChange={(e) =>
                  onChange({
                    ...form,
                    overrideDun: (e.target.value || null) as DunType | null,
                  })
                }
              >
                <option value="">Tự động Âm/Dương</option>
                <option value="yang">Ép Dương Độn</option>
                <option value="yin">Ép Âm Độn</option>
              </select>
              <select
                className="tao-input !py-1 text-xs w-24"
                value={form.overrideJu ?? ''}
                onChange={(e) =>
                  onChange({
                    ...form,
                    overrideJu: e.target.value ? Number(e.target.value) : null,
                  })
                }
              >
                <option value="">Tự động</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={n}>
                    Cục {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Hidden Stem Mode */}
          <div className="space-y-1.5">
            <div className="font-medium" style={{ color: 'var(--text-secondary)' }}>
              Quy tắc an Ẩn Can
            </div>
            <select
              className="tao-input !py-1 text-xs w-full"
              value={form.hiddenStemMode}
              onChange={(e) =>
                onChange({ ...form, hiddenStemMode: e.target.value as HiddenStemMode })
              }
            >
              <option value="auto">Tự động theo sách VPL (Thiên/Địa)</option>
              <option value="heaven">Luôn theo vòng Thiên Bàn</option>
              <option value="earth">Luôn theo vòng Địa Bàn</option>
            </select>
          </div>

          {/* Roll day at 23h */}
          <div className="space-y-1.5">
            <div className="font-medium" style={{ color: 'var(--text-secondary)' }}>
              Xử lý giờ Tý (23h–00h)
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.rollDayAt23}
                onChange={(e) => onChange({ ...form, rollDayAt23: e.target.checked })}
              />
              <span>23h00 sang Can Chi ngày mới</span>
            </label>
          </div>
        </div>
      )}
    </section>
  );
}
