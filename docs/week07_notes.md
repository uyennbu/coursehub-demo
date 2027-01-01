# CourseHub Week 07 - Release Candidate

## Spec / Implementation
- Branch / PR / reviewer / commit: `week07-release-candidate` (PR / reviewer / commit hash: *(điền sau khi mở PR & review)*)
- Feature, AC1..AC6 (PASS/FAIL): Bộ lọc `GET /sections` (`available_only`, `course_code`) theo đặc tả [`docs/feature_spec_week07.md`](feature_spec_week07.md) — *(điền PASS/FAIL từng tiêu chí AC1..AC6 sau khi kiểm thử)*
- Diff quan trọng và cách tự kiểm chứng:
  - [`backend/app/section_filters.py`](../backend/app/section_filters.py) & [`backend/app/main.py`](../backend/app/main.py): thêm hàm lọc thuần Python `filter_sections` cho `GET /sections`, giữ nguyên `POST/DELETE` và row lock.
  - [`backend/app/demo_guard.py`](../backend/app/demo_guard.py): thêm middleware `demo_read_only_guard` (bật qua `DEMO_READ_ONLY=1` trả HTTP 403 cho thao tác ghi).
  - [`frontend/src/App.jsx`](../frontend/src/App.jsx): checkbox "Chỉ hiện lớp còn chỗ" nối trực tiếp tới query parameter `available_only=true` của API.
  - [`scripts/smoke_release.py`](../scripts/smoke_release.py): script smoke test read-only kiểm tra `/api/health` và `/api/sections?available_only=true`.

## Testing
- `python -m pytest backend/tests -q`: *(chạy và điền số test PASS, gồm `test_openapi_contract.py` + `test_section_filters.py`)*
- `npm test` / `npm run build` (trong `frontend/`): PASS — `npm test` (`8 passed, 0 failed`), `npm run build` (Vite build production thành công).
- Compose / smoke script (`docker compose up --build` & `python scripts/smoke_release.py --base-url http://127.0.0.1:8081`): *(điền PASS/FAIL và output thực tế)*
- Regression 201/204/404/409 và SQL (Luồng HTTP → Log → SQL → UI):
  - **UI & HTTP (DevTools Network)**: *(ví dụ: chọn SV `22000004`, bật checkbox thấy `GET /api/sections?available_only=true...` 200; đăng ký lớp thấy `POST /api/enrollments` 201; hủy thấy `DELETE ...` 204; SV không tồn tại 404; tranh suất cuối 409)*
  - **Log Backend (`docker compose logs backend`)**: *(dán 2–3 dòng log Uvicorn tương ứng)*
  - **SQL xác nhận (pgAdmin4)**: *(dán kết quả `SELECT` trên `v_section_summary`, `enrollments`, `enrollment_events`)*

## AI / Security
- 1 đề xuất AI đã sử dụng và test xác minh: Tạo [`scripts/smoke_release.py`](../scripts/smoke_release.py) và [`backend/app/demo_guard.py`](../backend/app/demo_guard.py) theo đặc tả; kiểm chứng bằng `python3 -m py_compile` và chạy kiểm thử thực tế.
- 1 đề xuất AI đã từ chối và vì sao: Không sửa các route `POST /enrollments`, `DELETE /enrollments` hay bỏ `FOR UPDATE` / đổi HTTP `409` thành `200`, và không hard-code dữ liệu mẫu trong React/API để bảo toàn nghiệp vụ.
- Demo có auth? read-only? dữ liệu có phải giả không?
  - **Auth**: Chưa có authentication/authorization (ô mã SV 8 chữ số chỉ là chọn dữ liệu demo).
  - **Read-only**: Mặc định `DEMO_READ_ONLY=0` khi học local; bật `DEMO_READ_ONLY=1` để chặn mọi method ghi bằng HTTP 403 nếu public demo.
  - **Dữ liệu**: Toàn bộ là dữ liệu giả lập (`22000001`–`22000004`, không chứa dữ liệu sinh viên thật).

## Release / Demo
- URL local: Frontend `http://127.0.0.1:8081` (Nginx proxy `/api/`), Backend `http://127.0.0.1:8001` (`/health`, `/docs`).
- Public URL (nếu có): Không triển khai public (hoặc điền URL nếu làm phần điểm cộng).
- Known issues / giới hạn / lệnh dựng lại:
  - PostgreSQL chạy trên host (kết nối qua IP WSL/host trong `backend/.env.docker` local, không commit secret).
  - Chưa có xác thực người dùng nên không được public nguyên trạng với dữ liệu thật.
  - Lệnh dựng lại: tạo `backend/.env.docker` từ `backend/.env.docker.example`, chạy `docker compose up --build`.
