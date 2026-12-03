import { Download, BookmarkPlus } from 'lucide-react';
import { PALACE_META } from '../engine/qimen/constants';
import { QimenChart } from '../engine/qimen/types';
import { stemColorVar } from './elementStyles';

interface Props {
  chart: QimenChart;
  onSaveHistory: () => void;
  onExportPng: () => void;
  exportingPng: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatTermLocal(t: { year: number; month: number; day: number; hour: number; minute: number; second: number }): string {
  return `${pad2(t.day)}/${pad2(t.month)}/${t.year} ${pad2(t.hour)}:${pad2(t.minute)}:${pad2(t.second)}`;
}

export function PillarHeader({ chart, onSaveHistory, onExportPng, exportingPng }: Props) {
  const dt = chart.effectiveDateTime;
  const lunar = chart.calendar.lunar;
  const p = chart.calendar.pillars;
  const st = chart.calendar.solarTerm;

  return (
    <div className="tao-card p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="font-serif-tao text-lg sm:text-xl font-bold"
              style={{ color: 'var(--accent-primary)' }}
            >
              {chart.dun === 'yang' ? 'Dương Độn' : 'Âm Độn'} {chart.ju} Cục
            </span>
            {chart.yuanName && (
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
              >
                {chart.yuanName}
              </span>
            )}
            {chart.isFuYinStars && chart.isFuYinDoors && (
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: 'var(--badge-binh-bg)', color: 'var(--badge-binh-text)' }}
              >
                Phục Ngâm
              </span>
            )}
            {(chart.isFanYinStars || chart.isFanYinDoors) && (
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: 'var(--badge-hung-bg)', color: 'var(--badge-hung-text)' }}
              >
                Phản Ngâm
              </span>
            )}
          </div>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Dương lịch: <strong>{pad2(dt.hour)}:{pad2(dt.minute)} ngày {pad2(dt.day)}/{pad2(dt.month)}/{dt.year}</strong>
            {' · '}
            Âm lịch: <strong>{lunar.day}/{lunar.month}{lunar.isLeapMonth ? ' nhuận' : ''}/{lunar.year}</strong>
            {chart.trueSolarTime && (
              <span style={{ color: 'var(--accent-secondary)' }}>
                {' '}· Chân Thái Dương Thời ({chart.trueSolarTime.totalOffsetMinutes >= 0 ? '+' : ''}
                {chart.trueSolarTime.totalOffsetMinutes.toFixed(1)}p)
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onSaveHistory}
            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:opacity-85 cursor-pointer"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <BookmarkPlus className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            <span>Lưu quẻ</span>
          </button>
          <button
            type="button"
            disabled={exportingPng}
            onClick={onExportPng}
            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:opacity-85 cursor-pointer disabled:opacity-50"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <Download className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
            <span>{exportingPng ? 'Đang xuất...' : 'Ảnh PNG'}</span>
          </button>
        </div>
      </div>

      {/* 4 Pillars + Key Markers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
        {[
          { label: 'Niên trụ', pillar: p.year },
          { label: 'Nguyệt trụ', pillar: p.month },
          { label: 'Nhật trụ', pillar: p.day },
          { label: 'Thời trụ', pillar: p.hour },
        ].map((item) => (
          <div key={item.label} className="tao-surface rounded-lg px-2.5 py-1.5 text-center">
            <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              {item.label}
            </div>
            <div className="font-serif-tao text-sm font-bold mt-0.5">
              <span style={{ color: stemColorVar(item.pillar.stem) }}>{item.pillar.stem}</span>{' '}
              <span>{item.pillar.branch}</span>
            </div>
          </div>
        ))}

        <div className="tao-surface rounded-lg px-2.5 py-1.5">
          <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Tuần Thủ
          </div>
          <div className="font-semibold mt-0.5">
            {chart.hourXun.leader} ({chart.hourXun.hideStem})
          </div>
        </div>

        <div className="tao-surface rounded-lg px-2.5 py-1.5">
          <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Trị Phù / Trị Sử
          </div>
          <div className="font-semibold mt-0.5 truncate" title={`${chart.zhiFuStar} / ${chart.zhiShiDoor}`}>
            {chart.zhiFuStar.replace('Thiên ', '')} · {chart.zhiShiDoor.replace(' Môn', '')}
          </div>
        </div>

        <div className="tao-surface rounded-lg px-2.5 py-1.5">
          <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Không Vong
          </div>
          <div className="font-semibold mt-0.5">
            {chart.hourXun.voidBranches.join(' ')} ({chart.hourXun.voidPalaces.map((x) => `${PALACE_META[x].trigram} ${x}`).join(', ')})
          </div>
        </div>

        <div className="tao-surface rounded-lg px-2.5 py-1.5">
          <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Mã Tinh
          </div>
          <div className="font-semibold mt-0.5">
            {PALACE_META[chart.horsePalace].trigram} {chart.horsePalace} ({PALACE_META[chart.horsePalace].direction})
          </div>
        </div>
      </div>

      {/* Solar term exact timestamps */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
        <span>
          Tiết hiện tại: <strong style={{ color: 'var(--text-secondary)' }}>{st.current.name}</strong> ({formatTermLocal(st.current.local)})
        </span>
        <span>
          Tiết kế tiếp: <strong style={{ color: 'var(--text-secondary)' }}>{st.next.name}</strong> ({formatTermLocal(st.next.local)})
        </span>
      </div>
    </div>
  );
}
