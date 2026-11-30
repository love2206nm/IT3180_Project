# SPEC F04: ĐIỀU PHỐI & VẬN HÀNH TRẠM (SHIPMENT OPERATIONS)
**Function ID:** `F04`  
**Phân kỳ:** Sprint 2 *(Đã có codebase & unit/E2E tests sẵn sàng)*  
**Phạm vi Use Case:** `UC15`, `UC16`, `UC17`, `UC18`, `UC19`, `UC20`  
**Tác nhân:** `ADMIN`, `HUB_MANAGER`, `HUB_STAFF`, `SHIPPER`  
**Ánh xạ Code:**
- Use Cases: `src/application/use-cases/shipments/` (`check-in-hub`, `assign-orders`, `mark-delivered`, `mark-failed-attempt`, `process-return`)
- DTOs: `src/application/dtos/shipment.dto.ts`
- Actions & UI: `src/presentation/actions/shipment.actions.ts`, `src/app/(dashboard)/shipments/`, `src/app/shipper/deliveries/page.tsx`

---

## UC15: Quét mã Check-in Nhập trạm (Inbound Scan)

### US-04.01: Quét mã vận đơn xác nhận hàng về trạm
> **Với tư cách là** `HUB_STAFF`, `HUB_MANAGER` hoặc `ADMIN`,  
> **Tôi muốn** quét mã vận đơn khi bưu kiện vật lý đến trạm,  
> **Để** chuyển trạng thái đơn sang `AT_HUB`, gắn vị trí trạm hiện tại và ghi nhận Audit Log.

#### Business Rules (`US-04.01`)
- **BR-04.01.01 (Phân quyền & Hub Isolation):** `SHIPPER` không được quét nhập kho; nhân sự trạm chỉ được quét nhập vào chính `securityContext.hubId`.
- **BR-04.01.02 (Chặn đơn đã kết thúc):** Đơn đã ở trạng thái kết thúc (`DELIVERED`, `RETURNED`, `CANCELLED` - `order.isFinalState()`) không thể quét nhập trạm lại.

#### Acceptance Criteria (`US-04.01`)
- **AC-04.01.01:** *Given* đơn chưa kết thúc và mã vận đơn hợp lệ, *When* nhân viên trạm quét check-in, *Then* trạng thái đổi thành `AT_HUB`, cập nhật `currentHubId` và ghi `OrderStatusLog`.
- **AC-04.01.02:** *Given* `SHIPPER` thực hiện check-in hoặc đơn đã ở trạng thái kết thúc / không tồn tại, *When* gửi yêu cầu, *Then* hệ thống từ chối.

#### Test Cases (`US-04.01`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-04.01.01** | `AC-04.01.01`, `BR-04.01.02` | Check-in đơn về trạm thành công, đổi sang `AT_HUB` và ghi Audit Log | `tests/application/shipment_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |
| **TC-04.01.02** | `AC-04.01.02`, `BR-04.01.01` | Chặn `SHIPPER` quét check-in nhập trạm (RBAC) | `tests/application/shipment_use_cases.test.ts` |

---

## UC16: Điều phối & Gán đơn cho Shipper

### US-04.02: Gán lô đơn hàng tại trạm cho Shipper đi giao
> **Với tư cách là** `HUB_STAFF`, `HUB_MANAGER` hoặc `ADMIN`,  
> **Tôi muốn** chọn một hoặc nhiều đơn tại trạm và gán cho một Shipper đang hoạt động,  
> **Để** chuyển đơn sang `OUT_FOR_DELIVERY` trong 1 transaction nguyên tử.

#### Business Rules (`US-04.02`)
- **BR-04.02.01 (Điều kiện Shipper):** Shipper được gán phải có `role = SHIPPER`, `status = ACTIVE`, và thuộc đúng trạm thực hiện điều phối.
- **BR-04.02.02 (Giới hạn batch & Transaction):** Tối đa `100` đơn mỗi lần gán (`MAX_ASSIGN_BATCH_SIZE = 100`); chỉ gán các đơn đang `AT_HUB` tại trạm và thực thi atomically.

#### Acceptance Criteria (`US-04.02`)
- **AC-04.02.01:** *Given* Shipper hợp lệ cùng trạm và danh sách `<= 100` đơn đang `AT_HUB`, *When* xác nhận gán, *Then* toàn bộ đơn hợp lệ chuyển sang `OUT_FOR_DELIVERY`, gán `assignedShipperId` và tạo Audit Log.

#### Test Cases (`US-04.02`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-04.02.01** | `AC-04.02.01`, `BR-04.02.01`, `BR-04.02.02` | Gán lô đơn cho Shipper cùng trạm atomically sang `OUT_FOR_DELIVERY` | `tests/application/shipment_use_cases.test.ts`, `tests/infrastructure/repositories.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |

---

## UC17 & UC18: Xác nhận giao thành công (POD & COD)

### US-04.03: Shipper hoàn tất giao hàng kèm ảnh POD và số tiền COD thu đủ
> **Với tư cách là** `SHIPPER`,  
> **Tôi muốn** xác nhận giao thành công kèm link ảnh bằng chứng POD, tọa độ GPS và tiền COD đã thu,  
> **Để** chốt trạng thái `DELIVERED` và ghi nhận nghĩa vụ nộp tiền COD.

#### Business Rules (`US-04.03`)
- **BR-04.03.01 (Data Ownership - Anti-BOLA):** Chỉ `SHIPPER` được gán cho đơn (`assignedShipperId === securityContext.userId`) hoặc `ADMIN` mới được xác nhận giao thành công.
- **BR-04.03.02 (Khớp tiền COD & Trạng thái):** Đơn phải ở `OUT_FOR_DELIVERY`. Nếu đơn có COD, `codCollected` phải khớp chính xác `order.codAmount`.
- **BR-04.03.03 (Chống SSRF ảnh POD):** URL ảnh POD phải thuộc danh sách domain cho phép (`ALLOWED_POD_DOMAINS`: `r2.deliveryhub.vn`, `storage.deliveryhub.vn`, `localhost`).

#### Acceptance Criteria (`US-04.03`)
- **AC-04.03.01:** *Given* Shipper được phân công và đơn đang `OUT_FOR_DELIVERY`, *When* xác nhận giao thành công với ảnh POD hợp lệ và đúng tiền COD, *Then* đơn đổi sang `DELIVERED` và lưu `OrderStatusLog` kèm POD + GPS.
- **AC-04.03.02:** *Given* Shipper khác không được gán, hoặc nhập sai tiền COD, hoặc URL ảnh ngoài whitelist, *When* gửi yêu cầu, *Then* hệ thống từ chối.

#### Test Cases (`US-04.03`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-04.03.01** | `AC-04.03.01`, `BR-04.03.02` | Xác nhận giao thành công kèm ảnh POD và đúng số tiền COD | `tests/application/shipment_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |
| **TC-04.03.02** | `AC-04.03.02`, `BR-04.03.01`, `BR-04.03.03` | Chặn Shipper khác xác nhận giao (Anti-BOLA), chặn sai số tiền COD và chặn URL ảnh SSRF | `tests/application/shipment_use_cases.test.ts`, `tests/application/dtos_validation.test.ts` |

---

## UC19: Xử lý giao thất bại & Tự động chuyển hoàn

### US-04.04: Ghi nhận giao thất bại và chuyển chờ hoàn khi đạt ngưỡng
> **Với tư cách là** `SHIPPER`,  
> **Tôi muốn** báo giao thất bại kèm lý do chuẩn,  
> **Để** tăng số lần thử giao hoặc tự động đề xuất chuyển hoàn khi vượt ngưỡng.

#### Business Rules (`US-04.04`)
- **BR-04.04.01 (Ngưỡng 3 lần giao thất bại):** Mỗi lần báo thất bại tăng `deliveryAttempts += 1`. Khi `deliveryAttempts >= 3` (`MAX_DELIVERY_ATTEMPTS = 3`) hoặc lý do là `CUSTOMER_REJECTED`, trạng thái tự động chuyển sang `RETURN_PENDING`; ngược lại chuyển về `FAILED_ATTEMPT`.

#### Acceptance Criteria (`US-04.04`)
- **AC-04.04.01:** *Given* đơn `OUT_FOR_DELIVERY` mới thất bại lần 1 hoặc 2 (không phải khách từ chối vĩnh viễn), *When* báo thất bại, *Then* `deliveryAttempts` tăng lên 1 và trạng thái thành `FAILED_ATTEMPT`.
- **AC-04.04.02:** *Given* lần thất bại thứ 3 hoặc `CUSTOMER_REJECTED`, *When* báo thất bại, *Then* trạng thái tự động chuyển `RETURN_PENDING`.

#### Test Cases (`US-04.04`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-04.04.01** | `AC-04.04.01`, `BR-04.04.01` | Ghi nhận giao thất bại và tăng `deliveryAttempts` | `tests/application/shipment_use_cases.test.ts` |
| **TC-04.04.02** | `AC-04.04.02`, `BR-04.04.01` | Tự động chuyển sang `RETURN_PENDING` khi đủ 3 lần hoặc khách từ chối nhận | `tests/application/shipment_use_cases.test.ts`, `tests/domain/domain_layer.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |

---

## UC20: Xuất trạm chuyển hoàn

### US-04.05: Hoàn tất trả hàng về người gửi
> **Với tư cách là** `HUB_STAFF`, `HUB_MANAGER` hoặc `ADMIN`,  
> **Tôi muốn** xác nhận hoàn trả đơn đang ở trạng thái `RETURN_PENDING`,  
> **Để** đóng vòng đời đơn hoàn thành `RETURNED` kèm Audit Log.

#### Business Rules (`US-04.05`)
- **BR-04.05.01 (Điều kiện trạng thái & Phân quyền):** Chỉ `ADMIN`, `HUB_MANAGER`, `HUB_STAFF` cùng trạm được xử lý hoàn; đơn bắt buộc phải đang ở `RETURN_PENDING`.

#### Acceptance Criteria (`US-04.05`)
- **AC-04.05.01:** *Given* đơn đang `RETURN_PENDING`, *When* nhân sự trạm xác nhận hoàn, *Then* đơn chuyển sang trạng thái kết thúc `RETURNED` và ghi `OrderStatusLog`.
- **AC-04.05.02:** *Given* `SHIPPER` gọi xử lý hoàn, *When* gửi yêu cầu, *Then* hệ thống từ chối.

#### Test Cases (`US-04.05`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-04.05.01** | `AC-04.05.01`, `BR-04.05.01` | Chuyển hoàn thành công từ `RETURN_PENDING` sang `RETURNED` | `tests/application/shipment_use_cases.test.ts`, `tests/presentation/actions.test.ts` |
| **TC-04.05.02** | `AC-04.05.02`, `BR-04.05.01` | Chặn `SHIPPER` xử lý hoàn đơn (RBAC) | `tests/application/shipment_use_cases.test.ts` |
