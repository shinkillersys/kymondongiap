import { useState } from 'react';
import { BookmarkPlus, Calculator, ChevronDown, ChevronUp, Download } from 'lucide-react';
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

function formatTermLocal(t: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}): string {
  return `${pad2(t.day)}/${pad2(t.month)}/${t.year} ${pad2(t.hour)}:${pad2(t.minute)}:${pad2(t.second)}`;
}

export function PillarHeader({ chart, onSaveHistory, onExportPng, exportingPng }: Props) {
  const [showCalcSteps, setShowCalcSteps] = useState(false);

  const dt = chart.effectiveDateTime;
  const lunar = chart.calendar.lunar;
  const p = chart.calendar.pillars;
  const st = chart.calendar.solarTerm;

  const amBanSum =
    chart.calendar.yearBranchNum +
    lunar.month +
    lunar.day +
    chart.calendar.hourBranchNum;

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
                className="rounded-full px-2 py-0.5 text-[11px] font-semibold cursor-help"
                style={{ backgroundColor: 'var(--badge-binh-bg)', color: 'var(--badge-binh-text)' }}
                title="Sao và Cửa quay về đúng cung gốc: sự việc tĩnh tại, chậm chuyển biến."
              >
                Phục Ngâm
              </span>
            )}
            {(chart.isFanYinStars || chart.isFanYinDoors) && (
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-semibold cursor-help"
                style={{ backgroundColor: 'var(--badge-hung-bg)', color: 'var(--badge-hung-text)' }}
                title="Sao hoặc Cửa đối xung cung gốc: sự việc biến động nhanh, dễ đảo chiều."
              >
                Phản Ngâm
              </span>
            )}

            <button
              type="button"
              onClick={() => setShowCalcSteps((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium border cursor-pointer hover:opacity-85"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              <Calculator className="h-3 w-3" />
              <span>Cách tính ra cục này?</span>
              {showCalcSteps ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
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

      {/* Collapsible Step-by-step calculation explainer */}
      {showCalcSteps && (
        <div
          className="tao-surface rounded-lg p-3 text-xs space-y-1.5"
          style={{ color: 'var(--text-secondary)' }}
        >
          <div className="font-bold" style={{ color: 'var(--accent-secondary)' }}>
            Giải thích 3 bước định Cục ({chart.input.juMethod === 'am_ban' ? 'Đạo Gia Âm Bàn — tr. 69' : chart.input.juMethod === 'chai_bu' ? 'Sách Bổ Pháp' : 'Trí Nhuận Pháp'}):
          </div>
          <div>
            <strong>Bước 1 (Tiết khí → Âm/Dương Độn):</strong> Đang ở tiết <strong>{st.current.name}</strong> ({chart.dun === 'yang' ? 'sau Đông Chí trước Hạ Chí → Dương Độn' : 'sau Hạ Chí trước Đông Chí → Âm Độn'}).
          </div>
          <div>
            <strong>Bước 2 (Tính Cục số):</strong>{' '}
            {chart.input.juMethod === 'am_ban' ? (
              <>
                Chi năm <strong>{p.year.branch}</strong> ({chart.calendar.yearBranchNum}) + Tháng âm ({lunar.month}) + Ngày âm ({lunar.day}) + Chi giờ <strong>{p.hour.branch}</strong> ({chart.calendar.hourBranchNum}) = <strong>{amBanSum}</strong>. Lấy {amBanSum} ÷ 9 dư <strong>{chart.ju}</strong> → <strong>{chart.dun === 'yang' ? 'Dương' : 'Âm'} {chart.ju} Cục</strong>.
              </>
            ) : (
              <>
                Tra bảng 24 Tiết Khí kết hợp Phù Đầu của trụ ngày {p.day.name} ({chart.yuanName}) → <strong>{chart.dun === 'yang' ? 'Dương' : 'Âm'} {chart.ju} Cục</strong>.
              </>
            )}
          </div>
          <div>
            <strong>Bước 3 (Tìm Trị Phù & Trị Sử):</strong> Giờ <strong>{p.hour.name}</strong> thuộc tuần <strong>{chart.hourXun.leader}</strong> (ẩn dưới Can <strong>{chart.hourXun.hideStem}</strong>) → lấy Sao gốc <strong>{chart.zhiFuStar}</strong> làm Trị Phù (đại diện dẫn đầu), Cửa gốc <strong>{chart.zhiShiDoor}</strong> làm Trị Sử (chủ thực thi).
          </div>
        </div>
      )}

      {/* 4 Pillars + Key Markers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
        {[
          { label: 'Niên trụ (Năm)', pillar: p.year },
          { label: 'Nguyệt trụ (Tháng)', pillar: p.month },
          { label: 'Nhật trụ (Ngày)', pillar: p.day },
          { label: 'Thời trụ (Giờ)', pillar: p.hour },
        ].map((item) => (
          <div key={item.label} className="tao-surface rounded-lg px-2 py-1.5 text-center">
            <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              {item.label}
            </div>
            <div className="font-serif-tao text-sm font-bold mt-0.5">
              <span style={{ color: stemColorVar(item.pillar.stem) }}>{item.pillar.stem}</span>{' '}
              <span>{item.pillar.branch}</span>
            </div>
          </div>
        ))}

        <div
          className="tao-surface rounded-lg px-2.5 py-1.5 cursor-help"
          title="Tuần Giáp hiện tại của Giờ và Lục Nghi che giấu Giáp"
        >
          <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Tuần Thủ
          </div>
          <div className="font-semibold mt-0.5">
            {chart.hourXun.leader} ({chart.hourXun.hideStem})
          </div>
        </div>

        <div
          className="tao-surface rounded-lg px-2.5 py-1.5 cursor-help"
          title={`Trị Phù: ${chart.zhiFuStar} (quý nhân dẫn đầu) · Trị Sử: ${chart.zhiShiDoor} (cửa thực thi)`}
        >
          <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Trị Phù / Trị Sử
          </div>
          <div className="font-semibold mt-0.5 truncate">
            {chart.zhiFuStar.replace('Thiên ', '')} · {chart.zhiShiDoor.replace(' Môn', '')}
          </div>
        </div>

        <div
          className="tao-surface rounded-lg px-2.5 py-1.5 cursor-help"
          title="Cung bị rỗng bề mặt (20% tin tức tại chỗ, 80% dịch sang cung Chuyển Cung)"
        >
          <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Không Vong
          </div>
          <div className="font-semibold mt-0.5">
            {chart.hourXun.voidBranches.join(' ')} ({chart.hourXun.voidPalaces.map((x) => `${PALACE_META[x].trigram} ${x}`).join(', ')})
          </div>
        </div>

        <div
          className="tao-surface rounded-lg px-2.5 py-1.5 cursor-help"
          title="Sao Dịch Mã chủ về di chuyển, xe cộ, thay đổi nhanh hoặc đi xa"
        >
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
