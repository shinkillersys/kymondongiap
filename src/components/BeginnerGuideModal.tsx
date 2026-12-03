import { BookOpen, Compass, GitBranch, Sparkles, User, X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function BeginnerGuideModal({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-[1px]">
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-xl border shadow-2xl"
        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
      >
        <div
          className="sticky top-0 flex items-center justify-between px-4 py-3 border-b"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2 font-serif-tao font-bold text-base">
            <BookOpen className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            <span>Hướng dẫn xem Kỳ Môn Độn Giáp trong 3 phút</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 hover:opacity-75 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-[13px] leading-relaxed">
          {/* 3 steps */}
          <div className="tao-surface rounded-lg p-3.5 space-y-2">
            <h3 className="font-serif-tao text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
              1. Quy trình 3 bước xem một quẻ
            </h3>
            <ol className="list-decimal pl-4 space-y-1.5" style={{ color: 'var(--text-secondary)' }}>
              <li>
                <strong>Bước 1 — Chọn Thời gian & Nhập Năm sinh của bạn:</strong> Để mặc định là thời điểm hiện tại bạn khởi tâm hỏi việc (hoặc chọn ngày giờ muốn tra). Nhập năm sinh để đánh dấu cung <strong>★ Bản Mệnh</strong> của riêng bạn.
              </li>
              <li>
                <strong>Bước 2 — Chọn Việc muốn xem & Gõ câu hỏi:</strong> Chọn 1 trong 7 nhóm việc (Phong thủy, Công việc, Tài lộc, Tình duyên, Sức khỏe, Tìm đồ, Xuất hành) để hệ thống tự tìm đúng <strong>Dụng Thần</strong> (cửa & sao chủ quản việc đó).
              </li>
              <li>
                <strong>Bước 3 — Bấm vào bất kỳ cung nào để đọc chi tiết:</strong> Đọc phần <em>Luận giải</em> bên phải, hoặc chuyển sang tab <strong>Xuất Form LLM</strong> để copy toàn bộ dữ liệu bàn quẻ dán vào ChatGPT / Gemini / Claude.
              </li>
            </ol>
          </div>

          {/* Why Bản Mệnh doesn't change the whole 9-palace chart */}
          <div
            className="rounded-lg p-3.5 space-y-1.5 border"
            style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', borderColor: 'rgba(16, 185, 129, 0.35)' }}
          >
            <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400">
              <User className="h-4 w-4" />
              <span>2. Tại sao đổi Năm sinh (Bản Mệnh) mà các chữ trong 9 cung không xoay?</span>
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>
              Khác với Tử Vi (lập theo giờ sinh cố định của một người), <strong>Kỳ Môn Độn Giáp Âm Bàn lập tinh bàn theo thời điểm xem quẻ</strong> (giờ hiện tại hoặc giờ xảy ra sự việc). Vì vậy khung 9 cung cố định theo ngày giờ đó.
            </p>
            <p style={{ color: 'var(--text-secondary)' }}>
              Khi bạn đổi <strong>Năm sinh (Bản Mệnh)</strong> (ví dụ từ <code>1995</code> Ất Hợi sang <code>1998</code> Mậu Dần), Can năm sinh của bạn đổi từ <strong>Ất → Mậu</strong>, nên nhãn <strong>★ BẢN MỆNH</strong> sẽ nhảy sang cung đang chứa chữ <strong>Mậu</strong> ở tầng Thiên Bàn — giúp luận chính xác hoàn cảnh riêng của bạn trong cùng một thời điểm!
            </p>
          </div>

          {/* 4 layers */}
          <div className="tao-surface rounded-lg p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 font-bold" style={{ color: 'var(--accent-secondary)' }}>
              <Compass className="h-4 w-4" />
              <span>3. Cách đọc nhanh 4 tầng trong mỗi ô (Cung)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" style={{ color: 'var(--text-secondary)' }}>
              <div className="tao-card p-2.5">
                <strong>1. Bát Thần (dòng trên):</strong> Trường năng lượng / quý nhân hay tiểu nhân đi cùng (vd: <em>Trị Phù</em> là quý nhân che chở, <em>Bạch Hổ</em> là áp lực/kim khí).
              </div>
              <div className="tao-card p-2.5">
                <strong>2. Cửu Tinh (bên phải giữa):</strong> Thiên thời, tính cách sự việc (vd: <em>Thiên Phụ</em> là học vấn/bàn làm việc, <em>Thiên Nhuế</em> là bệnh/vấn đề).
              </div>
              <div className="tao-card p-2.5">
                <strong>3. Bát Môn (bên phải dưới):</strong> Cửa hành động & cát hung chính (3 cửa đại cát: <em>Hưu – Sinh – Khai</em>; 3 cửa hung: <em>Tử – Kinh – Thương</em>).
              </div>
              <div className="tao-card p-2.5">
                <strong>4. Thiên / Địa / Ẩn Can:</strong> Hình tượng vật chất cụ thể (vd: <em>Canh</em> = kim loại, kéo, đường lớn; <em>Ất</em> = cây, thuốc, giường; <em>Mậu</em> = tiền vốn).
              </div>
            </div>
          </div>

          {/* Chuyển Cung & Phiên Cung */}
          <div className="tao-surface rounded-lg p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 font-bold" style={{ color: 'var(--accent-primary)' }}>
              <GitBranch className="h-4 w-4" />
              <span>4. Chuyển Cung & Phiên Cung dùng khi nào?</span>
            </div>
            <ul className="list-disc pl-4 space-y-1.5" style={{ color: 'var(--text-secondary)' }}>
              <li>
                <strong>Chuyển Cung (khi cung bị Không Vong ○ hoặc Phục Ngâm):</strong> Cung bị rỗng bề mặt nên chỉ còn <strong>20% thông tin</strong>, <strong>80% sự thật</strong> chạy sang cung mới theo Bát Quái Tiên/Hậu Thiên.
              </li>
              <li>
                <strong>Phiên Cung (lật tầng Quá khứ – Tương lai):</strong> Từ cung đang xem, lần theo Thiên Can → Địa Can để biết <em>nguyên nhân gốc (Quá khứ 3 bước)</em>, và lần Địa Can → Thiên Can để biết <em>diễn biến tiếp theo (Tương lai 3 bước)</em>. Khi soi đồ vật phong thủy (như góc Đông Nam Tốn 4), lật cung giúp nhìn ra các vật ẩn lỉnh kỉnh ở đó.
              </li>
            </ul>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
              Mẹo: Chuyển sang chế độ "Chuyên sâu" ở góc trên phải nếu muốn đổi Sách Bổ, Phi Bàn hoặc Chân Thái Dương Thời.
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Đã hiểu, bắt đầu xem quẻ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
