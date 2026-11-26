# SPEC F01: XÁC THỰC & HỒ SƠ CÁ NHÂN (AUTHENTICATION & PROFILE)
**Function ID:** `F01`  
**Phân kỳ:** Sprint 1  
**Phạm vi Use Case:** `UC01`, `UC02`, `UC03` (và Đăng xuất)  
**Tác nhân:** `ADMIN`, `HUB_MANAGER`, `HUB_STAFF`, `SHIPPER`  
**Ánh xạ Code:**
- Use Cases: `src/application/use-cases/auth/` (`login.use-case.ts`, `change-password.use-case.ts`, `update-profile.use-case.ts`)
- DTOs: `src/application/dtos/auth.dto.ts`
- Actions & UI: `src/presentation/actions/auth.actions.ts`, `src/app/(auth)/login/page.tsx`, `src/app/profile/page.tsx`

---

## UC01: Đăng nhập & Đăng xuất Hệ thống

### US-01.01: Đăng nhập theo vai trò và chống tấn công Brute-Force
> **Với tư cách là** Người dùng nội bộ (`ADMIN`, `HUB_MANAGER`, `HUB_STAFF`, `SHIPPER`),  
> **Tôi muốn** đăng nhập bằng tên đăng nhập hoặc email cùng mật khẩu,  
> **Để** được xác thực danh tính, cấp phiên làm việc an toàn (HTTP-Only JWT Cookie) và điều hướng vào không gian làm việc đúng quyền hạn.

#### Business Rules (`US-01.01`)
- **BR-01.01.01 (Định danh linh hoạt & Chuẩn hóa):** Người dùng có thể đăng nhập bằng `username` hoặc `email`; chuỗi nhập vào được `trim()` và đưa về chữ thường trước khi truy vấn.
- **BR-01.01.02 (Kiểm tra mật khẩu băm):** Mật khẩu phải được so khớp bằng thuật toán băm an toàn (`bcryptjs`) qua `IPasswordHasherService`, tuyệt đối không lưu hoặc so sánh mật khẩu dạng plain-text.
- **BR-01.01.03 (Chặn tài khoản không hoạt động):** Tài khoản ở trạng thái `LOCKED` hoặc `INACTIVE` không được phép đăng nhập dù nhập đúng mật khẩu.
- **BR-01.01.04 (Chống Brute-Force):** Nhập sai mật khẩu liên tiếp `5` lần (`MAX_LOGIN_FAILED_ATTEMPTS = 5`) sẽ tạm khóa đăng nhập tài khoản trong `15` phút. Đăng nhập thành công sẽ xóa bộ đếm sai.
- **BR-01.01.05 (Bảo mật phiên HTTP-Only):** JWT Token có thời hạn `1d` được lưu trong cookie `auth_token` (`httpOnly: true`, `sameSite: 'lax'`). Đăng xuất sẽ thu hồi token (`jti`) và xóa cookie.

#### Acceptance Criteria (`US-01.01`)
- **AC-01.01.01:** *Given* tài khoản `ACTIVE`, *When* nhập đúng `username` (hoặc `email`) và `password`, *Then* hệ thống trả về thông tin user, cấp JWT token, cập nhật `lastLoginAt` và chuyển hướng đúng Dashboard theo `role`.
- **AC-01.01.02:** *Given* nhập sai `password` dưới 5 lần, *When* bấm Đăng nhập, *Then* hệ thống từ chối với thông báo chung `"Tên đăng nhập hoặc mật khẩu không chính xác"` (không lộ user có tồn tại hay không).
- **AC-01.01.03:** *Given* tài khoản đang ở trạng thái `LOCKED` hoặc `INACTIVE`, *When* nhập đúng mật khẩu, *Then* hệ thống từ chối đăng nhập và thông báo rõ lý do tài khoản bị khóa/ngừng hoạt động.
- **AC-01.01.04:** *Given* nhập sai mật khẩu `5` lần liên tiếp cho cùng `identifier`, *When* thử đăng nhập lần thứ 5 hoặc tiếp theo trong thời gian khóa, *Then* hệ thống tạm khóa và trả về thời gian chờ `15` phút.
- **AC-01.01.05:** *Given* người dùng đã đăng nhập, *When* thực hiện Đăng xuất (`logoutAction`), *Then* cookie `auth_token` bị xóa và các hành động yêu cầu xác thực sau đó bị từ chối.

#### Test Cases (`US-01.01`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-01.01.01** | `AC-01.01.01`, `BR-01.01.01` | Đăng nhập thành công bằng `username` và mật khẩu hợp lệ | `tests/application/auth_use_cases.test.ts` |
| **TC-01.01.02** | `AC-01.01.01`, `BR-01.01.01` | Đăng nhập thành công bằng `email` và mật khẩu hợp lệ | `tests/application/auth_use_cases.test.ts` |
| **TC-01.01.03** | `AC-01.01.02`, `BR-01.01.02` | Từ chối đăng nhập khi sai mật khẩu | `tests/application/auth_use_cases.test.ts` |
| **TC-01.01.04** | `AC-01.01.03`, `BR-01.01.03` | Từ chối đăng nhập với tài khoản ở trạng thái `LOCKED` | `tests/application/auth_use_cases.test.ts` |
| **TC-01.01.05** | `AC-01.01.04`, `BR-01.01.04` | Tạm khóa đăng nhập sau 5 lần nhập sai liên tiếp (Brute-Force Defense) | `tests/application/auth_use_cases.test.ts`, `tests/infrastructure/security_and_config.test.ts` |
| **TC-01.01.06** | `AC-01.01.05`, `BR-01.01.05` | Vòng đời Action: `loginAction` -> `getCurrentUserAction` -> `logoutAction` và thu hồi token `jti` | `tests/presentation/actions.test.ts`, `tests/infrastructure/security_and_config.test.ts` |

---

## UC02: Đổi mật khẩu cá nhân

### US-01.02: Người dùng tự đổi mật khẩu an toàn
> **Với tư cách là** Người dùng đã đăng nhập,  
> **Tôi muốn** đổi mật khẩu của chính tài khoản mình,  
> **Để** bảo vệ tài khoản khi nghi ngờ lộ thông tin hoặc theo chính sách định kỳ.

#### Business Rules (`US-01.02`)
- **BR-01.02.01 (Fail-Closed & Anti-IDOR):** Bắt buộc có `SecurityContext` hợp lệ; chỉ được đổi mật khẩu cho `securityContext.userId`, không nhận `userId` từ phía client.
- **BR-01.02.02 (Xác thực mật khẩu cũ & Không trùng lại):** Phải khớp `currentPassword`; `newPassword` phải đạt tối thiểu `8` ký tự, khớp `confirmPassword` và không được trùng mật khẩu cũ.

#### Acceptance Criteria (`US-01.02`)
- **AC-01.02.01:** *Given* đã đăng nhập hợp lệ, *When* nhập đúng `currentPassword`, `newPassword` khác mật khẩu cũ và khớp `confirmPassword`, *Then* hệ thống băm và lưu mật khẩu mới.
- **AC-01.02.02:** *Given* nhập sai `currentPassword` hoặc `confirmPassword` không khớp hoặc trùng mật khẩu cũ, *When* gửi yêu cầu đổi mật khẩu, *Then* hệ thống từ chối và trả lỗi trường tương ứng.
- **AC-01.02.03:** *Given* thiếu `SecurityContext` (chưa đăng nhập), *When* gọi Use Case đổi mật khẩu, *Then* hệ thống chặn ngay ở bước kiểm tra đầu tiên (Fail-Closed).

#### Test Cases (`US-01.02`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-01.02.01** | `AC-01.02.01`, `BR-01.02.02` | Đổi mật khẩu thành công khi mật khẩu hiện tại đúng và mật khẩu mới hợp lệ | `tests/application/auth_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |
| **TC-01.02.02** | `AC-01.02.02`, `BR-01.02.02` | Từ chối đổi mật khẩu khi mật khẩu hiện tại sai hoặc xác nhận không khớp | `tests/application/auth_use_cases.test.ts`, `tests/application/dtos_validation.test.ts` |
| **TC-01.02.03** | `AC-01.02.03`, `BR-01.02.01` | Chặn đổi mật khẩu khi thiếu `securityContext` (Fail-Closed) | `tests/application/auth_use_cases.test.ts` |

---

## UC03: Xem & Cập nhật thông tin cá nhân

### US-01.03: Quản lý hồ sơ cá nhân chống IDOR
> **Với tư cách là** Người dùng đã đăng nhập,  
> **Tôi muốn** xem và cập nhật họ tên, số điện thoại của bản thân,  
> **Để** duy trì thông tin liên lạc chính xác trong hệ thống mà không ảnh hưởng đến tài khoản người khác.

#### Business Rules (`US-01.03`)
- **BR-01.03.01 (Anti-IDOR):** Khi xem hồ sơ (`GetProfileUseCase`), người dùng thường chỉ được xem hồ sơ của chính mình; chỉ `ADMIN` mới được truyền `userId` để xem hồ sơ người khác. Khi cập nhật (`UpdateProfileUseCase`), chỉ cho phép sửa `securityContext.userId`.
- **BR-01.03.02 (Định dạng & Tính duy nhất SĐT):** Số điện thoại phải hợp lệ chuẩn di động Việt Nam 10 chữ số (`03|05|07|08|09...`) và không được trùng với tài khoản khác.
- **BR-01.03.03 (Chống sửa quyền):** Người dùng không thể tự thay đổi `role`, `hubId` hay `status` qua màn hình hồ sơ cá nhân.

#### Acceptance Criteria (`US-01.03`)
- **AC-01.03.01:** *Given* đã đăng nhập, *When* cập nhật `fullName` và `phone` hợp lệ chưa trùng ai, *Then* hệ thống lưu thông tin mới vào CSDL.
- **AC-01.03.02:** *Given* nhập SĐT đã thuộc về tài khoản khác, *When* lưu hồ sơ, *Then* hệ thống từ chối và báo lỗi trùng số điện thoại.
- **AC-01.03.03:** *Given* tài khoản không phải `ADMIN`, *When* yêu cầu xem hồ sơ của `userId` khác hoặc gọi khi chưa đăng nhập, *Then* hệ thống từ chối (Anti-IDOR / Fail-Closed).

#### Test Cases (`US-01.03`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-01.03.01** | `AC-01.03.01`, `BR-01.03.02` | Cập nhật `fullName` và `phone` hợp lệ thành công | `tests/application/auth_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |
| **TC-01.03.02** | `AC-01.03.02`, `BR-01.03.02` | Từ chối cập nhật nếu số điện thoại mới đã thuộc về người dùng khác | `tests/application/auth_use_cases.test.ts` |
| **TC-01.03.03** | `AC-01.03.03`, `BR-01.03.01` | Chặn truy cập cập nhật khi thiếu `securityContext` và chặn non-Admin xem profile người khác (Anti-IDOR) | `tests/application/auth_use_cases.test.ts` |
| **TC-01.03.04** | `AC-01.03.03`, `BR-01.03.01` | Cho phép `ADMIN` xem hồ sơ của nhân sự khác | `tests/application/auth_use_cases.test.ts` |
