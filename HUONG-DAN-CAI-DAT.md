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

### Chạy nhanh trên macOS (đã cài xong bước 1 đến 5)

Những lần sau chỉ cần làm như sau. Mở Terminal tại thư mục gốc dự án.

**Bước 1. Bật MySQL** nếu chưa chạy (chạy lại cũng không sao):

```bash
brew services start mysql@8.4
```

**Bước 2. Chạy backend** ở Terminal thứ nhất:

```bash
cd backend
.venv/bin/uvicorn app.main:app --reload
```

Thấy dòng `Uvicorn running on http://127.0.0.1:8000` là được. Giữ nguyên cửa sổ này.

**Bước 3. Chạy frontend** ở Terminal thứ hai (nhấn `Cmd + T` để mở tab mới, rồi `cd` về thư mục gốc dự án):

```bash
cd frontend
npm run dev
```

Thấy dòng `Local: http://localhost:5173/` là được.

**Bước 4.** Mở http://localhost:5173 bằng trình duyệt rồi đăng nhập như ở bước 7.

**Dừng chương trình:** nhấn `Ctrl + C` ở từng Terminal. MySQL vẫn chạy nền; muốn tắt thì chạy `brew services stop mysql@8.4`.

Trước khi chạy, kiểm tra nhanh 3 điều sau:

- File `backend/.env` đã có `DATABASE_URL` đúng mật khẩu MySQL (bước 4).
- Database `recruitment` đã được nạp dữ liệu mẫu (bước 3).
- Thư mục `backend/.venv` và `frontend/node_modules` đã có.

## 7. Đăng nhập và kiểm thử theo vai trò

### Cách đăng nhập

1. Mở http://localhost:5173/dang-nhap, hoặc bấm **Đăng nhập** ở góc phải đầu trang.
2. Nhập email trong bảng dưới. **Mọi tài khoản mẫu có chung mật khẩu `Matkhau@123`**: chữ M viết hoa, có ký tự `@`, kết thúc bằng `123`.
3. Bấm **Đăng nhập**. Hệ thống tự chuyển tới trang chính của vai trò đó.
4. Muốn đổi sang vai trò khác thì bấm vào tên ở góc phải đầu trang, chọn **Đăng xuất**, rồi đăng nhập bằng tài khoản khác. Cách nhanh hơn để thử nhiều vai trò cùng lúc: mở thêm một cửa sổ ẩn danh (`Cmd + Shift + N` trên Chrome) và đăng nhập tài khoản thứ hai ở đó.

| Vai trò | Email | Mật khẩu | Sau khi đăng nhập vào | Dùng để thử |
|---|---|---|---|---|
| Quản trị viên | `admin@khopviec.vn` | `Matkhau@123` | `/admin` | Toàn bộ trang quản trị. Có sẵn 2 tin chờ duyệt và 1 nhà tuyển dụng chờ duyệt |
| Nhà tuyển dụng | `tuyendung01@khopviec.vn` | `Matkhau@123` | `/nha-tuyen-dung` | Công ty CP Công nghệ Sao Mai. Có tin đang hiển thị, hồ sơ ứng viên và 1 tin nháp |
| Nhà tuyển dụng | `tuyendung04@khopviec.vn`, `tuyendung05@khopviec.vn` | `Matkhau@123` | `/nha-tuyen-dung` | Có hồ sơ mới nộp, hợp để thử mời phỏng vấn, nhận hoặc từ chối |
| Nhà tuyển dụng | `tuyendung02@` đến `tuyendung13@khopviec.vn` | `Matkhau@123` | `/nha-tuyen-dung` | Các công ty mẫu khác, đã được duyệt |
| Nhà tuyển dụng chờ duyệt | `tuyendung14@khopviec.vn` | `Matkhau@123` | `/nha-tuyen-dung` | Thấy thông báo chờ duyệt, chưa đăng tin được |
| Ứng viên | `an.nguyen@khopviec.vn` | `Matkhau@123` | `/viec-phu-hop` | CV Frontend tốt, đã có 3 hồ sơ ứng tuyển |
| Ứng viên | `binh.tran@khopviec.vn` | `Matkhau@123` | `/viec-phu-hop` | CV Kế toán |
| Ứng viên | `chau.le@khopviec.vn` | `Matkhau@123` | `/viec-phu-hop` | CV viết chung chung, hợp để thử gợi ý sửa CV |

**Tạo tài khoản mới:** vào http://localhost:5173/dang-ky và chọn vai trò. Mật khẩu cần ít nhất 8 ký tự.

- **Ứng viên mới** dùng được ngay.
- **Nhà tuyển dụng mới** phải nhập tên công ty và phải chờ quản trị viên duyệt mới được đăng tin. Quản trị viên nhận thông báo ở chuông, rồi duyệt trong http://localhost:5173/admin/tai-khoan.
- **Không đăng ký được tài khoản quản trị viên.** Chỉ dùng `admin@khopviec.vn` có sẵn.

**Quên hoặc lỡ đổi mật khẩu tài khoản mẫu:** nạp lại dữ liệu mẫu như ở bước 8; mọi mật khẩu sẽ trở về `Matkhau@123`. Chỉ ứng viên có chỗ đổi mật khẩu trên giao diện, tại trang Tài khoản.

**Đăng nhập báo "Email hoặc mật khẩu không đúng":** kiểm tra chữ M viết hoa trong mật khẩu, và chắc chắn đã nạp `seed.sql`. Nếu báo "Tài khoản đã bị khóa", đăng nhập admin rồi mở khóa ở trang Tài khoản.

### Kiểm thử phía quản trị viên

Đăng nhập `admin@khopviec.vn` / `Matkhau@123`.

1. **Thống kê** (http://localhost:5173/admin): xem số người dùng, số tin, số hồ sơ và các biểu đồ.
2. **Duyệt tin** (http://localhost:5173/admin/tin):
   - Có sẵn 2 tin chờ duyệt: "Thực tập sinh Marketing" và "Senior .NET Developer".
   - Bấm **Duyệt tin** cho một tin.
   - Bấm **Từ chối** cho tin còn lại; hệ thống bắt buộc nhập lý do.
3. **Tài khoản** (http://localhost:5173/admin/tai-khoan):
   - Duyệt nhà tuyển dụng `tuyendung14`.
   - Thử **Khóa tài khoản** một ứng viên; hệ thống bắt buộc nhập lý do. Sau đó đăng nhập bằng ứng viên đó để thấy thông báo bị khóa.
   - Bấm **Mở khóa** để mở lại tài khoản vừa khóa.
4. **Ngành nghề** (http://localhost:5173/admin/nganh-nghe) và **Từ điển kỹ năng** (http://localhost:5173/admin/ky-nang): thêm, sửa, ẩn; thêm từ đồng nghĩa cho kỹ năng. Kỹ năng đang được dùng thì không xóa được, chỉ tắt được.
5. **Cấu hình so khớp** (http://localhost:5173/admin/cau-hinh):
   - Đổi trọng số 4 thành phần điểm; tổng phải bằng 100%, nếu không hệ thống sẽ báo lỗi.
   - Đổi xong, đăng nhập ứng viên để thấy điểm thay đổi.

### Kiểm thử phía nhà tuyển dụng

Đăng nhập `tuyendung01@khopviec.vn` / `Matkhau@123`.

1. **Tổng quan** (http://localhost:5173/nha-tuyen-dung): xem số tin, hồ sơ mới và lịch phỏng vấn.
2. **Đăng tin** (http://localhost:5173/nha-tuyen-dung/tin/tao-moi):
   - Điền thông tin và chọn kỹ năng yêu cầu, đánh dấu **bắt buộc** hoặc **ưu tiên**.
   - Bấm gửi duyệt; tin sẽ ở trạng thái **Chờ duyệt**.
   - Đăng nhập admin để duyệt tin, sau đó tin mới hiện ở trang Tìm việc.
3. **Ứng viên** (http://localhost:5173/nha-tuyen-dung/ung-vien):
   - Hồ sơ được **xếp hạng theo điểm phù hợp với CV** và đánh số 01, 02, 03…
   - Lọc theo tin, trạng thái hoặc điểm tối thiểu.
   - Bấm vào một hồ sơ để xem điểm 4 thành phần, kỹ năng đã có và còn thiếu.
   - Bấm **Xem CV**, **Mời phỏng vấn** (phải chọn ngày giờ), **Nhận ứng viên** hoặc **Từ chối**.
   - Lưu ghi chú nội bộ.
4. **Tính lại điểm**: sửa kỹ năng yêu cầu của một tin, rồi bấm **Tính lại điểm** ở trang Ứng viên của tin đó.
5. **Tài khoản chờ duyệt**: đăng nhập `tuyendung14@khopviec.vn` sẽ thấy thông báo chờ duyệt và không có nút đăng tin.

Muốn thấy danh sách xếp hạng có nhiều người, đăng nhập lần lượt `binh.tran` và `chau.le`, rồi cùng ứng tuyển vào tin "Frontend Developer (ReactJS)". Tin này của Công ty Sao Mai, đã có hồ sơ của `an.nguyen`. Sau đó quay lại trang Ứng viên của `tuyendung01`.

### Kiểm thử phía ứng viên

Đăng nhập `an.nguyen@khopviec.vn` / `Matkhau@123`.

1. **Top 10 việc phù hợp** (http://localhost:5173/viec-phu-hop):
   - Xem 10 việc xếp theo điểm.
   - Bấm một việc để thấy điểm thành phần và kỹ năng còn thiếu.
   - Đổi CV hoặc lọc theo địa điểm, mức lương.
2. **Chi tiết tin** (bấm một tin ở http://localhost:5173/viec-lam):
   - Khung "CV của bạn so với việc này" cho biết mức phù hợp.
   - Bấm **Ứng tuyển ngay**, chọn CV, viết thư giới thiệu rồi bấm **Nộp hồ sơ**.
3. **Đánh giá và sửa CV**: đăng nhập `chau.le@khopviec.vn`, vào http://localhost:5173/cv rồi bấm **Sửa và đánh giá**.
   - Chọn đánh giá theo vị trí "Chuyên viên Digital Marketing".
   - Bấm **Lưu và đánh giá CV** để xem điểm và gợi ý sửa.
   - Sửa xong thì bấm **Lưu và xuất PDF**.
4. **Hồ sơ đã nộp** (http://localhost:5173/ho-so-da-nop): theo dõi trạng thái hồ sơ và lịch phỏng vấn. Muốn rút hồ sơ thì bấm **Rút hồ sơ này**.
5. **Việc đã lưu**, **Tài khoản**: lưu việc, cập nhật hồ sơ cá nhân, đổi mật khẩu.

### Danh sách trang theo vai trò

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
