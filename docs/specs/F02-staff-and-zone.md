# SPEC F02: QUẢN LÝ NHÂN SỰ & PHÂN TUYẾN (STAFF & ZONE MANAGEMENT)
**Function ID:** `F02`  
**Phân kỳ:** Sprint 1  
**Phạm vi Use Case:** `UC04`, `UC05`, `UC06`, `UC07`, `UC08`  
**Tác nhân:** `ADMIN`, `HUB_MANAGER` (`HUB_STAFF` và `SHIPPER` bị chặn hoàn toàn)  
**Ánh xạ Code:**
- Use Cases: `src/application/use-cases/staff/` (`get-staff-list`, `create-staff`, `update-staff`, `toggle-staff-status`, `assign-shipper-zone`)
- DTOs: `src/application/dtos/staff.dto.ts`
- Actions & UI: `src/presentation/actions/staff.actions.ts`, `src/app/(dashboard)/hub/staff/page.tsx`

---

## UC04: Xem danh sách nhân viên

### US-02.01: Tra cứu, lọc và phân trang danh sách nhân sự theo phạm vi trạm
> **Với tư cách là** `ADMIN` hoặc `HUB_MANAGER`,  
> **Tôi muốn** xem danh sách nhân viên có lọc theo trạm, vai trò, trạng thái và phân trang,  
> **Để** theo dõi tình hình nhân sự tại trạm mà vẫn đảm bảo cách ly dữ liệu giữa các trạm.

#### Business Rules (`US-02.01`)
- **BR-02.01.01 (Phân quyền RBAC):** Chỉ `ADMIN` và `HUB_MANAGER` được xem danh sách nhân sự. `HUB_STAFF` và `SHIPPER` bị từ chối.
- **BR-02.01.02 (Hub Isolation):** `ADMIN` xem được nhân sự toàn hệ thống (có thể lọc theo `hubId`). `HUB_MANAGER` bị khóa cứng `hubId = securityContext.hubId`, không thể xem nhân sự trạm khác kể cả khi truyền `hubId` khác vào query.

#### Acceptance Criteria (`US-02.01`)
- **AC-02.01.01:** *Given* đăng nhập `ADMIN`, *When* truy vấn danh sách nhân sự kèm bộ lọc/phân trang, *Then* hệ thống trả về danh sách kèm tên trạm (`hubName`) và thông tin phân trang.
- **AC-02.01.02:** *Given* đăng nhập `HUB_MANAGER` trạm A, *When* gửi truy vấn lọc nhân sự trạm B, *Then* hệ thống tự động ghi đè phạm vi về trạm A, chỉ trả về nhân sự thuộc trạm A.
- **AC-02.01.03:** *Given* đăng nhập `HUB_STAFF` hoặc `SHIPPER`, *When* gọi truy vấn danh sách nhân sự, *Then* hệ thống từ chối truy cập.

#### Test Cases (`US-02.01`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-02.01.01** | `AC-02.01.01`, `BR-02.01.01` | Trả về danh sách nhân sự có phân trang và enrich tên trạm | `tests/application/staff_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |
| **TC-02.01.02** | `AC-02.01.02`, `BR-02.01.02` | `HUB_MANAGER` chỉ thấy được nhân sự thuộc trạm của mình (Hub Isolation) | `tests/application/staff_use_cases.test.ts` |

---

## UC05: Thêm mới nhân viên

### US-02.02: Tạo tài khoản nhân sự mới với phân quyền chặt chẽ
> **Với tư cách là** `ADMIN` hoặc `HUB_MANAGER`,  
> **Tôi muốn** thêm mới nhân viên và cấp tài khoản đăng nhập ban đầu,  
> **Để** nhân viên mới có thể tham gia vận hành tại trạm được phân công.

#### Business Rules (`US-02.02`)
- **BR-02.02.01 (Giới hạn quyền tạo theo cấp bậc):** `ADMIN` được tạo mọi vai trò tại mọi trạm. `HUB_MANAGER` **chỉ được tạo** `HUB_STAFF` hoặc `SHIPPER` cho **chính trạm của mình**, cấm tạo `ADMIN` hoặc `HUB_MANAGER` khác.
- **BR-02.02.02 (Bắt buộc gắn trạm với nhân sự nghiệp vụ):** Mọi vai trò khác `ADMIN` (`HUB_MANAGER`, `HUB_STAFF`, `SHIPPER`) bắt buộc phải gắn với một `hubId` hợp lệ tồn tại trong DB.
- **BR-02.02.03 (Tính duy nhất định danh):** `username`, `email` và `phone` phải duy nhất trên toàn hệ thống; mật khẩu khởi tạo tối thiểu `8` ký tự và được băm trước khi lưu.

#### Acceptance Criteria (`US-02.02`)
- **AC-02.02.01:** *Given* `ADMIN` hoặc `HUB_MANAGER` hợp lệ, *When* nhập đủ `username`, `password`, `fullName`, `email`, `phone`, `role`, `hubId` không trùng lặp, *Then* hệ thống tạo tài khoản trạng thái `ACTIVE` với mật khẩu đã băm.
- **AC-02.02.02:** *Given* `username`, `email` hoặc `phone` đã tồn tại, *When* tạo mới nhân viên, *Then* hệ thống báo lỗi trùng lặp ở đúng trường vi phạm.
- **AC-02.02.03:** *Given* chưa đăng nhập hoặc `HUB_MANAGER` cố tạo tài khoản `ADMIN` / `HUB_MANAGER` / tạo cho trạm khác, *When* gửi yêu cầu, *Then* hệ thống từ chối ngay (Fail-Closed / RBAC).

#### Test Cases (`US-02.02`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-02.02.01** | `AC-02.02.01`, `BR-02.02.03` | Tạo mới nhân sự thành công với mật khẩu được băm | `tests/application/staff_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |
| **TC-02.02.02** | `AC-02.02.02`, `BR-02.02.03` | Từ chối tạo nhân sự khi trùng `username` | `tests/application/staff_use_cases.test.ts` |
| **TC-02.02.03** | `AC-02.02.03`, `BR-02.02.01` | Chặn tạo nhân sự khi thiếu `securityContext` (Fail-Closed) và chặn `HUB_MANAGER` tạo tài khoản `ADMIN` | `tests/application/staff_use_cases.test.ts` |

---

## UC06: Cập nhật thông tin nhân viên

### US-02.03: Chỉnh sửa hồ sơ và điều chuyển trạm nhân viên
> **Với tư cách là** `ADMIN` hoặc `HUB_MANAGER`,  
> **Tôi muốn** cập nhật họ tên, số điện thoại hoặc điều chuyển trạm làm việc của nhân viên,  
> **Để** dữ liệu nhân sự luôn phản ánh đúng thực tế vận hành.

#### Business Rules (`US-02.03`)
- **BR-02.03.01 (Phân quyền sửa & điều chuyển):** `HUB_MANAGER` chỉ được sửa `HUB_STAFF`/`SHIPPER` thuộc trạm mình, không được sửa `ADMIN`/`HUB_MANAGER` khác, không được thăng chức lên `ADMIN`/`HUB_MANAGER`, và không được điều chuyển sang trạm khác. Chỉ `ADMIN` mới có quyền điều chuyển trạm (`hubId`).
- **BR-02.03.02 (Duy nhất SĐT):** Nếu thay đổi `phone`, không được trùng với tài khoản khác; `hubId` mới phải tồn tại trong CSDL.

#### Acceptance Criteria (`US-02.03`)
- **AC-02.03.01:** *Given* `ADMIN` sửa thông tin và `hubId` hợp lệ của nhân viên, *When* lưu thay đổi, *Then* hệ thống cập nhật hồ sơ và trạm mới thành công.
- **AC-02.03.02:** *Given* `HUB_MANAGER` cố sửa nhân viên trạm khác hoặc điều chuyển trạm, *When* gửi yêu cầu, *Then* hệ thống từ chối.

#### Test Cases (`US-02.03`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-02.03.01** | `AC-02.03.01`, `BR-02.03.01` | Cập nhật thông tin nhân sự và điều chuyển trạm thành công | `tests/application/staff_use_cases.test.ts`, `tests/presentation/actions.test.ts` |

---

## UC07: Khóa / Mở khóa tài khoản (Không xóa cứng)

### US-02.04: Vô hiệu hóa hoặc khôi phục tài khoản nhân viên
> **Với tư cách là** `ADMIN` hoặc `HUB_MANAGER`,  
> **Tôi muốn** khóa (`LOCKED`), tạm ngừng (`INACTIVE`) hoặc kích hoạt lại (`ACTIVE`) tài khoản nhân viên,  
> **Để** thu hồi quyền truy cập khi nhân viên nghỉ việc/vi phạm mà không làm mất lịch sử vận hành.

#### Business Rules (`US-02.04`)
- **BR-02.04.01 (Cấm xóa cứng nhân sự - Soft Status Only):** Hệ thống **không hỗ trợ xóa cứng (`DELETE`) bản ghi nhân viên** để bảo toàn toàn vẹn khóa ngoại và lịch sử kiểm vết (`order_status_logs`, `cod_settlements`). Chỉ chuyển trạng thái giữa `ACTIVE`, `INACTIVE`, `LOCKED`.
- **BR-02.04.02 (Chống tự khóa chính mình):** Không người dùng nào được phép tự thay đổi trạng thái tài khoản của chính `securityContext.userId`.
- **BR-02.04.03 (Phạm vi trạm & cấp bậc):** `HUB_MANAGER` chỉ khóa/mở khóa được `HUB_STAFF`/`SHIPPER` cùng trạm, không được khóa `ADMIN` hoặc `HUB_MANAGER` khác.

#### Acceptance Criteria (`US-02.04`)
- **AC-02.04.01:** *Given* `ADMIN` hoặc `HUB_MANAGER` thao tác trên nhân sự hợp lệ khác mình, *When* chuyển trạng thái sang `INACTIVE`/`LOCKED` rồi `ACTIVE`, *Then* trạng thái được lưu trong DB và tác động ngay tới quyền đăng nhập tại `UC01`.
- **AC-02.04.02:** *Given* người dùng cố khóa chính tài khoản đang đăng nhập của mình, *When* gửi yêu cầu, *Then* hệ thống từ chối.

#### Test Cases (`US-02.04`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-02.04.01** | `AC-02.04.01`, `BR-02.04.01` | Vô hiệu hóa (`INACTIVE`/`LOCKED`) và kích hoạt lại (`ACTIVE`) tài khoản nhân sự | `tests/application/staff_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |
| **TC-02.04.02** | `AC-02.04.02`, `BR-02.04.02` | Ngăn chặn người dùng tự khóa tài khoản của chính mình | `tests/application/staff_use_cases.test.ts` |

---

## UC08: Phân công khu vực / tuyến giao cho Shipper

### US-02.05: Gán tuyến địa bàn giao hàng cho Shipper cùng trạm
> **Với tư cách là** `ADMIN` hoặc `HUB_MANAGER`,  
> **Tôi muốn** gán Shipper phụ trách một tuyến giao hàng (`DeliveryZone`) thuộc trạm,  
> **Để** chuẩn bị dữ liệu địa bàn phục vụ điều phối đơn hàng.

#### Business Rules (`US-02.05`)
- **BR-02.05.01 (Đúng vai trò & trạng thái):** Nhân sự được gán bắt buộc phải có `role = SHIPPER` và đang `ACTIVE`.
- **BR-02.05.02 (Khớp trạm giữa Shipper, Tuyến và Người gán):** `shipper.hubId` phải trùng `deliveryZone.hubId`; nếu người thực hiện là `HUB_MANAGER` thì trạm này phải trùng `securityContext.hubId`.

#### Acceptance Criteria (`US-02.05`)
- **AC-02.05.01:** *Given* Shipper `ACTIVE` và Tuyến giao thuộc cùng một trạm, *When* thực hiện gán tuyến, *Then* bản ghi phân công `shipper_zones` được lưu thành công.
- **AC-02.05.02:** *Given* nhân sự không phải `SHIPPER`, đang bị khóa hoặc khác trạm với tuyến giao, *When* gán tuyến, *Then* hệ thống từ chối.

#### Test Cases (`US-02.05`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-02.05.01** | `AC-02.05.01`, `BR-02.05.02` | Phân công tuyến giao cho Shipper cùng trạm thành công và lưu DB | `tests/application/staff_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |
