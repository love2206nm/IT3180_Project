# SPEC F06: TRA CỨU VẬN ĐƠN CÔNG KHAI (PUBLIC TRACKING)
**Function ID:** `F06`  
**Phân kỳ:** Sprint 3 *(Đã có codebase & unit/E2E tests sẵn sàng)*  
**Phạm vi Use Case:** `UC23`  
**Tác nhân:** `Customer / Guest` (Khách vãng lai & mọi vai trò nội bộ)  
**Ánh xạ Code:**
- Use Cases: `src/application/use-cases/orders/get-public-tracking.use-case.ts`
- DTOs: `src/application/dtos/tracking.dto.ts`
- Actions & UI: `src/presentation/actions/tracking.actions.ts`, `src/app/tracking/page.tsx`

---

## UC23: Tra cứu hành trình vận đơn công khai

### US-06.01: Khách hàng tra cứu tiến độ đơn hàng không cần đăng nhập nhưng vẫn bảo vệ PII
> **Với tư cách là** Khách hàng (Người gửi / Người nhận),  
> **Tôi muốn** nhập mã vận đơn trên trang tra cứu công khai,  
> **Để** theo dõi trạng thái hiện tại và lịch sử các mốc di chuyển của gói hàng theo thời gian thực.

#### Business Rules (`US-06.01`)
- **BR-06.01.01 (Truy cập công khai & Chuẩn hóa mã):** Không yêu cầu đăng nhập; `trackingCode` được `trim().toUpperCase()` trước khi tra cứu.
- **BR-06.01.02 (Che thông tin cá nhân PII - Chống PII Scraping):** Bắt buộc che 3 số giữa SĐT người nhận (VD: `0912***456` qua `PhoneNumber.toMaskedString()`) và che họ tên người nhận (VD: `N***** V** A*` qua `maskReceiverName()`) trước khi trả ra giao diện công khai.
- **BR-06.01.03 (Hiển thị Timeline đầy đủ):** Truy vấn danh sách `order_status_logs` kèm tên trạm/tỉnh để hiển thị hành trình theo thứ tự thời gian và nhãn trạng thái tiếng Việt thân thiện.

#### Acceptance Criteria (`US-06.01`)
- **AC-06.01.01:** *Given* mã vận đơn tồn tại trong hệ thống, *When* khách hàng tra cứu trên `/tracking`, *Then* hệ thống trả về trạng thái hiện tại, Timeline lịch sử vận chuyển, đồng thời SĐT và họ tên người nhận đã được che bảo mật.
- **AC-06.01.02:** *Given* mã vận đơn không tồn tại hoặc sai định dạng, *When* gửi tra cứu, *Then* hệ thống thông báo `"Mã vận đơn không tồn tại trên hệ thống. Quý khách vui lòng kiểm tra lại"` hoặc lỗi validation.

#### Test Cases (`US-06.01`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-06.01.01** | `AC-06.01.01`, `BR-06.01.02`, `BR-06.01.03` | Trả về Timeline hành trình theo thời gian và che cả SĐT lẫn họ tên người nhận | `tests/application/order_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts`, `tests/presentation/actions.test.ts` |
| **TC-06.01.02** | `AC-06.01.01`, `BR-06.01.02` | Kiểm tra hàm `maskReceiverName` và `PhoneNumber.toMaskedString()` che PII chính xác | `tests/domain/domain_layer.test.ts`, `tests/presentation/hooks-and-components.test.ts` |
| **TC-06.01.03** | `AC-06.01.02`, `BR-06.01.01` | Validate định dạng `PublicTrackingQuerySchema` khi nhập mã rỗng/quá dài | `tests/application/dtos_validation.test.ts` |
