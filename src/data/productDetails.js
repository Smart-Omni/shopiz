import { findShopByBrand } from "./shops";
const profiles = {
  Electronics: {
    brand: "SONORA",
    material: "Nhựa ABS và nhôm",
    option: "Màu sắc",
    variants: ["Midnight", "Cloud"],
    sizes: [],
    highlights: [
      "Thiết kế gọn gàng cho nhu cầu sử dụng hằng ngày.",
      "Kết cấu nhỏ gọn với lớp hoàn thiện tinh tế.",
      "Bao gồm sản phẩm chính và hướng dẫn sử dụng nhanh.",
    ],
  },
  Gaming: {
    brand: "SONORA",
    material: "Nhựa ABS và nhôm",
    option: "Màu sắc",
    variants: ["Black", "White"],
    sizes: [],
    highlights: [
      "Lựa chọn nhỏ gọn cho góc làm việc hằng ngày.",
      "Thiết kế thoải mái cho công việc và giải trí.",
      "Bao gồm sản phẩm chính và hướng dẫn sử dụng nhanh.",
    ],
  },
  Shoes: {
    brand: "NORTH / FORM",
    material: "Thân giày tổng hợp, đế cao su",
    option: "Màu sắc",
    variants: ["Classic", "Monochrome"],
    sizes: ["EU 38", "EU 39", "EU 40", "EU 41", "EU 42", "EU 43"],
    highlights: [
      "Kiểu dáng cổ điển cho phong cách mỗi ngày.",
      "Lớp lót êm ái cùng đế cao su bền bỉ.",
      "Lau sạch và để khô tự nhiên sau khi sử dụng.",
    ],
  },
  "Sports & Outdoors": {
    brand: "NORTH / FORM",
    material: "Thân giày vải, đế cao su",
    option: "Màu sắc",
    variants: ["Classic", "Monochrome"],
    sizes: ["EU 38", "EU 39", "EU 40", "EU 41", "EU 42", "EU 43"],
    highlights: [
      "Kiểu dáng nhẹ nhàng cho hoạt động hằng ngày.",
      "Chất liệu vải với cảm giác êm ái.",
      "Lau sạch và để khô tự nhiên.",
    ],
  },
  "Men’s Fashion": {
    brand: "NORTH / FORM",
    material: "Xem nhãn hướng dẫn bảo quản sản phẩm",
    option: "Kiểu dáng",
    variants: ["Classic", "Everyday"],
    sizes: [],
    highlights: [
      "Sản phẩm đa dụng cho nhu cầu hằng ngày.",
      "Chi tiết tinh tế với phong cách tối giản.",
      "Làm theo hướng dẫn bảo quản kèm theo.",
    ],
  },
  "Beauty & Skincare": {
    brand: "atelier.",
    material: "Xem thành phần trên bao bì sản phẩm",
    option: "Phiên bản",
    variants: ["Original", "Gift set"],
    sizes: [],
    highlights: [
      "Thêm lựa chọn chăm sóc cá nhân mỗi ngày.",
      "Bao bì kín để bảo quản thuận tiện.",
      "Đọc nhãn và hướng dẫn trước khi sử dụng.",
    ],
  },
};
export function getProductDetails(product) {
  const categoryStr =
    typeof product?.category === "string"
      ? product.category
      : product?.category?.category_name || "General";

  const profile = profiles[categoryStr] || {
    brand:
      categoryStr === "Watches" || categoryStr === "Bags & Accessories"
        ? "NORTH / FORM"
        : "atelier.",
    material: "Xem thông số kỹ thuật của từng sản phẩm",
    option: "Kiểu dáng",
    variants: ["Original", "Classic"],
    sizes: [],
    highlights: [
      "Đồ dùng thiết yếu được thiết kế tinh tế cho mỗi ngày.",
      "Thiết kế đơn giản với lớp hoàn thiện tinh tế.",
      "Làm theo hướng dẫn bảo quản kèm theo.",
    ],
  };

  const shop = findShopByBrand(profile.brand) || {
    id: product?.shopId || "shop-001",
    rating: "4.9",
    responseRate: "98%",
    joined: "2 năm trước",
    followers: 12800,
    products: [1, 2, 3],
  };

  let tierVar = product?.tierVariation || product?.tier_variation;
  if (typeof tierVar === "string") {
    try {
      tierVar = JSON.parse(tierVar);
    } catch {
      tierVar = [];
    }
  }

  let variants = profile.variants || ["Standard"];
  let sizes = product?.id === "7" ? ["S", "M", "L", "XL"] : profile.sizes || [];
  let option = profile.option || "Kiểu dáng";

  if (Array.isArray(tierVar) && tierVar.length > 0) {
    option = tierVar[0]?.name || "Phân loại";
    const tier0List = tierVar[0]?.option_list || tierVar[0]?.options;
    if (Array.isArray(tier0List) && tier0List.length > 0) {
      const parsed0 = tier0List
        .map((opt) =>
          typeof opt === "object" ? opt.option || opt.name || "" : String(opt),
        )
        .filter(Boolean);
      if (parsed0.length > 0) variants = parsed0;
    }
    const tier1List = tierVar[1]?.option_list || tierVar[1]?.options;
    if (Array.isArray(tier1List) && tier1List.length > 0) {
      const parsed1 = tier1List
        .map((opt) =>
          typeof opt === "object" ? opt.option || opt.name || "" : String(opt),
        )
        .filter(Boolean);
      if (parsed1.length > 0) sizes = parsed1;
    }
  } else if (Array.isArray(product?.models) && product.models.length > 0) {
    const fromModels = product.models
      .map((m) => m.model_name || m.name || "")
      .filter(Boolean);
    if (fromModels.length > 0) variants = fromModels;
  }

  if (!variants || variants.length === 0) {
    variants = ["Standard"];
  }

  const defaultReviews = Array.from({ length: 8 }, (_, index) => ({
    id: index + 1,
    name: [
      "Alex N.",
      "Jamie L.",
      "Sam T.",
      "Taylor P.",
      "Morgan D.",
      "Casey H.",
      "Robin V.",
      "Jordan K.",
    ][index],
    rating: index < (product?.rating === "4.9" ? 7 : 6) ? 5 : 4,
    date: `2026-10-${String(16 - index).padStart(2, "0")}`,
    variant: variants[index % variants.length] || "Standard",
    text: [
      "Đúng sản phẩm tôi cần. Hoàn thiện đẹp và phù hợp để sử dụng hằng ngày.",
      "Đóng gói cẩn thận. Sản phẩm đúng mô tả và có chất lượng tốt so với giá.",
      "Sản phẩm dễ dùng mỗi ngày. Đơn giản, thiết thực và rất đáng giới thiệu.",
      "Nhìn chung đáng tiền. Giao hàng hơi lâu hơn dự kiến nhưng sản phẩm đến nơi an toàn.",
    ][index % 4],
    hasPhoto: index % 3 === 0,
    response:
      index % 2 === 0
        ? "Cảm ơn bạn đã chia sẻ trải nghiệm. Chúng tôi rất vui khi bạn tìm được sản phẩm yêu thích mới."
        : null,
  }));

  const commentsList =
    Array.isArray(product?.comments) && product.comments.length
      ? product.comments
      : Array.isArray(product?.reviews?.items) && product.reviews.items.length
        ? product.reviews.items
        : null;

  const isBackendItem = Boolean(product?.itemId || product?.shopId || product?.seller?.id);

  const reviews = commentsList
    ? commentsList.map((c, i) => ({
        id: c.comment_id || i + 1,
        name: c.buyer_username || "Người mua",
        rating: Number(c.rating_star || 5),
        date: c.created_at
          ? String(c.created_at).slice(0, 10)
          : c.create_time
            ? new Date(c.create_time * 1000).toISOString().slice(0, 10)
            : "2026-10-22",
        variant: variants[0] || "Standard",
        text: c.comment || "Sản phẩm rất tốt!",
        hasPhoto: Boolean(c.images?.length),
        response: c.reply || null,
      }))
    : isBackendItem
      ? []
      : defaultReviews;

  const seller =
    product?.seller?.shop_name || product?.seller?.name
      ? {
          id:
            product.seller.shop_id ||
            product.seller.id ||
            product.shopId ||
            "shop-001",
          name: product.seller.shop_name || product.seller.name,
          rating: String(
            product.seller.rating_star || product.seller.rating || "4.9",
          ),
          responseRate:
            product.seller.responseRate ||
            product.seller.response_rate ||
            "99%",
          responseTime:
            product.seller.responseTime || "Trong vài giờ",
          joined: product.seller.joined || "2 năm trước",
          followers: product.seller.followers || "15.4k",
          products: Number(
            product.seller.total_products ||
              product.seller.products?.length ||
              product.seller.products ||
              24,
          ),
        }
      : product?.shopName
        ? {
            id: product.shopId || "shop-001",
            name: product.shopName,
            rating: "4.9",
            responseRate: "99%",
            responseTime: "Trong vài giờ",
            joined: "2 năm trước",
            followers: "15.4k",
            products: 24,
          }
        : {
            id: shop.id,
            name: `${profile.brand} - Cửa hàng chính hãng`,
            rating: shop.rating,
            responseRate: shop.responseRate,
            responseTime: "Trong vài giờ",
            joined: shop.joined,
            followers: new Intl.NumberFormat("en-US", {
              notation: "compact",
              maximumFractionDigits: 1,
            }).format(shop.followers),
            products: shop.products.length,
          };

  return {
    ...profile,
    option,
    variants,
    sizes,
    stock: Number(product?.stock || 50),
    sku: `SZ-${String(product?.id || "0001").padStart(4, "0")}`,
    seller,
    reviews,
    gallery: [
      { label: "Tổng quan", scale: 1, position: "center" },
      { label: "Ảnh chi tiết", scale: 1.45, position: "60% 40%" },
      { label: "Cận cảnh", scale: 1.9, position: "35% 55%" },
    ],
  };
}
