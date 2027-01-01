# Đặc tả tính năng Buổi 7: Bộ lọc `GET /sections` (Specification)

## 1. Yêu cầu nghiệp vụ

Người dùng muốn chọn **"Chỉ hiện lớp còn chỗ"** trên giao diện CourseHub. Về phía API, lớp còn chỗ là lớp có `remaining > 0` trong kết quả hiện tại của `GET /sections`.

Mở rộng endpoint `GET /sections` với hai query parameter tùy chọn (`available_only` và `course_code`). Khi không truyền tham số, API phải giữ nguyên hành vi cũ (dữ liệu, thứ tự và tên các trường trả về) để Frontend và các bài kiểm thử của Buổi 5–6 tiếp tục chạy bình thường.

### Bảng Request / Kết quả mong đợi

| Request | Mong đợi |
| :--- | :--- |
| `GET /sections` | Danh sách và thứ tự như trước khi sửa; trả HTTP `200`. |
| `GET /sections?available_only=true` | Chỉ trả các dòng có `remaining > 0`; HTTP `200`, có thể trả `[]`. |
| `GET /sections?course_code=INT2204` | Chỉ trả các lớp của học phần `INT2204`; chấp nhận chữ thường và khoảng trắng ở đầu/cuối (ví dụ `" int2204 "`). |
| `GET /sections?course_code=INT2204&available_only=true` | Cả hai điều kiện cùng thỏa; giữ nguyên tên trường trả về. |
| `GET /sections?course_code=INT9999` | Không có lớp phù hợp: trả HTTP `200` và `[]`, không tự đổi thành `404`. |

---

## 2. Acceptance Criteria (Tiêu chí nghiệm thu)

- **AC1 – Không tham số**: Kết quả cũ và thứ tự hiển thị phải được giữ nguyên.
- **AC2 – `available_only=true`**: Không còn lớp nào có `remaining = 0` hoặc âm.
- **AC3 – `course_code`**: Lọc đúng theo mã học phần, không phân biệt chữ hoa/thường, loại bỏ khoảng trắng ở đầu/cuối.
- **AC4 – Kết quả rỗng**: Trả về `[]` với HTTP `200`; không biến thành lỗi không tìm thấy (`404`).
- **AC5 – Bảo toàn hệ thống hiện có**: Không thay đổi bảng, view, dữ liệu CSDL, `POST /enrollments`, `DELETE /enrollments` hay xử lý xung đột HTTP `409`.
- **AC6 – Kết nối Frontend**: Khi bấm checkbox trên React, trình duyệt gửi request có query parameter lên server và nhận dữ liệu mới từ API, không chỉ lọc mảng state tại client.

---

## 3. Ví dụ Input → Expected Output (cho Unit Test)

Giả sử dữ liệu đầu vào gồm 3 lớp:
- `WEB-01` (`course_code="INT2204"`, `remaining=0`)
- `WEB-02` (`course_code="INT2204"`, `remaining=2`)
- `DM-01` (`course_code="INT2205"`, `remaining=1`)

Các trường hợp kiểm thử:
1. Không có query parameter → `["WEB-01", "WEB-02", "DM-01"]`
2. `available_only=True` → `["WEB-02", "DM-01"]`
3. `course_code=" int2204 "` → `["WEB-01", "WEB-02"]`
4. `course_code="INT2204"`, `available_only=True` → `["WEB-02"]`
5. `course_code="INT9999"` → `[]`
