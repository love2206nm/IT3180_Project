# Hệ Thống Quản Lý Delivery Hub (IT3180)

Nền tảng quản trị bưu cục, điều phối giao nhận chặng cuối (Last-mile Delivery), kiểm soát dòng tiền thu hộ COD và tra cứu vận đơn công khai — xây dựng theo kiến trúc **Clean Architecture Monolith** trên **Next.js (App Router)**, **TypeScript**, **Prisma ORM** và **PostgreSQL**.

---

## 1. Tổng Quan 7 Phân Hệ Chức Năng (28 Use Cases)

| Mã phân hệ | Tên phân hệ | Phạm vi Use Case | Giai đoạn | Tài liệu đặc tả |
| :--- | :--- | :--- | :---: | :--- |
| **F01** | Xác thực & Hồ sơ cá nhân | `UC01`–`UC03` (+ Đăng xuất) | Sprint 1 | [`docs/specs/F01-auth-and-profile.md`](./docs/specs/F01-auth-and-profile.md) |
| **F02** | Quản lý Nhân sự & Phân tuyến | `UC04`–`UC08` | Sprint 1 | [`docs/specs/F02-staff-and-zone.md`](./docs/specs/F02-staff-and-zone.md) |
| **F03** | Quản lý Đơn hàng & Import Excel/CSV | `UC09`–`UC14` | Sprint 1–2 | [`docs/specs/F03-order-management.md`](./docs/specs/F03-order-management.md) |
| **F04** | Điều phối & Vận hành Trạm | `UC15`–`UC20` | Sprint 2 | [`docs/specs/F04-shipment-operations.md`](./docs/specs/F04-shipment-operations.md) |
| **F05** | Báo cáo KPI & Đối soát COD | `UC21`–`UC22` | Sprint 3 | [`docs/specs/F05-cod-and-reporting.md`](./docs/specs/F05-cod-and-reporting.md) |
| **F06** | Tra cứu Vận đơn Công khai | `UC23` | Sprint 3 | [`docs/specs/F06-public-tracking.md`](./docs/specs/F06-public-tracking.md) |
| **F07** | Quản lý Bưu cục & Tuyến giao đa trạm | `UC24`–`UC28` | Sprint 3 | [`docs/specs/F07-hub-and-zone.md`](./docs/specs/F07-hub-and-zone.md) |

Xem bảng truy xuất nguồn gốc 2 chiều đầy đủ tại [`docs/specs/traceability-matrix.md`](./docs/specs/traceability-matrix.md) và bộ slide báo cáo tại [`docs/presentation/`](./docs/presentation/).

---

## 2. Công Nghệ & Cấu Trúc Kiến Trúc

- **Ngôn ngữ & Framework:** TypeScript `^5.6`, Next.js `^16.4` (App Router + Server Actions), React `^19.3`, Tailwind CSS `^3.4`.
- **Cơ sở dữ liệu & Kiểm định:** PostgreSQL 16 + Prisma ORM `^5.22`, Zod `^4.6`, JWT HTTP-Only Cookie + `bcryptjs`.
- **Clean Architecture (`src/`):**
  - `src/domain/`: Entities, Value Objects (`TrackingCode`, `PhoneNumber`, `Money`, `Address`...), Constants, Repository Interfaces (độc lập 100%).
  - `src/application/`: Use Cases (`UC01`–`UC28`), DTOs & Zod validation schemas.
  - `src/infrastructure/`: Prisma Repositories, Mappers, DI Container, Config (`env.ts`).
  - `src/presentation/`: Server Actions, UI Components & Hooks.
  - `src/app/`: Next.js App Router (18 routes cho Admin, Hub Manager, Hub Staff, Shipper và Cổng tra cứu công khai).

---

## 3. Hướng Dẫn Cài Đặt & Chạy Dự Án

### Yêu cầu môi trường
- Node.js `>= 20.x`
- PostgreSQL `>= 15` (hoặc chạy qua Docker Compose tại `deploy/docker-compose.yml`)

### Các bước khởi chạy Local
```bash
# 1. Cài đặt thư viện
npm install

# 2. Cấu hình file .env (DATABASE_URL, JWT_SECRET >= 32 ký tự, JWT_EXPIRES_IN)

# 3. Sinh Prisma Client, đẩy Schema và nạp dữ liệu mẫu
npm run db:generate
npm run db:push
npm run db:seed

# 4. Chạy môi trường phát triển
npm run dev
```

Truy cập hệ thống tại `http://localhost:3000`.

### Tài khoản Demo (Mật khẩu mặc định: `123456789`)

| Vai trò | Tên đăng nhập | Phạm vi thao tác |
| :--- | :--- | :--- |
| **Quản trị viên (`ADMIN`)** | `admin` | Toàn hệ thống, tạo/sửa/khóa bưu cục (`/admin/hubs`), chuyển ngữ cảnh bưu cục trên Topbar |
| **Quản lý trạm (`HUB_MANAGER`)** | `manager.cg` | Cô lập dữ liệu trong `HUB-HAN-01` (Cầu Giấy), đối soát COD, quản lý nhân sự trạm |
| **Nhân viên trạm (`HUB_STAFF`)** | `staff.cg` | Tạo đơn quầy, Import CSV/Excel, nhập kho Inbound, bàn giao Shipper tại `HUB-HAN-01` |
| **Tài xế (`SHIPPER`)** | `shipper01`, `shipper02` | Danh sách đơn cần giao (`/shipper/deliveries`), báo giao thành công/thất bại, nộp COD (`/shipper/cod-settlement`) |

---

## 4. Lệnh Kiểm Thử & Xác Minh

```bash
# Kiểm tra quy tắc kiến trúc 5 vòng (Clean Architecture, Anti-Hardcode, Strict Typing)
npm run verify

# Kiểm tra kiểu dữ liệu TypeScript
npx tsc --noEmit

# Chạy toàn bộ Unit Tests (Domain, Application, Presentation)
npm run test

# Build bản Production
npm run build
```
