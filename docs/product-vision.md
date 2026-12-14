# Product Vision — DeliveryHub

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 1.0 |
| Ngày | 2026-12-14 |
| Dự án | Hệ thống Quản lý Delivery Hub — IT3180 |
| Phạm vi | Quản lý giao nhận đa bưu cục, vận hành đơn hàng và đối soát COD |

## Tuyên bố tầm nhìn

DeliveryHub giúp doanh nghiệp giao nhận vận hành một vòng đời giao hàng nhất
quán, có thể truy vết và phân quyền theo bưu cục — từ lúc tạo đơn, tiếp nhận,
điều phối, giao hàng đến hoàn trả — đồng thời cung cấp tra cứu an toàn cho khách
hàng và số liệu COD minh bạch cho đội vận hành.

## Mục đích sản phẩm

Quy trình giao nhận liên quan nhiều vai trò, bưu cục và lần chuyển giao trách
nhiệm. DeliveryHub tập trung thông tin đơn hàng, trạng thái, người xử lý, lịch
sử nghiệp vụ và COD vào một hệ thống vận hành. Nhờ đó, nhân viên biết bước xử
lý tiếp theo, quản lý theo dõi hoạt động theo phạm vi được phân quyền, còn khách
hàng tra cứu hành trình bằng mã vận đơn.

## Người dùng mục tiêu và giá trị

| Người dùng | Giá trị DeliveryHub cung cấp |
|---|---|
| Admin | Quản lý mạng lưới bưu cục, cấu hình tuyến và chuyển bưu cục đang thao tác |
| Quản lý bưu cục | Theo dõi đơn, nhân sự, tuyến giao, KPI và đối soát COD trong phạm vi trạm |
| Nhân viên bưu cục | Tạo và tra cứu đơn, tiếp nhận hàng, cập nhật nghiệp vụ và điều phối shipper |
| Shipper | Xem đơn được giao, cập nhật kết quả giao, bằng chứng POD và tiền COD thu được |
| Người gửi/người nhận | Tra cứu trạng thái vận đơn công khai với thông tin cá nhân được bảo vệ |

## Mục tiêu sản phẩm

1. **Quản lý vòng đời giao nhận:** thống nhất các bước tạo đơn, nhập trạm, phân
   công, giao thành công, giao thất bại và chuyển hoàn.
2. **Phân quyền đúng phạm vi:** giới hạn dữ liệu và thao tác theo vai trò, bưu
   cục và tuyến giao được phân công.
3. **Tăng hiệu quả tác nghiệp:** hỗ trợ tìm kiếm, lọc, phân trang, quét mã, tạo
   đơn theo lô và tính cước theo thông tin kiện hàng.
4. **Kiểm soát COD:** ghi nhận khoản thu theo đơn, bảo toàn lịch sử trạng thái
   và hỗ trợ quy trình đối soát tại bưu cục.
5. **Bảo vệ khách hàng:** cung cấp timeline vận chuyển công khai và che thông
   tin nhận hàng phù hợp với mục đích tra cứu.

## Phạm vi chức năng

| Feature | Năng lực sản phẩm |
|---|---|
| F01 — Xác thực & hồ sơ | Đăng nhập/đăng xuất, quản lý phiên, đổi mật khẩu và hồ sơ cá nhân |
| F02 — Nhân sự & phân tuyến | Quản lý tài khoản nhân sự, vai trò, phạm vi bưu cục và tuyến shipper |
| F03 — Đơn hàng | Tạo, tìm kiếm, xem, cập nhật, hủy và nhập đơn theo lô |
| F04 — Vận hành trạm | Quét nhập trạm, điều phối shipper, xác nhận giao/POD/COD, xử lý giao thất bại và hoàn trả |
| F05 — KPI & COD | Thống kê sản lượng/KPI và tạo, duyệt hoặc từ chối phiên đối soát COD |
| F06 — Tra cứu công khai | Tra cứu timeline vận đơn và bảo vệ dữ liệu cá nhân người nhận |
| F07 — Bưu cục & tuyến giao | Quản lý mạng lưới bưu cục, trạng thái bưu cục, tuyến giao và ngữ cảnh thao tác của Admin |

## Nguyên tắc sản phẩm

- **Trách nhiệm rõ ràng:** thao tác nghiệp vụ gắn với tác nhân và phạm vi được
  phân quyền.
- **Có thể truy vết:** thay đổi trạng thái quan trọng tạo lịch sử nghiệp vụ để
  phục vụ vận hành và đối soát.
- **Ưu tiên tác nghiệp:** thiết kế hỗ trợ tìm kiếm nhanh, bảng dữ liệu gọn,
  quét mã và phản hồi rõ ràng tại trạm.
- **Bảo vệ dữ liệu theo mục đích:** mỗi vai trò chỉ truy cập dữ liệu cần cho
  công việc; màn hình tra cứu công khai che PII.
- **Mô tả đúng năng lực:** trạng thái và thông tin thời gian chỉ thể hiện điều
  hệ thống thực sự ghi nhận.

## Chỉ số đánh giá thành công

Các chỉ số được đo trong pilot theo cùng khoảng thời gian và bộ dữ liệu; nhóm
dùng baseline pilot để thiết lập mục tiêu định lượng cho các giai đoạn tiếp
theo.

| Chỉ số | Cách đo |
|---|---|
| Độ đầy đủ lịch sử đơn | Số đơn có đủ các mốc trạng thái hợp lệ / tổng số đơn trong kỳ |
| Thời gian tạo đơn | Trung vị thời gian từ lúc bắt đầu nhập đến khi tạo đơn thành công |
| Mức khớp đối soát COD | Số giao dịch đối soát không chênh lệch / tổng giao dịch được đối soát |
| Bảo vệ PII khi tra cứu | Kết quả kiểm thử công khai xác nhận tên và số điện thoại được che theo quy tắc |
| Phân quyền theo vai trò/bưu cục | Số ca kiểm thử phân quyền và hub isolation đạt / tổng số ca tương ứng |

## Ranh giới sản phẩm

DeliveryHub tập trung vào quản lý vận hành giao nhận và đối soát COD theo các
đặc tả F01–F07. Các định hướng phát triển riêng, ngoài phạm vi của phiên bản
này, gồm tối ưu tuyến đường tự động, theo dõi GPS liên tục, tích hợp mặc định
với hãng vận chuyển/nền tảng thương mại điện tử bên ngoài và kế toán tổng hợp.
Tọa độ GPS gắn với bằng chứng giao hàng được xem là dữ liệu của lần giao, không
phải theo dõi trực tiếp đội xe.

## Lộ trình chức năng

- **Sprint 1 — Nền tảng và nghiệp vụ cốt lõi:** F01, F02 và F03.
- **Sprint 2 — Điều phối và vận hành trạm:** F04.
- **Sprint 3 — Tài chính, tra cứu và quản trị mạng lưới:** F05, F06 và F07.

## Cơ sở đặc tả

Các đặc tả F01–F07 là nguồn chuẩn cho Use Case, Business Rules, Acceptance
Criteria và Test Cases của sản phẩm.

- [Danh mục đặc tả](./specs/README.md)
- [F01 — Xác thực & hồ sơ](./specs/F01-auth-and-profile.md)
- [F02 — Nhân sự & phân tuyến](./specs/F02-staff-and-zone.md)
- [F03 — Quản lý đơn hàng](./specs/F03-order-management.md)
- [F04 — Vận hành trạm](./specs/F04-shipment-operations.md)
- [F05 — KPI & đối soát COD](./specs/F05-cod-and-reporting.md)
- [F06 — Tra cứu công khai](./specs/F06-public-tracking.md)
- [F07 — Bưu cục & tuyến giao](./specs/F07-hub-and-zone.md)
- [Ma trận truy vết](./specs/traceability-matrix.md)
