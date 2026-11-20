# Hướng dẫn cài đặt và chạy KhớpViệc

Hướng dẫn này cài dự án từ đầu trên **Windows** hoặc **macOS**. Xong các bước, bạn có website chạy tại http://localhost:5173 với dữ liệu mẫu.

Dự án gồm 3 phần chạy cùng lúc:

| Phần | Công nghệ | Địa chỉ |
|---|---|---|
| Database | MySQL 8 | `localhost:3306` |
| Backend | FastAPI (Python) | http://localhost:8000 |
| Frontend | React + Vite | http://localhost:5173 |

Trên Windows, mọi lệnh gõ trong **PowerShell**. Trên macOS, gõ trong **Terminal**.

## 1. Cài phần mềm cần có

| Phần mềm | Phiên bản | Ghi chú |
|---|---|---|
| Git | Bản mới bất kỳ | |
| Python | 3.11 trở lên, nên dùng 3.12 | |
| Node.js | 20.19 trở lên, hoặc 22.12 trở lên | |
| MySQL | 8.0 hoặc 8.4 | **Không dùng MariaDB hay MySQL của XAMPP**, vì database cần bộ tách từ `ngram` của MySQL 8 |

Máy cần trống vài GB và có mạng để tải thư viện AI ở bước 4.

### Windows

```powershell
winget install Git.Git
winget install Python.Python.3.12
winget install OpenJS.NodeJS.LTS
```

Cài MySQL:

1. Vào https://dev.mysql.com/downloads/mysql/, chọn bản **8.4 LTS**, tải **MSI Installer** cho Windows.
2. Chạy file cài, giữ cổng `3306`, đặt mật khẩu cho tài khoản `root` và ghi nhớ mật khẩu này.
3. Để MySQL tự chạy cùng Windows (tùy chọn mặc định).

Đóng PowerShell rồi mở lại để nhận các lệnh vừa cài.

### macOS

Nếu chưa có Homebrew, cài theo hướng dẫn tại https://brew.sh. Sau đó:

```bash
brew install git python@3.12 node mysql@8.4
brew services start mysql@8.4

# Thêm lệnh mysql vào PATH
echo "export PATH=\"$(brew --prefix mysql@8.4)/bin:\$PATH\"" >> ~/.zshrc
source ~/.zshrc

# Đặt mật khẩu cho root (MySQL mới cài qua Homebrew chưa có mật khẩu)
mysql -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY 'mat-khau-cua-ban';"
```

Dùng `mysql@8.4`, không dùng `mysql`, vì `brew install mysql` sẽ cài bản mới hơn MySQL 8.

## 2. Lấy mã nguồn

```bash
git clone https://github.com/daohuyhoang/recruitmentweb.git
cd recruitmentweb
```

Nếu được gửi file nén, giải nén rồi `cd` vào thư mục dự án. Các bước sau đều bắt đầu từ thư mục gốc này.

## 3. Tạo database và nạp dữ liệu mẫu

Mỗi lệnh sẽ hỏi mật khẩu `root` của MySQL.

**Windows.** Đổi `8.4` thành `8.0` nếu bạn cài bản 8.0:

```powershell
$mysql = "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe"
& $mysql -u root -p --default-character-set=utf8mb4 -e "source database/schema.sql"
& $mysql -u root -p --default-character-set=utf8mb4 recruitment -e "source database/seed.sql"
```

**macOS:**

```bash
mysql -u root -p --default-character-set=utf8mb4 -e "source database/schema.sql"
mysql -u root -p --default-character-set=utf8mb4 recruitment -e "source database/seed.sql"
```

Lệnh chạy xong mà không in gì là thành công. Database `recruitment` sẽ có 21 bảng và 18 tài khoản mẫu.

## 4. Cài backend

**Windows:**

```powershell
cd backend
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install --upgrade pip
.venv\Scripts\python -m pip install -r requirements-ml.txt -r requirements-dev.txt
Copy-Item .env.example .env
.venv\Scripts\python -c "import secrets; print(secrets.token_urlsafe(48))"
cd ..
```

**macOS:**

```bash
cd backend
python3.12 -m venv .venv
.venv/bin/python -m pip install --upgrade pip
.venv/bin/python -m pip install -r requirements-ml.txt -r requirements-dev.txt
cp .env.example .env
.venv/bin/python -c "import secrets; print(secrets.token_urlsafe(48))"
cd ..
```

Bước cài thư viện có thể mất 10 đến 20 phút vì phải tải thư viện AI.

Mở file `backend/.env` và sửa 2 dòng:

```ini
DATABASE_URL=mysql+pymysql://root:mat-khau-cua-ban@localhost:3306/recruitment?charset=utf8mb4
JWT_SECRET=chuoi-ngau-nhien-vua-in-ra-o-lenh-cuoi
```

Nếu mật khẩu MySQL có ký tự đặc biệt, phải đổi ký tự đó trong `DATABASE_URL`: `@` thành `%40`, `:` thành `%3A`, `/` thành `%2F`, `#` thành `%23`.

Chỉ ghi mật khẩu thật vào `.env`. File này không được đưa lên Git, còn `.env.example` thì có, nên đừng sửa mật khẩu trong `.env.example`.

### Cài bản nhẹ, không có thuật toán Sentence-BERT

Dùng cách này khi máy yếu, thiếu dung lượng, hoặc pip báo không tìm thấy `torch` (hay gặp trên Mac chip Intel):

1. Thay `requirements-ml.txt` bằng `requirements.txt` trong lệnh cài ở trên.
2. Đặt `SEMANTIC_ENABLED=false` trong `backend/.env`.

Website vẫn chạy, nhưng thuật toán 3 tắt và trọng số được chia lại cho các thành phần còn lại. Bản nộp đồ án nên dùng bản đầy đủ.

## 5. Cài frontend

**Windows:**

```powershell
cd frontend
npm.cmd ci
cd ..
```

**macOS:**

```bash
cd frontend
npm ci
cd ..
```

## 6. Chạy dự án

Mở **2 cửa sổ dòng lệnh** tại thư mục gốc dự án và giữ cả hai chạy trong lúc dùng. MySQL phải đang chạy.

| | Windows | macOS |
|---|---|---|
| Cửa sổ 1: backend | `cd backend; .venv\Scripts\uvicorn app.main:app --reload` | `cd backend && .venv/bin/uvicorn app.main:app --reload` |
| Cửa sổ 2: frontend | `cd frontend; npm.cmd run dev` | `cd frontend && npm run dev` |

Mở http://localhost:5173 để dùng website. Nhấn `Ctrl + C` trong từng cửa sổ để dừng.

Lần đầu tính điểm so khớp, backend tải model Sentence-BERT nên có thể mất vài phút. Các lần sau không phải tải lại.

## 7. Kiểm tra

Tất cả tài khoản mẫu có chung mật khẩu `Matkhau@123`.

| Vai trò | Email | Dùng để thử |
|---|---|---|
| Ứng viên | `an.nguyen@khopviec.vn` | Frontend, CV tốt, đã có 3 hồ sơ ứng tuyển |
| Ứng viên | `binh.tran@khopviec.vn` | Kế toán |
| Ứng viên | `chau.le@khopviec.vn` | CV viết chung chung, hợp để thử gợi ý sửa CV |
| Nhà tuyển dụng | `tuyendung01@khopviec.vn` | Công ty CP Công nghệ Sao Mai, có tin đang hiển thị và hồ sơ |
| Nhà tuyển dụng | `tuyendung04@khopviec.vn`, `tuyendung05@khopviec.vn` | Có hồ sơ mới nộp, hợp để thử mời phỏng vấn, nhận, từ chối |
| Nhà tuyển dụng chờ duyệt | `tuyendung14@khopviec.vn` | Thấy thông báo chờ duyệt, chưa đăng tin được |
| Quản trị viên | `admin@khopviec.vn` | Trang quản trị |

**Ứng viên** (đăng nhập xong vào thẳng trang Việc phù hợp):

| Trang | Đường dẫn |
|---|---|
| Trang chủ, tìm việc, chi tiết tin | http://localhost:5173/, http://localhost:5173/viec-lam |
| Top 10 việc phù hợp, kỹ năng còn thiếu | http://localhost:5173/viec-phu-hop |
| Quản lý, sửa và xuất CV | http://localhost:5173/cv |
| Hồ sơ đã nộp | http://localhost:5173/ho-so-da-nop |
| Việc đã lưu | http://localhost:5173/viec-da-luu |
| Tài khoản và hồ sơ cá nhân | http://localhost:5173/tai-khoan |

**Nhà tuyển dụng** (đăng nhập xong vào thẳng trang Tổng quan):

| Trang | Đường dẫn |
|---|---|
| Tổng quan: số tin, hồ sơ mới, lịch phỏng vấn | http://localhost:5173/nha-tuyen-dung |
| Danh sách tin: đóng, mở lại, xóa tin | http://localhost:5173/nha-tuyen-dung/tin |
| Đăng tin mới, chọn kỹ năng bắt buộc và ưu tiên | http://localhost:5173/nha-tuyen-dung/tin/tao-moi |
| Ứng viên xếp theo điểm phù hợp, xem CV, mời phỏng vấn, ghi chú | http://localhost:5173/nha-tuyen-dung/ung-vien |
| Hồ sơ công ty | http://localhost:5173/nha-tuyen-dung/cong-ty |

**Quản trị viên** (đăng nhập xong vào thẳng trang quản trị, có menu bên trái):

| Trang | Đường dẫn |
|---|---|
| Thống kê hệ thống | http://localhost:5173/admin |
| Duyệt hoặc từ chối tin tuyển dụng | http://localhost:5173/admin/tin |
| Duyệt nhà tuyển dụng, khóa và mở khóa tài khoản | http://localhost:5173/admin/tai-khoan |
| Ngành nghề, từ điển kỹ năng | http://localhost:5173/admin/nganh-nghe, http://localhost:5173/admin/ky-nang |
| Trọng số 3 thuật toán so khớp | http://localhost:5173/admin/cau-hinh |

Mọi vai trò đều có chuông thông báo trên đầu trang. Một luồng nên thử để thấy các phần nối với nhau: nhà tuyển dụng đăng tin, quản trị viên duyệt, ứng viên nộp hồ sơ, nhà tuyển dụng mời phỏng vấn, ứng viên nhận thông báo và thấy lịch phỏng vấn.

Toàn bộ API cũng xem và gọi thử được tại http://localhost:8000/docs.

Kiểm tra nhanh backend: mở http://localhost:8000/api/health. Chạy unit test:

| Windows | macOS |
|---|---|
| `cd backend; .venv\Scripts\python -m pytest` | `cd backend && .venv/bin/python -m pytest` |

## 8. Làm mới dữ liệu mẫu

Chạy lại 2 lệnh ở **bước 3**. Làm vậy khi muốn trở về dữ liệu ban đầu, hoặc khi danh sách việc làm trống vì hạn nộp mẫu đã qua (hạn nộp được tính từ ngày nạp dữ liệu).

Thao tác này **xóa toàn bộ dữ liệu** trong database `recruitment`.

## 9. Lỗi thường gặp

| Lỗi | Cách xử lý |
|---|---|
| Windows: `npm.ps1 cannot be loaded because running scripts is disabled` | Dùng `npm.cmd` thay cho `npm`, hoặc chạy `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` một lần |
| Windows: PowerShell báo lỗi ở dấu `<` khi nạp SQL | PowerShell không có toán tử này, dùng đúng lệnh `source` ở bước 3 |
| Windows: không tìm thấy `mysql.exe` | Kiểm tra số phiên bản trong thư mục `C:\Program Files\MySQL\` và sửa biến `$mysql` |
| macOS: `mysql: command not found` | Chạy lại lệnh thêm PATH ở bước 1, rồi mở Terminal mới |
| `Access denied for user 'root'` | Mật khẩu sai, hoặc mật khẩu có ký tự đặc biệt chưa được đổi như ở bước 4 |
| `Can't connect to MySQL server` | MySQL chưa chạy. Windows: mở `services.msc` và bật dịch vụ MySQL. macOS: `brew services start mysql@8.4` |
| Lỗi cú pháp ở `WITH PARSER ngram` khi nạp SQL | Máy đang dùng MariaDB hoặc XAMPP, cần cài MySQL 8 |
| `Address already in use`, cổng 8000 hoặc 5173 bị chiếm | Tắt chương trình đang dùng cổng đó, thường là một lần chạy trước chưa dừng |
| Website hiện lỗi kết nối, cửa sổ frontend báo `ECONNREFUSED` | Backend chưa chạy hoặc đã dừng vì lỗi, xem thông báo ở cửa sổ 1 |
| Đăng nhập báo sai mật khẩu với tài khoản mẫu | Chưa nạp `seed.sql`, hoặc `DATABASE_URL` trỏ sang database khác |
| Tiếng Việt hiện sai sau khi nạp dữ liệu | Thiếu `--default-character-set=utf8mb4` trong lệnh nạp, làm lại bước 3 |
