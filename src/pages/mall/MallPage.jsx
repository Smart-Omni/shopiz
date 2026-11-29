import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  Crown,
  Globe,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Ticket,
  Zap,
} from "lucide-react";
import { products } from "../../data/catalog";
import { useCatalog } from "../../components/catalog/CatalogProvider";
import { mockShops as brands } from "../../data/shops";
import { BannerCarousel, CategoryGrid } from "../../components/Discovery";
import { ProductGrid, TrustBar } from "../../components/Commerce";
import {
  Breadcrumb,
  CategoryTabs,
} from "../../components/collection/CollectionControls";
import shared from "../../components/collection/Collection.module.css";
import page from "./MallPage.module.css";
const s = { ...shared, ...page };
export default function MallPage() {
  const { products: allProducts } = useCatalog();
  const [params, setParams] = useSearchParams();
  const brand = brands.find((b) => b.id === params.get("brand"));
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  let items = allProducts
    .filter(
      (p) =>
        (!brand || brand.products.includes(p.id)) &&
        (category === "All" || p.category === category),
    )
    .map((p) => ({ ...p, mall: true }));
  if (sort === "price") items.sort((a, b) => a.price - b.price);
  if (sort === "popular") items.sort((a, b) => b.sold - a.sold);
  const selectBrand = (id) => {
    setParams(id ? { brand: id } : {});
    setCategory("All");
  };
  return (
    <div className={s.page}>
      <Breadcrumb label="Shopiz Mall" />
      <div className={s.mallHeading}>
        <h1>
          <ShoppingBag size={28} /> Shopiz Mall
        </h1>
        <span>Thương hiệu uy tín. An tâm mua sắm.</span>
      </div>
      <BannerCarousel headingLevel="h2" />
      <TrustBar />
      <nav className={s.mallShortcuts} aria-label="Lối tắt gian hàng chính hãng">
        {[
          [Crown, "Sản phẩm cao cấp", "#mall-products"],
          [Ticket, "Ưu đãi thương hiệu", "#brand-offers"],
          [Sparkles, "Khám phá thương hiệu", "#mall-brands"],
          [Globe, "Sản phẩm yêu thích mỗi ngày", "#mall-products"],
        ].map(([Icon, label, to]) => (
          <a key={label} href={to}>
            <span>
              <Icon size={30} strokeWidth={1.3} />
            </span>
            {label}
          </a>
        ))}
        <Link to="/collection/flash-deals">
          <span>
            <Zap size={30} strokeWidth={1.3} />
          </span>
          Ưu đãi chớp nhoáng
        </Link>
      </nav>
      <div className={s.offerBanner} id="brand-offers">
        <div>
          <span className={s.eyebrow}>TUYỂN CHỌN THƯƠNG HIỆU</span>
          <h2>Thêm những điều bạn yêu thích.</h2>
          <p>Khám phá ưu đãi thương hiệu chọn lọc tại một nơi.</p>
        </div>
        <a href="#mall-products">
          Mua sắm bộ sưu tập <ArrowRight size={17} />
        </a>
      </div>
      <CategoryGrid />
      <section className={s.brands} id="mall-brands">
        <div className={s.sectionHeading}>
          <h2>KHÁM PHÁ LỰA CHỌN YÊU THÍCH MỚI</h2>
          <button onClick={() => selectBrand("")}>
            Xem tất cả thương hiệu <ChevronRight size={13} />
          </button>
        </div>
        <div className={s.brandGrid}>
          {brands.map((b) => (
            <button
              key={b.id}
              aria-pressed={brand?.id === b.id}
              className={brand?.id === b.id ? s.selectedBrand : ""}
              onClick={() => selectBrand(b.id)}
            >
              <strong className={b.id === "atelier" ? s.serif : ""}>
                {b.brand}
              </strong>
              <span>{b.tagline}</span>
              <small>
                {b.offer} <ArrowRight size={12} />
              </small>
            </button>
          ))}
        </div>
      </section>
      <section id="mall-products">
        <div className={s.toolbar}>
          <span>
            <ShieldCheck size={14} /> {brand ? brand.brand : "Tất cả thương hiệu chính hãng"}{" "}
            · {items.length} sản phẩm
          </span>
          <label>
            Sắp xếp theo{" "}
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">Nổi bật</option>
              <option value="popular">Bán chạy nhất</option>
              <option value="price">Giá: Thấp đến cao</option>
            </select>
          </label>
        </div>
        <CategoryTabs selected={category} onSelect={setCategory} />
        <ProductGrid
          items={items}
          title={brand ? `${brand.brand} · BỘ SƯU TẬP` : "ĐỘC QUYỀN CHÍNH HÃNG"}
          subtitle="Khám phá sản phẩm yêu thích tiếp theo"
          loadMore={false}
        />
      </section>
      <div className={s.mallAbout}>
        <h2>SHOPIZ MALL — THÊM AN TÂM MUA SẮM</h2>
        <p>
          Khám phá bộ sưu tập thương hiệu mô phỏng, tìm sản phẩm yêu thích và so sánh các ưu đãi mới nhất trên sàn Shopiz.
        </p>
        <p>
          Cam kết chính hãng, vận chuyển và đổi trả minh họa trải nghiệm mua sắm. Sản phẩm và ưu đãi đều là dữ liệu mẫu; không xử lý đơn hàng hay thanh toán thực tế.
        </p>
        <Link to="/help">
          Tìm hiểu thêm về mua sắm tại Shopiz <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
