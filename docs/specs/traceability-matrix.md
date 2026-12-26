# MA TRẬN TRUY VẾT 2 CHIỀU (BIDIRECTIONAL TRACEABILITY MATRIX)
## Hệ Thống Quản Lý Delivery Hub (IT3180)

Tài liệu này cung cấp danh sách truy xuất tức thời giữa **Chức năng (`Fxx`) $\leftrightarrow$ Use Case (`UCxx`) $\leftrightarrow$ User Story (`US-xx.yy`) $\leftrightarrow$ Business Rule (`BR-xx.yy.zz`) $\leftrightarrow$ Acceptance Criteria (`AC-xx.yy.zz`) $\leftrightarrow$ Test Case (`TC-xx.yy.zz`) $\leftrightarrow$ Mã nguồn kiểm thử**.

---

## 1. Cách sử dụng Truy xuất 2 chiều

- **Truy xuất xuôi (`UC -> US -> AC -> TC`):** Tìm theo cột `UC ID` để lấy toàn bộ `US`, `AC`, `TC` và file test tương ứng của chức năng đó.
- **Truy xuất ngược khi có lỗi (`TC -> AC -> US -> BR`):** Tìm theo `TC ID` hoặc tên test bị fail trong `File Test` để lần ngược về `AC`, `US` và `BR` đang bị vi phạm, từ đó mở đúng file Spec `docs/specs/Fxx-*.md` và Use Case code liên quan.

---

## 2. Bảng Truy vết Tổng hợp (Toàn bộ 6 Phân hệ / 23 Use Cases)

### A. Phạm vi Sprint 1 (`F01`, `F02`, `F03`)

| Function | UC ID | US ID | BR Liên quan | AC ID | TC ID | File Test Code | Spec Chi tiết |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `F01` | `UC01` | `US-01.01` | `BR-01.01.01` | `AC-01.01.01` | `TC-01.01.01` | `tests/application/auth_use_cases.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC01` | `US-01.01` | `BR-01.01.01` | `AC-01.01.01` | `TC-01.01.02` | `tests/application/auth_use_cases.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC01` | `US-01.01` | `BR-01.01.02` | `AC-01.01.02` | `TC-01.01.03` | `tests/application/auth_use_cases.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC01` | `US-01.01` | `BR-01.01.03` | `AC-01.01.03` | `TC-01.01.04` | `tests/application/auth_use_cases.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC01` | `US-01.01` | `BR-01.01.04` | `AC-01.01.04` | `TC-01.01.05` | `tests/application/auth_use_cases.test.ts`, `tests/infrastructure/security_and_config.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC01` | `US-01.01` | `BR-01.01.05` | `AC-01.01.05` | `TC-01.01.06` | `tests/presentation/actions.test.ts`, `tests/infrastructure/security_and_config.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC02` | `US-01.02` | `BR-01.02.02` | `AC-01.02.01` | `TC-01.02.01` | `tests/application/auth_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC02` | `US-01.02` | `BR-01.02.02` | `AC-01.02.02` | `TC-01.02.02` | `tests/application/auth_use_cases.test.ts`, `tests/application/dtos_validation.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC02` | `US-01.02` | `BR-01.02.01` | `AC-01.02.03` | `TC-01.02.03` | `tests/application/auth_use_cases.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC03` | `US-01.03` | `BR-01.03.02` | `AC-01.03.01` | `TC-01.03.01` | `tests/application/auth_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC03` | `US-01.03` | `BR-01.03.02` | `AC-01.03.02` | `TC-01.03.02` | `tests/application/auth_use_cases.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC03` | `US-01.03` | `BR-01.03.01` | `AC-01.03.03` | `TC-01.03.03` | `tests/application/auth_use_cases.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F01` | `UC03` | `US-01.03` | `BR-01.03.01` | `AC-01.03.03` | `TC-01.03.04` | `tests/application/auth_use_cases.test.ts` | [`F01`](./F01-auth-and-profile.md) |
| `F02` | `UC04` | `US-02.01` | `BR-02.01.01` | `AC-02.01.01` | `TC-02.01.01` | `tests/application/staff_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F02`](./F02-staff-and-zone.md) |
| `F02` | `UC04` | `US-02.01` | `BR-02.01.02` | `AC-02.01.02` | `TC-02.01.02` | `tests/application/staff_use_cases.test.ts` | [`F02`](./F02-staff-and-zone.md) |
| `F02` | `UC05` | `US-02.02` | `BR-02.02.03` | `AC-02.02.01` | `TC-02.02.01` | `tests/application/staff_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F02`](./F02-staff-and-zone.md) |
| `F02` | `UC05` | `US-02.02` | `BR-02.02.03` | `AC-02.02.02` | `TC-02.02.02` | `tests/application/staff_use_cases.test.ts` | [`F02`](./F02-staff-and-zone.md) |
| `F02` | `UC05` | `US-02.02` | `BR-02.02.01` | `AC-02.02.03` | `TC-02.02.03` | `tests/application/staff_use_cases.test.ts` | [`F02`](./F02-staff-and-zone.md) |
| `F02` | `UC06` | `US-02.03` | `BR-02.03.01` | `AC-02.03.01` | `TC-02.03.01` | `tests/application/staff_use_cases.test.ts`, `tests/presentation/actions.test.ts` | [`F02`](./F02-staff-and-zone.md) |
| `F02` | `UC07` | `US-02.04` | `BR-02.04.01` | `AC-02.04.01` | `TC-02.04.01` | `tests/application/staff_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F02`](./F02-staff-and-zone.md) |
| `F02` | `UC07` | `US-02.04` | `BR-02.04.02` | `AC-02.04.02` | `TC-02.04.02` | `tests/application/staff_use_cases.test.ts` | [`F02`](./F02-staff-and-zone.md) |
| `F02` | `UC08` | `US-02.05` | `BR-02.05.02` | `AC-02.05.01` | `TC-02.05.01` | `tests/application/staff_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F02`](./F02-staff-and-zone.md) |
| `F03` | `UC09` | `US-03.01` | `BR-03.01.02`, `BR-03.01.04`, `BR-03.01.05` | `AC-03.01.01` | `TC-03.01.01` | `tests/application/order_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F03`](./F03-order-management.md) |
| `F03` | `UC09` | `US-03.01` | `BR-03.01.03` | `AC-03.01.02` | `TC-03.01.02` | `tests/application/dtos_validation.test.ts` | [`F03`](./F03-order-management.md) |
| `F03` | `UC09` | `US-03.01` | `BR-03.01.01` | `AC-03.01.03` | `TC-03.01.03` | `tests/application/order_use_cases.test.ts` | [`F03`](./F03-order-management.md) |
| `F03` | `UC10`–`UC11` | `US-03.02` | `BR-03.02.01` | `AC-03.02.01` | `TC-03.02.01` | `tests/application/order_use_cases.test.ts`, `tests/infrastructure/repositories.test.ts` | [`F03`](./F03-order-management.md) |
| `F03` | `UC10`–`UC11` | `US-03.02` | `BR-03.02.01` | `AC-03.02.02` | `TC-03.02.02` | `tests/application/order_use_cases.test.ts` | [`F03`](./F03-order-management.md) |
| `F03` | `UC12` | `US-03.03` | `BR-03.03.01` | `AC-03.03.01` | `TC-03.03.01` | `tests/application/order_use_cases.test.ts` | [`F03`](./F03-order-management.md) |
| `F03` | `UC12` | `US-03.03` | `BR-03.03.02` | `AC-03.03.02` | `TC-03.03.02` | `tests/application/order_use_cases.test.ts` | [`F03`](./F03-order-management.md) |
| `F03` | `UC13` | `US-03.04` | `BR-03.04.01` | `AC-03.04.01` | `TC-03.04.01` | `tests/application/order_use_cases.test.ts`, `tests/presentation/actions.test.ts` | [`F03`](./F03-order-management.md) |
| `F03` | `UC13` | `US-03.04` | `BR-03.04.02`, `BR-03.04.03` | `AC-03.04.02` | `TC-03.04.02` | `tests/application/order_use_cases.test.ts`, `tests/application/dtos_validation.test.ts` | [`F03`](./F03-order-management.md) |
| `F03` | `UC14` | `US-03.05` | `BR-03.05.02` | `AC-03.05.01` | `TC-03.05.01` | `tests/application/order_use_cases.test.ts` | [`F03`](./F03-order-management.md) |
| `F03` | `UC14` | `US-03.05` | `BR-03.05.01` | `AC-03.05.02` | `TC-03.05.02` | `tests/application/dtos_validation.test.ts` | [`F03`](./F03-order-management.md) |

---

### B. Phạm vi Sprint 2–3 (`F04`, `F05`, `F06` - Đã hoàn thiện Spec & Code nền)

| Function | UC ID | US ID | BR Liên quan | AC ID | TC ID | File Test Code | Spec Chi tiết |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `F04` | `UC15` | `US-04.01` | `BR-04.01.02` | `AC-04.01.01` | `TC-04.01.01` | `tests/application/shipment_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F04`](./F04-shipment-operations.md) |
| `F04` | `UC15` | `US-04.01` | `BR-04.01.01` | `AC-04.01.02` | `TC-04.01.02` | `tests/application/shipment_use_cases.test.ts` | [`F04`](./F04-shipment-operations.md) |
| `F04` | `UC16` | `US-04.02` | `BR-04.02.01`, `BR-04.02.02` | `AC-04.02.01` | `TC-04.02.01` | `tests/application/shipment_use_cases.test.ts`, `tests/infrastructure/repositories.test.ts` | [`F04`](./F04-shipment-operations.md) |
| `F04` | `UC17`–`UC18` | `US-04.03` | `BR-04.03.02` | `AC-04.03.01` | `TC-04.03.01` | `tests/application/shipment_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F04`](./F04-shipment-operations.md) |
| `F04` | `UC17`–`UC18` | `US-04.03` | `BR-04.03.01`, `BR-04.03.03` | `AC-04.03.02` | `TC-04.03.02` | `tests/application/shipment_use_cases.test.ts`, `tests/application/dtos_validation.test.ts` | [`F04`](./F04-shipment-operations.md) |
| `F04` | `UC19` | `US-04.04` | `BR-04.04.01` | `AC-04.04.01` | `TC-04.04.01` | `tests/application/shipment_use_cases.test.ts` | [`F04`](./F04-shipment-operations.md) |
| `F04` | `UC19` | `US-04.04` | `BR-04.04.01` | `AC-04.04.02` | `TC-04.04.02` | `tests/application/shipment_use_cases.test.ts`, `tests/domain/domain_layer.test.ts` | [`F04`](./F04-shipment-operations.md) |
| `F04` | `UC20` | `US-04.05` | `BR-04.05.01` | `AC-04.05.01` | `TC-04.05.01` | `tests/application/shipment_use_cases.test.ts`, `tests/presentation/actions.test.ts` | [`F04`](./F04-shipment-operations.md) |
| `F04` | `UC20` | `US-04.05` | `BR-04.05.01` | `AC-04.05.02` | `TC-04.05.02` | `tests/application/shipment_use_cases.test.ts` | [`F04`](./F04-shipment-operations.md) |
| `F05` | `UC21` | `US-05.01` | `BR-05.01.01` | `AC-05.01.01` | `TC-05.01.01` | `tests/application/cod_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F05`](./F05-cod-and-reporting.md) |
| `F05` | `UC22` | `US-05.02` | `BR-05.02.02`, `BR-05.02.03` | `AC-05.02.01`–`02` | `TC-05.02.01` | `tests/application/cod_use_cases.test.ts`, `tests/presentation/actions.test.ts` | [`F05`](./F05-cod-and-reporting.md) |
| `F05` | `UC22` | `US-05.02` | `BR-05.02.01` | `AC-05.02.03` | `TC-05.02.02` | `tests/infrastructure/repositories.test.ts` | [`F05`](./F05-cod-and-reporting.md) |
| `F05` | `UC22` | `US-05.02` | `BR-05.02.02` | `AC-05.02.04` | `TC-05.02.03` | `tests/application/cod_use_cases.test.ts` | [`F05`](./F05-cod-and-reporting.md) |
| `F06` | `UC23` | `US-06.01` | `BR-06.01.02`, `BR-06.01.03` | `AC-06.01.01` | `TC-06.01.01` | `tests/application/order_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` | [`F06`](./F06-public-tracking.md) |
| `F06` | `UC23` | `US-06.01` | `BR-06.01.02` | `AC-06.01.01` | `TC-06.01.02` | `tests/domain/domain_layer.test.ts`, `tests/presentation/hooks-and-components.test.ts` | [`F06`](./F06-public-tracking.md) |
| `F06` | `UC23` | `US-06.01` | `BR-06.01.01` | `AC-06.01.02` | `TC-06.01.03` | `tests/application/dtos_validation.test.ts` | [`F06`](./F06-public-tracking.md) |
| `F07` | `UC24` | `US-07.01` | `BR-07.01.01` | `AC-07.01.01` | `TC-07.01.01` | `tests/application/hub_use_cases.test.ts` | [`F07`](./F07-hub-and-zone.md) |
| `F07` | `UC24` | `US-07.01` | `BR-07.01.02` | `AC-07.01.02` | `TC-07.01.02` | `tests/application/hub_use_cases.test.ts` | [`F07`](./F07-hub-and-zone.md) |
| `F07` | `UC25` | `US-07.02` | `BR-07.02.02`, `BR-07.02.03` | `AC-07.02.01` | `TC-07.02.01` | `tests/application/hub_use_cases.test.ts` | [`F07`](./F07-hub-and-zone.md) |
| `F07` | `UC25` | `US-07.02` | `BR-07.02.01`, `BR-07.02.02` | `AC-07.02.02` | `TC-07.02.02` | `tests/application/hub_use_cases.test.ts` | [`F07`](./F07-hub-and-zone.md) |
| `F07` | `UC26` | `US-07.03` | `BR-07.03.01`, `BR-07.03.02` | `AC-07.03.01` | `TC-07.03.01` | `tests/application/hub_use_cases.test.ts` | [`F07`](./F07-hub-and-zone.md) |
| `F07` | `UC27` | `US-07.04` | `BR-07.04.01` | `AC-07.04.01` | `TC-07.04.01` | `tests/application/hub_use_cases.test.ts` | [`F07`](./F07-hub-and-zone.md) |
| `F07` | `UC27` | `US-07.04` | `BR-07.04.02` | `AC-07.04.02` | `TC-07.04.02` | `tests/application/hub_use_cases.test.ts` | [`F07`](./F07-hub-and-zone.md) |
| `F07` | `UC27` | `US-07.04` | `BR-07.04.03` | `AC-07.04.02` | `TC-07.04.03` | `tests/application/hub_use_cases.test.ts` | [`F07`](./F07-hub-and-zone.md) |
| `F07` | `UC28` | `US-07.05` | `BR-07.05.01`, `BR-07.05.02` | `AC-07.05.01` | `TC-07.05.01` | `tests/application/hub_use_cases.test.ts` | [`F07`](./F07-hub-and-zone.md) |
| `F07` | `UC28` | `US-07.05` | `BR-07.05.01` | `AC-07.05.02` | `TC-07.05.02` | `tests/application/hub_use_cases.test.ts` | [`F07`](./F07-hub-and-zone.md) |
