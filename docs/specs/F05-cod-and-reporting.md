# SPEC F05: BÁO CÁO KPI & ĐỐI SOÁT TIỀN COD (REPORTING & COD SETTLEMENT)
**Function ID:** `F05`  
**Phân kỳ:** Sprint 3 *(Đã có codebase & unit/E2E tests sẵn sàng)*  
**Phạm vi Use Case:** `UC21`, `UC22`  
**Tác nhân:** `ADMIN`, `HUB_MANAGER`, `HUB_STAFF` *(xem thống kê / hỗ trợ tạo phiên nộp)*, `SHIPPER` *(tạo phiên nộp COD của bản thân)*  
**Ánh xạ Code:**
- Use Cases: `src/application/use-cases/cod/` (`get-hub-statistics`, `create-cod-settlement`, `review-cod-settlement`)
- DTOs: `src/application/dtos/cod.dto.ts`
- Actions & UI: `src/presentation/actions/cod.actions.ts`, `src/app/(dashboard)/hub/dashboard/page.tsx`, `src/app/(dashboard)/hub/cod-settlements/page.tsx`, `src/app/shipper/cod-settlement/page.tsx`

---

## UC21: Xem thống kê hiệu suất trạm & KPI Shipper

### US-05.01: Thống kê sản lượng đơn theo trạng thái và hiệu suất Shipper tại trạm
> **Với tư cách là** `HUB_MANAGER`, `HUB_STAFF` hoặc `ADMIN`,  
> **Tôi muốn** xem biểu đồ/bảng thống kê số lượng đơn theo từng trạng thái, tỷ lệ giao thành công và tổng COD dự kiến/đã thu,  
> **Để** giám sát hiệu quả vận hành của trạm và từng Shipper.

#### Business Rules (`US-05.01`)
- **BR-05.01.01 (RBAC & Hub Isolation):** `SHIPPER` không được xem báo cáo tài chính/hiệu suất toàn trạm. `HUB_MANAGER` và `HUB_STAFF` bị khóa phạm vi về `securityContext.hubId`.

#### Acceptance Criteria (`US-05.01`)
- **AC-05.01.01:** *Given* quản lý/nhân viên trạm đã đăng nhập, *When* truy cập thống kê trạm, *Then* hệ thống trả về `statusBreakdown` theo 8 trạng thái, `totalOrders` và danh sách hiệu suất từng Shipper (`shipperPerformance`).

#### Test Cases (`US-05.01`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-05.01.01** | `AC-05.01.01`, `BR-05.01.01` | Trả về phân rã số lượng đơn theo trạng thái và KPI từng Shipper | `tests/application/cod_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |

---

## UC22: Đối soát tiền thu hộ COD

### US-05.02: Tạo phiên nộp tiền COD và duyệt đối soát cuối ca chống Double-Spending
> **Với tư cách là** `SHIPPER` (người nộp) và `HUB_MANAGER` (người duyệt),  
> **Tôi muốn** gom các đơn đã giao thành công có thu COD vào một phiên đối soát (`PENDING`) để Quản lý trạm xác nhận (`CONFIRMED`) hoặc từ chối (`REJECTED`),  
> **Để** kiểm soát dòng tiền mặt minh bạch và chống nộp trùng một đơn hàng nhiều lần.

#### Business Rules (`US-05.02`)
- **BR-05.02.01 (Chống COD Double-Spending):** Một đơn hàng đang nằm trong phiên nộp `PENDING` hoặc đã `CONFIRMED` tuyệt đối không được phép đưa vào phiên nộp mới (`hasOrdersInActiveSettlement`).
- **BR-05.02.02 (Điều kiện đơn hợp lệ trong phiên nộp):** Đơn hàng phải do đúng `effectiveShipperId` giao, đang ở trạng thái `DELIVERED`, có `codAmount > 0`, thuộc cùng bưu cục với Shipper và phiên nộp, và số lượng đơn mỗi phiên tối đa `100` đơn (`MAX_SETTLEMENT_BATCH_SIZE = 100`).
- **BR-05.02.03 (Phân quyền duyệt phiên):** Chỉ `ADMIN` hoặc `HUB_MANAGER` cùng trạm mới được `CONFIRM` hoặc `REJECT` phiên đang ở trạng thái `PENDING`. Phiên đã xử lý rồi không thể duyệt lại.

#### Acceptance Criteria (`US-05.02`)
- **AC-05.02.01:** *Given* Shipper chọn danh sách đơn `DELIVERED` có COD chưa đối soát thuộc bưu cục của mình, *When* tạo phiên nộp COD tại bưu cục đó, *Then* hệ thống tạo `CODSettlement` trạng thái `PENDING` cùng `CODSettlementDetail` và tính đúng `totalCodAmount`.
- **AC-05.02.02:** *Given* phiên nộp đang `PENDING`, *When* `HUB_MANAGER` cùng trạm bấm Xác nhận hoặc Từ chối, *Then* trạng thái đổi thành `CONFIRMED` hoặc `REJECTED` và lưu `managerId`.
- **AC-05.02.03:** *Given* đơn đã thuộc phiên `PENDING`/`CONFIRMED`, *When* cố tạo phiên mới chứa đơn đó, *Then* hệ thống từ chối (chống Double-Spending).
- **AC-05.02.04:** *Given* Shipper, phiên nộp hoặc một đơn trong danh sách không thuộc cùng bưu cục, *When* tạo phiên COD, *Then* hệ thống từ chối và không tạo phiên.

#### Test Cases (`US-05.02`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-05.02.01** | `AC-05.02.01`, `AC-05.02.02`, `BR-05.02.02`, `BR-05.02.03` | Tạo phiên đối soát COD, duyệt `CONFIRMED` và từ chối `REJECTED` thành công | `tests/application/cod_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts`, `tests/presentation/actions.test.ts` |
| **TC-05.02.02** | `AC-05.02.03`, `BR-05.02.01` | Phát hiện đơn hàng đã nằm trong phiên nộp đang xử lý/hoàn tất để chống Double-Spending | `tests/infrastructure/repositories.test.ts` |
| **TC-05.02.03** | `AC-05.02.04`, `BR-05.02.02` | Từ chối Shipper hoặc đơn hàng khác bưu cục với bưu cục của phiên nộp COD | `tests/application/cod_use_cases.test.ts` |
