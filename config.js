/*
 * ============================================================
 *  CHỈ CẦN SỬA FILE NÀY ĐỂ CÁ NHÂN HOÁ WEBSITE 💌
 * ============================================================
 *  - Giữ nguyên dấu ngoặc kép "..." và dấu phẩy ở cuối mỗi dòng.
 *  - Muốn xuống dòng trong lời nhắn: thêm một dòng mới vào mảng message.
 */
window.LOVE_CONFIG = {
  // Tên (hoặc biệt danh) của bạn gái, hiện ở giữa trái tim
  herName: "Em Yêu",

  // Người gửi, hiện ở cuối lời nhắn
  fromName: "Anh",

  // Dòng chữ trên màn hình mở đầu
  introText: "Anh có một món quà nhỏ dành cho em",
  introButton: "Chạm để mở 💌",

  // Lời nhắn, hiện ra từng chữ một (mỗi phần tử là một dòng)
  message: [
    "Gửi em,",
    "Cảm ơn em đã đến bên anh và làm mỗi ngày của anh trở nên dịu dàng hơn.",
    "Có em, những điều bình thường nhất cũng hoá thành kỷ niệm.",
    "Anh không giỏi nói lời hoa mỹ, nên anh làm trái tim này tặng em.",
    "Anh yêu em nhiều lắm ❤",
  ],

  // Ngày bắt đầu yêu nhau (định dạng NĂM-THÁNG-NGÀY). Để "" nếu không muốn hiện bộ đếm ngày.
  startDate: "2024-06-01",
  counterText: "Chúng mình đã bên nhau {days} ngày",

  // Nhạc nền:
  //   ""            → dùng bản nhạc hộp nhạc lãng mạn có sẵn (tự soạn, không bản quyền)
  //   "assets/x.mp3" → dùng bài hát riêng của bạn (bỏ file vào thư mục assets)
  //   "off"         → tắt nhạc
  music: "",

  // Meme vui hiện ngẫu nhiên trên màn hình (thêm/xoá/sửa thoải mái)
  memes: [
    { emoji: "🐱", text: "Em là của anh. Không đổi, không trả, không bảo hành." },
    { emoji: "😎", text: "Anh: tỏ ra ngầu.\nTim anh: 💓💓💓 200 nhịp/phút" },
    { emoji: "🤖", text: "Đang tải tình yêu... 99%... ơ, tràn bộ nhớ rồi 💥" },
    { emoji: "🐧", text: "Chim cánh cụt chọn một bạn đời suốt đời. Anh cũng vậy." },
    { emoji: "🍜", text: "Em quan trọng hơn cả gói mì lúc 2 giờ sáng." },
    { emoji: "🥔", text: "Anh chỉ là củ khoai tây... nhưng là củ khoai tây yêu em." },
    { emoji: "📶", text: "Em phát wifi à? Sao anh kết nối mạnh thế này." },
    { emoji: "🐶", text: "Mỗi lần em cười, anh ngơ như cún thấy xúc xích." },
    { emoji: "🧲", text: "Em là nam châm hay sao mà anh cứ bị hút về phía em?" },
  ],

  // Câu hỏi cuối thư: nút "Không" sẽ chạy trốn 😏
  question: "Em có yêu anh không?",
  yesText: "Có 💖",
  noText: "Không 😤",
  noDodges: ["Bấm nhầm rồi 😏", "Không được đâu 🙅", "Thử lại đi 🤭", "Nút này hỏng rồi 🛠️", "Chọn bên kia nha 👉", "Đừng mà 🥺"],
  yesReply: "Anh biết mà 🥰 Yêu em nhiều nhiều!",

  // Tiêu đề tab trình duyệt
  pageTitle: "Gửi em ❤",
};
