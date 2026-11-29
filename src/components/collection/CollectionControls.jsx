import { viLabels } from "../../data/viLabels";
import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ShoppingBag } from "lucide-react";
import s from "./Collection.module.css";
const filters = [
  "All",
  "Electronics",
  "Home & Living",
  "Men’s Fashion",
  "Beauty & Skincare",
  "Bags & Accessories",
  "Shoes",
  "Watches",
  "Sports & Outdoors",
  "Gaming",
];
export function Breadcrumb({ label }) {
  return (
    <nav className={s.breadcrumb} aria-label="Đường dẫn điều hướng">
      <Link to="/">Trang chủ</Link>
      <ChevronRight size={12} />
      <span>{label}</span>
    </nav>
  );
}
export function CategoryTabs({ selected, onSelect }) {
  return (
    <div
      className={s.categoryTabs}
      role="group"
      aria-label="Lọc theo danh mục"
    >
      {filters.map((name) => (
        <button
          key={viLabels[name] || name}
          type="button"
          aria-pressed={selected === name}
          className={selected === name ? s.selected : ""}
          onClick={() => onSelect(name)}
        >
          {viLabels[name] || name}
        </button>
      ))}
    </div>
  );
}
export function EmptyState() {
  return (
    <div className={s.empty}>
      <ShoppingBag size={28} />
      <h2>Chưa có sản phẩm trong lựa chọn này</h2>
      <p>Chọn danh mục khác để khám phá thêm sản phẩm.</p>
    </div>
  );
}
