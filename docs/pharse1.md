# TÀI LIỆU ĐẶC TẢ DỰ ÁN
# EXPENSE SPLITTER – CHIA TIỀN NHÓM

**Phiên bản:** 1.0.0  
**Công nghệ:** HTML5, CSS3, JavaScript thuần  
**Nền tảng:** Web PC, Tablet, Mobile  
**Đối tượng phát triển:** Claude Code, ZCode, VS Code

---

# PHẦN I. CẤU TRÚC DỰ ÁN

```text
expense-splitter/
│
├── index.html
├── README.md
├── AGENTS.md
├── CHANGELOG.md
├── .gitignore
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── global.css
│   ├── layout.css
│   ├── components.css
│   ├── members.css
│   ├── expenses.css
│   ├── summary.css
│   ├── modal.css
│   └── responsive.css
│
├── js/
│   ├── main.js
│   ├── config.js
│   ├── state.js
│   ├── storage.js
│   ├── utils.js
│   ├── calculations.js
│   ├── validation.js
│   ├── render.js
│   │
│   ├── modules/
│   │   ├── members.js
│   │   ├── expenses.js
│   │   ├── summary.js
│   │   ├── settlement.js
│   │   └── export.js
│   │
│   └── components/
│       ├── modal.js
│       ├── toast.js
│       ├── dropdown.js
│       └── confirm.js
│
└── docs/
    ├── PROJECT.md
    ├── FEATURES.md
    ├── UI-UX.md
    ├── DATA-STRUCTURE.md
    ├── BUSINESS-LOGIC.md
    └── TESTING.md
```

# PHẦN II. TÀI LIỆU CHI TIẾT TỪNG FILE

## 1. Các file ở thư mục gốc

### index.html
**Nhiệm vụ:** Trang HTML chính của ứng dụng.

Nội dung:
- Header và tên ứng dụng.
- Thông tin nhóm.
- Khu vực quản lý thành viên.
- Khu vực nhập chi tiêu.
- Danh sách các khoản chi.
- Bảng tổng hợp tiền.
- Kết quả thanh toán.
- Các modal và thông báo.

Yêu cầu:
- Không viết CSS trực tiếp trong HTML.
- Không viết logic JavaScript trực tiếp trong HTML.
- Chỉ sử dụng HTML semantic.
- Tổ chức giao diện thành các khu vực rõ ràng.

### README.md
**Nhiệm vụ:** Giới thiệu dự án và hướng dẫn sử dụng.

Bao gồm:
- Mục đích dự án.
- Công nghệ.
- Cấu trúc thư mục.
- Hướng dẫn chạy.
- Các chức năng.
- Hướng dẫn phát triển.

### AGENTS.md
**Nhiệm vụ:** Đặt quy tắc làm việc cho AI Code.

AI phải tuân thủ:
1. Sử dụng HTML, CSS, JavaScript thuần.
2. Không tự ý chuyển đổi sang React, Vue hoặc Framework khác.
3. Không tự ý thay đổi cấu trúc dữ liệu.
4. Không xóa chức năng hiện tại khi chưa được yêu cầu.
5. Không tạo thêm file trùng chức năng.
6. Ưu tiên code dễ đọc, chia module.
7. Đảm bảo responsive PC và Mobile.
8. Kiểm tra lỗi JavaScript trước khi hoàn thành.
9. Không sử dụng dữ liệu giả thay cho dữ liệu thực của ứng dụng.
10. Khi sửa file, phải kiểm tra các module liên quan.

### CHANGELOG.md
**Nhiệm vụ:** Ghi lại lịch sử phát triển.

Theo dõi:
- Phiên bản.
- Ngày cập nhật.
- Tính năng mới.
- Lỗi đã sửa.
- Thay đổi giao diện.

### .gitignore
**Nhiệm vụ:** Loại trừ các file không cần đưa lên GitHub.

Ví dụ:
```gitignore
.DS_Store
Thumbs.db
.vscode/
.env
node_modules/
```

---

## 2. Thư mục CSS

### reset.css
Chuẩn hóa giao diện mặc định của trình duyệt:
- Margin.
- Padding.
- Box-sizing.
- Button.
- Input.
- Select.

### variables.css
Quản lý biến thiết kế toàn bộ ứng dụng.

Bao gồm:
- Màu chủ đạo.
- Màu nền.
- Màu chữ.
- Màu trạng thái.
- Font chữ.
- Border radius.
- Shadow.
- Khoảng cách.
- Chiều rộng nội dung.

### global.css
Thiết lập:
- Font chữ.
- Màu nền tổng thể.
- Kiểu chữ.
- Nút bấm.
- Input.
- Các thành phần cơ bản.

### layout.css
Quản lý bố cục:
- Header.
- Container.
- Grid.
- Sidebar.
- Main content.
- Các khu vực hiển thị.

### components.css
Các thành phần dùng chung:
- Button.
- Badge.
- Card.
- Input.
- Select.
- Dropdown.
- Tooltip.

### members.css
Giao diện quản lý thành viên:
- Danh sách thành viên.
- Thêm thành viên.
- Sửa tên.
- Xóa thành viên.
- Trạng thái thành viên.

### expenses.css
Giao diện chi tiêu:
- Form nhập khoản chi.
- Danh sách khoản chi.
- Người thanh toán.
- Người tham gia chia tiền.
- Chỉnh sửa và xóa khoản chi.

### summary.css
Giao diện thống kê:
- Tổng chi tiêu.
- Tổng tiền từng thành viên đã trả.
- Tổng tiền từng thành viên phải chịu.
- Số dư.
- Kết quả thanh toán.

### modal.css
Quản lý tất cả cửa sổ popup:
- Modal thêm thành viên.
- Modal sửa chi tiêu.
- Modal xác nhận xóa.
- Modal chi tiết khoản chi.

### responsive.css
Thiết lập giao diện:
- Desktop.
- Laptop.
- Tablet.
- Mobile.
- Điện thoại màn hình nhỏ.

---

## 3. Thư mục JavaScript

### main.js
**File khởi chạy ứng dụng.**

Nhiệm vụ:
- Khởi tạo ứng dụng.
- Nạp dữ liệu.
- Gắn sự kiện.
- Khởi tạo các module.
- Render giao diện ban đầu.

Không chứa toàn bộ logic của ứng dụng.

### config.js
Chứa cấu hình chung:
- Tên ứng dụng.
- Phiên bản.
- Định dạng tiền tệ VND.
- Cấu hình hiển thị.
- Các hằng số.

### state.js
Quản lý trạng thái dữ liệu hiện tại.

Ví dụ:
- Danh sách thành viên.
- Danh sách khoản chi.
- Thông tin nhóm.
- Bộ lọc.
- Trạng thái modal.

### storage.js
Quản lý lưu trữ LocalStorage.

Chức năng:
- Lưu dữ liệu.
- Đọc dữ liệu.
- Cập nhật dữ liệu.
- Xóa dữ liệu.
- Khôi phục dữ liệu.

### utils.js
Các hàm dùng chung:
- Định dạng tiền Việt Nam.
- Tạo ID.
- Định dạng ngày giờ.
- Kiểm tra dữ liệu.
- Sắp xếp danh sách.

### calculations.js
**File quan trọng nhất về mặt tính toán.**

Chịu trách nhiệm:
- Tính tổng chi tiêu.
- Tính tiền mỗi người.
- Tính số tiền mỗi thành viên đã trả.
- Tính số tiền mỗi thành viên phải chịu.
- Tính số dư.
- Tối ưu phương án thanh toán.

Không xử lý giao diện trong file này.

### validation.js
Kiểm tra dữ liệu:
- Tên thành viên không được để trống.
- Số tiền phải lớn hơn 0.
- Phải có người thanh toán.
- Phải chọn người tham gia chia.
- Không cho phép dữ liệu không hợp lệ.

### render.js
Chịu trách nhiệm hiển thị:
- Danh sách thành viên.
- Danh sách chi tiêu.
- Thống kê.
- Kết quả thanh toán.

---

## 4. Thư mục modules

### members.js
Quản lý thành viên:
- Thêm.
- Sửa.
- Xóa.
- Hiển thị danh sách.
- Kiểm tra thành viên đang được sử dụng trong khoản chi.

### expenses.js
Quản lý khoản chi:
- Thêm khoản chi.
- Sửa khoản chi.
- Xóa khoản chi.
- Chọn người trả tiền.
- Chọn người cùng chia.
- Xem chi tiết khoản chi.

### summary.js
Tổng hợp:
- Tổng số tiền nhóm đã chi.
- Tổng số khoản chi.
- Tổng tiền từng người đã thanh toán.
- Tổng tiền từng người phải chịu.
- Số tiền cần nhận hoặc cần trả.

### settlement.js
Xử lý việc thanh toán:
- Xác định người đang trả thiếu.
- Xác định người đang trả thừa.
- Đề xuất ai chuyển tiền cho ai.
- Tối ưu số giao dịch cần thực hiện.

### export.js
Xuất dữ liệu:
- Xuất Excel hoặc CSV.
- Xuất JSON để sao lưu.
- In bảng tổng kết.
- Tải báo cáo chi tiêu.

---

## 5. Thư mục components

### modal.js
Tạo và quản lý cửa sổ popup.

### toast.js
Thông báo:
- Thành công.
- Thất bại.
- Cảnh báo.
- Thông tin.

### dropdown.js
Quản lý các danh sách lựa chọn.

### confirm.js
Cửa sổ xác nhận:
- Xóa thành viên.
- Xóa khoản chi.
- Xóa toàn bộ dữ liệu.
- Khôi phục dữ liệu.

---

# PHẦN III. ĐẶC TẢ CHỨC NĂNG

## 1. Quản lý nhóm

- Tạo nhóm mới.
- Đặt tên nhóm.
- Chỉnh sửa tên nhóm.
- Lưu thông tin nhóm.
- Tạo nhiều nhóm chi tiêu độc lập nếu được triển khai ở phiên bản mở rộng.

## 2. Quản lý thành viên

Mỗi thành viên có:
- ID.
- Tên.
- Ngày tham gia.
- Trạng thái.

Chức năng:
- Thêm thành viên.
- Sửa tên.
- Xóa thành viên.
- Hiển thị danh sách.
- Chọn tất cả thành viên.
- Bỏ chọn tất cả.

Lưu ý: Không cho phép xóa thành viên đang có lịch sử giao dịch mà không xử lý các khoản chi liên quan.

## 3. Quản lý chi tiêu

Mỗi khoản chi bao gồm:

| Trường | Ý nghĩa |
|---|---|
| ID | Mã khoản chi |
| Name | Tên khoản chi |
| Amount | Số tiền |
| Payer | Người thanh toán |
| Participants | Người cùng chia |
| Date | Ngày chi |
| Note | Ghi chú |

Ví dụ:

- Ăn sáng: 150.000đ.
- Cà phê: 90.000đ.
- Ăn trưa: 450.000đ.
- Mua nước: 60.000đ.

Người nhập có thể chọn người thanh toán và những thành viên cùng chia khoản tiền đó.

## 4. Nguyên tắc chia tiền

Mặc định chia đều cho những người được chọn.

Ví dụ:

Nhóm có 3 người:
- Tùng.
- An.
- Bình.

Khoản chi 300.000đ.

Người trả: Tùng.

Người chia: Tùng, An, Bình.

Kết quả:
- Tùng chịu: 100.000đ.
- An chịu: 100.000đ.
- Bình chịu: 100.000đ.

Tùng đã thanh toán 300.000đ nên:
- An cần trả Tùng 100.000đ.
- Bình cần trả Tùng 100.000đ.

**Công thức:**

Tiền mỗi người chịu = Tổng tiền khoản chi / Số người tham gia.

Cần xử lý chính xác phần dư khi chia tiền không chia hết, đảm bảo tổng phần tiền phân bổ luôn bằng số tiền ban đầu.

## 5. Tổng hợp tài chính

Mỗi thành viên có ba chỉ số:

**Đã trả:** Tổng số tiền người đó đã thanh toán.

**Phải chịu:** Tổng số tiền người đó phải chịu theo các khoản chi.

**Số dư:**

Số dư = Đã trả - Phải chịu.

Quy ước:
- Số dư dương: Được nhận lại tiền.
- Số dư âm: Cần trả thêm tiền.
- Số dư bằng 0: Đã cân bằng.

## 6. Thanh toán giữa các thành viên

Ứng dụng tự động đưa ra phương án thanh toán.

Ví dụ:

| Thành viên | Số dư |
|---|---:|
| Tùng | +200.000đ |
| An | -100.000đ |
| Bình | -100.000đ |

Kết quả:
- An chuyển Tùng 100.000đ.
- Bình chuyển Tùng 100.000đ.

Mục tiêu là giảm số giao dịch nhưng vẫn đảm bảo mọi người cân bằng tài chính.

---

# PHẦN IV. CẤU TRÚC DỮ LIỆU

Dữ liệu được lưu trên LocalStorage ở phiên bản đầu tiên.

Ví dụ:

```javascript
{
  "group": {
    "id": "group_001",
    "name": "Nhóm đi ăn"
  },

  "members": [
    {
      "id": "member_001",
      "name": "Tùng"
    },
    {
      "id": "member_002",
      "name": "An"
    },
    {
      "id": "member_003",
      "name": "Bình"
    }
  ],

  "expenses": [
    {
      "id": "expense_001",
      "name": "Ăn trưa",
      "amount": 300000,
      "payerId": "member_001",
      "participantIds": [
        "member_001",
        "member_002",
        "member_003"
      ],
      "date": "2026-12-06",
      "note": ""
    }
  ]
}
```

Yêu cầu:
- ID không được trùng nhau.
- Không sử dụng tên thành viên làm khóa dữ liệu.
- Khi đổi tên thành viên, lịch sử giao dịch phải được giữ nguyên.
- Lưu dữ liệu sau mỗi lần thay đổi.
- Có cơ chế kiểm tra dữ liệu trước khi đọc từ LocalStorage.

---

# PHẦN V. ĐỊNH HƯỚNG UI/UX

## Phong cách giao diện

Tham khảo giao diện Expense Splitter trong hình người dùng cung cấp.

Định hướng:
- Minimalist.
- Modern.
- Premium.
- Clean UI.
- Không lạm dụng hiệu ứng.
- Không sử dụng quá nhiều màu sắc.
- Không có cảm giác giao diện do AI tạo tự động.

## Bố cục Desktop

1. Header: Tên nhóm và các thao tác.
2. Khu vực thành viên: Bên trái.
3. Khu vực nhập chi tiêu: Bên phải.
4. Danh sách chi tiêu: Phía dưới.
5. Tổng kết tài chính: Cuối trang.
6. Kết quả thanh toán: Khu vực riêng.

## Bố cục Mobile

- Chuyển các khu vực thành dạng một cột.
- Form nhập chi tiêu dễ thao tác bằng một tay.
- Các nút có kích thước phù hợp màn hình cảm ứng.
- Không xuất hiện cuộn ngang.
- Bảng thống kê chuyển sang dạng thẻ.
- Modal vừa với màn hình.

## Thành phần cần thiết kế kỹ

- Button.
- Input.
- Select.
- Modal.
- Dropdown.
- Checkbox thành viên.
- Card chi tiêu.
- Bảng tổng kết.
- Toast notification.
- Empty state.
- Loading state nếu có xử lý bất đồng bộ.

---

# PHẦN VI. QUY TRÌNH KIỂM THỬ

## Kiểm thử thành viên
- Thêm thành viên.
- Đổi tên.
- Xóa thành viên.
- Trùng tên.
- Tên để trống.

## Kiểm thử khoản chi
- Nhập khoản chi hợp lệ.
- Nhập số tiền bằng 0.
- Nhập số tiền âm.
- Chọn một người chia.
- Chọn nhiều người chia.
- Người trả không nằm trong danh sách chia.
- Sửa và xóa khoản chi.

## Kiểm thử tính toán
- Chia đều.
- Chia tiền có số dư lẻ.
- Một người thanh toán nhiều lần.
- Nhiều người thanh toán.
- Thành viên không tham gia một số khoản chi.
- Tất cả thành viên đều cân bằng.
- Kiểm tra tổng tiền đã trả bằng tổng tiền phải chịu.

## Kiểm thử lưu trữ
- Tải lại trang.
- Đóng và mở trình duyệt.
- Xóa dữ liệu.
- Sao lưu.
- Khôi phục dữ liệu.

## Kiểm thử giao diện
- Desktop.
- Tablet.
- Mobile.
- Chrome.
- Edge.
- Safari.

---

# PHẦN VII. NGUYÊN TẮC PHÁT TRIỂN

1. Xây dựng từng module độc lập.
2. Hoàn thành logic tính toán trước khi thiết kế thống kê.
3. Không để logic nghiệp vụ nằm trong file giao diện.
4. Không sử dụng nhiều thư viện nếu không cần thiết.
5. Không ghi đè dữ liệu khi chưa xác nhận.
6. Không tự ý thay đổi cấu trúc dữ liệu đã triển khai.
7. Luôn kiểm tra các chức năng cũ sau mỗi lần cập nhật.
8. Mỗi module phải có nhiệm vụ rõ ràng.
9. Dữ liệu tài chính phải được tính toán bằng số nguyên VND để tránh sai số số thực.
10. Ghi lại thay đổi trong CHANGELOG.md.

---

# PHẦN VIII. LỘ TRÌNH PHÁT TRIỂN

| Giai đoạn | Nội dung |
|---|---|
| 1 | Tạo cấu trúc dự án |
| 2 | Xây dựng giao diện cơ bản |
| 3 | Quản lý thành viên |
| 4 | Quản lý khoản chi |
| 5 | Xây dựng thuật toán chia tiền |
| 6 | Tổng hợp tài chính |
| 7 | Tính toán thanh toán |
| 8 | Lưu trữ LocalStorage |
| 9 | Xuất báo cáo |
| 10 | Responsive và kiểm thử |

**Nguyên tắc:** Chỉ chuyển sang giai đoạn tiếp theo khi giai đoạn hiện tại đã hoạt động ổn định.

---

# KẾT THÚC TÀI LIỆU

Đây là tài liệu nền tảng để AI Code xây dựng Expense Splitter theo kiến trúc module hóa.

Phiên bản đầu tiên ưu tiên tính chính xác của dữ liệu, trải nghiệm nhập liệu nhanh và khả năng chia tiền minh bạch.

Các tính năng nâng cao như nhiều nhóm độc lập, chia tiền theo tỷ lệ tùy chỉnh, chia theo món ăn, đồng bộ dữ liệu trực tuyến và quản lý lịch sử nhiều buổi sẽ được phát triển ở những phiên bản tiếp theo.