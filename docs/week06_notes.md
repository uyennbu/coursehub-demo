# Buổi 6 - Docker, Testing, CI

## Môi trường
- OS: Ubuntu 24.04.3 LTS (WSL2)
- Docker version: Docker 29.2.0, Docker Compose v5.0.2
- Python / Node version: Python 3.12.3 / Node v26.13.0

## Kết quả local
- `python -m pytest backend/tests -q`: PASS (2 passed - OpenAPI contract tests)
- `npm test`: PASS (8 passed, 0 failed - `frontend/tests/api.test.mjs`)
- `npm run build`: PASS (Vite build production `dist/` thành công)
- `docker compose up --build`: Đã build thành công 2 image (`coursehub-demo-backend`, `coursehub-demo-frontend`), frontend chạy ở `http://127.0.0.1:8081`, backend chạy ở `http://127.0.0.1:8001`

## Một luồng tích hợp đã kiểm tra
- Request: URL: http://127.0.0.1:8081/api/enrollments , Method: POST
- HTTP status: 201 Created
- SQL xác nhận: 
SELECT id, student_id, class_section_id, event_type, source, occurred_at
FROM enrollment_events
WHERE dataset = 'demo'
  AND student_id = '22000004'
ORDER BY id DESC
LIMIT 10;

## Debug / AI
- Lỗi 1: `npm test` báo `Could not find 'tests/api.test.mjs'`.
  - Bằng chứng: Output `npm test` thiếu file test và `compose.yaml` map nhầm port `80:80` thay vì `8080:80`.
  - Cách xử lý & xác minh: Bổ sung `frontend/tests/api.test.mjs` (AI gợi ý khung test, tự kiểm chứng lại bằng `npm test` pass 8/8 và `npm run build` pass).
- Lỗi 2: `Bind for 0.0.0.0:8080` và `0.0.0.0:8000` báo `port is already allocated`.
  - Bằng chứng: Log `docker compose up` báo cổng host đã có tiến trình khác chiếm dụng.
  - Cách xử lý & xác minh: Đổi port mapping trong `compose.yaml` sang `8081:80` (frontend) và `8001:8000` (backend), kiểm tra hợp lệ bằng `docker compose config --quiet`.
- Lỗi 3: Container `backend-1` báo `Network is unreachable` / `Connection refused` tới PostgreSQL cổng `5433`.
  - Bằng chứng: Log `backend-1` khi gọi `/health` báo lỗi `psycopg.OperationalError`; `host.docker.internal` trong WSL2 trỏ về `172.17.0.1` trong khi PostgreSQL chạy trên Windows host.
  - Cách xử lý & xác minh: Lấy IP Windows host qua `ip route show default` và cập nhật `DB_HOST` trong `backend/.env.docker` (file local, không commit).

## Pull Request / CI
- PR: https://github.com/uyennbu/coursehub-demo/pull/9
- Reviewer: không có
- CI run: Lỗi Run pytest backend/tests -q no modules named backend do khi chạy pytest backend/tests -q trực tiếp, thư mục gốc không nằm trong sys.path; thiếu các biến môi trường trong CI. Sau khi sửa các lỗi này thì CI đã pass và không lỗi nữa.