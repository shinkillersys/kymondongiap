import { useState } from 'react';
import { ArrowRight, Compass, GitBranch, HelpCircle, Sparkles } from 'lucide-react';
import {
  DOOR_SHORT_NAME,
  OuterPalaceNumber,
  PALACE_META,
  PalaceNumber,
  STAR_SHORT_NAME,
} from '../engine/qimen/constants';
import { PhienCungChain, VoidTransferMode, VoidTransferResult } from '../engine/qimen/transfer';
import { QimenChart } from '../engine/qimen/types';

interface Props {
  chart: QimenChart;
  selectedPalace: PalaceNumber;
  onSelectPalace: (p: PalaceNumber) => void;
  voidMode: VoidTransferMode;
  onVoidModeChange: (m: VoidTransferMode) => void;
  phienCung: PhienCungChain;
  voidTransfer: VoidTransferResult;
  showPastArrows: boolean;
  onTogglePast: () => void;
  showFutureArrows: boolean;
  onToggleFuture: () => void;
  showVoidArrow: boolean;
  onToggleVoid: () => void;
  onToggleAllArrows: (enable: boolean) => void;
}

const COMPASS_BUTTONS: Array<{ palace: OuterPalaceNumber; label: string }> = [
  { palace: 4, label: '☴ Đông Nam · Tốn 4' },
  { palace: 9, label: '☲ Nam · Ly 9' },
  { palace: 2, label: '☷ Tây Nam · Khôn 2' },
  { palace: 3, label: '☳ Đông · Chấn 3' },
  { palace: 7, label: '☱ Tây · Đoài 7' },
  { palace: 8, label: '☶ Đông Bắc · Cấn 8' },
  { palace: 1, label: '☵ Bắc · Khảm 1' },
  { palace: 6, label: '☰ Tây Bắc · Càn 6' },
];

export function TransferPanel({
  chart,
  selectedPalace,
  onSelectPalace,
  voidMode,
  onVoidModeChange,
  phienCung,
  voidTransfer,
  showPastArrows,
  onTogglePast,
  showFutureArrows,
  onToggleFuture,
  showVoidArrow,
  onToggleVoid,
  onToggleAllArrows,
}: Props) {
  const [showExplain, setShowExplain] = useState(false);

  const effectivePalace: PalaceNumber = selectedPalace === 5 ? 2 : selectedPalace;
  const meta = PALACE_META[effectivePalace];
  const anyArrowsOn = showPastArrows || showFutureArrows || showVoidArrow;

  const describeTargetBrief = (p: PalaceNumber) => {
    const c = chart.palaces[p];
    const parts: string[] = [];
    if (c.star) parts.push(STAR_SHORT_NAME[c.star]);
    if (c.door) parts.push(DOOR_SHORT_NAME[c.door]);
    return parts.join(' · ');
  };

  return (
    <div className="tao-card p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="font-serif-tao text-sm sm:text-base font-bold">
            Chuyển Cung & Lật Tầng (Phiên Cung) — {meta.trigram} {effectivePalace} ({meta.direction})
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setShowExplain((v) => !v)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 border cursor-pointer hover:opacity-85"
            style={{
              borderColor: showExplain ? 'var(--accent-secondary)' : 'var(--border-subtle)',
              backgroundColor: showExplain ? 'var(--accent-soft)' : 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            <HelpCircle className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
            <span>Chuyển Cung là gì?</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleAllArrows(!anyArrowsOn)}
            className="rounded-md px-2.5 py-1 font-semibold border cursor-pointer hover:opacity-85"
            style={{
              borderColor: anyArrowsOn ? 'var(--accent-primary)' : 'var(--border-strong)',
              backgroundColor: anyArrowsOn ? 'var(--accent-primary)' : 'var(--bg-surface)',
              color: anyArrowsOn ? '#ffffff' : 'var(--text-primary)',
            }}
          >
            {anyArrowsOn ? 'Ẩn mũi tên trên bàn' : 'Vẽ mũi tên lên bàn'}
          </button>
        </div>
      </div>

      {/* 15-second Beginner Explainer */}
      {showExplain && (
        <div
          className="tao-surface rounded-lg p-3 text-xs space-y-1.5 leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          <div className="font-bold" style={{ color: 'var(--accent-primary)' }}>
            Hiểu nhanh Phép Chuyển Cung & Phiên Cung trong 15 giây:
          </div>
          <p>
            <strong>1. Chuyển Cung (khi cung gặp ○ Không Vong hoặc Phục Ngâm):</strong> Cung bị rỗng bề mặt nên chỉ giữ <strong>20% tin tức</strong>, <strong>80% sự thật</strong> chạy sang cung mới theo Bát Quái Tiên/Hậu Thiên. Nếu xem tại chỗ (người trước mặt), chọn <em>Cận Không</em>; nếu hỏi qua điện thoại / hỏi cho người ở xa, chọn <em>Viễn Không</em>.
          </p>
          <p>
            <strong>2. Phiên Cung (lật tầng Quá khứ – Tương lai):</strong> Từ cung đang chọn (ví dụ góc Đông Nam Tốn 4), lần theo Thiên Can ↔ Địa Can để nhìn ra <em>Nguyên nhân trước đó (Quá khứ 3 bước)</em>, <em>Diễn biến sắp tới (Tương lai 3 bước)</em>, và phát hiện các đồ vật ẩn (như 2 chữ Canh → nhiều kéo/kim loại).
          </p>
        </div>
      )}

      {/* Quick jump: Hướng & Nhật/Thời Can */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium inline-flex items-center gap-1 mr-1" style={{ color: 'var(--text-muted)' }}>
          <Compass className="h-3.5 w-3.5" /> Chọn cung soi:
        </span>
        <button
          type="button"
          onClick={() => onSelectPalace(chart.dayStemPalace)}
          className="rounded-md px-2 py-1 text-[11px] font-medium border cursor-pointer hover:opacity-85"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
          title="Nhảy tới cung chứa Nhật Can (người hỏi)"
        >
          Nhật Can ({PALACE_META[chart.dayStemPalace].trigram} {chart.dayStemPalace})
        </button>
        <button
          type="button"
          onClick={() => onSelectPalace(chart.hourStemPalace)}
          className="rounded-md px-2 py-1 text-[11px] font-medium border cursor-pointer hover:opacity-85"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
          title="Nhảy tới cung chứa Thời Can (sự việc)"
        >
          Thời Can ({PALACE_META[chart.hourStemPalace].trigram} {chart.hourStemPalace})
        </button>
        {COMPASS_BUTTONS.map((b) => {
          const active = effectivePalace === b.palace;
          return (
            <button
              key={b.palace}
              type="button"
              onClick={() => onSelectPalace(b.palace)}
              className="rounded-md px-2 py-1 text-[11px] font-medium border transition cursor-pointer"
              style={{
                borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              {b.label}
            </button>
          );
        })}
      </div>

      {/* Overlay toggles + Void mode */}
      <div className="flex flex-wrap items-center gap-3 text-xs pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={showPastArrows} onChange={onTogglePast} />
          <span className="font-medium text-sky-700 dark:text-sky-400">Đường Quá khứ (Nguyên nhân)</span>
        </label>
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={showFutureArrows} onChange={onToggleFuture} />
          <span className="font-medium text-orange-700 dark:text-orange-400">Đường Tương lai (Kết quả)</span>
        </label>
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={showVoidArrow} onChange={onToggleVoid} />
          <span className="font-medium text-violet-700 dark:text-violet-400">Chuyển Cung Không Vong (20→80%)</span>
        </label>

        <div className="ml-auto flex items-center gap-1.5">
          <span style={{ color: 'var(--text-muted)' }}>Hoàn cảnh hỏi:</span>
          <select
            className="tao-input !py-1 !px-2 text-xs"
            value={voidMode}
            onChange={(e) => onVoidModeChange(e.target.value as VoidTransferMode)}
          >
            <option value="can_khong">Hỏi trực tiếp (người trước mặt · Cận Không)</option>
            <option value="vien_khong">Hỏi từ xa / Hỏi việc người khác (Viễn Không)</option>
          </select>
        </div>
      </div>

      {/* Chain details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
        <div className="tao-surface rounded-lg p-2.5 space-y-1.5">
          <div className="font-semibold text-sky-700 dark:text-sky-400">
            Quá khứ / Nguyên nhân (Lật 3 bước · Thiên → Địa)
          </div>
          {phienCung.pastSteps.length === 0 ? (
            <div style={{ color: 'var(--text-muted)' }}>Không dịch tiếp về quá khứ (dừng tại cung gốc).</div>
          ) : (
            <div className="space-y-1">
              {phienCung.pastSteps.map((st) => (
                <button
                  key={st.stepIndex}
                  type="button"
                  onClick={() => onSelectPalace(st.toPalace)}
                  className="flex items-center justify-between gap-1.5 w-full text-left rounded px-1.5 py-1 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <span className="font-bold text-sky-600 dark:text-sky-400">Q{st.stepIndex}</span>
                    <span>{PALACE_META[st.fromPalace].trigram} {st.fromPalace}</span>
                    <ArrowRight className="h-3 w-3 shrink-0" />
                    <span className="font-semibold">{PALACE_META[st.toPalace].trigram} {st.toPalace}</span>
                    <span style={{ color: 'var(--text-muted)' }}>(qua {st.viaStem})</span>
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {describeTargetBrief(st.toPalace)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="tao-surface rounded-lg p-2.5 space-y-1.5">
          <div className="font-semibold text-orange-700 dark:text-orange-400">
            Tương lai / Kết quả (Lật 3 bước · Địa → Thiên)
          </div>
          {phienCung.futureSteps.length === 0 ? (
            <div style={{ color: 'var(--text-muted)' }}>Không dịch tiếp về tương lai (dừng tại cung gốc).</div>
          ) : (
            <div className="space-y-1">
              {phienCung.futureSteps.map((st) => (
                <button
                  key={st.stepIndex}
                  type="button"
                  onClick={() => onSelectPalace(st.toPalace)}
                  className="flex items-center justify-between gap-1.5 w-full text-left rounded px-1.5 py-1 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <span className="font-bold text-orange-600 dark:text-orange-400">T{st.stepIndex}</span>
                    <span>{PALACE_META[st.fromPalace].trigram} {st.fromPalace}</span>
                    <ArrowRight className="h-3 w-3 shrink-0" />
                    <span className="font-semibold">{PALACE_META[st.toPalace].trigram} {st.toPalace}</span>
                    <span style={{ color: 'var(--text-muted)' }}>(qua {st.viaStem})</span>
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {describeTargetBrief(st.toPalace)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Void Transfer explanation & Repeated Stems alert */}
      <div className="space-y-1.5 text-xs">
        <div
          className="rounded-lg px-2.5 py-2"
          style={{
            backgroundColor: voidTransfer.applicable ? 'rgba(124, 58, 237, 0.1)' : 'var(--bg-surface)',
            border: `1px solid ${voidTransfer.applicable ? 'rgba(124, 58, 237, 0.35)' : 'var(--border-subtle)'}`,
          }}
        >
          {voidTransfer.explanation}
        </div>

        {phienCung.repeatedStems.length > 0 && (
          <div
            className="rounded-lg px-2.5 py-2 flex items-start gap-2"
            style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-secondary)' }}
          >
            <Sparkles className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
            <div>
              <strong>Phát hiện Can lặp khí (nhấn mạnh đồ vật/hình tượng):</strong>{' '}
              {phienCung.repeatedStems.map((r) => (
                <span key={r.stem} className="mr-3">
                  <strong>{r.count} chữ {r.stem}</strong> ({r.sources.join(' + ')})
                  {r.stem === 'Canh' ? ' → Tượng nhiều kim loại lỉnh kỉnh, kéo/dao/vật sắc nhọn' : ''}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
