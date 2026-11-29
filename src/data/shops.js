export const mockShops = [
  {
    id: "sonora",
    brand: "SONORA",
    name: "Cửa hàng chính hãng SONORA",
    tagline: "Âm thanh mang dấu ấn riêng.",
    offer: "Giảm đến 40%",
    products: [],
    followers: 12800,
    rating: "4.9",
    responseRate: "98%",
    joined: "2 năm trước",
    heroTitle: "Thêm cảm hứng\ntrong từng âm thanh.",
    heroText: "Tìm nhịp điệu riêng. Hoàn thiện góc làm việc. Thêm cảm hứng mỗi ngày.",
    story:
      "Từ hành trình yên tĩnh đến góc làm việc mang dấu ấn riêng, SONORA mang công nghệ tinh tế vào cuộc sống. Khám phá âm thanh, công cụ sáng tạo và thiết bị nhỏ gọn trong bộ sưu tập mẫu.",
  },
  {
    id: "atelier",
    brand: "atelier.",
    name: "Cửa hàng chính hãng atelier.",
    tagline: "Đồ dùng thiết yếu tinh tế.",
    offer: "Nâng tầm cuộc sống mỗi ngày",
    products: [],
    followers: 18200,
    rating: "4.9",
    responseRate: "99%",
    joined: "2 năm trước",
    heroTitle: "Chi tiết nhỏ.\nMỗi ngày tốt hơn.",
    heroText:
      "Sản phẩm tinh tế cho không gian, thói quen và khoảnh khắc nhỏ của bạn.",
    story:
      "Một buổi sáng thư thả. Một góc nhỏ yêu thích. Một chút thời gian cho riêng mình. Bộ sưu tập atelier. mang kiểu dáng đơn giản và chi tiết tinh tế vào đồ dùng hằng ngày.",
  },
  {
    id: "north-form",
    brand: "NORTH / FORM",
    name: "Cửa hàng chính hãng NORTH / FORM",
    tagline: "Dành cho cuộc sống mỗi ngày.",
    offer: "Đồ dùng thiết yếu mùa mới",
    products: [],
    followers: 9600,
    rating: "4.9",
    responseRate: "98%",
    joined: "2 năm trước",
    heroTitle: "Đồng hành\ntrên mọi hành trình.",
    heroText:
      "Mặc theo cách của bạn. Trang phục hằng ngày thêm cá tính.",
    story:
      "Lựa chọn chỉn chu cho mỗi ngày. NORTH / FORM kết hợp trang phục dễ mặc, phụ kiện tiện dụng và kiểu dáng quen thuộc cho mọi hành trình.",
  },
];
export const findShop = (id) =>
  mockShops.find((shop) => shop.id === id) || null;
export const findShopByBrand = (brand) =>
  mockShops.find((shop) => shop.brand === brand) || null;
