import {
  DEITY_SHORT_NAME,
  DOOR_SHORT_NAME,
  LOSHU_GRID_ORDER,
  OuterPalaceNumber,
  PALACE_META,
  PalaceNumber,
  STAR_SHORT_NAME,
} from '../engine/qimen/constants';
import { PhienCungChain, VoidTransferResult } from '../engine/qimen/transfer';
import { NienMenhPerson, PalaceCell, QimenChart } from '../engine/qimen/types';
import { elementColorVar, stemColorVar } from './elementStyles';

interface Props {
  chart: QimenChart;
  selectedPalace: PalaceNumber;
  onSelectPalace: (p: PalaceNumber) => void;
  nienMenhList: NienMenhPerson[];
  phienCung: PhienCungChain;
  voidTransfer: VoidTransferResult;
  showPastArrows: boolean;
  showFutureArrows: boolean;
  showVoidArrow: boolean;
}

const PALACE_CENTER_300: Record<PalaceNumber, { x: number; y: number }> = {
  4: { x: 50, y: 50 },
  9: { x: 150, y: 50 },
  2: { x: 250, y: 50 },
  3: { x: 50, y: 150 },
  5: { x: 150, y: 150 },
  7: { x: 250, y: 150 },
  8: { x: 50, y: 250 },
  1: { x: 150, y: 250 },
  6: { x: 250, y: 250 },
};

function curvedPath(
  from: PalaceNumber,
  to: PalaceNumber,
  curveOffset: number
): { d: string; midX: number; midY: number } {
  const a = PALACE_CENTER_300[from];
  const b = PALACE_CENTER_300[to];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  // Shorten start & end by 16 units so arrows don't sit directly on center text
  const sx = a.x + (dx / len) * 16;
  const sy = a.y + (dy / len) * 16;
  const ex = b.x - (dx / len) * 20;
  const ey = b.y - (dy / len) * 20;

  const nx = -dy / len;
  const ny = dx / len;
  const cx = (sx + ex) / 2 + nx * curveOffset;
  const cy = (sy + ey) / 2 + ny * curveOffset;

  // Quadratic midpoint at t=0.5
  const midX = 0.25 * sx + 0.5 * cx + 0.25 * ex;
  const midY = 0.25 * sy + 0.5 * cy + 0.25 * ey;
  return {
    d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    midX,
    midY,
  };
}

function HiddenRimCell({
  cell,
  align = 'center',
}: {
  cell: PalaceCell;
  align?: 'center' | 'left' | 'right';
}) {
  return (
    <div
      className={`flex items-center justify-center gap-1 rounded px-1 py-0.5 text-[11px] font-semibold ${
        align === 'left' || align === 'right' ? 'flex-col' : 'flex-row'
      }`}
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
      }}
      title={`Ẩn can cung ${PALACE_META[cell.palace].trigram} ${cell.palace}`}
    >
      <div className="flex flex-wrap items-center justify-center gap-0.5 leading-tight">
        {cell.hiddenStems.map((s, idx) => (
          <span key={`${s}-${idx}`} style={{ color: stemColorVar(s) }}>
            {s}
          </span>
        ))}
      </div>
      {cell.tuHai.isVoid && (
        <span
          className="text-[11px] font-bold leading-none"
          style={{ color: 'var(--accent-primary)' }}
          title="Không Vong"
        >
          ○
        </span>
      )}
    </div>
  );
}

export function PalaceGrid({
  chart,
  selectedPalace,
  onSelectPalace,
  nienMenhList,
  phienCung,
  voidTransfer,
  showPastArrows,
  showFutureArrows,
  showVoidArrow,
}: Props) {
  const renderCornerHorse = (palace: OuterPalaceNumber) => {
    const isHorse = chart.horsePalace === palace;
    return (
      <div
        className="flex items-center justify-center rounded text-[11px] font-bold"
        style={{
          backgroundColor: isHorse ? 'var(--accent-soft)' : 'transparent',
          border: isHorse ? '1px solid var(--accent-secondary)' : '1px dashed var(--border-subtle)',
          color: isHorse ? 'var(--accent-primary)' : 'var(--text-muted)',
        }}
      >
        {isHorse ? 'Mã' : ''}
      </div>
    );
  };

  const pastTargetSet = new Set(phienCung.pastSteps.map((s) => s.toPalace));
  const futureTargetSet = new Set(phienCung.futureSteps.map((s) => s.toPalace));

  return (
    <div className="tao-card p-2 sm:p-3 overflow-x-auto">
      <div
        className="grid gap-1 sm:gap-1.5 min-w-[330px]"
        style={{
          gridTemplateColumns: '38px repeat(3, minmax(0, 1fr)) 38px',
          gridTemplateRows: '28px auto auto auto 28px',
        }}
      >
        {/* Row 1: Top Rim */}
        {renderCornerHorse(4)}
        <div />
        <HiddenRimCell cell={chart.palaces[9]} />
        <div />
        {renderCornerHorse(2)}

        {/* Left Rim col 1 (rows 2,3,4) */}
        <div style={{ gridColumn: 1, gridRow: 2 }} className="flex">
          <div className="w-full flex">
            <HiddenRimCell cell={chart.palaces[4]} align="left" />
          </div>
        </div>
        <div style={{ gridColumn: 1, gridRow: 3 }} className="flex">
          <div className="w-full flex">
            <HiddenRimCell cell={chart.palaces[3]} align="left" />
          </div>
        </div>
        <div style={{ gridColumn: 1, gridRow: 4 }} className="flex">
          <div className="w-full flex">
            <HiddenRimCell cell={chart.palaces[8]} align="left" />
          </div>
        </div>

        {/* Right Rim col 5 (rows 2,3,4) */}
        <div style={{ gridColumn: 5, gridRow: 2 }} className="flex">
          <div className="w-full flex">
            <HiddenRimCell cell={chart.palaces[2]} align="right" />
          </div>
        </div>
        <div style={{ gridColumn: 5, gridRow: 3 }} className="flex">
          <div className="w-full flex">
            <HiddenRimCell cell={chart.palaces[7]} align="right" />
          </div>
        </div>
        <div style={{ gridColumn: 5, gridRow: 4 }} className="flex">
          <div className="w-full flex">
            <HiddenRimCell cell={chart.palaces[6]} align="right" />
          </div>
        </div>

        {/* Inner 3x3 Palace Grid + SVG Overlay */}
        <div
          className="relative grid grid-cols-3 gap-1 sm:gap-1.5"
          style={{ gridColumn: '2 / 5', gridRow: '2 / 5' }}
        >
          {LOSHU_GRID_ORDER.map((num) => {
            const cell = chart.palaces[num];
            const meta = PALACE_META[num];
            const isSelected = selectedPalace === num;
            const isVoidTarget =
              showVoidArrow && voidTransfer.applicable && voidTransfer.targetPalace === num;
            const isPastHit = showPastArrows && pastTargetSet.has(num);
            const isFutureHit = showFutureArrows && futureTargetSet.has(num);
            const matchedMenh = nienMenhList.filter((m) => m.palace === num);

            const isCenterClosed =
              num === 5 && chart.input.panStyle === 'chuyen_ban';

            let borderCol = 'var(--border-subtle)';
            let ringShadow = 'none';
            if (isSelected) {
              borderCol = 'var(--accent-primary)';
              ringShadow = '0 0 0 2px var(--accent-soft)';
            } else if (isVoidTarget) {
              borderCol = '#7c3aed';
            } else if (isFutureHit) {
              borderCol = 'var(--accent-secondary)';
            } else if (isPastHit) {
              borderCol = '#0284c7';
            }

            if (isCenterClosed) {
              return (
                <div
                  key={num}
                  className="flex flex-col items-center justify-center rounded-lg p-2 text-center min-h-[122px] sm:min-h-[140px]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: `1px solid ${borderCol}`,
                  }}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Trung Cung · 5
                  </div>
                  <div className="mt-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Thiên Cầm · Ký Khôn 2
                  </div>
                  <div className="mt-1 font-serif-tao text-base font-bold" style={{ color: stemColorVar(chart.centerEarthStem) }}>
                    Địa: {chart.centerEarthStem}
                  </div>
                  <div className="mt-1 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    {chart.dun === 'yang' ? 'Dương' : 'Âm'} {chart.ju} Cục
                  </div>
                </div>
              );
            }

            const firstStructure = cell.structures[0];

            return (
              <button
                key={num}
                type="button"
                onClick={() => onSelectPalace(num)}
                className="relative flex flex-col justify-between rounded-lg p-1.5 sm:p-2.5 text-left transition cursor-pointer min-h-[122px] sm:min-h-[140px]"
                style={{
                  backgroundColor: isSelected ? 'var(--bg-surface)' : 'var(--bg-canvas)',
                  border: `1.5px solid ${borderCol}`,
                  boxShadow: ringShadow,
                }}
              >
                {/* Top Row: Deity + Palace Meta + ZhiFu/ZhiShi */}
                <div className="flex items-start justify-between gap-1 w-full">
                  <span
                    className="text-xs sm:text-[13px] font-semibold leading-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {cell.deity ? DEITY_SHORT_NAME[cell.deity] : '—'}
                    <span className="hidden md:inline font-normal text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {cell.deity ? ` (${cell.deity.split(' ')[1] ?? ''})` : ''}
                    </span>
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    {cell.isZhiFu && (
                      <span
                        className="rounded px-1 py-0.5 text-[9px] font-bold uppercase"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                        title="Trị Phù"
                      >
                        Phù
                      </span>
                    )}
                    {cell.isZhiShi && (
                      <span
                        className="rounded px-1 py-0.5 text-[9px] font-bold uppercase"
                        style={{ backgroundColor: 'var(--badge-binh-bg)', color: 'var(--badge-binh-text)' }}
                        title="Trị Sử Môn"
                      >
                        Sử
                      </span>
                    )}
                    <span
                      className="text-[10px] font-semibold"
                      style={{ color: elementColorVar(meta.element) }}
                    >
                      {meta.trigram} {num}
                    </span>
                  </div>
                </div>

                {/* Middle Row: Heaven Stem + Star */}
                <div className="flex items-baseline justify-between gap-1 my-1 w-full">
                  <div className="flex items-baseline gap-1 font-serif-tao">
                    <span
                      className="text-base sm:text-lg font-bold leading-none"
                      style={{ color: stemColorVar(cell.heavenStem) }}
                    >
                      {cell.heavenStem ?? '—'}
                    </span>
                    {cell.heavenKyiStem && (
                      <span
                        className="text-xs font-bold"
                        style={{ color: stemColorVar(cell.heavenKyiStem) }}
                        title="Thiên Bàn Ký Can (Thiên Cầm)"
                      >
                        {cell.heavenKyiStem}
                      </span>
                    )}
                  </div>

                  <div className="text-right leading-tight">
                    <span className="text-xs sm:text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
                      {cell.star ? STAR_SHORT_NAME[cell.star] : '—'}
                    </span>
                    {cell.starKyi && (
                      <span className="text-[10px] ml-0.5" style={{ color: 'var(--text-muted)' }}>
                        +{STAR_SHORT_NAME[cell.starKyi]}
                      </span>
                    )}
                    {cell.starStrength && (
                      <span className="hidden sm:inline text-[9px] ml-1" style={{ color: 'var(--text-muted)' }}>
                        ({cell.starStrength[0]})
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Row: Earth Stem + Door */}
                <div className="flex items-baseline justify-between gap-1 w-full">
                  <div className="flex items-baseline gap-1 font-serif-tao">
                    <span
                      className="text-sm sm:text-base font-bold leading-none"
                      style={{ color: stemColorVar(cell.earthStem) }}
                    >
                      {cell.earthStem ?? '—'}
                    </span>
                    {cell.earthKyiStem && (
                      <span
                        className="text-xs font-bold"
                        style={{ color: stemColorVar(cell.earthKyiStem) }}
                        title="Địa Bàn Ký Can"
                      >
                        {cell.earthKyiStem}
                      </span>
                    )}
                  </div>

                  <div className="text-right leading-tight">
                    <span
                      className="text-xs sm:text-[13px] font-semibold"
                      style={{
                        color:
                          cell.door === 'Hưu Môn' || cell.door === 'Sinh Môn' || cell.door === 'Khai Môn'
                            ? 'var(--badge-cat-text)'
                            : cell.door === 'Tử Môn' || cell.door === 'Kinh Môn' || cell.door === 'Thương Môn'
                            ? 'var(--badge-hung-text)'
                            : 'var(--text-primary)',
                      }}
                    >
                      {cell.door ? DOOR_SHORT_NAME[cell.door] : '—'}
                    </span>
                    {cell.lifeStage && (
                      <span className="hidden sm:inline text-[9px] ml-1" style={{ color: 'var(--text-muted)' }}>
                        {cell.lifeStage}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Badges: Compass + Dụng Thần + Tứ Hại */}
                <div className="mt-1.5 pt-1 border-t flex flex-wrap items-center justify-between gap-1 w-full" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex flex-wrap items-center gap-0.5">
                    <span className="text-[9px] mr-0.5" style={{ color: 'var(--text-muted)' }}>
                      {meta.shortDir}
                    </span>
                    {chart.dayStemPalace === num && (
                      <span className="rounded px-1 text-[9px] font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300">
                        Nhật
                      </span>
                    )}
                    {chart.hourStemPalace === num && (
                      <span className="rounded px-1 text-[9px] font-bold bg-sky-500/20 text-sky-800 dark:text-sky-300">
                        Thời
                      </span>
                    )}
                    {matchedMenh.map((m) => (
                      <span
                        key={m.id}
                        className="rounded px-1 text-[9px] font-bold bg-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                        title={`Niên mệnh ${m.label} (${m.birthYear})`}
                      >
                        {m.label.slice(0, 6)}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-0.5">
                    {cell.tuHai.kichHinh.length > 0 && (
                      <span
                        className="rounded px-1 text-[9px] font-bold"
                        style={{ backgroundColor: 'var(--badge-hung-bg)', color: 'var(--badge-hung-text)' }}
                        title={`Kích Hình: ${cell.tuHai.kichHinh.join(', ')}`}
                      >
                        Hình
                      </span>
                    )}
                    {cell.tuHai.nhapMo.length > 0 && (
                      <span
                        className="rounded px-1 text-[9px] font-bold"
                        style={{ backgroundColor: 'var(--badge-binh-bg)', color: 'var(--badge-binh-text)' }}
                        title={`Nhập Mộ: ${cell.tuHai.nhapMo.join(', ')}`}
                      >
                        Mộ
                      </span>
                    )}
                    {cell.tuHai.monBuc && (
                      <span
                        className="rounded px-1 text-[9px] font-bold"
                        style={{ backgroundColor: 'var(--badge-hung-bg)', color: 'var(--badge-hung-text)' }}
                        title="Môn Bức (Cửa khắc cung)"
                      >
                        Bức
                      </span>
                    )}
                    {firstStructure && (
                      <span
                        className="hidden lg:inline text-[9px] truncate max-w-[68px]"
                        style={{
                          color:
                            firstStructure.rating === 'cat'
                              ? 'var(--badge-cat-text)'
                              : firstStructure.rating === 'hung'
                              ? 'var(--badge-hung-text)'
                              : 'var(--text-muted)',
                        }}
                        title={`${firstStructure.code}: ${firstStructure.name}`}
                      >
                        {firstStructure.name}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}

          {/* Interactive SVG Overlay for Phiên Cung & Chuyển Cung arrows */}
          <svg
            viewBox="0 0 300 300"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full z-10"
          >
            <defs>
              <marker id="arrow-past" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="#0284c7" />
              </marker>
              <marker id="arrow-future" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="#c2410c" />
              </marker>
              <marker id="arrow-void" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#7c3aed" />
              </marker>
            </defs>

            {showVoidArrow && voidTransfer.applicable && (() => {
              const p = curvedPath(voidTransfer.originPalace, voidTransfer.targetPalace, 24);
              return (
                <g key="void-transfer">
                  <path
                    d={p.d}
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="2.4"
                    strokeOpacity="0.88"
                    markerEnd="url(#arrow-void)"
                  />
                  <rect x={p.midX - 18} y={p.midY - 7} width="36" height="14" rx="4" fill="#7c3aed" />
                  <text
                    x={p.midX}
                    y={p.midY + 3}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="#ffffff"
                  >
                    20→80%
                  </text>
                </g>
              );
            })()}

            {showPastArrows &&
              phienCung.pastSteps.map((step, i) => {
                const p = curvedPath(step.fromPalace, step.toPalace, -16 - i * 4);
                return (
                  <g key={`past-${step.stepIndex}`}>
                    <path
                      d={p.d}
                      fill="none"
                      stroke="#0284c7"
                      strokeWidth="1.9"
                      strokeDasharray="4 2.5"
                      strokeOpacity="0.9"
                      markerEnd="url(#arrow-past)"
                    />
                    <circle cx={p.midX} cy={p.midY} r="7.5" fill="#0284c7" />
                    <text
                      x={p.midX}
                      y={p.midY + 2.8}
                      textAnchor="middle"
                      fontSize="7.5"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      Q{step.stepIndex}
                    </text>
                  </g>
                );
              })}

            {showFutureArrows &&
              phienCung.futureSteps.map((step, i) => {
                const p = curvedPath(step.fromPalace, step.toPalace, 16 + i * 4);
                return (
                  <g key={`future-${step.stepIndex}`}>
                    <path
                      d={p.d}
                      fill="none"
                      stroke="#c2410c"
                      strokeWidth="2"
                      strokeOpacity="0.92"
                      markerEnd="url(#arrow-future)"
                    />
                    <circle cx={p.midX} cy={p.midY} r="7.5" fill="#c2410c" />
                    <text
                      x={p.midX}
                      y={p.midY + 2.8}
                      textAnchor="middle"
                      fontSize="7.5"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      T{step.stepIndex}
                    </text>
                  </g>
                );
              })}
          </svg>
        </div>

        {/* Row 5: Bottom Rim */}
        {renderCornerHorse(8)}
        <div />
        <HiddenRimCell cell={chart.palaces[1]} />
        <div />
        {renderCornerHorse(6)}
      </div>
    </div>
  );
}
