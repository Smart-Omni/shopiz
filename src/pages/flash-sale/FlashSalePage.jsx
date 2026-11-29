import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bell, Check, ChevronRight, Zap } from "lucide-react";
import { products } from "../../data/catalog";
import { useCatalog } from "../../components/catalog/CatalogProvider";

import { Countdown, ProductCard, TrustBar } from "../../components/Commerce";
import {
  Breadcrumb,
  CategoryTabs,
  EmptyState,
} from "../../components/collection/CollectionControls";
import shared from "../../components/collection/Collection.module.css";
import page from "./FlashSalePage.module.css";
const s = { ...shared, ...page };
const sessions = [
  { time: "Hiện tại", label: "Ưu đãi đang diễn ra" },
  { time: "12:00", label: "Sắp diễn ra" },
  { time: "15:00", label: "Sắp diễn ra" },
  { time: "18:00", label: "Sắp diễn ra" },
  { time: "21:00", label: "Tuyển chọn tối nay" },
];
export default function FlashSalePage() {
  const { products: allProducts } = useCatalog();
  const [session, setSession] = useState(0);
  const [category, setCategory] = useState("All");
  const [reminders, setReminders] = useState([]);
  const [sort, setSort] = useState("discount");
  const items = allProducts
    .filter((p) => category === "All" || p.category === category)
    .sort((a, b) =>
      sort === "price" ? a.price - b.price : b.discount - a.discount,
    );
  const upcoming = session !== 0;
  const toggleReminder = (id) =>
    setReminders((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  return (
    <div className={s.page}>
      <Breadcrumb label="Ưu đãi chớp nhoáng" />
      <div className={s.flashHeading}>
        <h1>
          <Zap fill="currentColor" /> ƯU ĐÃI CHỚP NHOÁNG
        </h1>
        <div>
          <span>
            {upcoming
              ? `Khung giờ tiếp theo lúc ${sessions[session].time}`
              : "Nhanh tay nhận ưu đãi"}
          </span>
          {!upcoming && <Countdown />}
        </div>
      </div>
      <section className={s.flashHero}>
        <div>
          <span className={s.eyebrow}>SẢN PHẨM TỐT. GIÁ HẤP DẪN.</span>
          <h2>
            Đúng thời điểm.
            <br />
            Ưu đãi càng hấp dẫn.
          </h2>
          <p>Sản phẩm yêu thích mỗi ngày với giá đáng săn.</p>
          <a href="#sale-products">
            Khám phá ưu đãi <ArrowRight size={15} />
          </a>
        </div>
        <div className={s.flashArtwork}>
          <Zap size={130} strokeWidth={1} />
          <span>
            GIẢM ĐẾN
            <strong>{Math.max(...products.map((p) => p.discount))}%</strong>OFF
            SẢN PHẨM CHỌN LỌC
          </span>
        </div>
      </section>
      <div
        className={s.sessionTabs}
        role="group"
        aria-label="Các khung giờ ưu đãi"
      >
        {sessions.map((item, index) => (
          <button
            key={item.time}
            aria-pressed={session === index}
            className={session === index ? s.liveSession : ""}
            onClick={() => setSession(index)}
          >
            <strong>{item.time}</strong>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      <CategoryTabs selected={category} onSelect={setCategory} />
      <div className={s.toolbar} id="sale-products">
        <span>
          {items.length} ưu đãi ·{" "}
          {upcoming ? `Xem trước lúc ${sessions[session].time}` : "Đang diễn ra"}
        </span>
        <label>
          Sắp xếp theo{" "}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="discount">Giảm giá nhiều nhất</option>
            <option value="price">Giá: Thấp đến cao</option>
          </select>
        </label>
      </div>
      {upcoming && (
        <p className={s.sessionNotice}>
          Xem trước khung giờ mô phỏng sắp tới. Lời nhắc chỉ được lưu trong phiên này; không gửi thông báo.
        </p>
      )}
      {items.length ? (
        <div className={s.dealGrid}>
          {items.map((p) => (
            <article className={s.dealCard} key={p.id}>
              <ProductCard product={p} />
              <div className={s.dealAction}>
                <div className={s.stock}>
                  <span style={{ width: `${p.progress}%` }} />
                  <small>
                    {upcoming ? "SẮP DIỄN RA" : `${p.progress}% ĐÃ BÁN`}
                  </small>
                </div>
                {upcoming ? (
                  <button
                    aria-pressed={reminders.includes(`${session}-${p.id}`)}
                    onClick={() => toggleReminder(`${session}-${p.id}`)}
                  >
                    {reminders.includes(`${session}-${p.id}`) ? (
                      <Check size={13} />
                    ) : (
                      <Bell size={13} />
                    )}{" "}
                    {reminders.includes(`${session}-${p.id}`)
                      ? "Đã lưu"
                      : "Nhắc tôi"}
                  </button>
                ) : (
                  <Link to={`/product/${p.id}`}>
                    Mua ngay <ChevronRight size={12} />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
      <TrustBar />
    </div>
  );
}
