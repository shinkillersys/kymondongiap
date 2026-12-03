import { useState } from 'react';
import { Download, History, Search, Trash2, Upload, X } from 'lucide-react';
import { TOPICS } from '../engine/knowledge/topics';
import { SavedChartRecord } from '../utils/storage';

interface Props {
  open: boolean;
  onClose: () => void;
  records: SavedChartRecord[];
  onLoadRecord: (r: SavedChartRecord) => void;
  onDeleteRecord: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onImportRecords: (incoming: SavedChartRecord[]) => void;
}

export function HistoryDrawer({
  open,
  onClose,
  records,
  onLoadRecord,
  onDeleteRecord,
  onUpdateNote,
  onImportRecords,
}: Props) {
  const [query, setQuery] = useState('');

  if (!open) return null;

  const filtered = records.filter((r) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.question.toLowerCase().includes(q) ||
      r.verificationNote.toLowerCase().includes(q)
    );
  });

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kymon-lich-su-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          onImportRecords(parsed);
        }
      } catch {
        // ignore invalid json
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
      <div
        className="w-full max-w-md h-full flex flex-col border-l shadow-2xl"
        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
      >
        <div
          className="flex items-center justify-between px-4 py-3 border-b"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="flex items-center gap-2 font-serif-tao font-bold text-base">
            <History className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            <span>Lịch sử Lá số & Nghiệm chứng ({records.length})</span>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded hover:opacity-75 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-3 border-b space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Tìm tiêu đề, câu hỏi hoặc ghi chú nghiệm chứng..."
              className="tao-input w-full !pl-8 text-xs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:opacity-85 cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
            >
              <Download className="h-3.5 w-3.5" /> Xuất JSON
            </button>
            <label
              className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:opacity-85 cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
            >
              <Upload className="h-3.5 w-3.5" /> Nhập JSON
              <input type="file" accept="application/json" className="hidden" onChange={handleImportJson} />
            </label>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-xs" style={{ color: 'var(--text-muted)' }}>
              Chưa có lá số nào được lưu. Bấm <strong>"Lưu quẻ"</strong> ở phần đầu tinh bàn để ghi lại kèm nghiệm chứng thực tế.
            </div>
          ) : (
            filtered.map((rec) => {
              const topicName = TOPICS.find((t) => t.id === rec.topic)?.label ?? rec.topic;
              return (
                <div key={rec.id} className="tao-card p-3 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadRecord(rec);
                        onClose();
                      }}
                      className="text-left font-bold hover:underline cursor-pointer"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {rec.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      className="p-1 rounded hover:opacity-70 cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                      title="Xóa"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div style={{ color: 'var(--text-muted)' }}>
                    {String(rec.chartInput.hour).padStart(2, '0')}:{String(rec.chartInput.minute).padStart(2, '0')} ·{' '}
                    {String(rec.chartInput.day).padStart(2, '0')}/{String(rec.chartInput.month).padStart(2, '0')}/
                    {rec.chartInput.year} · {topicName}
                  </div>

                  {rec.question && (
                    <div className="italic" style={{ color: 'var(--text-secondary)' }}>
                      “{rec.question}”
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      Ghi chú nghiệm chứng thực tế
                    </label>
                    <textarea
                      rows={2}
                      className="tao-input w-full text-xs"
                      placeholder="Ghi lại kết quả thực tế sau khi kiểm chứng..."
                      value={rec.verificationNote}
                      onChange={(e) => onUpdateNote(rec.id, e.target.value)}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
