# SPEC F07: QUẢN LÝ BƯU CỤC & TUYẾN GIAO (HUB & DELIVERY ZONE MANAGEMENT)
**Function ID:** `F07`  
**Phân kỳ:** Bổ sung Đa trạm (Multi-Hub Administration)  
**Phạm vi Use Case:** `UC24`, `UC25`, `UC26`, `UC27`, `UC28`  
**Tác nhân:** `ADMIN` (Quản lý Bưu cục & Chuyển trạm thao tác), `HUB_MANAGER` (Xem & tạo tuyến giao tại trạm mình)  
**Ánh xạ Code:**
- Use Cases: `src/application/use-cases/hubs/` (`get-hub-list`, `create-hub`, `update-hub`, `toggle-hub-status`, `manage-delivery-zones`)
- DTOs: `src/application/dtos/hub.dto.ts`
- Actions & UI: `src/presentation/actions/hub.actions.ts`, `src/app/(dashboard)/admin/hubs/page.tsx`, `src/presentation/components/layout/kiot-header.tsx`

---

## UC24: Xem danh sách & Chuyển Bưu cục thao tác

### US-07.01: Xem danh sách mạng lưới bưu cục và chuyển bưu cục thao tác cho Admin
> **Với tư cách là** `ADMIN` (hoặc nhân sự nội bộ cần lấy danh sách bưu cục hiển thị tên),  
> **Tôi muốn** xem toàn bộ danh sách bưu cục kèm lọc theo trạng thái/từ khóa và chọn bưu cục đang thao tác trên thanh điều hướng,  
> **Để** theo dõi và quản trị riêng từng bưu cục hoặc tổng hợp toàn quốc.

#### Business Rules (`US-07.01`)
- **BR-07.01.01 (Phân quyền xem & chuyển bưu cục):** Người dùng đã xác thực được phép lấy danh sách bưu cục đang `ACTIVE` phục vụ hiển thị; riêng quyền xem toàn bộ (kể cả `INACTIVE`) ở trang quản trị và quyền chuyển `admin_active_hub` trên thanh điều hướng chỉ dành cho `ADMIN`.
- **BR-07.01.02 (Cô lập trạm với nhân sự thường):** Cookie `admin_active_hub` chỉ có hiệu lực với vai trò `ADMIN`; `HUB_MANAGER`, `HUB_STAFF`, `SHIPPER` luôn bị khóa cứng về `session.hubId`.

#### Acceptance Criteria (`US-07.01`)
- **AC-07.01.01:** *Given* `ADMIN` đã đăng nhập, *When* truy vấn danh sách bưu cục hoặc lọc theo `status`/`search`, *Then* hệ thống trả về danh sách `HubItemDTO` đúng tiêu chí.
- **AC-07.01.02:** *Given* `ADMIN` chọn 1 bưu cục trên Header Switcher, *When* chuyển qua các màn hình Dashboard, Đơn hàng, Kho, Nhân sự, Sổ quỹ COD, *Then* dữ liệu hiển thị theo đúng bưu cục vừa chọn.

#### Test Cases (`US-07.01`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-07.01.01** | `AC-07.01.01`, `BR-07.01.01` | Trả về danh sách bưu cục có lọc theo `status` và từ khóa `search` | `tests/application/hub_use_cases.test.ts` |
| **TC-07.01.02** | `AC-07.01.02`, `BR-07.01.02` | Chặn người dùng chưa đăng nhập hoặc non-Admin khi gọi quản trị bưu cục | `tests/application/hub_use_cases.test.ts` |

---

## UC25: Tạo mới Bưu cục

### US-07.02: Admin khởi tạo bưu cục mới trong mạng lưới
> **Với tư cách là** `ADMIN`,  
> **Tôi muốn** tạo mới một bưu cục với mã trạm duy nhất, tên trạm và địa chỉ hành chính,  
> **Để** mở rộng mạng lưới và phân công nhân sự, đơn hàng cho bưu cục mới.

#### Business Rules (`US-07.02`)
- **BR-07.02.01 (Chỉ Admin):** Chỉ vai trò `ADMIN` được phép tạo mới bưu cục (`HUB_MANAGER`, `HUB_STAFF`, `SHIPPER` bị từ chối).
- **BR-07.02.02 (Mã bưu cục duy nhất & Chuẩn hóa):** `code` chỉ gồm chữ in hoa, số và dấu gạch ngang (`^[A-Z0-9-]+$`), tự động `trim().toUpperCase()`, không được trùng với bưu cục đã tồn tại.
- **BR-07.02.03 (Trạng thái khởi tạo):** Bưu cục mới tạo mặc định ở trạng thái `ACTIVE`.

#### Acceptance Criteria (`US-07.02`)
- **AC-07.02.01:** *Given* `ADMIN` hợp lệ, *When* nhập đủ `code`, `name`, `address`, `province`, `district` hợp lệ và chưa trùng `code`, *Then* bưu cục mới được lưu ở trạng thái `ACTIVE`.
- **AC-07.02.02:** *Given* `code` đã tồn tại hoặc người gọi không phải `ADMIN`, *When* gửi yêu cầu tạo bưu cục, *Then* hệ thống từ chối và báo lỗi rõ ràng.

#### Test Cases (`US-07.02`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-07.02.01** | `AC-07.02.01`, `BR-07.02.02`, `BR-07.02.03` | `ADMIN` tạo mới bưu cục thành công với mã chuẩn hóa viết hoa | `tests/application/hub_use_cases.test.ts` |
| **TC-07.02.02** | `AC-07.02.02`, `BR-07.02.01`, `BR-07.02.02` | Từ chối tạo bưu cục khi trùng `code` hoặc người gọi là `HUB_MANAGER` | `tests/application/hub_use_cases.test.ts` |

---

## UC26: Cập nhật thông tin Bưu cục

### US-07.03: Admin chỉnh sửa thông tin hành chính của bưu cục
> **Với tư cách là** `ADMIN`,  
> **Tôi muốn** cập nhật tên trạm, địa chỉ, tỉnh/quận/phường và hotline của một bưu cục,  
> **Để** dữ liệu trạm luôn chính xác khi thay đổi địa điểm hoặc thông tin liên hệ.

#### Business Rules (`US-07.03`)
- **BR-07.03.01 (Mã bưu cục bất biến):** Không cho phép thay đổi `code` của bưu cục sau khi đã tạo.
- **BR-07.03.02 (Chỉ Admin):** Chỉ `ADMIN` được quyền cập nhật thông tin bưu cục.

#### Acceptance Criteria (`US-07.03`)
- **AC-07.03.01:** *Given* `ADMIN` chọn bưu cục tồn tại, *When* cập nhật tên, địa chỉ, hotline hợp lệ, *Then* hệ thống lưu thay đổi và giữ nguyên `code`.

#### Test Cases (`US-07.03`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-07.03.01** | `AC-07.03.01`, `BR-07.03.01`, `BR-07.03.02` | `ADMIN` cập nhật thông tin bưu cục thành công mà giữ nguyên `code` | `tests/application/hub_use_cases.test.ts` |

---

## UC27: Tạm ngừng / Kích hoạt Bưu cục (Không xóa cứng)

### US-07.04: Đổi trạng thái hoạt động bưu cục an toàn
> **Với tư cách là** `ADMIN`,  
> **Tôi muốn** tạm ngừng (`INACTIVE`) hoặc kích hoạt lại (`ACTIVE`) một bưu cục,  
> **Để** đóng tạm thời điểm giao nhận bảo trì mà không làm mất lịch sử đơn hàng hay dữ liệu đối soát.

#### Business Rules (`US-07.04`)
- **BR-07.04.01 (Cấm xóa cứng Bưu cục):** Không hỗ trợ `DELETE` bưu cục khỏi CSDL; chỉ chuyển `ACTIVE` $\leftrightarrow$ `INACTIVE`.
- **BR-07.04.02 (Chặn tạm ngừng khi còn tồn đọng):** Không được phép chuyển sang `INACTIVE` nếu bưu cục đang có đơn hàng chưa kết thúc (`CREATED`, `AT_HUB`, `OUT_FOR_DELIVERY`, `FAILED_ATTEMPT`, `RETURN_PENDING`) hoặc đang có phiên COD ở trạng thái `PENDING`.
- **BR-07.04.03 (Chặn phát sinh mới tại trạm `INACTIVE`):** Bưu cục đang `INACTIVE` không được phép tiếp nhận tạo đơn hàng mới hoặc tạo/điều chuyển nhân sự mới.

#### Acceptance Criteria (`US-07.04`)
- **AC-07.04.01:** *Given* bưu cục không còn đơn hàng đang xử lý và không còn phiên COD `PENDING`, *When* `ADMIN` chuyển sang `INACTIVE` rồi kích hoạt lại `ACTIVE`, *Then* trạng thái được cập nhật thành công.
- **AC-07.04.02:** *Given* bưu cục vẫn còn đơn đang xử lý hoặc phiên COD `PENDING`, *When* `ADMIN` bấm tạm ngừng (`INACTIVE`), *Then* hệ thống từ chối và thông báo rõ số lượng tồn đọng.

#### Test Cases (`US-07.04`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-07.04.01** | `AC-07.04.01`, `BR-07.04.01` | Tạm ngừng (`INACTIVE`) và kích hoạt lại (`ACTIVE`) bưu cục sạch tồn đọng | `tests/application/hub_use_cases.test.ts` |
| **TC-07.04.02** | `AC-07.04.02`, `BR-07.04.02` | Chặn chuyển `INACTIVE` khi trạm còn đơn chưa kết thúc hoặc phiên COD `PENDING` | `tests/application/hub_use_cases.test.ts` |
| **TC-07.04.03** | `BR-07.04.03` | Chặn tạo nhân sự mới / tạo đơn mới vào bưu cục đang `INACTIVE` | `tests/application/hub_use_cases.test.ts` |

---

## UC28: Quản lý Tuyến giao hàng theo Bưu cục

### US-07.05: Xem danh sách và tạo mới tuyến giao hàng (`DeliveryZone`) cho từng bưu cục
> **Với tư cách là** `ADMIN` hoặc `HUB_MANAGER`,  
> **Tôi muốn** xem danh sách tuyến giao và tạo thêm tuyến mới thuộc bưu cục,  
> **Để** bất kỳ bưu cục mới tạo nào cũng có ngay tuyến địa bàn phục vụ phân công Shipper (`UC08`).

#### Business Rules (`US-07.05`)
- **BR-07.05.01 (Phân quyền & Hub Isolation):** `ADMIN` thao tác trên mọi bưu cục; `HUB_MANAGER` chỉ được xem và tạo tuyến thuộc chính `securityContext.hubId`; `HUB_STAFF` và `SHIPPER` bị từ chối.
- **BR-07.05.02 (Mã tuyến duy nhất & Trạm phải `ACTIVE`):** `code` tuyến giao không được trùng lặp trên toàn hệ thống và bưu cục sở hữu phải đang `ACTIVE`.

#### Acceptance Criteria (`US-07.05`)
- **AC-07.05.01:** *Given* `ADMIN` hoặc `HUB_MANAGER` hợp lệ, *When* tạo tuyến mới với `code`, `name`, `district` thuộc bưu cục đang `ACTIVE`, *Then* tuyến được lưu và hiển thị ngay trong danh sách tuyến của bưu cục đó (cũng như dropdown gán tuyến tại `/hub/staff`).
- **AC-07.05.02:** *Given* trùng `code` tuyến hoặc `HUB_MANAGER` cố tạo tuyến cho trạm khác, *When* gửi yêu cầu, *Then* hệ thống từ chối.

#### Test Cases (`US-07.05`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-07.05.01** | `AC-07.05.01`, `BR-07.05.01`, `BR-07.05.02` | Tạo mới và lấy danh sách tuyến giao thuộc bưu cục thành công | `tests/application/hub_use_cases.test.ts` |
| **TC-07.05.02** | `AC-07.05.02`, `BR-07.05.01` | Chặn `HUB_MANAGER` tạo tuyến cho trạm khác và chặn trùng `code` tuyến | `tests/application/hub_use_cases.test.ts` |
