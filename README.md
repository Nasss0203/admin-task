# Taskmanly · Web quản trị (Vite + React)

Web dành cho quản trị viên Taskmanly: theo dõi số liệu, quản lý người dùng và workspace, gói và thanh toán, site công khai, template và marketplace, hàng đợi job, AI và bảo mật. Web chỉ gọi các API `admin/*` của backend; backend kiểm lại vai trò và quyền ở mọi request.

| Kho | Vai trò |
|---|---|
| [be-task-management](https://github.com/Nasss0203/be-task-management) | Backend NestJS, nguồn sự thật cho dữ liệu và quyền |
| [fe-task-management](https://github.com/Nasss0203/fe-task-management) | Web người dùng |
| **admin-task** (kho này) | Web quản trị |
| [ai-taskmanly](https://github.com/Nasss0203/ai-taskmanly) | Dịch vụ AI nội bộ |

**Bản đang chạy:** https://admin-task-gamma.vercel.app

## Mục lục

1. [Vị trí trong hệ thống](#1-vị-trí-trong-hệ-thống)
2. [Tài khoản và phân quyền](#2-tài-khoản-và-phân-quyền)
3. [Kiến trúc mã nguồn](#3-kiến-trúc-mã-nguồn)
4. [Các module](#4-các-module)
5. [Công nghệ](#5-công-nghệ)
6. [Chạy trên máy](#6-chạy-trên-máy)
7. [Kiểm thử](#7-kiểm-thử)
8. [CI/CD và triển khai](#8-cicd-và-triển-khai)

## 1. Vị trí trong hệ thống

```mermaid
flowchart LR
    A[Quản trị viên] --> V[SPA trên Vercel]
    V -- rewrite /api/* cùng origin --> CF[CloudFront] --> BE[Backend NestJS<br/>API admin/*]
    A -- Socket.IO --> CF
```

- Đây là SPA build bằng Vite. Trên Vercel, `vercel.json` rewrite `/api/*` sang backend qua CloudFront và trả `index.html` cho mọi đường dẫn khác, nên cookie refresh token là cookie cùng site.
- `src/shared/api/api-client.ts` gửi kèm cookie, tự làm mới access token và gộp các lượt làm mới đồng thời (`single-flight.ts`). Lỗi từ backend được chuẩn hoá trong `normalize-api-error.ts` rồi dịch theo ngôn ngữ đang chọn.
- `src/shared/realtime/` nhận sự kiện Socket.IO và làm mới đúng các query bị ảnh hưởng (`admin-change-keys.ts`); tab đang ẩn thì đợi tới khi người dùng quay lại mới làm mới.

Sơ đồ hạ tầng đầy đủ nằm ở [README của backend](https://github.com/Nasss0203/be-task-management#1-kiến-trúc-hệ-thống).

## 2. Tài khoản và phân quyền

- Quản trị viên đăng nhập bằng **tài khoản quản trị riêng** có dạng `<tên>@<ADMIN_ACCOUNT_DOMAIN>`, tách khỏi tài khoản người dùng.
- Chỉ quản trị viên cấp cao (`SUPER_ADMIN`) được mời quản trị viên mới. Người được mời mở link, vào trang `/activate-admin` để đặt mật khẩu.
- Vai trò hệ thống: `USER`, `SYSTEM_ADMIN`, `SUPER_ADMIN`. Mỗi màn hình và nút thao tác gắn với một quyền `admin.*` (khai báo trong `src/shared/permissions/admin-access.ts`), ví dụ `admin.users.status.update`, `admin.sites.moderate`, `admin.jobs.retry`. Giao diện ẩn những gì không có quyền; backend vẫn kiểm lại.
- `ProtectedAdminRoute` chặn mọi route khi chưa đăng nhập hoặc không có vai trò quản trị.

## 3. Kiến trúc mã nguồn

Tổ chức theo **module nghiệp vụ**, mỗi module tự chứa api, hook, giao diện và trang của mình.

```text
src/
├── app/
│   ├── router/          # khai báo route (lazy load từng trang), ProtectedAdminRoute
│   ├── layouts/         # AdminLayout: sidebar, header
│   ├── config/          # navigation.ts: menu theo quyền
│   ├── providers/, store/
├── modules/<tên>/
│   ├── api/             # hàm gọi REST admin/*
│   ├── hooks/           # hook TanStack Query
│   ├── components/      # giao diện riêng của module
│   ├── pages/           # trang gắn với route
│   ├── types/, schemas/, utils/
├── shared/              # api client, realtime, quyền, component và hook dùng chung
├── components/ui/       # shadcn/ui
└── i18n/                # Việt/Anh với use-intl, định dạng số và ngày
messages/                # vi.json, en.json
```

**Thứ tự phụ thuộc:** `app → modules → shared`. Các module dùng chung trạng thái đăng nhập từ `auth`; một số trang dùng lại component của `users`, `security` hoặc `dashboard`.

## 4. Các module

| Route | Module | Chức năng |
|---|---|---|
| `/` | `dashboard` | Số liệu tổng quan và biểu đồ xu hướng |
| `/users` | `users` | Danh sách người dùng, khoá và mở khoá, đổi vai trò, mời quản trị viên |
| `/workspaces`, `/workspaces/:id` | `workspaces` | Danh sách và chi tiết workspace, mức dùng theo gói |
| `/published-sites` | `published-sites` | Site đã xuất bản, xem chi tiết, tắt site vi phạm |
| `/templates` | `templates` | Template và danh mục template |
| `/marketplace` | `billing` | Doanh số và lượt mua template trên marketplace, tỉ lệ hoa hồng |
| `/billing` | `billing` | Gói, đăng ký, đơn thanh toán, doanh thu, sự kiện webhook Stripe |
| `/requests` | `billing` | Duyệt yêu cầu nâng giới hạn của workspace |
| `/ai` | `ai` | Tổng quan và lịch sử các lượt sinh nội dung bằng AI |
| `/notifications` | `notifications` | Tổng quan thông báo đã gửi trong hệ thống |
| `/jobs` | `jobs` | Hàng đợi job nền, chạy lại job lỗi |
| `/security`, `/security/users/:id` | `security` | Phiên đăng nhập và thu hồi phiên, lượt đăng nhập, lịch sử IP, nhật ký thao tác của quản trị viên |
| `/access-control` | `access-control` | Bảng vai trò và quyền quản trị |
| `/login`, `/activate-admin` | `auth` | Đăng nhập, kích hoạt tài khoản quản trị được mời |

Các module `content`, `teamspaces`, `search`, `support` và `feature-flags` chứa phần dùng lại trong các trang trên, không có route riêng.

## 5. Công nghệ

| Lĩnh vực | Thư viện |
|---|---|
| Nền tảng | Vite 8, React 19, TypeScript, React Compiler |
| Định tuyến | React Router (data router, lazy route) |
| Dữ liệu | TanStack Query, Axios |
| Giao diện | Tailwind CSS 4, shadcn/ui (Radix UI), lucide-react, Recharts |
| Realtime | socket.io-client |
| Đa ngôn ngữ | use-intl |

## 6. Chạy trên máy

**Cần có:** Node.js 22 và backend đang chạy (xem [README backend](https://github.com/Nasss0203/be-task-management#5-chạy-trên-máy)). Tài khoản quản trị đầu tiên tạo bằng `npm run seed:super-admin` ở backend.

```bash
npm install
cp .env.example .env.local   # rồi điền giá trị
npm run dev                  # http://localhost:5173
```

| Biến | Ý nghĩa |
|---|---|
| `VITE_API_BASE_URL` | Địa chỉ gốc của API |
| `VITE_REALTIME_URL` | Địa chỉ Socket.IO |
| `VITE_ADMIN_ACCOUNT_DOMAIN` | Đuôi email của tài khoản quản trị, trùng với `ADMIN_ACCOUNT_DOMAIN` ở backend |

Backend phải cho phép origin của web quản trị (`ADMIN_CLIENT_URL`).

## 7. Kiểm thử

```bash
npm test                 # Node test runner (tests/*.test.ts) rồi Vitest (tests/ui)
npm run test:coverage    # kèm độ phủ (lcov.info, coverage/)
npm run lint             # ESLint
npm run typecheck        # tsc -b
npm run test:e2e         # Playwright
```

- `tests/*.test.ts`: xác thực, giá gói, nhà cung cấp thanh toán, realtime và bản dịch Việt/Anh.
- `tests/ui/`: component và trang, dùng Vitest và Testing Library.
- `npm run test:e2e` (`e2e/run.mjs`) tự khởi động backend ở `../be-task-management` với database `taskmanly_e2e_test`, một Redis tạm trong Docker và web ở cổng 3200, rồi chạy `e2e/` (đăng nhập, điều hướng, realtime, an toàn, smoke). Cần Docker Desktop và PostgreSQL trên máy.

## 8. CI/CD và triển khai

Workflow `.github/workflows/ci.yml`:

| Job | Chạy khi | Việc làm |
|---|---|---|
| Lint, type check, test, build, smoke and audit | Push lên `main`, `feat/marketplace`, `develop`, tag `v*.*.*`; pull request vào `main`, `develop` | ESLint, `tsc`, unit test có độ phủ, build, smoke test bản build bằng Playwright Chromium, kiểm script tag, `npm audit` |
| SonarQube Cloud analysis | Sau job trên, bỏ qua khi chạy theo tag | Gửi độ phủ lên SonarQube Cloud |
| Deploy to Vercel | Tag `vX.Y.Z` trên `main`, sau khi CI xanh | Build và triển khai Production bằng Vercel CLI |

Vercel không tự triển khai theo nhánh (`"git": { "deploymentEnabled": false }`); chỉ tag phiên bản mới lên Production.

```bash
git tag vX.Y.Z origin/main
git push origin vX.Y.Z
```
