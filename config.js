// =====================================================================
//  SONGS FOR YOU — CONFIGURATION FILE
//  Chỉnh sửa nội dung trang web cho Công Chúa Disney tại đây!
// =====================================================================

window.GIFT_CONFIG = {
  // 1. Tên người nhận & người gửi (hiển thị phía trên tiêu đề)
  recipientName: "Công Chúa Disney",
  senderName: "xd",

  // Tiêu đề chính trên băng cassette & trang
  pageTitle: "Songs for you",
  tapToOpenText: "Tap to open",

  // 2. NỘI DUNG LÁ THƯ (LINER NOTE)
  // 👉 Bạn hãy soạn nội dung lá thư của bạn vào giữa cặp dấu ` ` bên dưới nhé!
  //    (Có thể xuống dòng thoải mái. Nếu để trống "", web sẽ hiện gợi ý để bạn điền sau.)
  linerNote: `Gửi tới vợ yêu của anhh, chúc em có một mùa giáng sinh thật vui vẻ và trọn vẹn. Hôm nay anh xin phép sến súa 1 tý hehehe, lại thăm 1 năm tụi mình lại được đón giáng sinh cùng với nhau, anh mong sẽ có thêm nhiều dịp nữa anh được ở bên cục zàng của anh. Anh yêu em nhiềuuuuu <3.`,

  // Chữ ký cuối lá thư (hiển thị bên dưới nội dung thư)
  linerSignature: "xd",

  // 3. DANH SÁCH BÀI HÁT (YouTube)
  // Đã điền sẵn 4 bài hát bạn chọn. Bạn có thể thêm/sửa thoải mái.
  songs: [
    {
      title: "Always",
      artist: "Daniel Caesar",
      youtubeId: "pKFd12id5oQ",
      duration: "3:45"
    },
    {
      title: "Last Christmas",
      artist: "Wham!",
      youtubeId: "E8gmARGvPlI",
      duration: "4:39"
    },
    {
      title: "Mrs Magic (Strings Version)",
      artist: "Strawberry Guy",
      youtubeId: "r22AG0WKV1M",
      duration: "3:12"
    },
    {
      title: "Those Eyes",
      artist: "New West",
      youtubeId: "GDND88fqt1o",
      duration: "3:40"
    }
  ],

  // 4. NGĂN KÉO BÊN TRÁI ("There's more here")
  drawer: {
    pillText: "There's more here",

    // Thẻ lời nhắn ngắn đầu ngăn kéo
    miniLetterTitle: "A letter for you",
    miniLetterQuote: "Một bản nhạc có thể làm sôi động lên không khí giáng sinh.",

    // Ghi âm giọng nói (tùy chọn)
    // Nếu bạn có file ghi âm, bỏ file vào thư mục assets/ và điền đường dẫn, ví dụ: "assets/voice-note.mp3"
    // Để trống "" nếu chưa dùng ghi âm.
    voiceNote: {
      enabled: false,
      title: "A note for you",
      subtitle: "Tap to listen",
      src: "", // ví dụ: "assets/voice-note.mp3"
      durationLabel: "0:00"
    },

    // 5. ẢNH KỶ NIỆM CỦA 2 NGƯỜI (hiển thị trong ngăn kéo bên trái)
    // 👉 Cách thêm ảnh:
    //    Bỏ ảnh của 2 bạn vào thư mục "assets/photos/" (ví dụ: photo1.jpg, photo2.jpg...)
    //    rồi cập nhật đường dẫn `src` và dòng chú thích `caption` bên dưới!
    couplePhotosTitle: "Our memories",
    couplePhotosSubtitle: "Moments I keep close",
    couplePhotos: [
      {
        src: "assets/photos/1798207021695_1774411847991781439_1594964723862297474_a2d127d2621ea4c16b15365cac2ef750.jpg",
        caption: "Love from our kid",
        date: "Memory 01"
      },
      {
        src: "assets/photos/1798206580333_1774411847991781439_1594964723862297474_5efc8c97882bb8acfa0b128ab348000b.jpg",
        caption: "Us, always",
        date: "Memory 02"
      },
      {
        src: "assets/photos/1798206580379_1774411847991781439_1594964723862297474_5e824e153088a37fde45106f933a2922.jpg",
        caption: "A moment worth keeping",
        date: "Memory 03"
      },
      {
        src: "assets/photos/1798207021733_1774411847991781439_1594964723862297474_c95f68437073e9fe2c60a272546d9296.jpg",
        caption: "This is me",
        date: "Memory 04"
      },
      {
        src: "assets/photos/1798207021759_1774411847991781439_1594964723862297474_7359b72f24bd70ccdea8968935b1745d.jpg",
        caption: "This is you",
        date: "Memory 05"
      },
      {
        src: "assets/photos/1798207504806_1774411847991781439_1594964723862297474_725c3006207cfc9f187f5ce34312b8c1.jpg",
        caption: "With my Disney Princess",
        date: "Memory 06"
      }
    ],

    // Thẻ bó hoa riêng
    bouquetTitle: "Your bouquet",
    bouquetSubtitle: "FROM XD"
  },

  // 6. THÔNG ĐIỆP KHI BẤM "FINISH MIXTAPE"
  closingModal: {
    eyebrow: "SIDE B COMPLETE",
    title: "Món quà giáng sinh nhỏ cho vợ yêu",
    message: "Mong em trải nghiệm xong sẽ thích nó, nhạc anh thấy hay nên anh bỏ vào cho vợ nghe hehe.",
    replayButton: "Xem lại",
    keepListeningButton: "Giữ để nghe nhạc"
  }
};
