export const image = (id, width = 500) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

// Official 28 Level 1 Shopee root categories (all Vietnamese labels)
export const OFFICIAL_LEVEL_1_CATEGORIES = [
  "Thời Trang Nam",
  "Thời Trang Nữ",
  "Điện Thoại & Phụ Kiện",
  "Máy Tính & Laptop",
  "Thiết Bị Âm Thanh",
  "Thiết Bị Điện Tử & Công Nghệ",
  "Thiết Bị Điện Gia Dụng",
  "Nhà Cửa & Đời Sống",
  "Sức Khỏe",
  "Sắc Đẹp",
  "Giày Dép Nam",
  "Giày Dép Nữ",
  "Túi Ví Nam",
  "Túi Ví Nữ",
  "Phụ Kiện Thời Trang",
  "Đồng Hồ",
  "Mẹ & Bé",
  "Thời Trang Trẻ Em",
  "Bách Hóa Online & Thực Phẩm",
  "Thể Thao & Dã Ngoại",
  "Du Lịch & Hành Lý",
  "Chăm Sóc Thú Cưng",
  "Máy Ảnh & Flycam",
  "Gaming & Console",
  "Văn Phòng Phẩm",
  "Sở Thích & Sưu Tầm",
  "Ô Tô & Xe Máy",
  "Sách & Tạp Chí",
];

// Categories are dynamically populated with Level 1 root categories via CatalogProvider
export const categories = [...OFFICIAL_LEVEL_1_CATEGORIES];

// Products are dynamically populated from Shopee Simulator backend via CatalogProvider
export const mockProducts = [];
export const products = [];

// Search trends with direct imagery (retained for UI discovery)
export const topSearches = [
  {
    label: "Tai nghe không dây",
    query: "headphones",
    searches: "12.8k",
    image: image("photo-1546435770-a3e426bf472b"),
  },
  {
    label: "Giày thể thao hằng ngày",
    query: "shoes",
    searches: "10.2k",
    image: image("photo-1549298916-b41d501d3772"),
  },
  {
    label: "Sản phẩm chăm sóc da",
    query: "skincare",
    searches: "8.6k",
    image: image("photo-1608571423902-eed4a5ad8108"),
  },
  {
    label: "Túi đeo vai",
    query: "shoulder bag",
    searches: "7.4k",
    image: image("photo-1548036328-c9fa89d128fa"),
  },
  {
    label: "Đồng hồ cổ điển",
    query: "watch",
    searches: "6.9k",
    image: image("photo-1524805444758-089113d48a6d"),
  },
  {
    label: "Nhà cửa & Đời sống",
    query: "home",
    searches: "5.8k",
    image: image("photo-1514228742587-6b1558fcca3d"),
  },
];

export const money = (value) => {
  const num = Math.round(Number(value) || 0);
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(num);
};
export const banners = [
  {
    eyebrow: "TUYỂN CHỌN MỖI NGÀY",
    title: "Thêm niềm vui\nmỗi ngày.",
    description: "Sản phẩm tốt. Giá hấp dẫn. Tất cả tại một nơi.",
    cta: "Khám phá bộ sưu tập",
    photo: "photo-1546435770-a3e426bf472b",
    tag: "GIẢM ĐẾN 50%",
    to: "/collection/everyday",
  },
  {
    eyebrow: "LÀM MỚI KHÔNG GIAN SỐNG",
    title: "Không gian riêng.\nPhong cách riêng.",
    description: "Đồ dùng tinh tế cho tổ ấm mang dấu ấn của bạn.",
    cta: "Mua sắm đồ gia dụng",
    photo: "photo-1598300042247-d088f8ab3a91",
    tag: "SẢN PHẨM MỚI",
    to: "/category/Home%20%26%20Living",
  },
  {
    eyebrow: "LÀM MỚI PHONG CÁCH",
    title: "Thêm khác biệt.\nThêm chất riêng.",
    description: "Đồ dùng quen thuộc với nét mới lạ mỗi ngày.",
    cta: "Khám phá hàng mới về",
    photo: "photo-1521572163474-6864f9cf17ab",
    tag: "VỪA RA MẮT",
    to: "/collection/new-arrivals",
  },
];
