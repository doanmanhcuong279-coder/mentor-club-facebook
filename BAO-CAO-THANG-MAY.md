# Agent báo cáo thị trường thang máy — mỗi sáng gửi vào Lark

> **Cách đang chạy: trên tài khoản Claude của chủ doanh nghiệp, không cần API key.**
> Mỗi sáng ~06:47 (giờ VN) một tác vụ theo lịch trong Claude đánh thức phiên *"Agent báo cáo thang máy hằng ngày"*.
> Phiên này tìm tin theo [prompts/bao-cao-thang-may.md](prompts/bao-cao-thang-may.md) rồi gửi báo cáo sang GitHub
> (workflow `nhan-bao-cao-thang-may`). GitHub kiểm tra, chống trùng, ghi bảng 14.6 và gửi thẻ vào nhóm Lark.
> - Chỉ cần Secret **`LARK_WEBHOOK_URL`** (bước 2 bên dưới). **Không cần** `ANTHROPIC_API_KEY`.
> - Đổi đối thủ, khu vực, lưu ý → sửa phần *Cấu hình* trong `prompts/bao-cao-thang-may.md` (không dùng các Variable `TM_*`).
> - Mỗi lần chạy dùng hạn mức gói Claude của anh/chị. Đổi giờ, tạm dừng → mục *Scheduled tasks* trong Claude.
>
> Cách cũ (GitHub tự gọi Claude API, cần API key, trả phí theo lượt) vẫn giữ trong workflow `bao-cao-thang-may` nhưng **đã tắt lịch**.
> Phần dưới mô tả cả hai; chỗ nào nói `ANTHROPIC_API_KEY` / `TM_*` là chỉ dành cho cách cũ.

Mỗi sáng lúc **~06:47** (giờ VN), agent quét Internet rồi:

1. ghi từng tin mới vào bảng **`14.6 Tin thị trường thang máy`** trong Lark Base;
2. gửi **một thẻ báo cáo** vào nhóm chat Lark của anh/chị.

| Nhóm tin | Agent tìm gì |
|---|---|
| 🎯 **Khách tiềm năng** | Người hỏi giá, xin tư vấn, tìm đơn vị lắp / thay / sửa / bảo trì thang máy; gói thầu thang máy; công trình đang xây |
| 🥊 **Đối thủ** | Bài đăng, khuyến mãi, bảng giá, sản phẩm mới, công trình bàn giao, phàn nàn của khách về các hãng / đại lý |
| 📰 **Tin ngành & quy định** | Sự cố, tai nạn; kiểm định, QCVN/TCVN, PCCC; chính sách; thị trường xây dựng – bất động sản |
| 💡 **Ý tưởng content** | Video / bài về thang máy đang nhiều tương tác, câu hỏi hay gặp, chủ đề đang lên + gợi ý góc làm nội dung |

Nguồn: Facebook, TikTok, YouTube, báo điện tử, diễn đàn, rao vặt, cổng đấu thầu.
Khu vực mặc định: **TP.HCM & miền Nam** (đã tính địa giới mới từ 01/07/2025 và cả tên cũ như Bình Dương, Vũng Tàu, Long An…).

> **Giới hạn cần biết.** Agent chỉ đọc được nội dung **công khai đã được công cụ tìm kiếm lập chỉ mục**.
> Nhóm Facebook kín, bài chỉ bạn bè xem, story, tin nhắn… thì không đọc được. Bài mới đăng có thể vài giờ đến vài ngày
> sau mới tìm thấy. Vì vậy hãy coi đây là **lưới quét rộng mỗi sáng**, không thay được việc tham gia trực tiếp các nhóm khách hàng.

---

## Cài đặt — khoảng 10 phút

**Tối thiểu chỉ cần 3 việc:** bật Actions (bước 0) + Secret `ANTHROPIC_API_KEY` (bước 1) + Secret `LARK_WEBHOOK_URL` (bước 2).
Như vậy là sáng nào nhóm Lark cũng nhận báo cáo. Muốn **thêm bảng 14.6** trong Lark Base thì nối Lark App
(`LARK_APP_ID`, `LARK_APP_SECRET`, `LARK_BASE_ID`, dùng chung với module Facebook, xem [TRIEN-KHAI.md](TRIEN-KHAI.md)).
Chưa nối thì agent vẫn chống trùng bằng bộ nhớ riêng giữ giữa các lần chạy.

### 0. Bật GitHub Actions cho repo (bắt buộc với repo fork)

Repo fork mặc định **tắt** Actions. Vào tab **Actions** của repo → bấm
**"I understand my workflows, go ahead and enable them"**. Chưa bật thì lịch hằng ngày không chạy.

### 1. API key Claude → Secret `ANTHROPIC_API_KEY`

1. Vào **console.anthropic.com** → **API Keys** → *Create Key*.
2. Nạp credit ở mục **Billing** (agent trả phí theo lượt dùng).
3. GitHub repo → **Settings → Secrets and variables → Actions → Secrets** → *New repository secret*
   → tên `ANTHROPIC_API_KEY`, dán key.

Nếu log báo lỗi về *web search* / *web fetch*: quản trị viên tổ chức vào Claude Console bật tính năng
web search và web fetch cho tổ chức.

### 2. Bot nhóm Lark → Secret `LARK_WEBHOOK_URL`

1. Mở nhóm chat Lark muốn nhận báo cáo → **Cài đặt nhóm → Bot → Thêm bot → Custom Bot**.
2. Đặt tên (vd *Báo cáo thang máy*) → copy **Webhook URL** (dạng `https://open.larksuite.com/open-apis/bot/v2/hook/...`).
3. Thêm Secret `LARK_WEBHOOK_URL` = URL vừa copy.
4. *(Khuyên dùng)* Trong cài đặt bot, bật **Signature verification** → copy chuỗi bí mật → Secret `LARK_WEBHOOK_SECRET`.

Chưa đặt `LARK_WEBHOOK_URL` thì agent vẫn chạy và ghi bảng, chỉ không gửi tin nhắn.

### 3. Tinh chỉnh (tuỳ chọn) → tab **Variables**

| Variable | Ví dụ | Tác dụng |
|---|---|---|
| `TM_DOI_THU` | `Mitsubishi, Otis, Schindler, Thang máy ABC` | Đối thủ cần theo dõi sát |
| `TM_THUONG_HIEU` | `Thang máy XYZ, fanpage Thang Máy XYZ Official` | Tên doanh nghiệp mình — agent bỏ qua bài của chính mình |
| `TM_GHI_CHU` | `Tập trung thang gia đình 300–450kg, nhà phố 4–6 tầng` | Lưu ý thêm cho agent |
| `TM_KHU_VUC` | `TP.HCM, Bình Dương, Đồng Nai` | Thay khu vực mặc định |
| `TM_LINK_BANG` | link mở bảng 14.6 copy từ trình duyệt | Thêm nút **Mở bảng 14.6** trên thẻ báo cáo |
| `TABLE_THANG_MAY` | `tblxxxx` | Chỉ đặt khi đổi tên bảng khác `14.6` |
| `TM_EFFORT` | `medium` | Giảm độ kỹ để rẻ hơn (mặc định `high`) |
| `TM_MAX_SEARCH` / `TM_MAX_FETCH` | `10` / `5` | Trần số lượt tìm / mở trang mỗi lần (mặc định 20 / 10) |

### 4. Chạy thử

1. Tab **Actions → bao-cao-thang-may → Run workflow**, ô *mode* gõ `--dry-run` → *Run*.
   Chờ 3–10 phút, mở lần chạy → tab **Summary** xem báo cáo. Lần này **không ghi Base, không gửi tin**.
2. Ưng ý thì *Run workflow* lần nữa với ô *mode* để trống → bảng 14.6 có dữ liệu, nhóm Lark nhận thẻ báo cáo.

Bảng **14.6 tự được tạo** ở lần chạy thật đầu tiên nếu đã nối Lark App (hoặc chạy action `init-tables`).

> **Repo công khai** (vd bản fork của repo công khai): ai cũng xem được log, tab Summary và Artifacts. Vì vậy trên repo công khai,
> agent **không in nội dung báo cáo** ra các chỗ đó (kể cả khi `--dry-run`), chỉ in số liệu tổng. Nội dung chỉ gửi vào nhóm Lark / bảng 14.6.
> Muốn xem trước bằng `--dry-run` thì chạy trên máy, hoặc dùng một repo riêng tư.

### 5. Lịch chạy

Tự chạy **mỗi ngày ~06:47 giờ VN** — dòng `cron: '47 23 * * *'` trong
[`.github/workflows/bao-cao-thang-may.yml`](.github/workflows/bao-cao-thang-may.yml). Cron tính theo **UTC = giờ VN − 7**;
ví dụ muốn 08:15 sáng thì sửa thành `'15 1 * * *'`.

- Lịch **chỉ chạy trên nhánh mặc định** (`main`) — phải merge vào `main` thì mới tự chạy.
- GitHub có thể chạy trễ 5–30 phút so với giờ hẹn.
- Repo public **không có hoạt động 60 ngày** thì GitHub tự tắt lịch → vào tab Actions bấm *Enable workflow* lại.

---

## Dùng bảng 14.6

| Cột | Ý nghĩa |
|---|---|
| Tiêu đề · Tóm tắt · Gợi ý hành động | Agent viết |
| Nhóm · Ưu tiên · Nguồn | Lọc / nhóm theo cột này để chia việc |
| Khu vực · Đối tượng | Nơi và ai (vd *chủ nhà phố Gò Vấp*, *Thang máy ABC*) |
| Link | Bài gốc — bấm vào để xem và liên hệ |
| Ngày đăng · Ngày báo cáo | Ngày bài gốc đăng (nếu biết) và ngày agent tìm thấy |
| Trạng thái | Agent ghi `Mới`; đội sale/marketing đổi sang `Đang xử lý` / `Đã xong` / `Bỏ qua` |

Gợi ý: tạo view *Khách tiềm năng – Mới – Ưu tiên Cao* cho đội sale, view *Ý tưởng content* cho đội marketing.

## Agent làm việc thế nào

1. **Nghiên cứu** — Claude (model `claude-opus-5-5`) tự đặt câu tìm kiếm, dùng `site:facebook.com`, `site:tiktok.com`…,
   mở trang khi cần xác minh, rồi viết báo cáo 4 nhóm.
2. **Chuẩn hoá** — đổi báo cáo thành dữ liệu có cấu trúc (JSON đúng schema) để ghi vào Lark.
3. **Kiểm tra** trước khi ghi:
   - **Chống link bịa:** mục nào có link không nằm trong kết quả tìm kiếm / trang đã mở thì **bị loại**.
   - **Chống trùng:** so với mọi link đã có trong bảng 14.6 (bỏ qua khác biệt `www.`/`m.`, `utm_…`, `fbclid`…).
     Danh sách tin 14 ngày gần nhất cũng được đưa cho Claude để nó không lặp lại.
   - **Không chép thông tin cá nhân** (số điện thoại, địa chỉ nhà) của khách là cá nhân — chỉ nhu cầu, khu vực và link.
4. Nếu model chính từ chối một yêu cầu, server tự chạy lại trên model dự phòng (`fallbacks: "default"`).
5. Chạy lỗi (hết credit, sai key…) → nhóm Lark nhận **thẻ đỏ** kèm lý do và nút *Xem log*.

Repo riêng tư: mỗi lần chạy còn lưu báo cáo gốc (`.md`) và dữ liệu (`.json`) ở mục **Artifacts** của lần chạy, giữ 30 ngày.

## Chi phí

Trả theo lượt dùng Claude API: token + **10 USD / 1.000 lượt tìm kiếm**. Một lần chạy với mặc định (tối đa 20 lượt tìm,
10 lượt mở trang) ước tính khoảng **1–3 USD**. Con số thật của từng ngày in ở cuối mỗi thẻ báo cáo và trong log —
xem 1 tuần đầu rồi chỉnh `TM_EFFORT` / `TM_MAX_SEARCH` cho vừa ngân sách.

## Chạy trên máy

```bash
npm install
export ANTHROPIC_API_KEY=sk-ant-...
export LARK_APP_ID=cli_xxx LARK_APP_SECRET=xxx LARK_BASE_ID=xxx
node scripts/bao-cao-thang-may.js --dry-run   # chỉ in báo cáo, không ghi Base / không gửi tin
node scripts/bao-cao-thang-may.js             # chạy thật
```

## Gặp lỗi

| Log báo | Cách xử lý |
|---|---|
| `Thiếu ANTHROPIC_API_KEY` / `API key sai` | Kiểm tra Secret `ANTHROPIC_API_KEY` |
| `vượt giới hạn (429)` / lỗi credit | Nạp thêm credit hoặc chờ vài phút rồi chạy lại |
| nhắc tới *web search* / *web fetch* | Bật web search và web fetch cho tổ chức trong Claude Console |
| `Chưa có chỗ nhận báo cáo` | Đặt Secret `LARK_WEBHOOK_URL` (hoặc nối Lark App để ghi bảng 14.6) |
| Không thấy lần chạy nào trong tab Actions | Chưa bật Actions cho repo fork — xem bước 0 |
| `Gửi tin Lark lỗi` | Kiểm tra `LARK_WEBHOOK_URL`; nếu bot bật chữ ký thì phải có đúng `LARK_WEBHOOK_SECRET` |
| `Bỏ N mục vì link không có trong kết quả tìm kiếm` | Bình thường — đó là bộ lọc chống link bịa đang làm việc |
| Ít tin hoặc `0 mục mới` | Ngày đó ít tin công khai mới; thử thêm `TM_GHI_CHU`, `TM_DOI_THU` cụ thể hơn |
