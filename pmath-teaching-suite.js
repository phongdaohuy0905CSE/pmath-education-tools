/**
 * PMATH EDUCATION TOOLS — TEACHING & PRESENTATION SUITE (v5.0)
 * Clean-room web implementation of advanced classroom & online teaching features:
 *  1. Study Tape / Masking Tape (Băng dán che đáp án, lật mở 1 chạm)
 *  2. Lecture Video Recorder + Draggable Webcam PiP (Quay bài giảng + Mic lọc ồn + Webcam)
 *  3. Sticky Notes & Highlight Callouts (Ghi chú dính màu pastel)
 *  4. Snip & Paste Region Capture (Cắt vùng ảnh nhanh -> Dán nổi / Clipboard / PNG)
 *  5. Vietnamese Handwriting & Math Fonts (Patrick Hand, Itim, Pangolin, Charm, Dancing Script, STIX Two Math)
 *  7. Paper Templates Switcher (Trắng, Kẻ ngang, Ô ly, Chấm dot, Kem dịu mắt, Bảng xanh, Bảng đen)
 * 10. Bilingual EN-VI Math Glossary (Từ điển thuật ngữ Toán Anh-Việt chuẩn SAT / THPT)
 */
(function () {
  "use strict";

  const STORAGE_TAPES = "pmath_study_tapes_v1";
  const STORAGE_NOTES = "pmath_sticky_notes_v1";
  const STORAGE_PAPER = "pmath_paper_template_v1";
  const STORAGE_FONT = "pmath_hand_font_v1";

  const HAND_FONTS = [
    { id: "default", name: "Mặc định hệ thống", family: "'Be Vietnam Pro', system-ui, sans-serif", sample: "Hàm số đồng biến trên ℝ" },
    { id: "patrick", name: "Patrick Hand (Viết tay gọn)", family: "'Patrick Hand', cursive, sans-serif", sample: "Hàm số đồng biến trên ℝ" },
    { id: "itim", name: "Itim (Viết tay tròn đẹp)", family: "'Itim', cursive, sans-serif", sample: "Hàm số đồng biến trên ℝ" },
    { id: "pangolin", name: "Pangolin (Bảng phấn)", family: "'Pangolin', cursive, sans-serif", sample: "Hàm số đồng biến trên ℝ" },
    { id: "charm", name: "Charm (Nét bút mềm)", family: "'Charm', cursive, serif", sample: "Hàm số đồng biến trên ℝ" },
    { id: "dancing", name: "Dancing Script (Nghệ thuật)", family: "'Dancing Script', cursive, serif", sample: "Hàm số đồng biến trên ℝ" },
    { id: "stix", name: "STIX Two Math (Chuẩn SGK)", family: "'STIX Two Math', 'Newsreader', Georgia, serif", sample: "∫ f(x)dx = F(x) + C" }
  ];

  const PAPER_TEMPLATES = [
    { id: "default", name: "Mặc định", preview: "#ffffff", desc: "Giữ nguyên giấy của bảng viết" },
    { id: "white", name: "Giấy trắng tinh", preview: "#ffffff", desc: "Nền trắng sạch không dòng kẻ" },
    { id: "ruled", name: "Giấy kẻ ngang", preview: "repeating-linear-gradient(transparent, transparent 27px, #cbd5e1 28px)", desc: "Kẻ ngang chuẩn vở viết + lề đỏ" },
    { id: "grid", name: "Ô ly vuông", preview: "linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)", desc: "Lưới vuông 24px vẽ đồ thị & hình" },
    { id: "dots", name: "Chấm Dot-Grid", preview: "radial-gradient(#94a3b8 1.5px, transparent 1.5px)", desc: "Lưới chấm tối giản gọn mắt" },
    { id: "cream", name: "Giấy vàng kem", preview: "#fdf8e8", desc: "Giảm mỏi mắt khi giảng bài lâu" },
    { id: "chalk", name: "Bảng xanh phấn", preview: "#14452f", desc: "Bảng xanh lớp học truyền thống" },
    { id: "blackboard", name: "Bảng đen hiện đại", preview: "#161b22", desc: "Nền tối độ tương phản cao" }
  ];

  const STICKY_PRESETS = {
    note: { title: "📝 Ghi chú bài giảng", color: "yellow", placeholder: "Nhập nội dung ghi chú..." },
    trap: { title: "⚠️ Lưu ý bẫy đề", color: "rose", placeholder: "Ví dụ: Nhớ kiểm tra điều kiện xác định x ≠ 1..." },
    formula: { title: "💡 Công thức nhớ nhanh", color: "emerald", placeholder: "Ví dụ: d(M, (α)) = |Ax₀ + By₀ + Cz₀ + D| / √(A²+B²+C²)" },
    casio: { title: "🧮 Mẹo bấm máy Casio", color: "sky", placeholder: "Ví dụ: MENU → 9 → 2 → 3 để giải phương trình bậc 3..." }
  };

  // =========================================================================
  // 10. BILINGUAL MATH GLOSSARY DATA (120+ THPT / SAT / IGCSE TERMS)
  // =========================================================================
  const MATH_GLOSSARY = [
    // Đại số & Hàm số
    { en: "Domain", vi: "Tập xác định", cat: "algebra", sym: "D = ℝ \\ {x₀}", note: "Tập tất cả giá trị đầu vào x để hàm số có nghĩa" },
    { en: "Range / Codomain", vi: "Tập giá trị", cat: "algebra", sym: "T = f(D)", note: "Tập tất cả giá trị đầu ra y = f(x)" },
    { en: "Polynomial", vi: "Đa thức", cat: "algebra", sym: "P(x) = aₙxⁿ + ...", note: "Biểu thức tổng các đơn thức bậc nguyên không âm" },
    { en: "Quadratic equation", vi: "Phương trình bậc hai", cat: "algebra", sym: "ax² + bx + c = 0", note: "Biệt thức Δ = b² − 4ac (Discriminant)" },
    { en: "Discriminant", vi: "Biệt thức Delta", cat: "algebra", sym: "Δ = b² − 4ac", note: "Xác định số nghiệm thực của phương trình bậc 2" },
    { en: "Root / Zero / Solution", vi: "Nghiệm của phương trình", cat: "algebra", sym: "f(x₀) = 0", note: "Hoành độ giao điểm của đồ thị với trục Ox" },
    { en: "Vertex", vi: "Đỉnh (Parabol / Đa giác)", cat: "algebra", sym: "I(-b/2a; -Δ/4a)", note: "Điểm cực trị của parabol y = ax² + bx + c" },
    { en: "Slope / Gradient", vi: "Hệ số góc", cat: "algebra", sym: "k = (y₂ − y₁)/(x₂ − x₁)", note: "Độ dốc của đường thẳng y = kx + b" },
    { en: "y-intercept", vi: "Tung độ gốc", cat: "algebra", sym: "(0; b)", note: "Giao điểm của đồ thị với trục tung Oy" },
    { en: "x-intercept", vi: "Hoành độ giao điểm với Ox", cat: "algebra", sym: "(x₀; 0)", note: "Giao điểm của đồ thị với trục hoành Ox" },
    { en: "Inequality", vi: "Bất đẳng thức / Bất phương trình", cat: "algebra", sym: "f(x) ≥ 0", note: "Hệ thức so sánh lớn hơn, nhỏ hơn" },
    { en: "System of equations", vi: "Hệ phương trình", cat: "algebra", sym: "{ a₁x + b₁y = c₁ }", note: "Tập hợp từ 2 phương trình cùng ẩn" },
    { en: "Absolute value", vi: "Giá trị tuyệt đối", cat: "algebra", sym: "|x|", note: "Khoảng cách từ x đến 0 trên trục số" },
    { en: "Exponent / Power", vi: "Lũy thừa / Số mũ", cat: "algebra", sym: "aⁿ", note: "a là cơ số (base), n là số mũ (exponent)" },
    { en: "Logarithm", vi: "Lôgarit", cat: "algebra", sym: "logₐ(b) = c ⇔ aᶜ = b", note: "Logarit tự nhiên: ln(x) = logₑ(x)" },
    { en: "Arithmetic progression (AP)", vi: "Cấp số cộng", cat: "algebra", sym: "uₙ = u₁ + (n−1)d", note: "d gọi là công sai (Common difference)" },
    { en: "Geometric progression (GP)", vi: "Cấp số nhân", cat: "algebra", sym: "uₙ = u₁ · qⁿ⁻¹", note: "q gọi là công bội (Common ratio)" },
    { en: "Inverse function", vi: "Hàm số ngược", cat: "algebra", sym: "f⁻¹(x)", note: "Đồ thị đối xứng với f(x) qua đường thẳng y = x" },
    { en: "Composite function", vi: "Hàm hợp", cat: "algebra", sym: "(f ∘ g)(x) = f(g(x))", note: "Áp dụng quy tắc đạo hàm hàm hợp (Chain rule)" },
    { en: "Rational function", vi: "Hàm phân thức hữu tỉ", cat: "algebra", sym: "y = P(x)/Q(x)", note: "Thường khảo sát bậc 1/1 và bậc 2/1 ở Toán 12" },
    { en: "Factorization", vi: "Phân tích thành nhân tử", cat: "algebra", sym: "a² − b² = (a−b)(a+b)", note: "Đưa đa thức về tích các nhân tử bậc thấp" },
    { en: "Even / Odd function", vi: "Hàm số chẵn / Hàm số lẻ", cat: "algebra", sym: "f(−x) = ±f(x)", note: "Chẵn đối xứng qua Oy, lẻ đối xứng qua gốc O" },

    // Giải tích 12
    { en: "Limit", vi: "Giới hạn", cat: "calculus", sym: "lim_{x→a} f(x)", note: "Giới hạn một bên: left/right-hand limit" },
    { en: "Continuity", vi: "Tính liên tục", cat: "calculus", sym: "lim_{x→a} f(x) = f(a)", note: "Đồ thị không bị đứt gãy tại x = a" },
    { en: "Derivative", vi: "Đạo hàm", cat: "calculus", sym: "f'(x) = dy/dx", note: "Tốc độ biến thiên tức thời / hệ số góc tiếp tuyến" },
    { en: "Chain rule", vi: "Quy tắc đạo hàm hàm hợp", cat: "calculus", sym: "[f(u)]' = f'(u)·u'", note: "Cực kỳ hay dùng trong giải tích 12 & AP Calc" },
    { en: "Monotonicity", vi: "Tính đơn điệu (Đồng biến / Nghịch biến)", cat: "calculus", sym: "f'(x) > 0 / f'(x) < 0", note: "Increasing (đồng biến), Decreasing (nghịch biến)" },
    { en: "Local maximum / minimum", vi: "Cực đại / Cực tiểu địa phương", cat: "calculus", sym: "f'(x₀) = 0", note: "Gọi chung là cực trị (Extrema / Turning points)" },
    { en: "Critical point", vi: "Điểm tới hạn (Điểm nghi ngờ cực trị)", cat: "calculus", sym: "f'(x) = 0 hoặc ∄f'(x)", note: "Điểm mà đạo hàm bằng 0 hoặc không xác định" },
    { en: "Inflection point", vi: "Điểm uốn", cat: "calculus", sym: "f''(x₀) = 0 (đổi dấu)", note: "Tâm đối xứng của đồ thị hàm bậc ba" },
    { en: "Concavity", vi: "Tính lồi lõm của đồ thị", cat: "calculus", sym: "f''(x) > 0 (lõm lên)", note: "Concave up (f'' > 0), Concave down (f'' < 0)" },
    { en: "Asymptote", vi: "Đường tiệm cận", cat: "calculus", sym: "TCĐ, TCN, TCX", note: "Vertical (đứng), Horizontal (ngang), Oblique/Slant (xiên)" },
    { en: "Variation table", vi: "Bảng biến thiên (BBT)", cat: "calculus", sym: "x | y' | y", note: "Bảng tổng hợp dấu đạo hàm và chiều biến thiên" },
    { en: "Tangent line", vi: "Đường tiếp tuyến", cat: "calculus", sym: "y = f'(x₀)(x−x₀) + f(x₀)", note: "Đường thẳng tiếp xúc đồ thị tại tiếp điểm" },
    { en: "Antiderivative / Primitive", vi: "Nguyên hàm", cat: "calculus", sym: "∫ f(x)dx = F(x) + C", note: "F'(x) = f(x) với C là hằng số tích phân" },
    { en: "Definite integral", vi: "Tích phân xác định", cat: "calculus", sym: "∫ₐᵇ f(x)dx = F(b)−F(a)", note: "Dùng tính diện tích hình phẳng và thể tích khối tròn xoay" },
    { en: "Integration by parts", vi: "Tích phân từng phần", cat: "calculus", sym: "∫ u dv = uv − ∫ v du", note: "Thứ tự ưu tiên đặt u: Nhất log, nhì đa, tam lượng, tứ mũ" },
    { en: "Volume of revolution", vi: "Thể tích khối tròn xoay", cat: "calculus", sym: "V = π ∫ₐᵇ [f(x)]² dx", note: "Quay hình phẳng quanh trục Ox" },
    { en: "Bounded area", vi: "Diện tích hình phẳng giới hạn", cat: "calculus", sym: "S = ∫ₐᵇ |f(x)−g(x)| dx", note: "Diện tích giữa hai đường cong" },

    // Hình học phẳng
    { en: "Perpendicular", vi: "Vuông góc", cat: "plane", sym: "a ⊥ b", note: "Hai đường thẳng cắt nhau tạo góc 90°" },
    { en: "Parallel", vi: "Song song", cat: "plane", sym: "a ∥ b", note: "Cùng nằm trên mặt phẳng và không có điểm chung" },
    { en: "Bisector (Angle / Perpendicular)", vi: "Đường phân giác / Đường trung trực", cat: "plane", sym: "∠ABM = ∠MBC", note: "Perpendicular bisector = Đường trung trực" },
    { en: "Median", vi: "Đường trung tuyến", cat: "plane", sym: "AM (M trung điểm BC)", note: "Ba đường trung tuyến đồng quy tại Trọng tâm G" },
    { en: "Altitude", vi: "Đường cao", cat: "plane", sym: "AH ⊥ BC", note: "Ba đường cao đồng quy tại Trực tâm H" },
    { en: "Centroid", vi: "Trọng tâm tam giác", cat: "plane", sym: "G = (A+B+C)/3", note: "Chia mỗi trung tuyến theo tỉ lệ 2:1" },
    { en: "Orthocenter", vi: "Trực tâm tam giác", cat: "plane", sym: "H = AH ∩ BK", note: "Giao điểm 3 đường cao" },
    { en: "Circumcenter / Circumcircle", vi: "Tâm / Đường tròn ngoại tiếp", cat: "plane", sym: "O, bán kính R", note: "Giao điểm 3 đường trung trực" },
    { en: "Incenter / Incircle", vi: "Tâm / Đường tròn nội tiếp", cat: "plane", sym: "I, bán kính r", note: "Giao điểm 3 đường phân giác trong" },
    { en: "Congruent triangles", vi: "Tam giác bằng nhau", cat: "plane", sym: "△ABC = △DEF", note: "Các trường hợp: SSS (c-c-c), SAS (c-g-c), ASA (g-c-g)" },
    { en: "Similar triangles", vi: "Tam giác đồng dạng", cat: "plane", sym: "△ABC ~ △DEF", note: "Các góc tương ứng bằng nhau, cạnh tương ứng tỉ lệ" },
    { en: "Hypotenuse", vi: "Cạnh huyền", cat: "plane", sym: "c² = a² + b²", note: "Cạnh đối diện góc vuông trong tam giác vuông" },
    { en: "Isosceles / Equilateral triangle", vi: "Tam giác cân / Tam giác đều", cat: "plane", sym: "AB = AC", note: "Equilateral: 3 cạnh bằng nhau, mỗi góc 60°" },
    { en: "Trapezoid / Trapezium", vi: "Hình thang", cat: "plane", sym: "S = ½(a+b)h", note: "Tứ giác có một cặp cạnh đối song song" },
    { en: "Parallelogram / Rhombus", vi: "Hình bình hành / Hình thoi", cat: "plane", sym: "S = a·h / ½d₁d₂", note: "Rhombus: hình thoi có 4 cạnh bằng nhau" },
    { en: "Chord / Arc / Sector", vi: "Dây cung / Cung tròn / Hình quạt", cat: "plane", sym: "l = R·α", note: "Tangent = tiếp tuyến, Secant = cát tuyến" },
    { en: "Ellipse / Hyperbola / Parabola", vi: "Elip / Hypebol / Parabol", cat: "plane", sym: "x²/a² ± y²/b² = 1", note: "Ba đường Conic (Conic sections)" },

    // Hình học không gian & Oxyz
    { en: "Vector", vi: "Vectơ", cat: "space3d", sym: "v⃗ = (x; y; z)", note: "Đại lượng có hướng và độ dài |v⃗| = √(x²+y²+z²)" },
    { en: "Dot product / Scalar product", vi: "Tích vô hướng", cat: "space3d", sym: "u⃗ · v⃗ = |u⃗||v⃗|cosθ", note: "u⃗ ⊥ v⃗ ⇔ u⃗ · v⃗ = 0" },
    { en: "Cross product / Vector product", vi: "Tích có hướng", cat: "space3d", sym: "[u⃗, v⃗] = u⃗ × v⃗", note: "Vectơ vuông góc với cả u⃗ và v⃗, dùng tìm VTPT" },
    { en: "Normal vector", vi: "Vectơ pháp tuyến (VTPT)", cat: "space3d", sym: "n⃗ = (A; B; C)", note: "Vuông góc với mặt phẳng Ax + By + Cz + D = 0" },
    { en: "Direction vector", vi: "Vectơ chỉ phương (VTCP)", cat: "space3d", sym: "u⃗ = (a; b; c)", note: "Có giá song song hoặc trùng với đường thẳng" },
    { en: "Skew lines", vi: "Hai đường thẳng chéo nhau", cat: "space3d", sym: "d₁, d₂ không đồng phẳng", note: "Không song song và cũng không cắt nhau trong 3D" },
    { en: "Orthogonal projection", vi: "Hình chiếu vuông góc", cat: "space3d", sym: "H = proj_{(α)}(M)", note: "Chân đường vuông góc hạ từ M xuống (α)" },
    { en: "Sphere", vi: "Mặt cầu / Khối cầu", cat: "space3d", sym: "(x−a)²+(y−b)²+(z−c)² = R²", note: "V = (4/3)πR³, S = 4πR²" },
    { en: "Pyramid / Tetrahedron", vi: "Hình chóp / Tứ diện", cat: "space3d", sym: "V = ⅓ B·h", note: "Regular tetrahedron = Tứ diện đều" },
    { en: "Prism", vi: "Hình lăng trụ", cat: "space3d", sym: "V = B·h", note: "Right prism = Lăng trụ đứng" },
    { en: "Cylinder", vi: "Hình trụ", cat: "space3d", sym: "V = πr²h, Sxq = 2πrh", note: "Mặt tròn xoay tạo bởi hình chữ nhật" },
    { en: "Cone", vi: "Hình nón", cat: "space3d", sym: "V = ⅓πr²h, Sxq = πrl", note: "Đường sinh l = √(r² + h²) (Slant height)" },
    { en: "Cross-section", vi: "Thiết diện (Mặt cắt)", cat: "space3d", sym: "(P) ∩ Khối đa diện", note: "Đa giác tạo bởi giao tuyến của mặt phẳng với khối" },
    { en: "Dihedral angle", vi: "Góc nhị diện", cat: "space3d", sym: "[P, d, Q]", note: "Góc phẳng nhị diện xác định bởi 2 tia vuông góc giao tuyến" },
    { en: "Polyhedron net", vi: "Hình khai triển (Trải phẳng)", cat: "space3d", sym: "3D → 2D", note: "Trải các mặt của khối đa diện ra mặt phẳng 2D" },

    // Xác suất & Thống kê
    { en: "Permutation", vi: "Hoán vị / Chỉnh hợp", cat: "prob", sym: "Pₙ = n!, Aₙᵏ = n!/(n−k)!", note: "Có phân biệt thứ tự sắp xếp" },
    { en: "Combination", vi: "Tổ hợp", cat: "prob", sym: "Cₙᵏ = n! / [k!(n−k)!]", note: "Chọn k phần tử từ n phần tử, không xét thứ tự" },
    { en: "Sample space", vi: "Không gian mẫu", cat: "prob", sym: "Ω, n(Ω)", note: "Tập tất cả các kết quả có thể xảy ra của phép thử" },
    { en: "Conditional probability", vi: "Xác suất có điều kiện", cat: "prob", sym: "P(A|B) = P(A∩B)/P(B)", note: "Trọng tâm mới trong chương trình Toán 12 GDPT 2018" },
    { en: "Bayes' theorem", vi: "Công thức Bayes", cat: "prob", sym: "P(A|B) = P(B|A)P(A)/P(B)", note: "Tính xác suất hậu nghiệm từ xác suất toàn phần" },
    { en: "Independent events", vi: "Biến cố độc lập", cat: "prob", sym: "P(A∩B) = P(A)·P(B)", note: "Xảy ra A không ảnh hưởng xác suất xảy ra B" },
    { en: "Mutually exclusive events", vi: "Biến cố xung khắc", cat: "prob", sym: "A ∩ B = ∅", note: "Hai biến cố không thể đồng thời xảy ra" },
    { en: "Mean / Average", vi: "Số trung bình cộng", cat: "prob", sym: "x̄ = (∑ xᵢ)/n", note: "Giá trị kỳ vọng trung tâm của mẫu số liệu" },
    { en: "Median", vi: "Số trung vị", cat: "prob", sym: "Mₑ = Q₂", note: "Giá trị đứng giữa khi sắp xếp mẫu tăng dần" },
    { en: "Mode", vi: "Mốt (Giá trị xuất hiện nhiều nhất)", cat: "prob", sym: "M₀", note: "Giá trị có tần số lớn nhất trong mẫu" },
    { en: "Quartile / IQR", vi: "Tứ phân vị / Khoảng tứ phân vị", cat: "prob", sym: "ΔQ = Q₃ − Q₁", note: "Dùng phát hiện giá trị ngoại lệ (Outliers)" },
    { en: "Variance / Standard deviation", vi: "Phương sai / Độ lệch chuẩn", cat: "prob", sym: "s² và s = √s²", note: "Đo mức độ phân tán của mẫu quanh số trung bình" },
    { en: "Expected value", vi: "Kỳ vọng toán học", cat: "prob", sym: "E(X) = ∑ xᵢ·pᵢ", note: "Giá trị trung bình lý thuyết của biến ngẫu nhiên" },

    // Lượng giác & Số học
    { en: "Sine / Cosine / Tangent", vi: "Sin / Côsin / Tang", cat: "trig", sym: "sin²x + cos²x = 1", note: "Tỉ số lượng giác trong tam giác vuông & đường tròn đơn vị" },
    { en: "Radian", vi: "Radian (Đơn vị đo góc)", cat: "trig", sym: "π rad = 180°", note: "1 rad ≈ 57°17'45\"" },
    { en: "Period / Amplitude", vi: "Chu kỳ / Biên độ", cat: "trig", sym: "T = 2π/|ω|", note: "y = A·sin(ωx + φ) có biên độ |A|, chu kỳ 2π/|ω|" },
    { en: "Law of Sines / Cosines", vi: "Định lý Sin / Định lý Côsin", cat: "trig", sym: "a² = b² + c² − 2bc·cosA", note: "Giải tam giác thường trong Toán 10" },
    { en: "Prime / Composite number", vi: "Số nguyên tố / Hợp số", cat: "trig", sym: "2, 3, 5, 7, 11...", note: "Số nguyên tố chỉ chia hết cho 1 và chính nó" },
    { en: "Integer / Rational / Irrational", vi: "Số nguyên / Hữu tỉ / Vô tỉ", cat: "trig", sym: "ℤ ⊂ ℚ ⊂ ℝ", note: "Natural numbers (ℕ), Real numbers (ℝ)" },
    { en: "GCD / LCM", vi: "Ước chung lớn nhất / Bội chung nhỏ nhất", cat: "trig", sym: "ƯCLN(a,b), BCNN(a,b)", note: "GCD (Greatest Common Divisor), LCM (Least Common Multiple)" },
    { en: "Scientific notation", vi: "Dạng chuẩn khoa học", cat: "trig", sym: "a × 10ⁿ (1 ≤ a < 10)", note: "Thường gặp trong bấm máy Casio & SAT" }
  ];

  // =========================================================================
  // UTILITY HELPERS
  // =========================================================================
  function toast(msg) {
    if (typeof window.showToast === "function") {
      window.showToast(msg);
    } else {
      console.log("[PMATH Suite]", msg);
    }
  }

  function removeVietnameseTones(str) {
    return (str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  function ensureOverlayHost() {
    let host = document.getElementById("pmathTeachingOverlayHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "pmathTeachingOverlayHost";
      host.className = "pmath-teaching-overlay-host";
      document.body.appendChild(host);
    }
    return host;
  }

  function uid(prefix) {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
  }

  // Generic smooth pointer drag helper
  function makeDraggable(el, handleEl, onEnd) {
    let dragging = false;
    let startX = 0, startY = 0, origLeft = 0, origTop = 0;

    handleEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, select, input")) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = el.getBoundingClientRect();
      origLeft = rect.left;
      origTop = rect.top;
      el.style.right = "auto";
      el.style.bottom = "auto";
      el.style.left = origLeft + "px";
      el.style.top = origTop + "px";
      try { handleEl.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
    });

    handleEl.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const nx = Math.max(4, Math.min(window.innerWidth - 40, origLeft + (e.clientX - startX)));
      const ny = Math.max(4, Math.min(window.innerHeight - 32, origTop + (e.clientY - startY)));
      el.style.left = nx + "px";
      el.style.top = ny + "px";
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (typeof onEnd === "function") onEnd();
    };
    handleEl.addEventListener("pointerup", endDrag);
    handleEl.addEventListener("pointercancel", endDrag);
  }

  // Generic smooth pointer resize helper
  function makeResizable(el, resizeEl, minW, minH, onEnd) {
    let resizing = false;
    let startX = 0, startY = 0, origW = 0, origH = 0;

    resizeEl.addEventListener("pointerdown", (e) => {
      resizing = true;
      startX = e.clientX;
      startY = e.clientY;
      origW = el.offsetWidth;
      origH = el.offsetHeight;
      try { resizeEl.setPointerCapture(e.pointerId); } catch (_) {}
      e.stopPropagation();
      e.preventDefault();
    });

    resizeEl.addEventListener("pointermove", (e) => {
      if (!resizing) return;
      el.style.width = Math.max(minW, origW + (e.clientX - startX)) + "px";
      el.style.height = Math.max(minH, origH + (e.clientY - startY)) + "px";
    });

    const endResize = () => {
      if (!resizing) return;
      resizing = false;
      if (typeof onEnd === "function") onEnd();
    };
    resizeEl.addEventListener("pointerup", endResize);
    resizeEl.addEventListener("pointercancel", endResize);
  }

  // =========================================================================
  // 1. STUDY TAPE / MASKING TAPE ENGINE
  // =========================================================================
  let tapes = [];
  let tapeDrawMode = false;
  let activeTapeColor = "yellow";

  function loadTapes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_TAPES) || "[]");
      if (Array.isArray(saved)) tapes = saved;
    } catch (_) {
      tapes = [];
    }
    renderAllTapes();
  }

  function saveTapes() {
    try {
      localStorage.setItem(STORAGE_TAPES, JSON.stringify(tapes));
    } catch (_) {}
  }

  function renderAllTapes() {
    const host = ensureOverlayHost();
    host.querySelectorAll(".pmath-study-tape").forEach((n) => n.remove());
    tapes.forEach((t) => mountTapeElement(t));
    updateTapeHudCount();
  }

  function mountTapeElement(tape) {
    const host = ensureOverlayHost();
    const el = document.createElement("div");
    el.className = `pmath-study-tape tape-${tape.color || "yellow"}${tape.revealed ? " revealed" : ""}`;
    el.dataset.id = tape.id;
    el.style.left = tape.x + "px";
    el.style.top = tape.y + "px";
    el.style.width = tape.w + "px";
    el.style.height = tape.h + "px";

    el.innerHTML = `
      <div class="pmath-tape-body" title="Bấm để lật mở / che lại nội dung">
        <span class="pmath-tape-badge">${tape.revealed ? "👁 Đang mở (Bấm để che)" : "🙈 Bấm để mở đáp án"}</span>
      </div>
      <div class="pmath-tape-controls">
        <button type="button" class="pmath-tape-drag" title="Kéo di chuyển băng dán">✥</button>
        <button type="button" class="pmath-tape-color" title="Đổi màu băng dán">🎨</button>
        <button type="button" class="pmath-tape-del" title="Xóa băng dán">✕</button>
      </div>
      <div class="pmath-tape-resize" title="Kéo để đổi kích thước"></div>
    `;

    const bodyEl = el.querySelector(".pmath-tape-body");
    bodyEl.addEventListener("click", (e) => {
      e.stopPropagation();
      tape.revealed = !tape.revealed;
      el.classList.toggle("revealed", tape.revealed);
      el.querySelector(".pmath-tape-badge").textContent = tape.revealed
        ? "👁 Đang mở (Bấm để che)"
        : "🙈 Bấm để mở đáp án";
      saveTapes();
    });

    const colorCycle = ["yellow", "blue", "stripe", "dark"];
    el.querySelector(".pmath-tape-color").addEventListener("click", (e) => {
      e.stopPropagation();
      const idx = colorCycle.indexOf(tape.color || "yellow");
      tape.color = colorCycle[(idx + 1) % colorCycle.length];
      colorCycle.forEach((c) => el.classList.remove("tape-" + c));
      el.classList.add("tape-" + tape.color);
      saveTapes();
    });

    el.querySelector(".pmath-tape-del").addEventListener("click", (e) => {
      e.stopPropagation();
      tapes = tapes.filter((x) => x.id !== tape.id);
      el.remove();
      saveTapes();
      updateTapeHudCount();
    });

    makeDraggable(el, el.querySelector(".pmath-tape-drag"), () => {
      tape.x = parseFloat(el.style.left) || tape.x;
      tape.y = parseFloat(el.style.top) || tape.y;
      saveTapes();
    });

    makeResizable(el, el.querySelector(".pmath-tape-resize"), 90, 32, () => {
      tape.w = el.offsetWidth;
      tape.h = el.offsetHeight;
      saveTapes();
    });

    host.appendChild(el);
  }

  function addQuickTape(x, y, w, h) {
    const tape = {
      id: uid("tape"),
      x: x !== undefined ? x : Math.round(window.innerWidth / 2 - 140 + (Math.random() * 40 - 20)),
      y: y !== undefined ? y : Math.round(window.innerHeight / 2 - 36 + (Math.random() * 40 - 20)),
      w: w || 280,
      h: h || 64,
      color: activeTapeColor,
      revealed: false
    };
    tapes.push(tape);
    mountTapeElement(tape);
    saveTapes();
    updateTapeHudCount();
  }

  function setAllTapesRevealed(revealed) {
    tapes.forEach((t) => { t.revealed = revealed; });
    renderAllTapes();
    saveTapes();
    toast(revealed ? "👁 Đã lật mở toàn bộ băng dán." : "🙈 Đã che lại toàn bộ băng dán.");
  }

  function clearAllTapes() {
    if (!tapes.length) return;
    tapes = [];
    renderAllTapes();
    saveTapes();
    toast("🗑 Đã xóa toàn bộ băng dán che đáp án.");
  }

  function ensureTapeHud() {
    let hud = document.getElementById("pmathTapeHud");
    if (!hud) {
      hud = document.createElement("div");
      hud.id = "pmathTapeHud";
      hud.className = "pmath-floating-hud";
      hud.style.display = "none";
      hud.innerHTML = `
        <span class="hud-title">🙈 Chế độ Băng dán che đáp án <b id="pmathTapeCount">(0)</b></span>
        <span class="hud-sep"></span>
        <button type="button" class="hud-btn primary" id="pmathTapeQuickAddBtn">+ Dán nhanh</button>
        <button type="button" class="hud-btn" id="pmathTapeRevealAllBtn">👁 Mở hết</button>
        <button type="button" class="hud-btn" id="pmathTapeHideAllBtn">🙈 Che hết</button>
        <button type="button" class="hud-btn danger" id="pmathTapeClearBtn">🗑 Xóa hết</button>
        <button type="button" class="hud-btn close" id="pmathTapeDoneBtn">✓ Xong (Esc)</button>
      `;
      document.body.appendChild(hud);

      hud.querySelector("#pmathTapeQuickAddBtn").addEventListener("click", () => addQuickTape());
      hud.querySelector("#pmathTapeRevealAllBtn").addEventListener("click", () => setAllTapesRevealed(true));
      hud.querySelector("#pmathTapeHideAllBtn").addEventListener("click", () => setAllTapesRevealed(false));
      hud.querySelector("#pmathTapeClearBtn").addEventListener("click", clearAllTapes);
      hud.querySelector("#pmathTapeDoneBtn").addEventListener("click", () => toggleTapeDrawMode(false));
    }
    return hud;
  }

  function updateTapeHudCount() {
    const c = document.getElementById("pmathTapeCount");
    if (c) c.textContent = `(${tapes.length})`;
  }

  function toggleTapeDrawMode(forceState) {
    const next = typeof forceState === "boolean" ? forceState : !tapeDrawMode;
    tapeDrawMode = next;
    const hud = ensureTapeHud();
    let drawLayer = document.getElementById("pmathTapeDrawLayer");

    if (tapeDrawMode) {
      hud.style.display = "flex";
      updateTapeHudCount();
      if (!drawLayer) {
        drawLayer = document.createElement("div");
        drawLayer.id = "pmathTapeDrawLayer";
        drawLayer.className = "pmath-tape-draw-layer";
        document.body.appendChild(drawLayer);

        let drawing = false, sx = 0, sy = 0, preview = null;
        drawLayer.addEventListener("pointerdown", (e) => {
          drawing = true;
          sx = e.clientX;
          sy = e.clientY;
          preview = document.createElement("div");
          preview.className = "pmath-tape-draw-preview";
          preview.style.left = sx + "px";
          preview.style.top = sy + "px";
          drawLayer.appendChild(preview);
        });
        drawLayer.addEventListener("pointermove", (e) => {
          if (!drawing || !preview) return;
          const x = Math.min(sx, e.clientX);
          const y = Math.min(sy, e.clientY);
          const w = Math.abs(e.clientX - sx);
          const h = Math.abs(e.clientY - sy);
          preview.style.left = x + "px";
          preview.style.top = y + "px";
          preview.style.width = w + "px";
          preview.style.height = h + "px";
        });
        drawLayer.addEventListener("pointerup", (e) => {
          if (!drawing) return;
          drawing = false;
          if (preview) preview.remove();
          const x = Math.min(sx, e.clientX);
          const y = Math.min(sy, e.clientY);
          const w = Math.abs(e.clientX - sx);
          const h = Math.abs(e.clientY - sy);
          if (w >= 40 && h >= 22) {
            addQuickTape(x, y, w, h);
          }
          // Auto exit draw layer after creating one tape so teacher can immediately click to reveal/write
          toggleTapeDrawMode(false);
          toast("🙈 Đã dán băng che! Bấm trực tiếp vào băng dán để lật mở/che lại.");
        });
      }
      drawLayer.style.display = "block";
      toast("🙈 Kéo chuột khoanh vùng để dán băng che đáp án (nhấn Esc để thoát).");
    } else {
      if (drawLayer) drawLayer.style.display = "none";
      if (tapes.length === 0) hud.style.display = "none";
      else hud.style.display = "none";
    }
  }

  // =========================================================================
  // 2. LECTURE VIDEO RECORDER + DRAGGABLE WEBCAM PIP
  // =========================================================================
  let webcamStream = null;
  let mediaRecorder = null;
  let recordedChunks = [];
  let recordTimerInterval = null;
  let recordSeconds = 0;
  let activeStreamsToStop = [];
  let audioCtxForMix = null;

  async function toggleWebcamPip() {
    const existing = document.getElementById("pmathWebcamPip");
    if (existing) {
      stopWebcamPip();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast("❌ Trình duyệt không hỗ trợ Webcam (yêu cầu HTTPS hoặc localhost).");
      return;
    }

    try {
      webcamStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
        audio: false
      });

      const pip = document.createElement("div");
      pip.id = "pmathWebcamPip";
      pip.className = "pmath-webcam-pip shape-circle frame-emerald";
      pip.style.right = "24px";
      pip.style.bottom = "24px";
      pip.style.width = "190px";
      pip.style.height = "190px";

      pip.innerHTML = `
        <video id="pmathWebcamVideo" autoplay muted playsinline></video>
        <div class="pmath-webcam-bar">
          <button type="button" id="pmathCamShapeBtn" title="Đổi khung Tròn / Chữ nhật">◯</button>
          <button type="button" id="pmathCamMirrorBtn" title="Lật gương">⇄</button>
          <button type="button" id="pmathCamFrameBtn" title="Đổi viền khung">🎨</button>
          <button type="button" id="pmathCamCloseBtn" title="Tắt Webcam">✕</button>
        </div>
        <div class="pmath-webcam-resize" title="Kéo chỉnh kích thước Webcam"></div>
      `;

      document.body.appendChild(pip);
      const vid = pip.querySelector("#pmathWebcamVideo");
      vid.srcObject = webcamStream;

      const frames = ["frame-emerald", "frame-blue", "frame-chalk", "frame-minimal"];
      let frameIdx = 0;

      pip.querySelector("#pmathCamShapeBtn").addEventListener("click", (e) => {
        e.stopPropagation();
        const isCircle = pip.classList.toggle("shape-circle");
        if (!isCircle) {
          pip.style.width = "260px";
          pip.style.height = "168px";
        } else {
          const s = Math.min(pip.offsetWidth, 210);
          pip.style.width = s + "px";
          pip.style.height = s + "px";
        }
      });

      pip.querySelector("#pmathCamMirrorBtn").addEventListener("click", (e) => {
        e.stopPropagation();
        vid.classList.toggle("unmirrored");
      });

      pip.querySelector("#pmathCamFrameBtn").addEventListener("click", (e) => {
        e.stopPropagation();
        frames.forEach((f) => pip.classList.remove(f));
        frameIdx = (frameIdx + 1) % frames.length;
        pip.classList.add(frames[frameIdx]);
      });

      pip.querySelector("#pmathCamCloseBtn").addEventListener("click", (e) => {
        e.stopPropagation();
        stopWebcamPip();
      });

      makeDraggable(pip, pip);
      makeResizable(pip, pip.querySelector(".pmath-webcam-resize"), 120, 120);
      toast("📷 Đã bật Webcam giảng dạy! Kéo thả tự do đến góc phù hợp.");
    } catch (err) {
      toast("❌ Không thể mở Webcam: " + (err.message || "Chưa cấp quyền camera."));
    }
  }

  function stopWebcamPip() {
    if (webcamStream) {
      webcamStream.getTracks().forEach((t) => t.stop());
      webcamStream = null;
    }
    const pip = document.getElementById("pmathWebcamPip");
    if (pip) pip.remove();
    toast("📷 Đã tắt Webcam.");
  }

  function formatRecTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function ensureRecorderHud() {
    let hud = document.getElementById("pmathRecorderHud");
    if (!hud) {
      hud = document.createElement("div");
      hud.id = "pmathRecorderHud";
      hud.className = "pmath-recorder-hud";
      hud.style.display = "none";
      hud.innerHTML = `
        <span class="rec-dot"></span>
        <span class="rec-label">REC</span>
        <span class="rec-timer" id="pmathRecTimer">00:00</span>
        <button type="button" class="rec-btn" id="pmathRecPauseBtn" title="Tạm dừng / Tiếp tục">⏸ Tạm dừng</button>
        <button type="button" class="rec-btn stop" id="pmathRecStopBtn" title="Dừng và tải video bài giảng">⏹ Dừng &amp; Lưu</button>
      `;
      document.body.appendChild(hud);

      hud.querySelector("#pmathRecPauseBtn").addEventListener("click", () => {
        if (!mediaRecorder) return;
        if (mediaRecorder.state === "recording") {
          mediaRecorder.pause();
          hud.classList.add("paused");
          hud.querySelector("#pmathRecPauseBtn").textContent = "▶ Tiếp tục";
          toast("⏸ Đã tạm dừng quay video bài giảng.");
        } else if (mediaRecorder.state === "paused") {
          mediaRecorder.resume();
          hud.classList.remove("paused");
          hud.querySelector("#pmathRecPauseBtn").textContent = "⏸ Tạm dừng";
          toast("🔴 Tiếp tục quay video bài giảng.");
        }
      });

      hud.querySelector("#pmathRecStopBtn").addEventListener("click", () => {
        stopLectureRecording();
      });

      makeDraggable(hud, hud);
    }
    return hud;
  }

  async function startLectureRecording() {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      stopLectureRecording();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      toast("❌ Trình duyệt này không hỗ trợ quay màn hình (hãy dùng Chrome hoặc Edge trên máy tính).");
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30, max: 60 } },
        audio: true
      });
      activeStreamsToStop = [displayStream];

      // Capture microphone with Web Audio noise suppression & high-pass filter
      let combinedTracks = [...displayStream.getVideoTracks()];
      try {
        const micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        });
        activeStreamsToStop.push(micStream);

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          audioCtxForMix = new AudioCtx();
          const dest = audioCtxForMix.createMediaStreamDestination();

          // Mic chain: High-pass 85Hz (cut AC/fan hum) -> Compressor -> Destination
          const micSrc = audioCtxForMix.createMediaStreamSource(micStream);
          const hpFilter = audioCtxForMix.createBiquadFilter();
          hpFilter.type = "highpass";
          hpFilter.frequency.value = 85;
          const comp = audioCtxForMix.createDynamicsCompressor();
          comp.threshold.value = -24;
          comp.ratio.value = 4;
          micSrc.connect(hpFilter);
          hpFilter.connect(comp);
          comp.connect(dest);

          // Mix system audio if available
          if (displayStream.getAudioTracks().length > 0) {
            const sysSrc = audioCtxForMix.createMediaStreamSource(displayStream);
            sysSrc.connect(dest);
          }

          combinedTracks.push(...dest.stream.getAudioTracks());
        } else {
          combinedTracks.push(...micStream.getAudioTracks());
        }
      } catch (_) {
        // Proceed with display audio only if mic unavailable
        if (displayStream.getAudioTracks().length > 0) {
          combinedTracks.push(...displayStream.getAudioTracks());
        }
      }

      const finalStream = new MediaStream(combinedTracks);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
          ? "video/webm;codecs=vp8,opus"
          : "video/webm";

      recordedChunks = [];
      mediaRecorder = new MediaRecorder(finalStream, { mimeType, videoBitsPerSecond: 3500000 });

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const now = new Date();
        const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}h${String(now.getMinutes()).padStart(2, "0")}`;
        const a = document.createElement("a");
        a.href = url;
        a.download = `PMATH_BaiGiang_${stamp}.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        toast("🎬 Đã lưu video bài giảng (.webm) về máy tính!");
      };

      // Stop cleanly if user clicks browser's native "Stop sharing"
      displayStream.getVideoTracks()[0].addEventListener("ended", () => {
        stopLectureRecording();
      });

      mediaRecorder.start(1000);
      recordSeconds = 0;
      const hud = ensureRecorderHud();
      hud.style.display = "flex";
      hud.classList.remove("paused");
      hud.querySelector("#pmathRecPauseBtn").textContent = "⏸ Tạm dừng";
      hud.querySelector("#pmathRecTimer").textContent = "00:00";

      clearInterval(recordTimerInterval);
      recordTimerInterval = setInterval(() => {
        if (mediaRecorder && mediaRecorder.state === "recording") {
          recordSeconds++;
          const timerEl = document.getElementById("pmathRecTimer");
          if (timerEl) timerEl.textContent = formatRecTime(recordSeconds);
        }
      }, 1000);

      toast("🔴 Đang quay video bài giảng (đã bật lọc ồn micro)!");
    } catch (err) {
      if (err && err.name !== "NotAllowedError") {
        toast("❌ Không thể bắt đầu quay: " + (err.message || "Lỗi thiết bị."));
      }
    }
  }

  function stopLectureRecording() {
    clearInterval(recordTimerInterval);
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try { mediaRecorder.stop(); } catch (_) {}
    }
    activeStreamsToStop.forEach((s) => s.getTracks().forEach((t) => t.stop()));
    activeStreamsToStop = [];
    if (audioCtxForMix) {
      try { audioCtxForMix.close(); } catch (_) {}
      audioCtxForMix = null;
    }
    const hud = document.getElementById("pmathRecorderHud");
    if (hud) hud.style.display = "none";
  }

  // =========================================================================
  // 3. STICKY NOTES & HIGHLIGHT CALLOUTS
  // =========================================================================
  let stickyNotes = [];

  function loadStickyNotes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_NOTES) || "[]");
      if (Array.isArray(saved)) stickyNotes = saved;
    } catch (_) {
      stickyNotes = [];
    }
    renderAllStickyNotes();
  }

  function saveStickyNotes() {
    try {
      localStorage.setItem(STORAGE_NOTES, JSON.stringify(stickyNotes));
    } catch (_) {}
  }

  function renderAllStickyNotes() {
    const host = ensureOverlayHost();
    host.querySelectorAll(".pmath-sticky-note").forEach((n) => n.remove());
    stickyNotes.forEach((n) => mountStickyNoteElement(n));
  }

  function mountStickyNoteElement(note) {
    const host = ensureOverlayHost();
    const el = document.createElement("div");
    el.className = `pmath-sticky-note sticky-${note.color || "yellow"}${note.collapsed ? " collapsed" : ""}`;
    el.dataset.id = note.id;
    el.style.left = note.x + "px";
    el.style.top = note.y + "px";
    el.style.width = note.w + "px";
    if (!note.collapsed) el.style.height = note.h + "px";

    el.innerHTML = `
      <div class="pmath-sticky-header">
        <span class="pmath-sticky-title" contenteditable="true" spellcheck="false"></span>
        <div class="pmath-sticky-actions">
          <button type="button" class="st-btn st-color" title="Đổi màu">🎨</button>
          <button type="button" class="st-btn st-collapse" title="Thu gọn / Mở rộng">${note.collapsed ? "▢" : "—"}</button>
          <button type="button" class="st-btn st-del" title="Xóa ghi chú">✕</button>
        </div>
      </div>
      <div class="pmath-sticky-body" contenteditable="true" spellcheck="false" data-placeholder="${note.placeholder || "Nhập ghi chú..."}"></div>
      <div class="pmath-sticky-resize" title="Kéo đổi kích thước"></div>
    `;

    const titleEl = el.querySelector(".pmath-sticky-title");
    const bodyEl = el.querySelector(".pmath-sticky-body");
    titleEl.textContent = note.title || "📝 Ghi chú";
    bodyEl.textContent = note.text || "";

    titleEl.addEventListener("input", () => {
      note.title = titleEl.textContent;
      saveStickyNotes();
    });
    bodyEl.addEventListener("input", () => {
      note.text = bodyEl.textContent;
      saveStickyNotes();
    });

    const colors = ["yellow", "rose", "emerald", "sky"];
    el.querySelector(".st-color").addEventListener("click", (e) => {
      e.stopPropagation();
      const idx = colors.indexOf(note.color || "yellow");
      note.color = colors[(idx + 1) % colors.length];
      colors.forEach((c) => el.classList.remove("sticky-" + c));
      el.classList.add("sticky-" + note.color);
      saveStickyNotes();
    });

    el.querySelector(".st-collapse").addEventListener("click", (e) => {
      e.stopPropagation();
      note.collapsed = !note.collapsed;
      el.classList.toggle("collapsed", note.collapsed);
      e.currentTarget.textContent = note.collapsed ? "▢" : "—";
      if (note.collapsed) el.style.height = "auto";
      else el.style.height = note.h + "px";
      saveStickyNotes();
    });

    el.querySelector(".st-del").addEventListener("click", (e) => {
      e.stopPropagation();
      stickyNotes = stickyNotes.filter((x) => x.id !== note.id);
      el.remove();
      saveStickyNotes();
    });

    makeDraggable(el, el.querySelector(".pmath-sticky-header"), () => {
      note.x = parseFloat(el.style.left) || note.x;
      note.y = parseFloat(el.style.top) || note.y;
      saveStickyNotes();
    });

    makeResizable(el, el.querySelector(".pmath-sticky-resize"), 190, 120, () => {
      note.w = el.offsetWidth;
      note.h = el.offsetHeight;
      saveStickyNotes();
    });

    host.appendChild(el);
  }

  function addStickyNote(presetKey = "note") {
    const p = STICKY_PRESETS[presetKey] || STICKY_PRESETS.note;
    const offset = (stickyNotes.length % 6) * 24;
    const note = {
      id: uid("sticky"),
      title: p.title,
      text: "",
      placeholder: p.placeholder,
      color: p.color,
      x: Math.round(window.innerWidth / 2 - 135 + offset),
      y: Math.round(120 + offset),
      w: 270,
      h: 190,
      collapsed: false
    };
    stickyNotes.push(note);
    mountStickyNoteElement(note);
    saveStickyNotes();
    toast(`📌 Đã thêm ${p.title}!`);
  }

  // =========================================================================
  // 4. SNIP & PASTE REGION CAPTURE (CHỤP CẮT VÙNG ẢNH NHANH)
  // =========================================================================
  function startSnipCapture() {
    let overlay = document.getElementById("pmathSnipOverlay");
    if (overlay) overlay.remove();

    overlay = document.createElement("div");
    overlay.id = "pmathSnipOverlay";
    overlay.className = "pmath-snip-overlay";
    overlay.innerHTML = `<div class="pmath-snip-hint">✂️ Kéo chuột khoanh vùng cần cắt trên bảng viết hoặc hình 3D (Nhấn Esc để hủy)</div>`;
    document.body.appendChild(overlay);

    let dragging = false, sx = 0, sy = 0, box = null;

    const cleanup = () => {
      if (overlay && overlay.parentNode) overlay.remove();
      window.removeEventListener("keydown", onEsc);
    };

    const onEsc = (e) => {
      if (e.key === "Escape") cleanup();
    };
    window.addEventListener("keydown", onEsc);

    overlay.addEventListener("pointerdown", (e) => {
      dragging = true;
      sx = e.clientX;
      sy = e.clientY;
      box = document.createElement("div");
      box.className = "pmath-snip-box";
      box.style.left = sx + "px";
      box.style.top = sy + "px";
      overlay.appendChild(box);
    });

    overlay.addEventListener("pointermove", (e) => {
      if (!dragging || !box) return;
      const x = Math.min(sx, e.clientX);
      const y = Math.min(sy, e.clientY);
      const w = Math.abs(e.clientX - sx);
      const h = Math.abs(e.clientY - sy);
      box.style.left = x + "px";
      box.style.top = y + "px";
      box.style.width = w + "px";
      box.style.height = h + "px";
    });

    overlay.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      const rx = Math.min(sx, e.clientX);
      const ry = Math.min(sy, e.clientY);
      const rw = Math.abs(e.clientX - sx);
      const rh = Math.abs(e.clientY - sy);
      cleanup();

      if (rw < 16 || rh < 16) {
        toast("✂️ Vùng cắt quá nhỏ, hãy kéo rộng hơn.");
        return;
      }

      captureCanvasRegion(rx, ry, rw, rh);
    });
  }

  function captureCanvasRegion(rx, ry, rw, rh) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const out = document.createElement("canvas");
    out.width = Math.round(rw * dpr);
    out.height = Math.round(rh * dpr);
    const ctx = out.getContext("2d");

    // Fill clean background
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    ctx.fillStyle = isDark ? "#111827" : "#ffffff";
    ctx.fillRect(0, 0, out.width, out.height);

    // Composite all visible canvases intersecting the selection rect
    const canvases = Array.from(document.querySelectorAll("canvas")).filter((c) => {
      const r = c.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.right > rx && r.left < rx + rw && r.bottom > ry && r.top < ry + rh;
    });

    let drewCount = 0;
    canvases.forEach((c) => {
      const cr = c.getBoundingClientRect();
      const ix1 = Math.max(rx, cr.left);
      const iy1 = Math.max(ry, cr.top);
      const ix2 = Math.min(rx + rw, cr.right);
      const iy2 = Math.min(ry + rh, cr.bottom);
      if (ix2 <= ix1 || iy2 <= iy1) return;

      const scaleX = c.width / cr.width;
      const scaleY = c.height / cr.height;

      const srcX = (ix1 - cr.left) * scaleX;
      const srcY = (iy1 - cr.top) * scaleY;
      const srcW = (ix2 - ix1) * scaleX;
      const srcH = (iy2 - iy1) * scaleY;

      const dstX = (ix1 - rx) * dpr;
      const dstY = (iy1 - ry) * dpr;
      const dstW = (ix2 - ix1) * dpr;
      const dstH = (iy2 - iy1) * dpr;

      try {
        ctx.drawImage(c, srcX, srcY, srcW, srcH, dstX, dstY, dstW, dstH);
        drewCount++;
      } catch (_) {}
    });

    if (drewCount === 0) {
      toast("⚠️ Vùng chọn không chứa khung bảng viết hoặc hình vẽ 3D.");
      return;
    }

    const dataUrl = out.toDataURL("image/png");
    showSnipResultModal(dataUrl, rw, rh, out);
  }

  function showSnipResultModal(dataUrl, w, h, canvasEl) {
    const old = document.getElementById("pmathSnipResultModal");
    if (old) old.remove();

    const modal = document.createElement("div");
    modal.id = "pmathSnipResultModal";
    modal.className = "pmath-snip-modal-backdrop";
    modal.innerHTML = `
      <div class="pmath-snip-modal">
        <div class="pmath-snip-modal-header">
          <strong>✂️ Ảnh vừa cắt (${Math.round(w)} × ${Math.round(h)} px)</strong>
          <button type="button" class="pmath-snip-close" aria-label="Đóng">✕</button>
        </div>
        <div class="pmath-snip-preview-wrap">
          <img src="${dataUrl}" alt="Ảnh cắt nhanh" />
        </div>
        <div class="pmath-snip-actions">
          <button type="button" class="snip-btn primary" id="snipPinBtn">📌 Ghim nổi lên bảng</button>
          <button type="button" class="snip-btn" id="snipCopyBtn">📋 Sao chép (Ctrl+V)</button>
          <button type="button" class="snip-btn" id="snipDownloadBtn">⬇ Tải PNG</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector(".pmath-snip-close").addEventListener("click", () => modal.remove());
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.remove();
    });

    modal.querySelector("#snipPinBtn").addEventListener("click", () => {
      pinSnipImageCard(dataUrl, Math.min(w, 460), Math.min(h, 360));
      modal.remove();
    });

    modal.querySelector("#snipCopyBtn").addEventListener("click", () => {
      canvasEl.toBlob(async (blob) => {
        try {
          if (navigator.clipboard && window.ClipboardItem) {
            await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
            toast("📋 Đã sao chép ảnh! Nhấn Ctrl+V để dán trực tiếp vào trang bài giảng.");
          } else {
            toast("⚠️ Trình duyệt không hỗ trợ Clipboard ảnh, hãy dùng 'Ghim nổi' hoặc 'Tải PNG'.");
          }
        } catch (err) {
          toast("⚠️ Không thể ghi Clipboard: " + (err.message || "hãy tải PNG."));
        }
        modal.remove();
      }, "image/png");
    });

    modal.querySelector("#snipDownloadBtn").addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `PMATH_Snip_${Date.now()}.png`;
      a.click();
      toast("⬇ Đã tải ảnh cắt PNG về máy.");
      modal.remove();
    });
  }

  function pinSnipImageCard(dataUrl, w, h) {
    const host = ensureOverlayHost();
    const card = document.createElement("div");
    card.className = "pmath-pinned-snip";
    card.style.left = Math.max(40, Math.round(window.innerWidth / 2 - w / 2)) + "px";
    card.style.top = "90px";
    card.style.width = Math.max(180, Math.round(w)) + "px";
    card.style.height = Math.max(120, Math.round(h + 30)) + "px";

    card.innerHTML = `
      <div class="pmath-pinned-snip-bar">
        <span>📌 Hình ghim tham chiếu</span>
        <button type="button" class="snip-del-btn" title="Đóng hình ghim">✕</button>
      </div>
      <div class="pmath-pinned-snip-img"><img src="${dataUrl}" alt="Hình ghim" draggable="false" /></div>
      <div class="pmath-pinned-snip-resize" title="Kéo đổi kích thước"></div>
    `;

    card.querySelector(".snip-del-btn").addEventListener("click", () => card.remove());
    makeDraggable(card, card.querySelector(".pmath-pinned-snip-bar"));
    makeResizable(card, card.querySelector(".pmath-pinned-snip-resize"), 140, 100);
    host.appendChild(card);
    toast("📌 Đã ghim ảnh nổi lên bảng! Kéo thả tự do khi viết bài giải.");
  }

  // =========================================================================
  // 5. VIETNAMESE HANDWRITING & MATH FONTS
  // =========================================================================
  let activeCanvasFontFamily = "";

  // Patch CanvasRenderingContext2D.prototype.font for #root whiteboard canvases
  // so committed text (T tool) renders in the selected Vietnamese handwriting font too!
  (function installWhiteboardCanvasFontHook() {
    if (window.__pmathCanvasFontHookInstalled) return;
    window.__pmathCanvasFontHookInstalled = true;
    const desc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "font");
    if (!desc || !desc.set || !desc.get) return;
    Object.defineProperty(CanvasRenderingContext2D.prototype, "font", {
      configurable: true,
      get() {
        return desc.get.call(this);
      },
      set(val) {
        if (
          activeCanvasFontFamily &&
          typeof val === "string" &&
          this.canvas &&
          this.canvas.closest &&
          this.canvas.closest("#root") &&
          !val.includes("KaTeX") &&
          !val.includes("AxMath") &&
          (val.includes("Segoe UI") || val.includes("Comic Neue") || val.includes("sans-serif") || val.includes("cursive"))
        ) {
          const m = val.match(/^((?:italic\s+|bold\s+|\d{3}\s+)*\d+(?:\.\d+)?px)\s+/i);
          if (m) {
            return desc.set.call(this, `${m[1]} ${activeCanvasFontFamily}`);
          }
        }
        return desc.set.call(this, val);
      }
    });
  })();

  function applyHandFont(fontId) {
    const f = HAND_FONTS.find((x) => x.id === fontId) || HAND_FONTS[0];
    activeCanvasFontFamily = f.id === "default" ? "" : f.family;
    document.documentElement.style.setProperty("--pmath-hand-font", f.family);
    try { localStorage.setItem(STORAGE_FONT, f.id); } catch (_) {}

    let styleTag = document.getElementById("pmathDynamicFontStyle");
    if (!styleTag) {
      styleTag = document.createElement("style");
      styleTag.id = "pmathDynamicFontStyle";
      document.head.appendChild(styleTag);
    }
    if (f.id === "default") {
      styleTag.textContent = "";
    } else {
      styleTag.textContent = `
        .pmath-sticky-body, .pmath-sticky-title, #root .text-box, #root .text-box * {
          font-family: ${f.family} !important;
        }
      `;
    }
    document.querySelectorAll(".pmath-font-chip").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.fontId === f.id);
    });
    // Trigger immediate whiteboard canvas redraw so committed T-tool text updates live
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => window.dispatchEvent(new Event("resize")));
    } else {
      window.dispatchEvent(new Event("resize"));
    }
  }

  // =========================================================================
  // 7. PAPER TEMPLATES SWITCHER
  // =========================================================================
  function applyPaperTemplate(templateId) {
    PAPER_TEMPLATES.forEach((t) => document.body.classList.remove("pmath-paper-" + t.id));
    const chosen = PAPER_TEMPLATES.find((t) => t.id === templateId) || PAPER_TEMPLATES[0];
    if (chosen.id !== "default") {
      document.body.classList.add("pmath-paper-" + chosen.id);
    }
    try { localStorage.setItem(STORAGE_PAPER, chosen.id); } catch (_) {}
    document.querySelectorAll(".pmath-paper-chip").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.paperId === chosen.id);
    });
  }

  // =========================================================================
  // PAPER & FONT STUDIO POPOVER MODAL
  // =========================================================================
  function openPaperFontModal() {
    let modal = document.getElementById("pmathPaperFontModal");
    if (modal) {
      modal.style.display = "flex";
      return;
    }

    const curPaper = localStorage.getItem(STORAGE_PAPER) || "default";
    const curFont = localStorage.getItem(STORAGE_FONT) || "default";

    modal = document.createElement("div");
    modal.id = "pmathPaperFontModal";
    modal.className = "pmath-suite-modal-backdrop";
    modal.innerHTML = `
      <div class="pmath-suite-modal">
        <div class="pmath-suite-modal-header">
          <div>
            <h3>🎨 Mẫu nền giấy &amp; Phông chữ viết tay</h3>
            <small>Tùy biến không gian bảng viết bài giảng và ghi chú dính</small>
          </div>
          <button type="button" class="pmath-suite-close" id="closePaperFontModalBtn">✕</button>
        </div>
        <div class="pmath-suite-modal-body">
          <div class="suite-section-label">1. Chọn mẫu nền giấy (Áp dụng ngay cho Bảng viết)</div>
          <div class="pmath-paper-grid">
            ${PAPER_TEMPLATES.map((p) => `
              <button type="button" class="pmath-paper-chip${p.id === curPaper ? " active" : ""}" data-paper-id="${p.id}">
                <span class="paper-swatch paper-sw-${p.id}"></span>
                <div class="paper-meta">
                  <strong>${p.name}</strong>
                  <small>${p.desc}</small>
                </div>
              </button>
            `).join("")}
          </div>

          <div class="suite-section-label" style="margin-top:1.3rem;">2. Phông chữ viết tay tiếng Việt &amp; Toán chuẩn SGK</div>
          <div class="pmath-font-grid">
            ${HAND_FONTS.map((f) => `
              <button type="button" class="pmath-font-chip${f.id === curFont ? " active" : ""}" data-font-id="${f.id}">
                <strong class="font-name">${f.name}</strong>
                <span class="font-sample" style="font-family:${f.family};">${f.sample}</span>
              </button>
            `).join("")}
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector("#closePaperFontModalBtn").addEventListener("click", () => { modal.style.display = "none"; });
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

    modal.querySelectorAll(".pmath-paper-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyPaperTemplate(btn.dataset.paperId);
        toast("📄 Đã chuyển mẫu nền: " + btn.querySelector("strong").textContent);
      });
    });

    modal.querySelectorAll(".pmath-font-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyHandFont(btn.dataset.fontId);
        toast("✍️ Đã đổi phông chữ: " + btn.querySelector(".font-name").textContent);
      });
    });
  }

  // =========================================================================
  // 10. BILINGUAL MATH GLOSSARY MODAL
  // =========================================================================
  function openMathGlossaryModal() {
    let modal = document.getElementById("pmathGlossaryModal");
    if (modal) {
      modal.style.display = "flex";
      const inp = modal.querySelector("#pmathGlossarySearch");
      if (inp) setTimeout(() => inp.focus(), 50);
      return;
    }

    const categories = [
      { id: "all", label: "Tất cả" },
      { id: "algebra", label: "Đại số & Hàm số" },
      { id: "calculus", label: "Giải tích 12" },
      { id: "plane", label: "Hình học phẳng" },
      { id: "space3d", label: "Không gian Oxyz" },
      { id: "prob", label: "Xác suất & Thống kê" },
      { id: "trig", label: "Lượng giác & Số học" }
    ];

    modal = document.createElement("div");
    modal.id = "pmathGlossaryModal";
    modal.className = "pmath-suite-modal-backdrop";
    modal.innerHTML = `
      <div class="pmath-suite-modal glossary-modal">
        <div class="pmath-suite-modal-header">
          <div>
            <h3>🌐 Từ điển thuật ngữ Toán học Anh – Việt (THPT / SAT / ĐGNL)</h3>
            <small>${MATH_GLOSSARY.length} thuật ngữ chuẩn chương trình GDPT 2018 &amp; Toán quốc tế • Bấm để sao chép</small>
          </div>
          <button type="button" class="pmath-suite-close" id="closeGlossaryModalBtn">✕</button>
        </div>
        <div class="glossary-toolbar">
          <input type="text" id="pmathGlossarySearch" placeholder="Tìm tiếng Anh hoặc tiếng Việt (vd: asymptote, tiệm cận, vector, đạo hàm...)" autocomplete="off" />
          <div class="glossary-cats">
            ${categories.map((c, i) => `<button type="button" class="gloss-cat-btn${i === 0 ? " active" : ""}" data-cat="${c.id}">${c.label}</button>`).join("")}
          </div>
        </div>
        <div class="glossary-list" id="pmathGlossaryList"></div>
      </div>
    `;
    document.body.appendChild(modal);

    let activeCat = "all";
    const searchInput = modal.querySelector("#pmathGlossarySearch");
    const listEl = modal.querySelector("#pmathGlossaryList");

    function renderGlossary() {
      const q = removeVietnameseTones(searchInput.value.trim());
      const filtered = MATH_GLOSSARY.filter((item) => {
        if (activeCat !== "all" && item.cat !== activeCat) return false;
        if (!q) return true;
        return (
          removeVietnameseTones(item.en).includes(q) ||
          removeVietnameseTones(item.vi).includes(q) ||
          removeVietnameseTones(item.note).includes(q)
        );
      });

      if (!filtered.length) {
        listEl.innerHTML = `<div class="glossary-empty">Không tìm thấy thuật ngữ phù hợp với "${searchInput.value}".</div>`;
        return;
      }

      listEl.innerHTML = filtered.map((item) => `
        <div class="glossary-row" data-copy="${item.en} — ${item.vi} (${item.sym})">
          <div class="gloss-main">
            <span class="gloss-en">${item.en}</span>
            <span class="gloss-vi">${item.vi}</span>
          </div>
          <div class="gloss-sub">
            <code class="gloss-sym">${item.sym}</code>
            <span class="gloss-note">${item.note}</span>
          </div>
        </div>
      `).join("");

      listEl.querySelectorAll(".glossary-row").forEach((row) => {
        row.addEventListener("click", () => {
          const text = row.dataset.copy;
          if (navigator.clipboard) {
            navigator.clipboard.writeText(text).catch(() => {});
          }
          toast("📋 Đã sao chép: " + text);
        });
      });
    }

    searchInput.addEventListener("input", renderGlossary);
    modal.querySelectorAll(".gloss-cat-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        modal.querySelectorAll(".gloss-cat-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCat = btn.dataset.cat;
        renderGlossary();
      });
    });

    modal.querySelector("#closeGlossaryModalBtn").addEventListener("click", () => { modal.style.display = "none"; });
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

    renderGlossary();
    setTimeout(() => searchInput.focus(), 50);
  }

  // =========================================================================
  // INITIALIZATION & EVENT WIRING
  // =========================================================================
  function initTeachingSuite() {
    if (window.__pmathTeachingSuiteReady) return;
    window.__pmathTeachingSuiteReady = true;

    // Restore persisted preferences
    applyPaperTemplate(localStorage.getItem(STORAGE_PAPER) || "default");
    applyHandFont(localStorage.getItem(STORAGE_FONT) || "default");
    loadTapes();
    loadStickyNotes();

    // Wire Top Bar Teaching Dropdown
    const teachBtn = document.getElementById("topTeachingMenuBtn");
    const teachMenu = document.getElementById("teachingDropdownMenu");
    if (teachBtn && teachMenu) {
      teachBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = teachMenu.style.display === "block";
        document.querySelectorAll(".top-dropdown-menu").forEach((m) => { m.style.display = "none"; });
        teachMenu.style.display = isOpen ? "none" : "block";
        teachBtn.setAttribute("aria-expanded", String(!isOpen));
      });
      document.addEventListener("click", (e) => {
        if (!e.target.closest("#teachingDropdownWrap")) {
          teachMenu.style.display = "none";
          teachBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    function bindAction(id, fn) {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("click", () => {
          if (teachMenu) teachMenu.style.display = "none";
          const refMenu = document.getElementById("referenceDropdownMenu");
          if (refMenu) refMenu.style.display = "none";
          document.querySelectorAll(".fs-dock-popover").forEach((p) => p.classList.remove("open"));
          document.querySelectorAll(".fs-dock-btn").forEach((b) => b.classList.remove("active"));
          fn();
        });
      }
    }

    // Bind Top Bar & Fullscreen Dock buttons
    bindAction("topToolStudyTapeBtn", () => toggleTapeDrawMode(true));
    bindAction("topToolStickyNoteBtn", () => addStickyNote("note"));
    bindAction("topToolStickyTrapBtn", () => addStickyNote("trap"));
    bindAction("topToolSnipBtn", () => startSnipCapture());
    bindAction("topToolRecordBtn", () => startLectureRecording());
    bindAction("topToolWebcamBtn", () => toggleWebcamPip());
    bindAction("topToolPaperFontBtn", () => openPaperFontModal());
    bindAction("topOpenGlossaryBtn", () => openMathGlossaryModal());

    // Fullscreen Dock bindings
    bindAction("fsToolStudyTapeBtn", () => toggleTapeDrawMode(true));
    bindAction("fsToolStickyNoteBtn", () => addStickyNote("note"));
    bindAction("fsToolSnipBtn", () => startSnipCapture());
    bindAction("fsToolRecordBtn", () => startLectureRecording());
    bindAction("fsToolWebcamBtn", () => toggleWebcamPip());
    bindAction("fsToolPaperFontBtn", () => openPaperFontModal());
    bindAction("fsGlossaryBtn", () => openMathGlossaryModal());

    // Keyboard Esc cancels tape draw mode
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && tapeDrawMode) {
        toggleTapeDrawMode(false);
      }
    });

    // Global API for programmatic access & QA verification
    window.PMathTeachingSuite = {
      toggleTapeDrawMode,
      addQuickTape,
      setAllTapesRevealed,
      clearAllTapes,
      addStickyNote,
      startSnipCapture,
      startLectureRecording,
      stopLectureRecording,
      toggleWebcamPip,
      applyPaperTemplate,
      applyHandFont,
      openPaperFontModal,
      openMathGlossaryModal
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTeachingSuite);
  } else {
    initTeachingSuite();
  }
})();
