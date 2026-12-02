import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Star,
  Store,
  X,
  ArrowRight,
} from "lucide-react";
import { ProductCard } from "../../components/Commerce";
import { money } from "../../data/catalog";
import { getProductDetails } from "../../data/productDetails";
import SearchFilters from "./SearchFilters";
import { filterSearch, matchesShopName, searchCatalog } from "./searchUtils";
import { useCatalog } from "../../components/catalog/CatalogProvider";
import s from "./SearchResultsPage.module.css";
const pageSize = 15;
const filterKeys = [
  "category",
  "location",
  "brand",
  "min",
  "max",
  "rating",
  "mall",
  "shipping",
];
export default function SearchResultsPage() {
  const { products: catalogProducts } = useCatalog();
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const [filtersOpen, setFiltersOpen] = useState(false);
  useEffect(() => setFiltersOpen(false), [query]);
  const { base, filtered } = filterSearch(params);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.max(
    1,
    Math.min(totalPages, Math.floor(Number(params.get("page"))) || 1),
  );
  const items = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const sort = [
    "relevance",
    "latest",
    "sales",
    "price-asc",
    "price-desc",
  ].includes(params.get("sort"))
    ? params.get("sort")
    : "relevance";
  const chips = [...params.entries()]
    .filter(([key, value]) => filterKeys.includes(key) && value)
    .map(([key, value]) => ({
      key,
      value,
      label:
        key === "mall"
          ? "Shopee Mall"
          : key === "shipping"
            ? "Miễn phí vận chuyển"
            : key === "rating"
              ? `${value} sao trở lên`
              : key === "min"
                ? `Từ ${money(Number(value) || 0)}`
                : key === "max"
                  ? `Đến ${money(Number(value) || 0)}`
                  : value,
    }));
  const related =
    (query ? base.find((p) => matchesShopName(p, query)) : null) || base[0];
  const shop = related ? getProductDetails(related).seller : null;
  const shopProducts = related
    ? searchCatalog
        .filter((p) =>
          related.shopId != null
            ? String(p.shopId) === String(related.shopId)
            : p.brand === related.brand,
        )
        .slice(0, 4)
    : [];
  const shopSlug = shop?.id;
  function update(values, multi = false) {
    const next = new URLSearchParams(params);
    Object.entries(values).forEach(([key, value]) => {
      if (multi) {
        const current = next.getAll(key);
        const list = current.includes(value)
          ? current.filter((item) => item !== value)
          : [...current, value];
        next.delete(key);
        list.forEach((item) => next.append(key, item));
      } else if (value === "" || value === null) next.delete(key);
      else next.set(key, String(value));
    });
    if (!Object.hasOwn(values, "page")) next.delete("page");
    setParams(next);
  }
  function clear() {
    const next = new URLSearchParams(params);
    filterKeys.forEach((key) => next.delete(key));
    next.delete("page");
    setParams(next);
  }
  function goPage(value) {
    update({ page: value });
  }
  return (
    <div className={s.page}>
      <button
        className={s.mobileFilter}
        aria-expanded={filtersOpen}
        aria-controls="search-filters"
        onClick={() => setFiltersOpen(!filtersOpen)}
      >
        <SlidersHorizontal size={16} />
        Bộ lọc{chips.length > 0 && ` (${chips.length})`}
      </button>
      <div className={s.layout}>
        <aside
          id="search-filters"
          className={`${s.sidebar} ${filtersOpen ? s.openSidebar : ""}`}
          aria-label="Bộ lọc tìm kiếm"
        >
          <SearchFilters
            params={params}
            update={update}
            clear={clear}
            onClose={() => setFiltersOpen(false)}
          />
        </aside>
        <div className={s.results}>
          {query && shop && (
            <section
              className={s.relatedShop}
              aria-labelledby="related-shop-heading"
            >
              <div className={s.shopSectionTitle}>
                <h2 id="related-shop-heading">CỬA HÀNG LIÊN QUAN ĐẾN “{query}”</h2>
                <Link to={`/shop/${shopSlug}`}>
                  Xem tất cả
                  <ChevronRight size={12} />
                </Link>
              </div>
              <div className={s.shopPanel}>
                <div className={s.shopIdentity}>
                  <span className={s.shopAvatar}>
                    <Store size={30} strokeWidth={1.2} />
                  </span>
                  <strong>{shop.name}</strong>
                  <span>
                    <Star size={10} fill="currentColor" /> {shop.rating}
                    <i /> {shop.followers} người theo dõi
                  </span>
                  <Link to={`/shop/${shopSlug}`}>
                    Xem cửa hàng
                    <ArrowRight size={11} />
                  </Link>
                </div>
                <div className={s.shopProducts}>
                  {shopProducts.map((p) => (
                    <Link key={p.id} to={`/product/${p.id}`}>
                      <img src={p.image} alt={p.title} loading="lazy" />
                      <span>{p.title}</span>
                      <strong>{money(p.price)}</strong>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}
          <div className={s.resultHeading}>
            <Search size={18} strokeWidth={1.5} />
            <div>
              <h1>
                {query ? (
                  <>
                    Kết quả tìm kiếm cho <strong>“{query}”</strong>
                  </>
                ) : (
                  "Khám phá sản phẩm yêu thích tiếp theo"
                )}
              </h1>
              <p aria-live="polite">
                {filtered.length} {filtered.length === 1 ? "result" : "results"}
              </p>
            </div>
          </div>
          {chips.length > 0 && (
            <div className={s.activeFilters} aria-label="Bộ lọc đang áp dụng">
              {chips.map(({ key, value, label }) => (
                <button
                  key={`${key}-${value}`}
                  aria-label={`Xóa bộ lọc ${label}`}
                  onClick={() =>
                    update(
                      {
                        [key]: ["category", "location", "brand"].includes(key)
                          ? value
                          : "",
                      },
                      ["category", "location", "brand"].includes(key),
                    )
                  }
                >
                  {label}
                  <X size={12} />
                </button>
              ))}
              <button className={s.clearChips} onClick={clear}>
                Xóa tất cả
              </button>
            </div>
          )}
          <div className={s.sortBar}>
            <span>Sắp xếp theo</span>
            <div
              className={s.sortButtons}
              role="group"
              aria-label="Sắp xếp kết quả"
            >
              {[
                ["relevance", "Liên quan"],
                ["latest", "Mới nhất"],
                ["sales", "Bán chạy"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  aria-pressed={sort === value}
                  className={sort === value ? s.activeSort : ""}
                  onClick={() => update({ sort: value })}
                >
                  {label}
                </button>
              ))}
            </div>
            <select
              aria-label="Sắp xếp theo giá"
              value={sort.startsWith("price-") ? sort : ""}
              onChange={(e) => update({ sort: e.target.value })}
            >
              <option value="" disabled>
                Giá
              </option>
              <option value="price-asc">Giá: Thấp đến cao</option>
              <option value="price-desc">Giá: Cao đến thấp</option>
            </select>
            <div className={s.pageControls}>
              <span>
                <strong>{currentPage}</strong>/{totalPages}
              </span>
              <button
                aria-label="Trang kết quả trước"
                disabled={currentPage === 1}
                onClick={() => goPage(currentPage - 1)}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                aria-label="Trang kết quả tiếp theo"
                disabled={currentPage >= totalPages}
                onClick={() => goPage(currentPage + 1)}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
          {items.length ? (
            <>
              <div
                className={s.productGrid}
                aria-label="Sản phẩm tìm kiếm"
              >
                {items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              <nav className={s.pagination} aria-label="Các trang kết quả tìm kiếm">
                <button
                  aria-label="Trang trước"
                  disabled={currentPage === 1}
                  onClick={() => goPage(currentPage - 1)}
                >
                  <ChevronLeft size={18} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    aria-label={`Trang ${i + 1}`}
                    aria-current={currentPage === i + 1 ? "page" : undefined}
                    onClick={() => goPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  aria-label="Trang tiếp theo"
                  disabled={currentPage === totalPages}
                  onClick={() => goPage(currentPage + 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </nav>
            </>
          ) : (
            <section className={s.empty}>
              <Search size={36} strokeWidth={1.2} />
              <h2>Không tìm thấy sản phẩm</h2>
              <p>Thử từ khóa khác hoặc điều chỉnh bộ lọc.</p>
              {chips.length > 0 ? (
                <button onClick={clear}>Xóa bộ lọc</button>
              ) : (
                <Link to="/">
                  Khám phá sàn mua sắm
                  <ArrowRight size={14} />
                </Link>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
