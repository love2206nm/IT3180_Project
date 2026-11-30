# ĐẶC TẢ PHẦN MỀM THEO CHỨC NĂNG (SPEC-DRIVEN DEVELOPMENT)
## Hệ Thống Quản Lý Delivery Hub (IT3180)

Thư mục `docs/specs/` lưu trữ **Source of Truth về đặc tả nghiệp vụ** được tách riêng cho từng phân hệ chức năng để cả đội phát triển và AI Agent đọc đúng phạm vi, không trộn lẫn toàn bộ đặc tả vào một file duy nhất.

---

## 1. Quy ước Cấu trúc & Hệ thống ID Phân cấp

Mỗi file trong `docs/specs/` đại diện cho **1 Phân hệ Chức năng (Function)** và tổ chức chặt chẽ theo cây phân cấp:

```text
Function (Fxx)
 └── Use Case (UCxx)
      └── User Story (US-xx.yy)
           ├── Business Rules (BR-xx.yy.zz)       # Quy tắc nghiệp vụ & ràng buộc thực tế
           └── Acceptance Criteria (AC-xx.yy.zz)  # Tiêu chí chấp nhận (Given / When / Then)
                └── Test Cases (TC-xx.yy.zz)      # Kịch bản kiểm thử ánh xạ 1-N tới file test
```

### Quy ước truy vết 2 chiều (Bidirectional Traceability)
- **Truy xuất xuôi (Phát triển & Kiểm thử):** `Fxx -> UCxx -> US-xx.yy -> AC-xx.yy.zz -> TC-xx.yy.zz` (để biết một chức năng có bao nhiêu Use Case, mỗi UC có những tiêu chí nào và đã được test ở file nào).
- **Truy xuất ngược (Khi phát sinh lỗi / Bug):** `TC-xx.yy.zz (Fail) -> AC-xx.yy.zz -> US-xx.yy -> BR-xx.yy.zz` (để xác định chính xác lỗi vi phạm tiêu chí nào, quy tắc nghiệp vụ nào và nằm ở Use Case / tầng code nào).

Tra cứu toàn bộ ánh xạ tại: [`traceability-matrix.md`](./traceability-matrix.md)

---

## 2. Danh mục Phân hệ & Phân kỳ Sprint

| Function ID | Tên Phân hệ Chức năng | Phạm vi UC | Sprint | Tài liệu Spec |
| :--- | :--- | :--- | :---: | :--- |
| **F01** | Xác thực & Hồ sơ cá nhân | `UC01`–`UC03` (+ Đăng xuất) | **Sprint 1** | [`F01-auth-and-profile.md`](./F01-auth-and-profile.md) |
| **F02** | Quản lý Nhân sự & Phân tuyến | `UC04`–`UC08` | **Sprint 1** | [`F02-staff-and-zone.md`](./F02-staff-and-zone.md) |
| **F03** | Quản lý Đơn hàng | `UC09`–`UC14` | **Sprint 1** *(Cốt lõi `UC09`–`UC13`)* | [`F03-order-management.md`](./F03-order-management.md) |
| **F04** | Điều phối & Vận hành Trạm | `UC15`–`UC20` | Sprint 2 | [`F04-shipment-operations.md`](./F04-shipment-operations.md) |
| **F05** | Báo cáo KPI & Đối soát COD | `UC21`–`UC22` | Sprint 3 | [`F05-cod-and-reporting.md`](./F05-cod-and-reporting.md) |
| **F06** | Tra cứu Vận đơn Công khai | `UC23` | Sprint 3 | [`F06-public-tracking.md`](./F06-public-tracking.md) |
| **F07** | Quản lý Bưu cục & Tuyến giao | `UC24`–`UC28` | **Sprint 3** | [`F07-hub-and-zone.md`](./F07-hub-and-zone.md) |

---

## 3. Quy tắc làm việc bắt buộc cho AI Agent

1. **Chỉ đọc đúng Spec của chức năng đang sửa:** Trước khi thêm hoặc sửa một Use Case, Agent phải đọc file `docs/specs/Fxx-*.md` tương ứng để kiểm tra đủ `BR` và `AC`.
2. **Không thay đổi Business Rule ngầm:** Mọi thay đổi nghiệp vụ phải cập nhật vào mục `BR` / `AC` của file Spec trước hoặc đồng thời với code.
3. **Đồng bộ Test Case & Traceability:** Mỗi `AC` mới hoặc sửa đổi phải có `TC` tương ứng trong bảng Spec và cập nhật lại [`traceability-matrix.md`](./traceability-matrix.md).
4. **Kiến trúc & An toàn:** Tuân thủ Clean Architecture, hằng số tại `src/domain/constants/` và chạy `node scripts/verify_loops.mjs` trước khi kết thúc tác vụ.

---

## 4. Ngôn ngữ, Framework, Cấu hình & Giai đoạn Phát triển

- **Ngôn ngữ phát triển:** TypeScript `^5.6.0` (chạy trên Node.js `20-alpine` / ES2022, kết hợp SQL cho PostgreSQL).
- **Framework & Công nghệ cốt lõi:** Next.js `^16.4.3` (App Router, Server Actions, Standalone output), React `^19.3.1`, Tailwind CSS `^3.4.19`, Prisma ORM `^5.22.0` + PostgreSQL 16, Zod `^4.6.7`, `bcryptjs` + `jsonwebtoken`.
- **Cấu hình phần mềm:** Kiểm định biến môi trường Fail-Fast bằng Zod tại [`src/infrastructure/config/env.ts`](../../src/infrastructure/config/env.ts) (`DATABASE_URL`, `JWT_SECRET >= 32 ký tự`, `JWT_EXPIRES_IN`, `NODE_ENV`, `PORT`), Security Headers chuẩn OWASP tại [`next.config.mjs`](../../next.config.mjs), và đóng gói đa tầng qua [`Dockerfile`](../../Dockerfile) / [`deploy/docker-compose.yml`](../../deploy/docker-compose.yml) / [`render.yaml`](../../render.yaml).
- **Giai đoạn phát triển (3 Sprint):**
  - **Giai đoạn 1 – Sprint 1 (Nền tảng & Nghiệp vụ cốt lõi):** Khởi tạo Clean Architecture + Schema CSDL + Phân hệ `F01` (Đăng nhập, Đổi mật khẩu, Hồ sơ cá nhân), `F02` (Quản lý Nhân sự, Khóa tài khoản, Phân tuyến Shipper) và `F03` (Tạo/Lọc/Chi tiết/Sửa/Hủy/Import Đơn hàng).
  - **Giai đoạn 2 – Sprint 2 (Điều phối & Vận hành thực địa):** Phân hệ `F04` (`UC15`–`UC20`: Nhập kho Inbound theo mã vận đơn + âm thanh phản hồi, gán đơn Shipper theo đợt, giao thành công POD+COD, giao thất bại 3 lần & chuyển hoàn).
  - **Giai đoạn 3 – Sprint 3 (Tài chính, Tra cứu, Quản trị Đa bưu cục & Hoàn thiện):** Phân hệ `F05` (`UC21`–`UC22`: KPI trạm, đối soát COD chống Double-Spending), `F06` (`UC23`: Tra cứu công khai che PII), `F07` (`UC24`–`UC28`: Quản lý mạng lưới bưu cục, tuyến giao & chuyển ngữ cảnh bưu cục cho Admin), tối ưu Docker/Cloud Render.

> Chi tiết kỹ thuật đầy đủ xem thêm tại [`docs/system/architecture_design.md`](../system/architecture_design.md#7-ng%C3%B4n-ng%E1%BB%AF-ph%C3%A1t-tri%E1%BB%83n-framework-c%E1%BA%A5u-h%C3%ACnh-ph%E1%BA%A7n-m%E1%BB%81m--giai-%C4%91o%E1%BA%A1n-ph%C3%A1t-tri%E1%BB%83n).
