import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Trophy } from "lucide-react";
import { products, topSearches } from "../../data/catalog";
import { useCatalog } from "../../components/catalog/CatalogProvider";

import { ProductCard, TrustBar } from "../../components/Commerce";
import {
  Breadcrumb,
  EmptyState,
} from "../../components/collection/CollectionControls";
import shared from "../../components/collection/Collection.module.css";
import page from "./TopProductsPage.module.css";
const s = { ...shared, ...page };
export default function TopProductsPage() {
  const { products: allProducts } = useCatalog();
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const [sort, setSort] = useState("sold");
  const topic = topSearches.find((t) => t.query === query);
  const ranked = allProducts
    .filter(
      (p) =>
        !query ||
        query
          .toLowerCase()
          .split(/\s+/)
          .every((w) => `${p.title} ${p.category}`.toLowerCase().includes(w)),
    )
    .sort((a, b) =>
      sort === "price"
        ? a.price - b.price
        : sort === "rating"
          ? Number(b.rating) - Number(a.rating) || b.sold - a.sold
          : b.sold - a.sold,
    );
  return (
    <div className={s.page}>
      <Breadcrumb label="Sản phẩm bán chạy" />
      <div className={s.topHeading}>
        <span className={s.eyebrow}>SẢN PHẨM ĐƯỢC YÊU THÍCH</span>
        <h1>
          <Trophy size={25} /> Sản phẩm bán chạy
        </h1>
        <p>Tìm kiếm phổ biến. Sản phẩm yêu thích. Khám phá những lựa chọn hàng đầu.</p>
      </div>
      <div
        className={s.categoryTabs}
        role="group"
        aria-label="Tìm kiếm phổ biến"
      >
        <button
          aria-pressed={!query}
          className={!query ? s.selected : ""}
          onClick={() => setParams({})}
        >
          Tất cả sản phẩm bán chạy
        </button>
        {topSearches.map((t) => (
          <button
            key={t.query}
            aria-pressed={query === t.query}
            className={query === t.query ? s.selected : ""}
            onClick={() => setParams({ q: t.query })}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className={s.toolbar}>
        <span>
          {topic ? topic.label : query || "Xu hướng trên Shopiz"} ·{" "}
          {ranked.length} sản phẩm
        </span>
        <label>
          Xếp hạng theo{" "}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="sold">Bán chạy nhất</option>
            <option value="rating">Đánh giá cao nhất</option>
            <option value="price">Giá: Thấp đến cao</option>
          </select>
        </label>
      </div>
      {ranked.length ? (
        <div className={s.rankingGrid}>
          {ranked.map((p, index) => (
            <div key={p.id} className={s.rankedCard}>
              <span
                className={`${s.rank} ${index < 3 ? s.podium : ""}`}
                aria-label={`Hạng ${index + 1}`}
              >
                HẠNG <strong>{index + 1}</strong>
              </span>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
      <p className={s.dataNote}>
        Xếp hạng và xu hướng tìm kiếm sử dụng danh mục mẫu của hệ thống mô phỏng.
      </p>
      <TrustBar />
    </div>
  );
}
