# SPEC F03: QUẢN LÝ ĐƠN HÀNG (ORDER MANAGEMENT)
**Function ID:** `F03`  
**Phân kỳ:** Sprint 1 *(Cốt lõi `UC09`–`UC13`; mở rộng hàng loạt `UC14`)*  
**Phạm vi Use Case:** `UC09`, `UC10`, `UC11`, `UC12`, `UC13`, `UC14`  
**Tác nhân:** `ADMIN`, `HUB_MANAGER`, `HUB_STAFF`, `SHIPPER` *(chỉ xem đơn được gán)*  
**Ánh xạ Code:**
- Use Cases: `src/application/use-cases/orders/` (`create-order`, `get-order-list`, `get-order-detail`, `update-order`, `cancel-order`, `import-orders`)
- DTOs: `src/application/dtos/order.dto.ts`
- Actions & UI: `src/presentation/actions/order.actions.ts`, `src/app/(dashboard)/orders/`

---

## UC09: Tiếp nhận / Tạo mới đơn hàng

### US-03.01: Tạo đơn hàng mới kèm tính cước tự động và Audit Log
> **Với tư cách là** `HUB_STAFF`, `HUB_MANAGER` hoặc `ADMIN`,  
> **Tôi muốn** tạo mới đơn hàng với thông tin người gửi, người nhận, kích thước/khối lượng và tiền thu hộ COD,  
> **Để** hệ thống tự động sinh mã vận đơn duy nhất, tính cước phí chuẩn và khởi tạo lịch sử kiểm vết.

#### Business Rules (`US-03.01`)
- **BR-03.01.01 (Phân quyền & Khóa trạm):** `SHIPPER` không được tạo đơn hàng. `HUB_STAFF` và `HUB_MANAGER` bị khóa cứng `currentHubId = securityContext.hubId` (Hub Isolation / chống BOLA).
- **BR-03.01.02 (Định dạng mã vận đơn duy nhất):** Hệ thống tự động sinh mã vận đơn chuẩn `TRK-YYYYMMDD-XXXXXX` qua `TrackingCode.generate()`.
- **BR-03.01.03 (Ràng buộc kích thước, khối lượng & trần tài chính):** `weightGram` trong khoảng `1`g – `50.000`g; SĐT gửi/nhận đúng 10 số di động VN; `codAmount` không âm và tối đa `50.000.000` VNĐ (`MAX_COD_AMOUNT_VND`); `shippingFee` tối đa `10.000.000` VNĐ; chống XSS trong text.
- **BR-03.01.04 (Công thức tính cước vận chuyển tự động):** Nếu không nhập tay `shippingFee`, hệ thống tính khối lượng quy đổi `billableWeight = max(weightGram, (L * W * H / 5000) * 1000)`. Mức cơ bản `<= 1.000g` là `20.000` VNĐ; mỗi `500g` vượt thêm (làm tròn lên) cộng `+5.000` VNĐ.
- **BR-03.01.05 (Trạng thái khởi tạo & Audit Log ACID):** Nếu có `hubId` tiếp nhận thì trạng thái ban đầu là `AT_HUB`, ngược lại là `CREATED`. Tạo đơn và bản ghi `OrderStatusLog` đầu tiên phải thực hiện trong 1 Transaction ACID.

#### Acceptance Criteria (`US-03.01`)
- **AC-03.01.01:** *Given* nhân viên trạm đã đăng nhập, *When* nhập đủ thông tin người gửi, người nhận, khối lượng/kích thước hợp lệ và không nhập cước phí, *Then* hệ thống tự sinh mã `TRK-YYYYMMDD-XXXXXX`, tự tính `shippingFee`, lưu đơn hàng và ghi log đầu tiên trong 1 transaction.
- **AC-03.01.02:** *Given* nhập SĐT sai định dạng, khối lượng `<= 0` hoặc `> 50.000g`, COD âm hoặc `> 50.000.000` VNĐ, hoặc chứa thẻ `<script>`, *When* gửi yêu cầu tạo đơn, *Then* Zod/Domain từ chối và báo lỗi validation.
- **AC-03.01.03:** *Given* chưa đăng nhập hoặc đăng nhập với vai trò `SHIPPER`, *When* gọi tạo đơn, *Then* hệ thống từ chối.

#### Test Cases (`US-03.01`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-03.01.01** | `AC-03.01.01`, `BR-03.01.02`, `BR-03.01.04`, `BR-03.01.05` | Tạo đơn thành công với mã vận đơn tự sinh, cước phí tự tính và log kiểm vết ACID | `tests/application/order_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |
| **TC-03.01.02** | `AC-03.01.02`, `BR-03.01.03` | Từ chối tạo đơn khi sai SĐT, cân nặng không hợp lệ, COD âm/vượt trần 50M VNĐ hoặc chứa XSS | `tests/application/dtos_validation.test.ts` |
| **TC-03.01.03** | `AC-03.01.03`, `BR-03.01.01` | Chặn tạo đơn khi thiếu `securityContext` (Fail-Closed) | `tests/application/order_use_cases.test.ts` |

---

## UC10 & UC11: Tra cứu danh sách & Xem chi tiết đơn hàng

### US-03.02: Lọc danh sách đơn hàng và xem chi tiết kèm lịch sử kiểm vết
> **Với tư cách là** Người dùng nội bộ,  
> **Tôi muốn** lọc danh sách đơn hàng theo nhiều tiêu chí và xem chi tiết từng đơn cùng dòng thời gian thay đổi trạng thái,  
> **Để** theo dõi vận hành tại trạm hoặc danh sách đơn được phân công cho bản thân.

#### Business Rules (`US-03.02`)
- **BR-03.02.01 (Hub Isolation & Data Ownership - Anti-BOLA):**
  - `ADMIN`: xem được đơn hàng toàn quốc.
  - `HUB_MANAGER` / `HUB_STAFF`: chỉ xem được danh sách và chi tiết đơn thuộc trạm của mình (`currentHubId === securityContext.hubId`).
  - `SHIPPER`: chỉ xem được các đơn đang được gán cho chính mình (`assignedShipperId === securityContext.userId`).
- **BR-03.02.02 (Giới hạn từ khóa chống DB DoS):** Độ dài từ khóa tìm kiếm tối đa `100` ký tự (`MAX_SEARCH_TERM_LENGTH = 100`), định danh tra cứu tối đa `50` ký tự.

#### Acceptance Criteria (`US-03.02`)
- **AC-03.02.01:** *Given* nhân sự trạm A đã đăng nhập, *When* lọc danh sách đơn hoặc xem chi tiết đơn thuộc trạm A, *Then* hệ thống trả về thông tin đơn cùng danh sách `order_status_logs`.
- **AC-03.02.02:** *Given* nhân sự trạm A hoặc Shipper X, *When* yêu cầu xem đơn thuộc trạm B hoặc đơn gán cho Shipper Y, *Then* hệ thống từ chối hoặc khóa cứng phạm vi lọc về đúng trạm A / Shipper X.

#### Test Cases (`US-03.02`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-03.02.01** | `AC-03.02.01`, `BR-03.02.01` | Tìm kiếm, lọc phân trang danh sách đơn và lấy chi tiết kèm Audit Logs | `tests/application/order_use_cases.test.ts`, `tests/infrastructure/repositories.test.ts` |
| **TC-03.02.02** | `AC-03.02.02`, `BR-03.02.01` | Ép Hub Isolation khi lọc danh sách và chặn xem chi tiết đơn của trạm khác (Anti-BOLA) | `tests/application/order_use_cases.test.ts` |

---

## UC12: Cập nhật thông tin đơn hàng

### US-03.03: Chỉnh sửa thông tin người nhận trước khi xuất kho giao
> **Với tư cách là** `HUB_STAFF`, `HUB_MANAGER` hoặc `ADMIN`,  
> **Tôi muốn** cập nhật tên, số điện thoại, địa chỉ người nhận và ghi chú đơn hàng,  
> **Để** sửa sai sót nhập liệu kịp thời trước khi bưu kiện được giao cho Shipper.

#### Business Rules (`US-03.03`)
- **BR-03.03.01 (Khóa chỉnh sửa theo trạng thái - Chống Delivery Hijacking):** Chỉ được phép sửa thông tin người nhận khi đơn hàng đang ở trạng thái `CREATED` hoặc `AT_HUB`. Khi đã xuất giao (`OUT_FOR_DELIVERY`) hoặc kết thúc (`DELIVERED`, `RETURNED`, `CANCELLED`), mọi thao tác sửa đều bị chặn.
- **BR-03.03.02 (Phân quyền):** `SHIPPER` không được sửa thông tin người nhận; nhân sự trạm chỉ sửa đơn thuộc trạm của mình.

#### Acceptance Criteria (`US-03.03`)
- **AC-03.03.01:** *Given* đơn ở trạng thái `AT_HUB` hoặc `CREATED`, *When* nhân sự hợp lệ cập nhật địa chỉ/SĐT nhận và ghi chú, *Then* hệ thống lưu thông tin mới.
- **AC-03.03.02:** *Given* đơn đã ở trạng thái `OUT_FOR_DELIVERY` / `DELIVERED`, hoặc người gọi là `SHIPPER` / nhân sự trạm khác, *When* gửi yêu cầu cập nhật, *Then* hệ thống từ chối.

#### Test Cases (`US-03.03`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-03.03.01** | `AC-03.03.01`, `BR-03.03.01` | Cập nhật địa chỉ người nhận và ghi chú thành công khi đơn ở trạng thái `AT_HUB` | `tests/application/order_use_cases.test.ts` |
| **TC-03.03.02** | `AC-03.03.02`, `BR-03.03.02` | Chặn cập nhật trái phép (Delivery Hijacking) khi chưa xác thực hoặc sai quyền | `tests/application/order_use_cases.test.ts` |

---

## UC13: Hủy đơn hàng (Không xóa cứng)

### US-03.04: Hủy đơn hàng hợp lệ kèm lý do và Audit Log
> **Với tư cách là** `HUB_STAFF`, `HUB_MANAGER` hoặc `ADMIN`,  
> **Tôi muốn** chuyển đơn hàng sang trạng thái hủy (`CANCELLED`) kèm lý do bắt buộc,  
> **Để** dừng xử lý đơn hàng bị khách hủy mà vẫn lưu vết kiểm toán đầy đủ.

#### Business Rules (`US-03.04`)
- **BR-03.04.01 (Cấm xóa cứng đơn hàng):** Đơn hàng **không bao giờ bị `DELETE` khỏi CSDL**; thao tác hủy chỉ chuyển `currentStatus` sang trạng thái kết thúc `CANCELLED` và ghi nhận lý do vào `order_status_logs` trong Transaction ACID.
- **BR-03.04.02 (Điều kiện trạng thái được phép hủy):** Không được hủy đơn đã `CANCELLED`, đã giao thành công (`DELIVERED`), đã hoàn trả (`RETURNED`), hoặc đang trên đường giao (`OUT_FOR_DELIVERY` - phải báo thất bại trước).
- **BR-03.04.03 (Phân quyền & Lý do bắt buộc):** `SHIPPER` không có quyền hủy đơn; nhân sự trạm chỉ hủy đơn tại trạm của mình; bắt buộc nhập `reason`.

#### Acceptance Criteria (`US-03.04`)
- **AC-03.04.01:** *Given* đơn ở trạng thái `CREATED` hoặc `AT_HUB`, *When* nhân sự hợp lệ gửi yêu cầu hủy kèm `reason`, *Then* trạng thái đổi thành `CANCELLED` và tạo bản ghi `OrderStatusLog`.
- **AC-03.04.02:** *Given* đơn đang `OUT_FOR_DELIVERY` hoặc đã `DELIVERED`, hoặc người gọi là `SHIPPER`/trạm khác, hoặc thiếu `reason`, *When* gửi yêu cầu hủy, *Then* hệ thống từ chối.

#### Test Cases (`US-03.04`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-03.04.01** | `AC-03.04.01`, `BR-03.04.01` | Hủy đơn khi đang tại trạm và ghi nhận `OrderStatusLog` | `tests/application/order_use_cases.test.ts`, `tests/presentation/actions.test.ts` |
| **TC-03.04.02** | `AC-03.04.02`, `BR-03.04.02`, `BR-03.04.03` | Chặn `SHIPPER` hoặc trạm khác hủy đơn; kiểm tra bắt buộc nhập lý do hủy | `tests/application/order_use_cases.test.ts`, `tests/application/dtos_validation.test.ts` |

---

## UC14: Import đơn hàng hàng loạt

### US-03.05: Nhập danh sách đơn hàng từ Excel/JSON có kiểm soát giới hạn
> **Với tư cách là** `HUB_STAFF`, `HUB_MANAGER` hoặc `ADMIN`,  
> **Tôi muốn** import hàng loạt đơn hàng từ file Excel/JSON,  
> **Để** rút ngắn thời gian tiếp nhận nhiều đơn hàng cùng lúc từ đối tác/khách sỉ.

#### Business Rules (`US-03.05`)
- **BR-03.05.01 (Giới hạn batch chống OOM DoS):** Mỗi lần import chỉ xử lý tối đa `200` đơn (`MAX_IMPORT_BATCH_SIZE = 200`).
- **BR-03.05.02 (Hub Isolation & Cô lập lỗi từng dòng):** Nhân sự trạm chỉ được import vào trạm trực thuộc; dòng lỗi validation sẽ được ghi nhận vào mảng `errors` theo số dòng mà không làm hỏng kết quả thống kê.

#### Acceptance Criteria (`US-03.05`)
- **AC-03.05.01:** *Given* danh sách `<= 200` đơn hợp lệ, *When* thực thi import, *Then* hệ thống tạo toàn bộ đơn hợp lệ, trả về `successCount` và danh sách `trackingCodes`.
- **AC-03.05.02:** *Given* mảng vượt quá `200` đơn, *When* gửi DTO, *Then* Zod từ chối ngay để chống tấn công DoS.

#### Test Cases (`US-03.05`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-03.05.01** | `AC-03.05.01`, `BR-03.05.02` | Import lô đơn hàng thành công và sinh đủ mã vận đơn | `tests/application/order_use_cases.test.ts` |
| **TC-03.05.02** | `AC-03.05.02`, `BR-03.05.01` | Chặn batch vượt quá giới hạn tối đa (`MAX_IMPORT_BATCH_SIZE`) | `tests/application/dtos_validation.test.ts` |
