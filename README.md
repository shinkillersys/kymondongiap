# Kỳ Môn Độn Giáp Âm Bàn — Đạo Gia Vương Phượng Lân

Ứng dụng web lập tinh bàn và luận giải **Kỳ Môn Độn Giáp Âm Bàn** (chuẩn Đạo Gia Vương Phượng Lân), hỗ trợ đối chiếu Phiên Cung Lục Nhâm, Chuyển Cung Không Vong, Phong Thủy Nội/Ngoại cảnh và Xuất Form Prompt cho LLM — chạy thuần tĩnh 100% trên trình duyệt.

🌐 **Bản chạy trực tiếp:** https://kymondongiap.pages.dev

---

## Tính năng chính

- **Lịch pháp thiên văn chính xác tới giây:** Tính 24 Tiết khí, đổi Âm–Dương lịch (có tháng nhuận), lập Tứ Trụ (đổi năm theo Lập Xuân, đổi tháng theo 12 Tiết, Ngũ Hổ Độn / Ngũ Thử Độn) và hiệu chỉnh **Chân Thái Dương Thời** theo kinh độ & Phương trình thời gian (EoT).
- **Lập bàn Kỳ Môn đa chế độ:**
  - Mặc định **Đạo Gia Âm Bàn** chuẩn 11 bước (Địa Bàn, Tuần Thủ, Trị Phù/Trị Sử, Thiên Bàn, Bát Thần, Bát Môn, Ẩn Can vòng Thiên/Địa bàn, Không Vong, Mã Tinh).
  - Tùy chọn mở rộng: **Sách Bổ Pháp**, **Trí Nhuận Pháp**, **Phi Bàn (9 cung)**, **Phi Toàn Bàn** và chỉnh Âm/Dương + Cục số thủ công.
  - Tự động tính **Tứ Hại** (Không Vong, Kích Hình, Nhập Mộ, Môn Bức), **Phục Ngâm / Phản Ngâm**, **12 Trường Sinh**, **Vượng Tướng Hưu Tù Tử** và **81 Cách Cục Thập Can Khắc Ứng**.
- **Phép Chuyển Cung & Phiên Cung Tương Tác (SVG):**
  - Vẽ mũi tên SVG **Phiên Cung 3 bước** (*Tiền căn Q1–Q3* & *Hậu quả T1–T3*) và **Chuyển Cung Không Vong / Phục Ngâm (20% → 80%)** theo cả **Cận Không** và **Viễn Không** ngay trên lưới Cửu Cung.
  - Tự động nhận diện **Can lặp khí** qua các tầng (như song Canh / đồ kim loại, vật sắc nhọn) và gợi ý hóa giải **Di Tinh Hoán Đấu**.
- **Luận Giải Offline 7 Chuyên Đề & Xuất Form LLM:**
  - 7 chuyên đề: *Phong thủy & Đồ vật, Công việc & Sự nghiệp, Tài lộc & Kinh doanh, Tình duyên & Hôn nhân, Sức khỏe & Bệnh tật, Tìm đồ & Tìm người, Xuất hành & Hỏi việc*, hỗ trợ nhập nhiều **Niên Mệnh**.
  - **Xuất Form LLM** (không cần API key): Đóng gói toàn bộ dữ liệu tinh bàn, Tứ Hại, Cách Cục, Niên Mệnh và chuỗi Phiên Cung thành Prompt Markdown chuẩn để copy hoặc tải `.md`.
- **Tiện ích:** Hai chủ đề **Tuyên Chỉ** (Sáng) / **Huyền Mặc** (Tối), lưu lịch sử lá số kèm ghi chú nghiệm chứng (`localStorage`), Xuất/Nhập JSON và tải ảnh **PNG tinh bàn**.

---

## Công nghệ sử dụng

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4
- **Tiện ích:** `lucide-react`, `html-to-image`
- **Kiểm thử:** Vitest (kiểm chứng thuật toán thiên văn, Phiên Cung, Chuyển Cung và 5 lá số chuẩn trong sách)
- **Triển khai:** Cloudflare Pages (Static)

---

## Cài đặt & Chạy local

```bash
# Cài dependencies
npm install

# Chạy môi trường phát triển
npm run dev

# Kiểm tra TypeScript & chạy unit tests
npx tsc --noEmit
npm test -- --run

# Build bản tĩnh cho production (xuất ra thư mục dist/)
npm run build
```

*(Trên Windows PowerShell, nếu chính sách script chặn `npm`/`npx`, dùng `npm.cmd` và `npx.cmd`.)*

### Deploy lên Cloudflare Pages

```bash
npm run build
npx wrangler pages deploy dist --project-name=kymondongiap --branch=main
```
