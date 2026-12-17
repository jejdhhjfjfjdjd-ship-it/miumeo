// lib/seed.js — dữ liệu khởi tạo: công thức 9→12 (Toán/Văn/Anh) + mục "Lấy gốc".
// Dùng làm seed chuẩn; admin có thể sửa/thêm/xoá sau.

export const SUBJECTS = [
  { id: "toan", name: "Toán", icon: "📐" },
  { id: "van", name: "Ngữ văn", icon: "📖" },
  { id: "anh", name: "Tiếng Anh", icon: "🔤" },
];

export const GRADES = [9, 10, 11, 12];

function f(grade, subject, topic, title, latex, note) {
  return { grade, subject, topic, title, latex, note: note || "" };
}

export const SEED_FORMULAS = [
  // ================= TOÁN 9 =================
  f(9, "toan", "Căn bậc hai", "Hằng đẳng thức √A²", "\\sqrt{A^2}=|A|", "Điều kiện A xác định"),
  f(9, "toan", "Căn bậc hai", "Khử căn ở mẫu", "\\frac{A}{\\sqrt{B}}=\\frac{A\\sqrt{B}}{B}", ""),
  f(9, "toan", "Căn bậc hai", "Trục căn thức", "\\frac{1}{\\sqrt{a}+\\sqrt{b}}=\\frac{\\sqrt{a}-\\sqrt{b}}{a-b}", ""),
  f(9, "toan", "Hàm số bậc nhất", "Hệ số góc", "y=ax+b,\\ a\\neq 0", "a>0 đồng biến, a<0 nghịch biến"),
  f(9, "toan", "Hàm số bậc nhất", "Điều kiện song song", "d_1\\parallel d_2\\Leftrightarrow a=a',\\ b\\neq b'", ""),
  f(9, "toan", "Hàm số bậc nhất", "Điều kiện vuông góc", "d_1\\perp d_2\\Leftrightarrow a\\cdot a'=-1", ""),
  f(9, "toan", "Hệ phương trình", "Định thức Cramer", "D=ad-bc,\\ x=\\frac{D_x}{D},\\ y=\\frac{D_y}{D}", ""),
  f(9, "toan", "Phương trình bậc hai", "Công thức nghiệm", "x=\\frac{-b\\pm\\sqrt{\\Delta}}{2a},\\ \\Delta=b^2-4ac", ""),
  f(9, "toan", "Phương trình bậc hai", "Hệ thức Vi-ét", "x_1+x_2=\\frac{-b}{a},\\ x_1x_2=\\frac{c}{a}", ""),
  f(9, "toan", "Phương trình bậc hai", "Điều kiện nghiệm", "\\Delta>0:\\ 2\\text{ nghiệm};\ \\Delta=0:\\ \\text{kép};\ \\Delta<0:\\ \\text{vô nghiệm}", ""),
  f(9, "toan", "Hình học", "Hệ thức lượng tam giác vuông", "b^2=a\\cdot b',\\ h^2=b'\\cdot c',\\ \\frac{1}{h^2}=\\frac{1}{b^2}+\\frac{1}{c^2}", ""),
  f(9, "toan", "Hình học", "Tỉ số lượng giác", "\\sin=\\frac{\\text{đối}}{\\text{huyền}},\\ \\cos=\\frac{\\text{kề}}{\\text{huyền}},\\ \\tan=\\frac{\\text{đối}}{\\text{kề}}", ""),
  f(9, "toan", "Đường tròn", "Pythagoras", "a^2=b^2+c^2", "c là cạnh huyền"),
  f(9, "toan", "Đường tròn", "Diện tích hình tròn", "S=\\pi R^2,\\ C=2\\pi R", ""),

  // ================= TOÁN 10 =================
  f(10, "toan", "Mệnh đề - Tập hợp", "Phủ định mệnh đề", "\\overline{A\\land B}=\\overline{A}\\lor\\overline{B}", "De Morgan"),
  f(10, "toan", "Mệnh đề - Tập hợp", "Giao – Hợp – Hiệu", "A\\cap B,\\ A\\cup B,\\ A\\setminus B", ""),
  f(10, "toan", "Hàm số bậc hai", "Tọa độ đỉnh", "I\\left(\\frac{-b}{2a};\\frac{-\\Delta}{4a}\\right)", "Parabol y=ax²+bx+c"),
  f(10, "toan", "Hàm số bậc hai", "Trục đối xứng", "x=\\frac{-b}{2a}", ""),
  f(10, "toan", "Bất phương trình", "Dấu nhị thức bậc nhất", "f(x)=ax+b\\ \\text{đổi dấu tại}\\ x=-\\frac{b}{a}", ""),
  f(10, "toan", "Bất phương trình", "Định lý dấu tam thức", "a>0,\\ \\Delta<0\\Rightarrow f(x)>0\\ \\forall x", ""),
  f(10, "toan", "Lượng giác", "Công thức cộng", "\\sin(a\\pm b)=\\sin a\\cos b\\pm\\cos a\\sin b", ""),
  f(10, "toan", "Lượng giác", "Công thức nhân đôi", "\\sin 2a=2\\sin a\\cos a,\\ \\cos 2a=\\cos^2a-\\sin^2a", ""),
  f(10, "toan", "Lượng giác", "Hạ bậc", "\\sin^2a=\\frac{1-\\cos 2a}{2},\\ \\cos^2a=\\frac{1+\\cos 2a}{2}", ""),
  f(10, "toan", "Vectơ", "Tích vô hướng", "\\vec a\\cdot\\vec b=|\\vec a||\\vec b|\\cos(\\vec a,\\vec b)", ""),
  f(10, "toan", "Vectơ", "Độ dài vectơ", "|\\vec{AB}|=\\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}", ""),
  f(10, "toan", "Thống kê", "Số trung bình", "\\bar x=\\frac{x_1+x_2+\\dots+x_n}{n}", ""),
  f(10, "toan", "Thống kê", "Phương sai", "s^2=\\frac{\\sum(x_i-\\bar x)^2}{n}", ""),

  // ================= TOÁN 11 =================
  f(11, "toan", "Lượng giác", "Phương trình lượng giác cơ bản", "\\sin x=\\sin\\alpha\\Leftrightarrow\\left[\\begin{aligned}&x=\\alpha+k2\\pi\\\\&x=\\pi-\\alpha+k2\\pi\\end{aligned}\\right.", ""),
  f(11, "toan", "Lượng giác", "Công thức biến đổi tích thành tổng", "\\cos a\\cos b=\\frac{1}{2}[\\cos(a-b)+\\cos(a+b)]", ""),
  f(11, "toan", "Tổ hợp – Xác suất", "Hoán vị", "P_n=n!", ""),
  f(11, "toan", "Tổ hợp – Xác suất", "Chỉnh hợp", "A_n^k=\\frac{n!}{(n-k)!}", ""),
  f(11, "toan", "Tổ hợp – Xác suất", "Tổ hợp", "C_n^k=\\frac{n!}{k!(n-k)!}", ""),
  f(11, "toan", "Tổ hợp – Xác suất", "Nhị thức Newton", "(a+b)^n=\\sum_{k=0}^{n}C_n^k a^{n-k}b^k", ""),
  f(11, "toan", "Tổ hợp – Xác suất", "Xác suất biến cố", "P(A)=\\frac{n(A)}{n(\\Omega)}", ""),
  f(11, "toan", "Dãy số", "Công sai cấp số cộng", "u_n=u_1+(n-1)d,\\ S_n=\\frac{n(u_1+u_n)}{2}", ""),
  f(11, "toan", "Dãy số", "Công bội cấp số nhân", "u_n=u_1 q^{n-1},\\ S_n=u_1\\frac{q^n-1}{q-1}", ""),
  f(11, "toan", "Giới hạn", "Giới hạn đặc biệt", "\\lim_{x\\to0}\\frac{\\sin x}{x}=1", ""),
  f(11, "toan", "Đạo hàm", "Đạo hàm cơ bản", "(x^n)'=nx^{n-1},\\ (\\sin x)'=\\cos x,\\ (\\cos x)'=-\\sin x", ""),
  f(11, "toan", "Đạo hàm", "Đạo hàm hàm hợp", "(u^n)'=nu^{n-1}u'", ""),
  f(11, "toan", "Đạo hàm", "Tiếp tuyến", "y=f'(x_0)(x-x_0)+f(x_0)", ""),

  // ================= TOÁN 12 =================
  f(12, "toan", "Ứng dụng đạo hàm", "Điều kiện cực trị", "f'(x_0)=0\\ \\text{và}\\ f'\\ \\text{đổi dấu tại}\\ x_0", ""),
  f(12, "toan", "Ứng dụng đạo hàm", "Tiệm cận ngang", "y=y_0\\ \\text{khi}\\ \\lim_{x\\to\\pm\\infty}f(x)=y_0", ""),
  f(12, "toan", "Ứng dụng đạo hàm", "Tiệm cận đứng", "x=x_0\\ \\text{khi}\\ \\lim_{x\\to x_0}f(x)=\\pm\\infty", ""),
  f(12, "toan", "Khảo sát hàm số", "Min – Max trên đoạn", "\\max_{[a,b]}f=\\max\\{f(a),f(b),f(x_{\\text{cđ}}),f(x_{\\text{ct}})\\} ", ""),
  f(12, "toan", "Hàm số mũ & logarit", "Lũy thừa", "a^m\\cdot a^n=a^{m+n},\\ (a^m)^n=a^{mn}", ""),
  f(12, "toan", "Hàm số mũ & logarit", "Logarit", "\\log_a(xy)=\\log_a x+\\log_a y", ""),
  f(12, "toan", "Hàm số mũ & logarit", "Đổi cơ số", "\\log_a b=\\frac{\\log_c b}{\\log_c a}", ""),
  f(12, "toan", "Nguyên hàm", "Nguyên hàm cơ bản", "\\int x^n dx=\\frac{x^{n+1}}{n+1}+C\\ (n\\neq-1)", ""),
  f(12, "toan", "Nguyên hàm", "Nguyên hàm mũ – log", "\\int e^x dx=e^x+C,\\ \\int\\frac{1}{x}dx=\\ln|x|+C", ""),
  f(12, "toan", "Tích phân", "Công thức Newton–Leibniz", "\\int_a^b f(x)dx=F(b)-F(a)", ""),
  f(12, "toan", "Tích phân", "Diện tích hình phẳng", "S=\\int_a^b|f(x)-g(x)|dx", ""),
  f(12, "toan", "Số phức", "Môđun số phức", "|z|=\\sqrt{a^2+b^2}", "z=a+bi"),
  f(12, "toan", "Số phức", "Dạng lượng giác", "z=r(\\cos\\varphi+i\\sin\\varphi)", ""),
  f(12, "toan", "Khối đa diện", "Thể tích khối chóp", "V=\\frac{1}{3}B\\cdot h", "B diện tích đáy"),
  f(12, "toan", "Khối đa diện", "Thể tích khối lăng trụ", "V=B\\cdot h", ""),
  f(12, "toan", "Mặt nón – Trụ – Cầu", "Thể tích khối cầu", "V=\\frac{4}{3}\\pi R^3", ""),
  f(12, "toan", "Mặt nón – Trụ – Cầu", "Thể tích khối trụ", "V=\\pi R^2 h", ""),
  f(12, "toan", "Tọa độ Oxyz", "Khoảng cách điểm – mặt phẳng", "d(M,(P))=\\frac{|ax_0+by_0+cz_0+d|}{\\sqrt{a^2+b^2+c^2}}", ""),
  f(12, "toan", "Tọa độ Oxyz", "Phương trình mặt phẳng", "a(x-x_0)+b(y-y_0)+c(z-z_0)=0", ""),
  f(12, "toan", "Tọa độ Oxyz", "Phương trình mặt cầu", "(x-a)^2+(y-b)^2+(z-c)^2=R^2", ""),

  // ================= VĂN 9–12 =================
  f(9, "van", "Nghị luận xã hội", "Cấu trúc mở bài", "Dẫn dắt → nêu vấn đề → khẳng định tầm quan trọng", "Mở bài gián tiếp hoặc trực tiếp"),
  f(9, "van", "Nghị luận văn học", "Phân tích nhân vật", "Ngoại hình → hành động → ngôn ngữ → nội tâm → nhận xét", "Nghị luận theo trình tự"),
  f(9, "van", "Tiếng Việt", "Các kiểu câu", "Câu đơn – câu ghép – câu rút gọn – câu đặc biệt", ""),
  f(10, "van", "Nghị luận xã hội", "Dàn ý NLXH 200 chữ", "Giải thích → phân tích → dẫn chứng → phản đề → liên hệ bản thân", ""),
  f(10, "van", "Đọc hiểu", "Thao tác lập luận", "Giải thích – chứng minh – phân tích – so sánh – bình luận", ""),
  f(10, "van", "Thơ", "Phân tích thơ", "Thể thơ → bố cục → hình ảnh → biện pháp tu từ → tình cảm chủ đạo", ""),
  f(11, "van", "Nghị luận văn học", "So sánh hình tượng", "Điểm chung → điểm khác → lý giải → ý nghĩa", ""),
  f(11, "van", "Thao tác", "Bình luận", "Nêu hiện tượng → phân tích mặt phải/trái → đánh giá → bài học", ""),
  f(11, "van", "Thơ mới", "Phân tích bài thơ trữ tình", "Mạch cảm xúc → hình ảnh → nhạc điệu → tư tưởng", ""),
  f(12, "van", "Nghị luận văn học", "Dàn ý nghị luận thơ", "Thể loại → nội dung → nghệ thuật → đánh giá giá trị", ""),
  f(12, "van", "Nghị luận văn học", "Dàn ý nghị luận đoạn trích", "Vị trí đoạn → phân tích → so sánh → đánh giá", ""),
  f(12, "van", "NLXH", "Tư tưởng đạo lý", "Giải thích tư tưởng → bàn luận → dẫn chứng → liên hệ", ""),
  f(12, "van", "NLXH", "Hiện tượng đời sống", "Thực trạng → nguyên nhân → hậu quả → giải pháp → bài học", ""),
  f(12, "van", "So sánh", "So sánh văn học", "Hai tác phẩm → tương đồng → khác biệt → lý giải → khẳng định", ""),

  // ================= TIẾNG ANH 9–12 =================
  f(9, "anh", "Thì", "Các thì cơ bản", "S + V(s/es) / S + am-is-are / S + did", "Hiện tại – Quá khứ – Tương lai"),
  f(9, "anh", "Câu", "Câu điều kiện loại 1", "If + S + V(s/es), S + will + V", ""),
  f(9, "anh", "Câu", "Câu điều kiện loại 2", "If + S + V2/ed, S + would + V", ""),
  f(9, "anh", "Câu", "Câu bị động", "S + be + V3/ed (+ by O)", "Tense được giữ nguyên"),
  f(9, "anh", "Câu gián tiếp", "Reported speech", "S + said (that) + S + V(lùi thì)", ""),
  f(9, "anh", "Mệnh đề quan hệ", "Đại từ quan hệ", "who (người) – which (vật) – that – whose – where", ""),
  f(10, "anh", "Thì", "Thì hiện tại hoàn thành", "S + have/has + V3/ed", "Since / for"),
  f(10, "anh", "Câu", "Câu điều kiện loại 3", "If + S + had + V3/ed, S + would have + V3/ed", ""),
  f(10, "anh", "Dạng từ", "Cấu tạo từ", "Noun – Verb – Adjective – Adverb", "Nhận biết qua vị trí trong câu"),
  f(10, "anh", "Từ vựng", "Cụm động từ", "Phrasal verbs: look up, give up, turn on…", ""),
  f(11, "anh", "Ngữ pháp", "Câu chẻ (Cleft)", "It is + N + that + V", "Nhấn mạnh"),
  f(11, "anh", "Ngữ pháp", "Đảo ngữ", "Never/No sooner + trợ động từ + S + V", ""),
  f(11, "anh", "Ngữ pháp", "Giả định", "Wish + S + V2/ed / had + V3", ""),
  f(11, "anh", "Rút gọn", "Mệnh đề rút gọn", "V-ing (chủ động) / V3-ed (bị động)", ""),
  f(12, "anh", "Thì", "Sự phối hợp thì", "S + V(past) → S + V(past)/would", ""),
  f(12, "anh", "Ngữ pháp", "Cấu trúc so sánh", "as … as / more … than / the most …", ""),
  f(12, "anh", "Ngữ pháp", "Liên từ & kết nối", "although / because / so that / however / therefore", ""),
  f(12, "anh", "Ngữ pháp", "Cấu trúc nhấn mạnh", "too … to / so … that / such … that / enough to", ""),
  f(12, "anh", "Từ vựng", "Collocations thi THPT", "make/do/take/have + N", ""),
];

export const SEED_VIDEOS = [
  { grade: 9, subject: "toan", title: "Lấy gốc Toán 9 (ĐS & HH) – Buổi 1: Hệ phương trình bậc nhất 2 ẩn", url: "https://www.youtube.com/watch?v=CB-IS_7ZZRk", channel: "Thầy Nguyễn Đình Khiêm – Luyện Thi Toán 8,9", note: "Chuỗi 7 buổi học lại từ đầu, rất hợp với bạn mất gốc" },
  { grade: 9, subject: "toan", title: "Lấy gốc Toán 9 – trọn bộ 7 buổi (playlist)", url: "https://www.youtube.com/playlist?list=PLJzuDwj1LvQeBtiVPKHZDp6-eenqDlANj", channel: "Thầy Nguyễn Đình Khiêm – Luyện Thi Toán 8,9", note: "Đại số + Hình học, buổi 7: Tỉ số lượng giác góc nhọn" },
  { grade: 9, subject: "toan", title: "Toán 9 – Căn thức bậc 2, bậc 3 & biến đổi căn thức", url: "https://www.youtube.com/watch?v=BWbpMugpinA", channel: "Thầy Nguyễn Đình Khiêm – Luyện Thi Toán 8,9", note: "Trọng tâm học kì I lớp 9" },
  { grade: 9, subject: "toan", title: "Toán 9 – Bài 1: Căn bậc hai", url: "https://youtu.be/j6ja2uaTBmc", channel: "Thầy Lê Xuân Thực – Toán THCS", note: "Nền tảng cho chương căn thức" },
  { grade: 9, subject: "toan", title: "Toán 9 – Chinh phục toàn diện Đại số Chương I (Buổi 3)", url: "https://www.youtube.com/watch?v=CzmQP7lxecY", channel: "Thầy Nguyễn Đình Khiêm – Luyện Thi Toán 8,9", note: "" },
  { grade: 9, subject: "toan", title: "Toán 9 – Nhắc lại & bổ sung khái niệm hàm số", url: "https://www.youtube.com/watch?v=vYObhkJhiio", channel: "Học Toán Cùng Thầy Kenka", note: "" },
  { grade: 9, subject: "van", title: "Ngữ văn 9 – Các dạng bài nghị luận văn học (ôn vào 10)", url: "https://www.youtube.com/watch?v=6j8yNBi8PXk", channel: "VietJack THPT Official", note: "Bám sát các tác phẩm trong SGK Ngữ văn 9" },
  { grade: 9, subject: "van", title: "Ngữ văn 9 – Các dạng bài nghị luận xã hội (ôn vào 10)", url: "https://www.youtube.com/watch?v=4-4OLiSsPh4", channel: "VietJack THPT Official", note: "" },
  { grade: 9, subject: "van", title: "Ngữ văn 9 – Chữa đề ôn thi vào 10", url: "https://www.youtube.com/watch?v=PzHV7V_1Hsk", channel: "Học Là Đỗ", note: "Chữa đề cuối kì I, xem kèm để luyện triển khai luận điểm" },
  { grade: 9, subject: "anh", title: "Tiếng Anh 9 – Câu bị động", url: "", channel: "", note: "GV gắn link YouTube" },
  { grade: 10, subject: "toan", title: "Toán 10 – Hàm số bậc hai", url: "", channel: "", note: "" },
  { grade: 10, subject: "van", title: "Ngữ văn 10 – Thao tác lập luận", url: "", channel: "", note: "" },
  { grade: 10, subject: "anh", title: "Tiếng Anh 10 – Thì hoàn thành", url: "", channel: "", note: "" },
  { grade: 11, subject: "toan", title: "Toán 11 – Lượng giác & Tổ hợp", url: "", channel: "", note: "" },
  { grade: 11, subject: "van", title: "Ngữ văn 11 – Thơ mới", url: "", channel: "", note: "" },
  { grade: 11, subject: "anh", title: "Tiếng Anh 11 – Đảo ngữ", url: "", channel: "", note: "" },
  { grade: 12, subject: "toan", title: "Toán 12 – Bài 1: Tính đơn điệu và cực trị của hàm số (full)", url: "https://www.youtube.com/watch?v=C64H0h3qiRc", channel: "Thầy Nguyễn Phan Tiến", note: "SGK mới, có file đề kèm theo" },
  { grade: 12, subject: "toan", title: "Toán 12 – Bài 1 KNTT: Tính đơn điệu và cực trị của hàm số", url: "https://www.youtube.com/watch?v=mlDaCqG_--g", channel: "VietJack THPT", note: "Theo bộ Kết nối tri thức" },
  { grade: 12, subject: "van", title: "Ngữ văn 12 – Nghị luận thơ", url: "", channel: "", note: "" },
  { grade: 12, subject: "anh", title: "Tiếng Anh 12 – Luyện thi THPT", url: "", channel: "", note: "" },
];

export const SEED_EXAMS = [
  { grade: 9, subject: "toan", title: "Đề thi tuyển sinh lớp 10 Hà Nội 2026–2027 – chính thức (Toán, Văn, Ngoại ngữ) + đáp án", type: "Đề sở", url: "https://hanoi.edu.vn/phong-quan-ly-thi-va-kdcl/ha-noi-cong-bo-de-thi-va-dap-an-cac-mon-toan-ngu-van-ngoai-ngu-khong-chuyen-ky/ctmb/552/16984", note: "Nguồn chính thức của Sở GD&ĐT Hà Nội" },
  { grade: 9, subject: "toan", title: "Đề tuyển sinh lớp 10 môn Toán (chuyên) Hà Nội 2026–2027 – có lời giải", type: "Đề sở", url: "https://thcs.toanmath.com/2026/06/de-tuyen-sinh-lop-10-mon-toan-chuyen-nam-2026-2027-so-gddt-ha-noi.html", note: "Thi ngày 01/06/2026" },
  { grade: 9, subject: "toan", title: "Bộ đề tham khảo tuyển sinh lớp 10 môn Toán TP.HCM 2026–2027 + đáp án", type: "Đề sở", url: "https://thcs.toanmath.com/2026/02/dap-an-bo-de-tham-khao-tuyen-sinh-lop-10-mon-toan-nam-2026-2027-so-gddt-tp-hcm.html", note: "Cấu trúc đề sát Sở TP.HCM" },
  { grade: 9, subject: "toan", title: "Kho đề tuyển sinh lớp 10 môn Toán (nhiều Sở, có đáp án)", type: "Đề sở", url: "https://thcs.toanmath.com/de-thi-tuyen-sinh-lop-10-mon-toan", note: "Cập nhật liên tục, tải PDF miễn phí" },
  { grade: 9, subject: "van", title: "Đề + đáp án môn Ngữ văn thi vào lớp 10 Hà Nội 2026", type: "Đề sở", url: "https://laodong.vn/giao-duc/de-thi-dap-an-mon-ngu-van-thi-vao-lop-10-tai-ha-noi-nam-2026-1710497.ldo", note: "Đề chính thức Sở GD&ĐT Hà Nội" },
  { grade: 9, subject: "van", title: "Gợi ý đáp án đề Ngữ văn thi lớp 10 Hà Nội 2026 (đầy đủ nhất)", type: "Đề sở", url: "https://vnexpress.net/dap-an-de-thi-ngu-van-thi-lop-10-ha-noi-2026-day-du-nhat-5079878.html", note: "Đáp án tham khảo giáo viên Tuyensinh247" },
  { grade: 9, subject: "anh", title: "Đáp án môn Tiếng Anh vào lớp 10 Hà Nội 2026 (mã đề lẻ)", type: "Đề sở", url: "https://vietnamnet.vn/dap-an-mon-tieng-anh-ma-de-le-tuyen-sinh-vao-lop-10-tai-ha-noi-nam-2026-2520891.html", note: "Thi chiều 30/5/2026" },
  { grade: 9, subject: "anh", title: "Đề Tiếng Anh vào lớp 10 Hà Nội 2026 – cấu trúc & đáp án chi tiết", type: "Đề sở", url: "https://thi.tuyensinh247.com/dap-an-de-thi-vao-lop-10-ha-noi-mon-anh-2026-tat-ca-ma-de-c29a89820.html", note: "Đủ tất cả mã đề 001–024, 40 câu trắc nghiệm" },
  { grade: 10, subject: "toan", title: "Đề thi Toán 10 – học kì I", type: "Đề thi", url: "", note: "" },
  { grade: 10, subject: "van", title: "Đề thi Ngữ văn 10 – học kì I", type: "Đề thi", url: "", note: "" },
  { grade: 10, subject: "anh", title: "Đề thi Tiếng Anh 10 – học kì I", type: "Đề thi", url: "", note: "" },
  { grade: 11, subject: "toan", title: "Đề thi Toán 11 – học kì I", type: "Đề thi", url: "", note: "" },
  { grade: 11, subject: "van", title: "Đề thi Ngữ văn 11 – học kì I", type: "Đề thi", url: "", note: "" },
  { grade: 11, subject: "anh", title: "Đề thi Tiếng Anh 11 – học kì I", type: "Đề thi", url: "", note: "" },
  { grade: 12, subject: "toan", title: "Đề thi thử tốt nghiệp THPT 2026 môn Toán (nhiều tỉnh, PDF/Word, có đáp án)", type: "Đề sở", url: "https://toanmath.com/tag/de-thi-thu-thpt-mon-toan-2026", note: "Kho đề thử cập nhật nhanh nhất" },
  { grade: 12, subject: "toan", title: "Đề chính thức môn Toán – kỳ thi tốt nghiệp THPT 2026 (có đáp án)", type: "Đề sở", url: "https://vietjack.com/on-thi-dai-hoc/de-chinh-thuc-mon-toan-thi-tot-nghiep-nam-2026.jsp", note: "Gồm 3 phần: 12 câu trắc nghiệm + 4 đúng/sai + tự luận" },
  { grade: 12, subject: "toan", title: "Full 34 bộ đề thi thử tốt nghiệp THPT 2026 môn Toán của 34 tỉnh thành", type: "Đề sở", url: "https://toanmath.com/de-thi-thu-thpt-mon-toan", note: "File PDF + Word, đầy đủ đáp án và lời giải chi tiết" },
  { grade: 12, subject: "van", title: "Đề thi thử THPT Quốc gia – Ngữ văn", type: "Đề thi", url: "", note: "" },
  { grade: 12, subject: "anh", title: "Đề thi thử THPT Quốc gia – Tiếng Anh", type: "Đề thi", url: "", note: "" },
];

export const SEED_FOUNDATIONS = [
  { subject: "toan", level: "basic", title: "Số học & Đại số cơ bản", content: "Phép cộng trừ nhân chia, thứ tự thực hiện phép tính, dấu ngoặc, phân số, số thập phân, tỉ lệ thức.", link: "" },
  { subject: "toan", level: "basic", title: "Biểu thức & Phương trình", content: "Rút gọn biểu thức, nhân đa thức, hằng đẳng thức, giải phương trình bậc nhất một ẩn.", link: "" },
  { subject: "toan", level: "basic", title: "Hình học cơ bản", content: "Điểm, đường thẳng, góc, tam giác, tứ giác, chu vi và diện tích các hình phẳng.", link: "" },
  { subject: "toan", level: "loss", title: "Chống mất gốc Toán – Kỹ năng", content: "Học lại từ quy tắc dấu, phân tích đa thức thành nhân tử, biến đổi căn thức, biện luận nghiệm. Luyện 30 phút/ngày.", link: "" },
  { subject: "van", level: "basic", title: "Ngữ pháp & Chính tả", content: "Từ loại, các thành phần câu, dấu câu, lỗi chính tả thường gặp, viết đúng chuẩn tiếng Việt.", link: "" },
  { subject: "van", level: "basic", title: "Đọc hiểu văn bản", content: "Nhận diện phương thức biểu đạt, biện pháp tu từ, nội dung – nghệ thuật của văn bản.", link: "" },
  { subject: "van", level: "basic", title: "Kỹ năng tạo lập văn bản", content: "Cách viết mở bài – thân bài – kết bài, xây dựng luận điểm, dẫn dắt – phân tích.", link: "" },
  { subject: "van", level: "loss", title: "Chống mất gốc Ngữ văn", content: "Luyện đọc hiểu từ dễ đến khó, viết đoạn văn 5–7 câu, học cách triển khai luận cứ có dẫn chứng.", link: "" },
  { subject: "anh", level: "basic", title: "Ngữ pháp nền tảng", content: "Các thì cơ bản, câu đơn – câu ghép, chủ – vị, số ít – số nhiều, mạo từ a/an/the.", link: "" },
  { subject: "anh", level: "basic", title: "Từ vựng cơ bản", content: "1000 từ thông dụng nhất, chủ đề gia đình, trường học, nghề nghiệp, sở thích.", link: "" },
  { subject: "anh", level: "basic", title: "Phát âm & Phiên âm", content: "Bảng IPA, trọng âm, âm cuối, nối âm, ngữ điệu trong giao tiếp cơ bản.", link: "" },
  { subject: "anh", level: "loss", title: "Chống mất gốc Tiếng Anh", content: "Học lại từ đầu: đại từ, động từ to be, thì hiện tại đơn, 300 từ vựng nền, luyện nghe – nói mỗi ngày.", link: "" },
];

export function buildSeed() {
  const now = Date.now();
  const mk = (arr, kind) =>
    arr.map((it, i) => ({
      id: kind + "_" + (now + i).toString(36),
      ...it,
      createdAt: now + i,
    }));
  return {
    formulas: mk(SEED_FORMULAS, "fm"),
    videos: mk(SEED_VIDEOS, "vd"),
    exams: mk(SEED_EXAMS, "ex"),
    foundations: mk(SEED_FOUNDATIONS, "fd"),
  };
}
