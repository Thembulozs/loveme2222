# loveme2222 ❤

Website trái tim tặng người yêu: màn hình mở đầu hình phong thư, trái tim cầu vồng kết từ hàng nghìn hạt sáng đập theo nhịp, pháo hoa, tim và emoji bay, meme vui bật lên, lời nhắn hiện ra từng chữ, câu hỏi "Em có yêu anh không?" với nút "Không" biết chạy trốn, và nhạc hộp nhạc tự soạn. Chỉ dùng HTML/CSS/JS thuần, không cần cài gì.

## Cá nhân hoá (chỉ sửa 1 file)

Mở `config.js` và sửa:

| Mục | Ý nghĩa |
| --- | --- |
| `herName` | Tên/biệt danh hiện giữa trái tim |
| `fromName` | Tên người gửi, ký cuối thư |
| `introText`, `introButton` | Chữ ở màn hình mở đầu |
| `message` | Lời nhắn, mỗi dòng là một phần tử |
| `startDate` | Ngày bắt đầu yêu (`"YYYY-MM-DD"`), để `""` nếu không muốn hiện bộ đếm |
| `music` | `""` = nhạc hộp nhạc có sẵn, `"assets/bai-hat.mp3"` = bài riêng, `"off"` = tắt |
| `memes` | Danh sách meme `{ emoji, text }` |
| `question`, `yesText`, `noText`, `noDodges`, `yesReply` | Câu hỏi cuối thư và các câu trả lời |

## Xem thử trên máy

Mở thẳng file `index.html` bằng trình duyệt là chạy.

## Đăng lên GitHub Pages

1. Vào repo trên GitHub → **Settings** → **Pages**.
2. Mục **Source** chọn **Deploy from a branch**, branch `main`, thư mục `/ (root)` → **Save**.
3. Sau 1–2 phút, link sẽ là `https://<tên-github>.github.io/loveme2222/`.

> Lưu ý: GitHub Pages của tài khoản miễn phí yêu cầu repo **public**, nên ai có link cũng xem được.
