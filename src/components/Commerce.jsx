import { viLabels } from "../data/viLabels";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  Star,
  Zap,
  Flame,
  Truck,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { products, money, topSearches } from "../data/catalog";
import s from "./Commerce.module.css";
export function ProductCard({ product, flash = false }) {
  return (
    <Link
      to={`/product/${product.id}`}
      className={`${s.card} ${flash ? s.flashCard : ""}`}
    >
      <div className={s.imageWrap}>
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
            e.currentTarget.parentElement.classList.add(s.imageFallback);
          }}
        />
        <span className={s.discount}>−{product.discount}%</span>
        {!flash && (
          <span className={s.shippingBadge}>
            <Truck size={11} /> Miễn phí vận chuyển
          </span>
        )}
      </div>
      <div className={s.cardBody}>
        {!flash && <h3>{viLabels[product.title] || product.title}</h3>}
        <div className={s.price}>
          <strong>{money(product.price)}</strong>
          {flash && <del>{money(product.original)}</del>}
        </div>
        {flash ? (
          <div
            className={s.progress}
            role="progressbar"
            aria-label={`${product.title} số lượng đã bán trong ưu đãi`}
            aria-valuenow={product.progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${product.progress}%` }} />
            <small>
              <Flame size={11} />{" "}
              {product.progress > 75
                ? "SẮP CHÁY HÀNG"
                : `${product.sold.toLocaleString()} ĐÃ BÁN`}
            </small>
          </div>
        ) : (
          <>
            <span className={s.savings}>
              {product.discount}% giảm <del>{money(product.original)}</del>
            </span>
            <div className={s.rating}>
              <span>
                <Star size={10} fill="currentColor" /> {product.rating}
              </span>
              <span>
                {product.sold >= 1000
                  ? `${(product.sold / 1000).toFixed(1)}k`
                  : product.sold}{" "}
                đã bán
              </span>
            </div>
            <p className={s.location}>{viLabels[product.location] || product.location}</p>
          </>
        )}
      </div>
    </Link>
  );
}
export function Countdown() {
  const [end] = useState(() => {
    try {
      const stored = Number(sessionStorage.getItem("shopiz-deal-end"));
      if (stored > Date.now()) return stored;
      const value = Date.now() + 1000 * (3 * 3600 + 24 * 60 + 18);
      sessionStorage.setItem("shopiz-deal-end", String(value));
      return value;
    } catch {
      return Date.now() + 1000 * 12258;
    }
  });
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.floor((end - Date.now()) / 1000)),
  );
  useEffect(() => {
    const id = setInterval(
      () => setRemaining(Math.max(0, Math.floor((end - Date.now()) / 1000))),
      1000,
    );
    return () => clearInterval(id);
  }, [end]);
  return (
    <div
      className={s.countdown}
      aria-label={`Ưu đãi kết thúc sau ${Math.floor(remaining / 3600)} giờ ${Math.floor((remaining % 3600) / 60)} phút ${remaining % 60} giây`}
    >
      <span className={s.ends}>KẾT THÚC SAU</span>
      {[
        Math.floor(remaining / 3600),
        Math.floor((remaining % 3600) / 60),
        remaining % 60,
      ].map((n, i) => (
        <span className={s.digit} key={i}>
          {String(n).padStart(2, "0")}
        </span>
      ))}
      {remaining === 0 && <span>Ưu đãi đã kết thúc</span>}
    </div>
  );
}
export function FlashDeals({ items }) {
  const displayItems = items && items.length ? items : products.slice(0, 6);
  return (
    <section className={s.flash} id="flash-deals">
      <div className={s.sectionHeader}>
        <div className={s.flashTitle}>
          <h2>
            ƯU ĐÃI <Zap size={20} fill="currentColor" /> CHỚP NHOÁNG
          </h2>
          <Countdown />
        </div>
        <Link className={s.seeAll} to="/collection/flash-deals">
          Xem tất cả ưu đãi <ChevronRight size={13} />
        </Link>
      </div>
      <div className={s.flashGrid}>
        {displayItems.slice(0, 6).map((p) => (
          <ProductCard key={p.id} product={p} flash />
        ))}
      </div>
    </section>
  );
}
export function MallStrip() {
  return (
    <section className={s.mallSection} aria-labelledby="brands-heading">
      <div className={s.sectionHeader}>
        <h2 className={s.sectionHeading} id="brands-heading">
          Shopee MALL
        </h2>
        <Link className={s.seeAll} to="/collection/mall">
          Xem tất cả <ChevronRight size={13} />
        </Link>
      </div>
      <div className={s.mallStrip}>
        <div className={s.mallIntro}>
          <span>CHÍNH HÃNG, GIÁ TỐT.</span>
          <h2>
            Shopee Mall
            <span>
              Thương hiệu uy tín.
              <br />
              An tâm mua sắm.
            </span>
          </h2>
          <Link to="/collection/mall">
            Khám phá thương hiệu <ArrowRight size={15} />
          </Link>
        </div>
        <Link to="/collection/mall?brand=sonora" className={s.brandBlock}>
          <strong>SONORA</strong>
          <span>Âm thanh mang dấu ấn riêng.</span>
          <p>Giảm đến 40%</p>
        </Link>
        <Link to="/collection/mall?brand=atelier" className={s.brandBlock}>
          <strong className={s.serif}>atelier.</strong>
          <span>Đồ dùng thiết yếu tinh tế.</span>
          <p>Hàng mới mùa này</p>
        </Link>
        <Link to="/collection/mall?brand=north-form" className={s.brandBlock}>
          <strong>NORTH / FORM</strong>
          <span>Dành cho cuộc sống mỗi ngày.</span>
          <p>Mua càng nhiều, tiết kiệm càng lớn</p>
        </Link>
      </div>
    </section>
  );
}
export function TopSearches() {
  return (
    <section className={s.topSearches} aria-labelledby="top-searches-heading">
      <div className={s.sectionHeader}>
        <h2 className={s.sectionHeading} id="top-searches-heading">
          TÌM KIẾM HÀNG ĐẦU
        </h2>
        <Link className={s.seeAll} to="/collection/top-products">
          Xem tất cả <ChevronRight size={13} />
        </Link>
      </div>
      <div className={s.searchGrid}>
        {topSearches.map((item, index) => (
          <Link
            className={s.searchCard}
            to={`/collection/top-products?q=${encodeURIComponent(item.query)}`}
            key={item.query}
          >
            <div className={s.searchImage}>
              <img src={item.image} alt={item.label} loading="lazy" />
              <span className={s.searchRank}>HẠNG {index + 1}</span>
              <span className={s.searchVolume}>
                {item.searches} lượt tìm / tháng
              </span>
            </div>
            <h3>{item.label}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function ProductGrid({
  items = products,
  title = "DÀNH RIÊNG CHO BẠN",
  subtitle = "Tuyển chọn mới những sản phẩm bạn yêu thích",
  loadMore = true,
}) {
  const [count, setCount] = useState(12);
  useEffect(() => setCount(12), [items]);
  return (
    <section className={s.recommendations}>
      <div className={s.recommendHeader}>
        <h2>{title}</h2>
        <span>{subtitle}</span>
      </div>
      {items.length ? (
        <div className={s.productGrid}>
          {items.slice(0, loadMore ? count : items.length).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className={s.empty}>
          <h2>Chưa tìm thấy sản phẩm</h2>
          <p>Thử tìm kiếm khác hoặc khám phá các sản phẩm được yêu thích.</p>
          <Link to="/">
            Tiếp tục mua sắm <ArrowRight size={15} />
          </Link>
        </div>
      )}
      {loadMore && count < items.length && (
        <button className={s.loadMore} onClick={() => setCount((x) => x + 12)}>
          Khám phá thêm <ChevronRight size={14} />
        </button>
      )}
    </section>
  );
}
export function TrustBar() {
  return (
    <div className={s.trustBar}>
      {[
        [Truck, "Thêm ưu đãi khi giao hàng", "Miễn phí vận chuyển cho sản phẩm chọn lọc"],
        [
          ShieldCheck,
          "An tâm mua sắm",
          "Thanh toán bảo mật. Người bán uy tín.",
        ],
        [
          RotateCcw,
          "Dễ dàng từ đầu đến cuối",
          "Đổi trả dễ dàng trong 15 ngày",
        ],
      ].map(([Icon, title, text]) => (
        <div key={title}>
          <Icon size={25} strokeWidth={1.3} />
          <span>
            <strong>{title}</strong>
            <small>{text}</small>
          </span>
        </div>
      ))}
    </div>
  );
}
