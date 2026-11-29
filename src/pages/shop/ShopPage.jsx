import { viLabels } from "../../data/viLabels";
import React, { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  MessageCircle,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Store,
  Truck,
  Users,
  X,
} from "lucide-react";
import { products } from "../../data/catalog";
import { findShop, mockShops } from "../../data/shops";
import { mockVouchers } from "../../data/vouchers";
import { money } from "../../data/catalog";
import { ProductCard } from "../../components/Commerce";
import PlaceholderPage from "../placeholder/PlaceholderPage";
import catalogService, { mapBackendProduct } from "../../services/catalogService";
import ChatDialog from "../../components/chat/ChatDialog";
import s from "./ShopPage.module.css";
const followingKey = "shopiz-followed-shops-v1";
function readFollowing() {
  try {
    const stored = JSON.parse(localStorage.getItem(followingKey) || "[]");
    return Array.isArray(stored) ? stored.filter(Boolean) : [];
  } catch {
    return [];
  }
}
function ProductSection({ title, items, to, description }) {
  if (!items || !items.length) return null;
  return (
    <section className={s.productSection}>
      <div className={s.sectionHeading}>
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        <Link to={to}>
          Xem tất cả
          <ChevronRight size={13} />
        </Link>
      </div>
      <div className={s.featuredGrid}>
        {items.slice(0, 6).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
function Storefront({ shop }) {
  const [params, setParams] = useSearchParams();
  const allowedTabs = ["home", "products", "new", "top", "about"];
  const tab = allowedTabs.includes(params.get("tab"))
    ? params.get("tab")
    : "home";
  const keyword = params.get("keyword") || "";
  const category = params.get("category") || "";
  const [search, setSearch] = useState(keyword);
  useEffect(() => setSearch(keyword), [keyword]);
  const [followed, setFollowed] = useState(() =>
    readFollowing().includes(shop.id),
  );
  const [notice, setNotice] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const catalog =
    Array.isArray(shop.catalogProducts) && shop.catalogProducts.length > 0
      ? shop.catalogProducts
      : [];
  const categoryCounts = {};
  for (const product of catalog) {
    if (product.category) {
      categoryCounts[product.category] =
        (categoryCounts[product.category] || 0) + 1;
    }
  }
  const categories = Object.keys(categoryCounts).sort(
    (a, b) => categoryCounts[b] - categoryCounts[a],
  );
  const filtered = catalog.filter(
    (product) =>
      (!category || product.category === category) &&
      keyword
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((word) =>
          `${product.title} ${product.category}`.toLowerCase().includes(word),
        ),
  );
  const sort =
    params.get("sort") ||
    (tab === "new" ? "latest" : tab === "top" ? "sales" : "featured");
  filtered.sort((a, b) =>
    sort === "price-asc"
      ? a.price - b.price
      : sort === "price-desc"
        ? b.price - a.price
        : sort === "latest"
          ? Number(b.id) - Number(a.id)
          : sort === "sales"
            ? (b.sold || 0) - (a.sold || 0)
            : 0,
  );
  const PAGE_SIZE = 20;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.max(
    1,
    Math.min(totalPages, Math.floor(Number(params.get("page"))) || 1),
  );
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const topProducts = [...catalog].sort((a, b) => (b.sold || 0) - (a.sold || 0));
  const latest = [...catalog].reverse();
  const offers = (shop.offers || shop.vouchers || []).filter(
    (v) => v.type !== "shipping",
  );
  function update(values) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) {
      if (value === "" || value === null) next.delete(key);
      else next.set(key, String(value));
    }
    if (!Object.hasOwn(values, "page")) next.delete("page");
    setParams(next);
  }
  function navigateTab(value) {
    setParams(value === "home" ? {} : { tab: value });
    setSearch("");
  }
  function toggleFollow() {
    const next = !followed;
    setFollowed(next);
    const existing = readFollowing().filter((id) => id !== shop.id);
    try {
      localStorage.setItem(
        followingKey,
        JSON.stringify(next ? [...existing, shop.id] : existing),
      );
      setNotice(
        next ? "Bạn đã theo dõi cửa hàng này." : "Bạn đã bỏ theo dõi cửa hàng này.",
      );
    } catch {
      setNotice("Đã cập nhật lựa chọn theo dõi cho phiên truy cập này.");
    }
  }
  const shopUrl = `/shop/${shop.id}`;
  return (
    <div className={s.page}>
      <nav className={s.breadcrumb} aria-label="Đường dẫn điều hướng">
        <Link to="/">Trang chủ</Link>
        <ChevronRight size={12} />
        <Link to="/collection/mall">Shopiz Mall</Link>
        <ChevronRight size={12} />
        <span>{shop.brand}</span>
      </nav>
      <section className={s.profile} aria-label="Hồ sơ cửa hàng">
        <div className={s.identity}>
          <div className={s.brandRow}>
            <span className={s.avatar}>
              <Store size={35} strokeWidth={1.2} />
            </span>
            <div>
              <h1>{shop.name}</h1>
              <p>
                <span />
                Vừa mới truy cập
              </p>
              <small>{shop.tagline}</small>
            </div>
          </div>
          <div className={s.profileActions}>
            <button aria-pressed={followed} onClick={toggleFollow}>
              {followed ? <Check size={14} /> : <Plus size={14} />}{" "}
              {followed ? "Đang theo dõi" : "Theo dõi"}
            </button>
            <button onClick={() => setChatOpen(true)}>
              <MessageCircle size={14} />
              Trò chuyện ngay
            </button>
          </div>
        </div>
        <dl className={s.stats}>
          {[
            [Package, "Sản phẩm", catalog.length],
            [
              Users,
              "Người theo dõi",
              (Number(shop.followers || 12800) + (followed ? 1 : 0)).toLocaleString("vi-VN"),
            ],
            [Star, "Đánh giá", `${shop.rating || "5.0"} / 5`],
            [MessageCircle, "Tỉ lệ phản hồi", shop.responseRate || "98%"],
            [Clock, "Thời gian phản hồi", "Trong vài giờ"],
            [Store, "Tham gia", shop.joined || "Gần đây"],
          ].map(([Icon, label, value]) => (
            <div key={label}>
              <dt>
                <Icon size={15} strokeWidth={1.4} />
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      {notice && (
        <p className={s.notice} role="status">
          {notice}
          <button
            aria-label="Đóng thông báo cửa hàng"
            onClick={() => setNotice("")}
          >
            <X size={14} />
          </button>
        </p>
      )}
      <div className={s.shopNavigation}>
        <nav aria-label="Điều hướng cửa hàng">
          {[
            ["home", "Trang chủ"],
            ["products", "Tất cả sản phẩm"],
            ["new", "Hàng mới về"],
            ["top", "Bán chạy"],
            ["about", "Hồ sơ cửa hàng"],
          ].map(([value, label]) => (
            <button
              key={viLabels[value] || value}
              className={tab === value ? s.activeTab : ""}
              aria-current={tab === value ? "page" : undefined}
              onClick={() => navigateTab(value)}
            >
              {label}
            </button>
          ))}
        </nav>
        <form
          role="search"
          aria-label="Tìm trong cửa hàng này"
          onSubmit={(e) => {
            e.preventDefault();
            setParams({
              tab: "products",
              ...(search.trim() ? { keyword: search.trim() } : {}),
            });
          }}
        >
          <input
            aria-label="Tìm trong cửa hàng này"
            placeholder="Tìm trong Cửa hàng này"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button aria-label="Tìm sản phẩm trong cửa hàng">
            <Search size={16} />
          </button>
        </form>
      </div>
      {tab === "home" ? (
        <>
          <ProductSection
            title="GỢI Ý DÀNH CHO BẠN"
            description="Một vài gợi ý để bạn bắt đầu"
            items={topProducts}
            to={`${shopUrl}?tab=products`}
          />
          <section className={s.hero}>
            <div>
              <span className={s.eyebrow}>
                {shop.brand} · BỘ SƯU TẬP MỖI NGÀY
              </span>
              <h2>{shop.heroTitle}</h2>
              <p>{shop.heroText}</p>
              <Link to={`${shopUrl}?tab=products`}>
                Khám phá bộ sưu tập
                <ArrowRight size={16} />
              </Link>
            </div>
            <div className={s.heroArt}>
              <span className={s.heroCircle} />
              <img
                src={
                  catalog[0]?.image ||
                  "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=500&q=85"
                }
                alt={`Sản phẩm nổi bật ${shop.brand}`}
              />
              <span className={s.heroStamp}>
                CHỌN LỌC
                <br />
                SẢN PHẨM MỖI NGÀY
              </span>
            </div>
          </section>
          <section className={s.followPanel}>
            <div>
              <span className={s.eyebrow}>
                SẢN PHẨM YÊU THÍCH, TẤT CẢ TẠI MỘT NƠI
              </span>
              <h2>Thêm gần những điều bạn yêu thích.</h2>
              <p>Theo dõi {shop.brand} để không bỏ lỡ các sản phẩm yêu thích.</p>
            </div>
            <button onClick={toggleFollow} aria-pressed={followed}>
              {followed ? <Check size={17} /> : <Heart size={17} />}{" "}
              {followed ? "Đang theo dõi cửa hàng" : "Theo dõi cửa hàng"}
            </button>
          </section>
          <section className={s.collectionSection}>
            <div className={s.sectionHeading}>
              <div>
                <h2>MỖI SẢN PHẨM MỘT CÂU CHUYỆN</h2>
                <p>Khám phá bộ sưu tập dành cho cuộc sống mỗi ngày.</p>
              </div>
            </div>
            <div className={s.collections}>
              {categories.slice(0, 3).map((name) => {
                const product = catalog.find((p) => p.category === name);
                return (
                  <Link
                    key={name}
                    to={`${shopUrl}?tab=products&category=${encodeURIComponent(name)}`}
                  >
                    <div>
                      <img
                        src={
                          product?.image ||
                          "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=500&q=85"
                        }
                        alt={name}
                        loading="lazy"
                      />
                    </div>
                    <span>
                      {name}
                      <ArrowRight size={16} />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
          <ProductSection
            title="SẢN PHẨM ĐƯỢC YÊU THÍCH NHẤT"
            items={topProducts}
            to={`${shopUrl}?tab=top`}
            description="Những sản phẩm được yêu thích trong danh mục mẫu"
          />
          {offers.length > 0 && (
            <section className={s.offers}>
              <div className={s.sectionHeading}>
                <div>
                  <h2>MÃ GIẢM GIÁ & CHƯƠNG TRÌNH CỦA CỬA HÀNG</h2>
                  <p>Ưu đãi độc quyền từ {shop.name}.</p>
                </div>
                <Link to="/cart">
                  Xem trong giỏ hàng
                  <ChevronRight size={13} />
                </Link>
              </div>
              <div>
                {offers.map((offer) => (
                  <article key={offer.code}>
                    <span>
                      {offer.type === "percent"
                        ? `${offer.percent}% GIẢM`
                        : money(offer.amount) + " OFF"}
                    </span>
                    <div>
                      <strong>{offer.code}</strong>
                      <p>
                        Đơn tối thiểu {money(offer.minimum)}
                        {offer.maxDiscount
                          ? ` · Tối đa ${money(offer.maxDiscount)} giảm`
                          : ""}
                      </p>
                      <small>Có hiệu lực đến {offer.expiresAt || "thời gian có hạn"}</small>
                    </div>
                    <Link to="/cart">
                      Dùng trong giỏ hàng
                      <ChevronRight size={12} />
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          )}
          <div className={s.benefits}>
            {[
              [
                ShieldCheck,
                "An tâm mua sắm",
                "Bộ sưu tập sản phẩm hằng ngày được chọn lọc",
              ],
              [
                Truck,
                "Miễn phí vận chuyển tiêu chuẩn",
                "Áp dụng cho mọi sản phẩm trong bộ sưu tập mẫu",
              ],
              [Package, "Đổi trả dễ dàng", "Minh họa chính sách đổi trả trong 15 ngày"],
            ].map(([Icon, title, text]) => (
              <div key={title}>
                <Icon size={30} strokeWidth={1.2} />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <ProductSection
            title="SẢN PHẨM MỚI TRONG BỘ SƯU TẬP"
            items={latest}
            to={`${shopUrl}?tab=new`}
          />
          {categories.slice(0, 2).map((name) => (
            <section key={name}>
              <Link
                className={s.categoryBanner}
                to={`${shopUrl}?tab=products&category=${encodeURIComponent(name)}`}
              >
                <span>{name}</span>
                <small>
                  Khám phá bộ sưu tập
                  <ArrowRight size={14} />
                </small>
              </Link>
              <ProductSection
                title={name.toUpperCase()}
                items={catalog.filter((p) => p.category === name)}
                to={`${shopUrl}?tab=products&category=${encodeURIComponent(name)}`}
              />
            </section>
          ))}
        </>
      ) : tab === "about" ? (
        <section className={s.about}>
          <span className={s.eyebrow}>KHÁM PHÁ {shop.brand}</span>
          <h2>{shop.tagline}</h2>
          <p>{shop.story}</p>
          <div>
            <h3>Mua sắm cùng {shop.brand}</h3>
            <ul>
              <li>
                {catalog.length} sản phẩm mẫu được chọn lọc cho mỗi ngày.
              </li>
              <li>Minh họa giao hàng tiêu chuẩn miễn phí và đổi trả trong 15 ngày.</li>
              <li>
                Điểm đánh giá, số người theo dõi và ưu đãi của cửa hàng mang tính minh họa.
              </li>
            </ul>
            <p>
              Đây là cửa hàng mô phỏng độc lập trên Shopiz. Đơn hàng, thanh toán và nhắn tin với người bán chưa được kết nối.
            </p>
          </div>
          <Link to="/help">
            Hỗ trợ mua sắm
            <ArrowRight size={14} />
          </Link>
        </section>
      ) : (
        <div className={s.catalogLayout}>
          <aside className={s.sidebar} aria-label="Danh mục cửa hàng">
            <h2>
              <Store size={15} />
              DANH MỤC SHOP
            </h2>
            <button
              className={!category ? s.selectedCategory : ""}
              aria-pressed={!category}
              onClick={() => update({ category: "" })}
            >
              Tất cả sản phẩm<span>{catalog.length}</span>
            </button>
            {categories.map((name) => (
              <button
                key={name}
                className={category === name ? s.selectedCategory : ""}
                aria-pressed={category === name}
                onClick={() => update({ category: name })}
              >
                {name}
                <span>{categoryCounts[name] || 0}</span>
              </button>
            ))}
          </aside>
          <section className={s.catalog}>
            <div className={s.catalogHeading}>
              <h2>
                {keyword
                  ? `Kết quả tìm kiếm cho “${keyword}”`
                  : category || "Tất cả sản phẩm"}
                <span>
                  {filtered.length} sản phẩm
                </span>
              </h2>
              {(keyword || category) && (
                <button
                  onClick={() => {
                    setParams({ tab: "products" });
                    setSearch("");
                  }}
                >
                  Xóa bộ lọc
                  <X size={12} />
                </button>
              )}
            </div>
            <div className={s.sortBar}>
              <span>Sắp xếp theo</span>
              <button
                className={sort === "featured" ? s.activeSort : ""}
                onClick={() => update({ sort: "featured" })}
              >
                Nổi bật
              </button>
              <button
                className={sort === "latest" ? s.activeSort : ""}
                onClick={() => update({ sort: "latest" })}
              >
                Mới nhất
              </button>
              <button
                className={sort === "sales" ? s.activeSort : ""}
                onClick={() => update({ sort: "sales" })}
              >
                Bán chạy
              </button>
              <select
                aria-label="Sắp xếp giá cửa hàng"
                value={sort.startsWith("price-") ? sort : ""}
                onChange={(e) => update({ sort: e.target.value })}
              >
                <option value="" disabled>
                  Giá
                </option>
                <option value="price-asc">Giá: Thấp đến Cao</option>
                <option value="price-desc">Giá: Cao đến Thấp</option>
              </select>
            </div>
            {visible.length ? (
              <>
                <div className={s.catalogGrid} aria-label="Sản phẩm của cửa hàng">
                  {visible.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
                <nav className={s.pagination} aria-label="Phân trang sản phẩm cửa hàng">
                  <button
                    aria-label="Trang trước"
                    disabled={page === 1}
                    onClick={() => update({ page: page - 1 })}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button
                      key={i}
                      aria-label={`Trang ${i + 1}`}
                      aria-current={page === i + 1 ? "page" : undefined}
                      onClick={() => update({ page: i + 1 })}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    aria-label="Trang sau"
                    disabled={page === totalPages}
                    onClick={() => update({ page: page + 1 })}
                  >
                    <ChevronRight size={16} />
                  </button>
                </nav>
              </>
            ) : (
              <div className={s.empty}>
                <Search size={30} strokeWidth={1.3} />
                <h3>Không tìm thấy sản phẩm trong cửa hàng này</h3>
                <p>Thử từ khóa hoặc danh mục khác.</p>
              </div>
            )}
          </section>
        </div>
      )}
      <ChatDialog
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        shop={shop}
      />
    </div>
  );
}
export default function ShopPage() {
  const { shopId } = useParams();
  const mock = findShop(shopId);
  const [shop, setShop] = useState(mock);
  const [loading, setLoading] = useState(!mock);

  useEffect(() => {
    let active = true;
    const local = findShop(shopId);
    if (local) {
      setShop(local);
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.allSettled([
      catalogService.getShopDetail(shopId),
      catalogService.getProducts({ shopId, pageSize: 100 }),
    ])
      .then(([detailRes, prodsRes]) => {
        if (!active) return;
        const detail =
          detailRes.status === "fulfilled" ? detailRes.value : null;
        const prodsData =
          prodsRes.status === "fulfilled" ? prodsRes.value : null;

        if (!detail && (!prodsData || !prodsData.products?.length)) return;

        // Use products from getProducts which includes category_name, category_id and metrics
        let rawProducts = [];
        if (prodsData?.products?.length) {
          rawProducts = prodsData.products;
        } else if (detail?.products?.length) {
          rawProducts = detail.products;
        }

        const mappedProducts = rawProducts.map((p) =>
          mapBackendProduct({
            ...p,
            shop_id: detail?.shop_id || shopId,
            shop_name: detail?.shop_name || p.shop_name,
            shop_rating: detail?.rating,
          }),
        );

        const shopName =
          detail?.shop_name || rawProducts[0]?.shop_name || "Cửa hàng chính hãng";
        setShop({
          id: String(detail?.shop_id || shopId),
          brand: shopName.split(" ")[0],
          name: shopName,
          tagline: detail?.tagline || "Gian hàng chính hãng",
          offer: "Cam kết chất lượng chính hãng",
          products: mappedProducts.map((p) => p.id),
          catalogProducts: mappedProducts,
          followers: Number(detail?.followers || 12800),
          rating: String(detail?.rating || "5.0"),
          responseRate: detail?.response_rate || "98%",
          responseTime: detail?.response_time || "Trong vài giờ",
          joined: detail?.joined || "Gần đây",
          offers: (detail?.vouchers || []).map((v) => ({
            code: v.code,
            type: v.type,
            percent: v.percent,
            amount: v.amount,
            minimum: v.minimum,
            maxDiscount: v.maxDiscount,
            expiresAt: v.expiresAt,
          })),
          hasCampaign: Boolean(
            detail?.has_campaign ||
              (detail?.vouchers && detail.vouchers.length > 0),
          ),
          heroTitle: "Thêm niềm vui\ntrong mỗi ngày.",
          heroText:
            "Hàng chính hãng, bảo hành chính thức và giao hàng nhanh.",
          story:
            detail?.story ||
            `Chào mừng đến với ${shopName} trên Shopiz. Khám phá đồ dùng chất lượng, thiết bị điện tử uy tín và sản phẩm phong cách sống.`,
        });
      })
      .catch((err) => {
        console.warn("Could not fetch remote shop details:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [shopId]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "400px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Đang tải thông tin cửa hàng...
      </div>
    );
  }

  return shop ? (
    <Storefront key={shop.id} shop={shop} />
  ) : (
    <PlaceholderPage title="Không tìm thấy cửa hàng" />
  );
}
