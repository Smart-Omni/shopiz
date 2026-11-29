import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Plus,
  ChevronDown,
  ChevronUp,
  LayoutList,
  LayoutGrid,
  Package,
  Star,
  Edit2,
  Eye,
  EyeOff,
  Trash2,
  CheckCircle2,
  X,
  TrendingUp,
} from "lucide-react";
import api from "../../../services/api";
import sellerService from "../../../services/sellerService";
import SellerPagination from "../SellerPagination";
import s from "./ProductsPage.module.css";

const money = (n) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);

function extractProductThumb(p) {
  if (!p) return "";
  if (typeof p.image === "string" && p.image) return p.image;
  if (typeof p.imageUrl === "string" && p.imageUrl) return p.imageUrl;
  if (typeof p.image_url === "string" && p.image_url) return p.image_url;

  const imgs = p.images || p.imagesJson;
  if (Array.isArray(imgs) && imgs.length > 0) {
    const first = imgs[0];
    return typeof first === "string" ? first : (first?.url || first?.image_url || "");
  }
  if (imgs && typeof imgs === "object") {
    if (Array.isArray(imgs.image_url_list) && imgs.image_url_list.length > 0) {
      return imgs.image_url_list[0] || "";
    }
    if (Array.isArray(imgs.images) && imgs.images.length > 0) {
      const first = imgs.images[0];
      return typeof first === "string" ? first : (first?.url || "");
    }
  }
  return "";
}

const STATUS_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "active", label: "Đang hoạt động" },
  { id: "violation", label: "Vi phạm" },
  { id: "pending_review", label: "Chờ duyệt bởi Shopee" },
  { id: "unlisted", label: "Chưa được đăng" },
];

const SUB_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "low_stock", label: "Cần bổ sung hàng" },
  { id: "needs_improvement", label: "Cần Cải Thiện Nội Dung" },
];

const QUICK_FILTER_CHIPS = [
  "Tiềm năng Dịch Vụ Hiển Thị",
  "Sản phẩm tiêu chuẩn được liên kết không chính xác",
  "Đủ điều kiện liên kết Sản phẩm tiêu chuẩn",
  "Mã giảm giá đã nhận",
];

export default function ProductsPage({ shopId = 727720655, onCreateProduct = () => {}, onEditProduct = () => {} }) {
  const [params, setParams] = useSearchParams();
  const activeStatusTab = params.get("prod_status") || "active";
  const activeSubTab = params.get("prod_sub") || "all";

  const [products, setProducts] = useState([]);
  const [productMetrics, setProductMetrics] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [appliedFilters, setAppliedFilters] = useState({
    query: "",
    category: "ALL",
    role: "ALL",
  });

  const [sortBy, setSortBy] = useState("default");
  const [viewMode, setViewMode] = useState("list");
  const [expandedModels, setExpandedModels] = useState({});
  const [activeChip, setActiveChip] = useState("");

  const matchingCategoryIds = useMemo(() => {
    if (appliedFilters.category === "ALL") return null;
    const selectedId = String(appliedFilters.category);
    const included = new Set([selectedId]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const category of categories) {
        if (included.has(String(category.parent_category_id)) && !included.has(String(category.category_id))) {
          included.add(String(category.category_id));
          changed = true;
        }
      }
    }
    return included;
  }, [categories, appliedFilters.category]);

  const categoryDepth = (category) => {
    let depth = 0;
    let parentId = String(category.parent_category_id);
    while (parentId !== "0") {
      const parent = categories.find((entry) => String(entry.category_id) === parentId);
      if (!parent) break;
      depth += 1;
      parentId = String(parent.parent_category_id);
    }
    return depth;
  };

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Reset page when switching tabs
  useEffect(() => {
    setCurrentPage(1);
  }, [activeStatusTab, activeSubTab]);

  // Modals & Notices
  const [notice, setNotice] = useState("");
  const [stockModal, setStockModal] = useState(null); // { item, model }
  const [newStockVal, setNewStockVal] = useState("");

  // Load products & categories from simulator backend
  const loadProducts = () => {
    setLoading(true);
    api
      .get(`/simulator/products?shop_id=${shopId}`)
      .then(async (res) => {
        const rows = res.products || [];
        setProducts(rows);
        const batches = [];
        for (let i = 0; i < rows.length; i += 50) batches.push(rows.slice(i, i + 50));
        try {
          const results = await Promise.all(batches.map((batch) => api.get(`/simulator/product/extra_info?shop_id=${shopId}&item_id_list=${batch.map((p) => p.item_id).join(",")}`)));
          const metrics = Object.fromEntries(results.flatMap((result) => (result.item_list || []).map((m) => [String(m.item_id), m])));
          setProductMetrics(metrics);
        } catch {
          setProductMetrics({});
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
    api
      .get("/simulator/categories")
      .then((res) => {
        setCategories(res.categories || []);
      })
      .catch(() => {});
  }, [shopId]);

  // Tab counts calculation
  const statusCounts = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.item_status === "NORMAL").length;
    const unlisted = products.filter((p) => ["UNLIST", "SELLER_DELETE"].includes(p.item_status)).length;
    const violation = products.filter((p) => p.item_status === "BANNED").length;
    const pendingReview = products.filter((p) => p.item_status === "REVIEWING").length;

    return {
      all: total,
      active,
      unlisted,
      violation,
      pending_review: pendingReview,
    };
  }, [products]);

  const subTabCounts = useMemo(() => {
    const total = products.length;
    const lowStock = products.filter((p) => {
      const totalStock = p.models?.length
        ? p.models.reduce((sum, m) => sum + (m.seller_stock || 0), 0)
        : p.seller_stock || 0;
      return totalStock <= 10;
    }).length;
    const needsImprovement = products.filter((p) => !p.description || p.description.length < 50).length;

    return {
      all: total,
      low_stock: lowStock,
      needs_improvement: needsImprovement,
    };
  }, [products]);

  // Filter application
  const handleApplyFilter = (e) => {
    e?.preventDefault();
    setCurrentPage(1);
    setAppliedFilters({
      query: searchQuery.trim(),
      category: selectedCategory,
      role: selectedRole,
    });
  };

  const handleResetFilter = () => {
    setCurrentPage(1);
    setSearchQuery("");
    setSelectedCategory("ALL");
    setSelectedRole("ALL");
    setActiveChip("");
    setAppliedFilters({
      query: "",
      category: "ALL",
      role: "ALL",
    });
  };

  // Filtered and sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // 1. Status Tab filter
        if (activeStatusTab === "active" && p.item_status !== "NORMAL") return false;
        if (activeStatusTab === "unlisted" && !["UNLIST", "SELLER_DELETE"].includes(p.item_status)) return false;
        if (activeStatusTab === "violation" && p.item_status !== "BANNED") return false;
        if (activeStatusTab === "pending_review" && p.item_status !== "REVIEWING") return false;

        // 2. Sub-tab filter
        if (activeSubTab === "low_stock") {
          const totalStock = p.models?.length
            ? p.models.reduce((sum, m) => sum + (m.seller_stock || 0), 0)
            : p.seller_stock || 0;
          if (totalStock > 10) return false;
        }
        if (activeSubTab === "needs_improvement") {
          if (p.description && p.description.length >= 50) return false;
        }

        // 3. Category filter
        if (matchingCategoryIds && !matchingCategoryIds.has(String(p.category_id))) {
          return false;
        }

        // 4. Search query
        if (appliedFilters.query) {
          const q = appliedFilters.query.toLowerCase();
          const matchTitle = p.item_name?.toLowerCase().includes(q);
          const matchId = String(p.item_id).includes(q);
          const matchSku = p.models?.some((m) => m.model_sku?.toLowerCase().includes(q));
          if (!matchTitle && !matchId && !matchSku) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price_asc") return (a.original_price || 0) - (b.original_price || 0);
        if (sortBy === "price_desc") return (b.original_price || 0) - (a.original_price || 0);
        if (sortBy === "stock") {
          const stockA = a.models?.length
            ? a.models.reduce((s, m) => s + (m.seller_stock || 0), 0)
            : a.seller_stock || 0;
          const stockB = b.models?.length
            ? b.models.reduce((s, m) => s + (m.seller_stock || 0), 0)
            : b.seller_stock || 0;
          return stockA - stockB;
        }
        return b.item_id - a.item_id;
      });
  }, [products, activeStatusTab, activeSubTab, appliedFilters, matchingCategoryIds, sortBy]);

  // Paginated slice for current page
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  // Bulk selection for current page
  const handleToggleSelectAll = () => {
    const pageItemIds = paginatedProducts.map((p) => p.item_id);
    const allPageSelected = pageItemIds.length > 0 && pageItemIds.every((id) => selectedIds.includes(id));
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageItemIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageItemIds])));
    }
  };

  const handleToggleSelectOne = (itemId) => {
    setSelectedIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  };

  // Toggle Unlist
  const handleToggleUnlist = async (product) => {
    const isCurrentlyNormal = product.item_status === "NORMAL";
    const nextUnlist = isCurrentlyNormal; // true = unlist, false = publish
    try {
      await sellerService.toggleUnlist(product.item_id, shopId, nextUnlist);
      setProducts((prev) =>
        prev.map((p) =>
          p.item_id === product.item_id
            ? { ...p, item_status: nextUnlist ? "UNLIST" : "NORMAL" }
            : p,
        ),
      );
      setNotice(
        nextUnlist
          ? `Đã ẩn sản phẩm "${product.item_name}".`
          : `Đã mở bán sản phẩm "${product.item_name}".`,
      );
    } catch (err) {
      setNotice(err.message || "Cập nhật trạng thái sản phẩm thất bại.");
    }
  };

  // Quick stock update
  const handleSaveStock = async () => {
    if (!stockModal || newStockVal === "") return;
    try {
      const stockNum = Number(newStockVal);
      await sellerService.quickUpdateStock(
        stockModal.item.item_id,
        stockModal.model?.model_id,
        stockNum,
        shopId,
      );
      setNotice(`Đã cập nhật số lượng kho thành công!`);
      loadProducts();
      setStockModal(null);
    } catch (err) {
      setNotice(err.message || "Không thể cập nhật kho.");
    }
  };

  // Toggle model variations expansion
  const toggleExpand = (itemId) => {
    setExpandedModels((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  return (
    <div className={s.pageWrapper}>
      {/* 1. Page Header */}
      <div className={s.headerRow}>
        <h1 className={s.pageTitle}>Sản phẩm</h1>
        <div className={s.headerActions}>
          <button
            type="button"
            className={s.btnAddProduct}
            onClick={onCreateProduct}
          >
            <Plus size={16} /> + Thêm 1 sản phẩm mới
          </button>
        </div>
      </div>

      {/* 2. Product Status Tabs */}
      <div className={s.statusTabsRow} role="tablist">
        {STATUS_TABS.map((tab) => {
          const isSelected = activeStatusTab === tab.id;
          const count = statusCounts[tab.id] ?? 0;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isSelected}
              className={`${s.statusTabBtn} ${isSelected ? s.statusTabActive : ""}`}
              onClick={() => {
                const next = new URLSearchParams(params);
                next.set("prod_status", tab.id);
                setParams(next);
              }}
            >
              <span>{tab.label}</span>
              <span className={s.statusBadge}>({count})</span>
            </button>
          );
        })}
      </div>

      {/* 3. Main Product Panel */}
      <div className={s.mainPanel}>
        {/* Product Sub-Tabs */}
        <div className={s.subTabsRow}>
          {SUB_TABS.map((sub) => {
            const isSelected = activeSubTab === sub.id;
            const count = subTabCounts[sub.id] ?? 0;
            return (
              <button
                key={sub.id}
                className={`${s.subTabBtn} ${isSelected ? s.subTabActive : ""}`}
                onClick={() => {
                  const next = new URLSearchParams(params);
                  next.set("prod_sub", sub.id);
                  setParams(next);
                }}
              >
                <span>{sub.label}</span>
                <span className={s.subBadge}>({count})</span>
              </button>
            );
          })}
        </div>

        {/* 4. Search and Filter Toolbar */}
        <form className={s.filterToolbar} onSubmit={handleApplyFilter}>
          <div className={s.searchInputWrap}>
            <Search size={16} className={s.searchIcon} />
            <input
              type="text"
              className={s.searchInput}
              placeholder="Tìm Tên sản phẩm, SKU sản phẩm, SKU phân loại, ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className={s.filterSelectWrap}>
            <label className={s.filterLabel}>Ngành hàng</label>
            <select
              className={s.filterSelect}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="ALL">Tất cả ngành hàng</option>
              {categories.map((c) => (
                <option key={c.category_id} value={String(c.category_id)}>
                  {`${"— ".repeat(categoryDepth(c))}${c.category_name}`}
                </option>
              ))}
            </select>
          </div>

          <div className={s.filterSelectWrap}>
            <label className={s.filterLabel}>Sản phẩm chủ lực</label>
            <select
              className={s.filterSelect}
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="ALL">Tất cả</option>
              <option value="HERO">Sản phẩm chủ lực</option>
              <option value="REGULAR">Sản phẩm thông thường</option>
            </select>
          </div>

          <div className={s.toolbarButtons}>
            <button type="submit" className={s.btnApply}>
              Áp dụng
            </button>
            <button type="button" className={s.btnReset} onClick={handleResetFilter}>
              Đặt lại
            </button>
          </div>
        </form>

        {/* 5. Product Count, Quick Filters, and View Controls */}
        <div className={s.metaControlsRow}>
          <div className={s.leftMeta}>
            <span className={s.productCountBold}>
              {loading ? "Đang tải..." : `${filteredProducts.length} Sản Phẩm`}
            </span>

            <div className={s.chipList}>
              {QUICK_FILTER_CHIPS.map((chip) => {
                const isSelected = activeChip === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    className={`${s.filterChip} ${isSelected ? s.chipSelected : ""}`}
                    onClick={() => setActiveChip(isSelected ? "" : chip)}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={s.rightMeta}>
            <select
              className={s.sortSelect}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sắp xếp sản phẩm"
            >
              <option value="default">Sắp xếp theo gợi ý</option>
              <option value="price_asc">Giá: Thấp đến Cao</option>
              <option value="price_desc">Giá: Cao đến Thấp</option>
              <option value="stock">Kho hàng</option>
            </select>

            <div className={s.viewToggles}>
              <button
                type="button"
                className={`${s.viewBtn} ${viewMode === "list" ? s.viewActive : ""}`}
                onClick={() => setViewMode("list")}
                title="Dạng danh sách"
              >
                <LayoutList size={16} />
              </button>
              <button
                type="button"
                className={`${s.viewBtn} ${viewMode === "grid" ? s.viewActive : ""}`}
                onClick={() => setViewMode("grid")}
                title="Dạng lưới"
              >
                <LayoutGrid size={16} />
              </button>
            </div>

          </div>
        </div>

        {/* 6. Product Table */}
        <div className={viewMode === "list" ? s.tableContainer : s.productGridContainer}>
          {viewMode === "list" ? (
          <table className={s.productsTable}>
            <thead>
              <tr>
                <th style={{ width: "38px" }}>
                  <input
                    type="checkbox"
                    checked={
                      paginatedProducts.length > 0 &&
                      paginatedProducts.every((p) => selectedIds.includes(p.item_id))
                    }
                    onChange={handleToggleSelectAll}
                    aria-label="Chọn tất cả sản phẩm"
                  />
                </th>
                <th style={{ width: "40%" }}>Tên sản phẩm</th>
                <th style={{ width: "14%" }}>Giá</th>
                <th style={{ width: "12%" }}>Kho hàng</th>
                <th style={{ width: "12%" }}>Hiệu suất</th>
                <th style={{ width: "10%" }}>Đánh giá sản phẩm</th>
                <th style={{ width: "12%" }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.map((p) => {
                const isSelected = selectedIds.includes(p.item_id);
                const hasVariations = Boolean(p.has_model && p.models && p.models.length > 0);
                const totalStock = (p.models && p.models.length > 0)
                  ? p.models.reduce((acc, m) => acc + (m.seller_stock || 0), 0)
                  : (p.seller_stock || 0);
                const isExpanded = expandedModels[p.item_id] ?? false;

                // Variations limit preview to 2 unless expanded
                const visibleModels = hasVariations
                  ? isExpanded
                    ? p.models
                    : p.models.slice(0, 2)
                  : [];
                const remainingModelsCount = hasVariations ? Math.max(0, p.models.length - 2) : 0;
                const firstImg = extractProductThumb(p);

                return (
                  <React.Fragment key={p.item_id}>
                    {/* Top Level Parent Product Row */}
                    <tr className={`${s.productRow} ${isSelected ? s.rowSelected : ""}`}>
                      <td className={s.checkboxCell}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectOne(p.item_id)}
                          aria-label={`Chọn sản phẩm ${p.item_name}`}
                        />
                      </td>

                      {/* Tên sản phẩm */}
                      <td className={s.titleCell}>
                        <div className={s.titleWrap}>
                          {firstImg ? (
                            <img
                              src={firstImg}
                              alt=""
                              className={s.thumbImg}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                if (e.currentTarget.nextElementSibling) {
                                  e.currentTarget.nextElementSibling.style.display = "flex";
                                }
                              }}
                            />
                          ) : null}
                          <div
                            className={s.thumbFallback}
                            style={{ display: firstImg ? "none" : "flex" }}
                          >
                            <Package size={22} color="#bfbfbf" />
                          </div>
                          <div className={s.titleDetails}>
                            <span className={s.productName}>{p.item_name}</span>
                            <div className={s.skuIdLine}>
                              <span>ID: {p.item_id}</span>
                              <span className={s.categoryTag}>{p.category_name}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Giá */}
                      <td className={s.priceCell}>
                        <span className={s.priceVnd}>{money(p.original_price)}</span>
                      </td>

                      {/* Kho hàng */}
                      <td className={s.stockCell}>
                        <span className={totalStock === 0 ? s.outOfStock : s.stockVal}>
                          {totalStock === 0 ? "Hết hàng" : totalStock}
                        </span>
                      </td>

                      {/* Hiệu suất */}
                      <td className={s.perfCell}>
                        {productMetrics[String(p.item_id)] ? <span className={s.salesStat}>
                          <TrendingUp size={12} /> Doanh số {productMetrics[String(p.item_id)].sale} · Lượt xem {productMetrics[String(p.item_id)].views} · Yêu thích {productMetrics[String(p.item_id)].likes}
                        </span> : <span className={s.salesStat}>—</span>}
                      </td>

                      {/* Đánh giá */}
                      <td className={s.ratingCell}>
                        <span className={s.ratingVal}>
                          {productMetrics[String(p.item_id)] ? <><Star size={13} fill="#faad14" color="#faad14" /> {Number(productMetrics[String(p.item_id)].rating_star).toFixed(1)} ({productMetrics[String(p.item_id)].comment_count})</> : "—"}
                        </span>
                      </td>

                      {/* Thao tác */}
                      <td className={s.actionsCell}>
                        <div className={s.actionLinks}>
                          <button
                            type="button"
                            className={s.actionLink}
                            onClick={() => onEditProduct(p)}
                          >
                            Cập nhật
                          </button>
                          {!hasVariations && (
                            <button
                              type="button"
                              className={s.actionLink}
                              onClick={() => {
                                const defaultModel = p.models?.[0];
                                setStockModal({ item: p, model: defaultModel });
                                setNewStockVal(String(defaultModel?.seller_stock ?? p.seller_stock ?? 0));
                              }}
                            >
                              Sửa kho
                            </button>
                          )}
                          <button
                            type="button"
                            className={s.actionLink}
                            onClick={() => handleToggleUnlist(p)}
                          >
                            {p.item_status === "NORMAL" ? "Ẩn" : "Hiện"}
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Variation Sub-rows */}
                    {hasVariations &&
                      visibleModels.map((m) => (
                        <tr key={m.model_id} className={s.variationRow}>
                          <td />
                          <td className={s.variationTitleCell}>
                            <div className={s.variationIndent}>
                              <span className={s.varTreeSymbol}>└</span>
                              <div className={s.varMeta}>
                                <span className={s.varName}>{m.model_name}</span>
                                {m.model_sku && (
                                  <span className={s.varSku}>SKU: {m.model_sku}</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className={s.priceCell}>
                            <span className={s.varPrice}>{money(m.original_price)}</span>
                          </td>
                          <td className={s.stockCell}>
                            <span className={m.seller_stock === 0 ? s.outOfStock : s.stockVal}>
                              {m.seller_stock === 0 ? "Hết hàng" : m.seller_stock}
                            </span>
                          </td>
                          <td className={s.perfCell}>—</td>
                          <td className={s.ratingCell}>—</td>
                          <td className={s.actionsCell}>
                            <button
                              type="button"
                              className={s.actionLink}
                              onClick={() => {
                                setStockModal({ item: p, model: m });
                                setNewStockVal(String(m.seller_stock));
                              }}
                            >
                              Sửa kho
                            </button>
                          </td>
                        </tr>
                      ))}

                    {/* Variation Expansion Toggle */}
                    {hasVariations && remainingModelsCount > 0 && !isExpanded && (
                      <tr className={s.expansionRow}>
                        <td />
                        <td colSpan={6}>
                          <button
                            type="button"
                            className={s.btnExpandVariations}
                            onClick={() => toggleExpand(p.item_id)}
                          >
                            Xem thêm (còn {remainingModelsCount} phân loại) <ChevronDown size={14} />
                          </button>
                        </td>
                      </tr>
                    )}

                    {hasVariations && isExpanded && p.models.length > 2 && (
                      <tr className={s.expansionRow}>
                        <td />
                        <td colSpan={6}>
                          <button
                            type="button"
                            className={s.btnExpandVariations}
                            onClick={() => toggleExpand(p.item_id)}
                          >
                            Thu gọn phân loại <ChevronUp size={14} />
                          </button>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
          ) : (
            <div className={s.productGrid}>
              {paginatedProducts.map((product) => {
                const image = extractProductThumb(product);
                const stock = (product.models && product.models.length > 0)
                  ? product.models.reduce((total, model) => total + Number(model.seller_stock || 0), 0)
                  : Number(product.seller_stock || 0);
                return (
                  <article className={s.productCard} key={product.item_id}>
                    {image ? (
                      <img
                        className={s.productCardImage}
                        src={image}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          if (e.currentTarget.nextElementSibling) {
                            e.currentTarget.nextElementSibling.style.display = "flex";
                          }
                        }}
                      />
                    ) : null}
                    <div
                      className={s.productCardImageFallback}
                      style={{ display: image ? "none" : "flex" }}
                    >
                      <Package size={32} />
                    </div>
                    <div className={s.productCardBody}>
                      <span className={s.productCardName}>{product.item_name}</span>
                      <small>ID: {product.item_id} · {product.category_name}</small>
                      <strong>{money(product.original_price)}</strong>
                      <span>{stock === 0 ? "Hết hàng" : `Kho hàng: ${stock}`}</span>
                      <div className={s.productCardRating}>{productMetrics[String(product.item_id)] ? <><Star size={13} fill="#faad14" color="#faad14" /> {Number(productMetrics[String(product.item_id)].rating_star).toFixed(1)} ({productMetrics[String(product.item_id)].comment_count}) · {productMetrics[String(product.item_id)].sale} đã bán · {productMetrics[String(product.item_id)].views} lượt xem · {productMetrics[String(product.item_id)].likes} lượt thích</> : "—"}</div>
                      <div className={s.productCardActions}>
                        <button type="button" className={s.actionLink} onClick={() => onEditProduct(product)}>Cập nhật</button>
                        <button type="button" className={s.actionLink} onClick={() => handleToggleUnlist(product)}>{product.item_status === "NORMAL" ? "Ẩn" : "Hiện"}</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className={s.emptyState}>
              <Package size={52} strokeWidth={1.2} color="#bfbfbf" />
              <p className={s.emptyMessage}>Không tìm thấy sản phẩm nào phù hợp với bộ lọc.</p>
            </div>
          )}
        </div>

        {/* 7. Pagination */}
        <SellerPagination
          currentPage={currentPage}
          totalItems={filteredProducts.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Stock Edit Modal */}
      {stockModal && (
        <div className={s.modalOverlay} onClick={() => setStockModal(null)}>
          <div className={s.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={s.modalHeader}>
              <h3>Cập nhật kho hàng</h3>
              <button
                type="button"
                className={s.modalClose}
                onClick={() => setStockModal(null)}
              >
                ×
              </button>
            </div>
            <div className={s.modalBody}>
              <p>
                Sản phẩm: <strong>{stockModal.item.item_name}</strong>
              </p>
              {stockModal.model && (
                <p>
                  Phân loại: <strong>{stockModal.model.model_name}</strong>
                </p>
              )}
              <div className={s.inputField}>
                <label>Số lượng tồn kho:</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  className={s.numberInput}
                  value={newStockVal}
                  onChange={(e) => setNewStockVal(e.target.value)}
                />
              </div>
            </div>
            <div className={s.modalFooter}>
              <button
                type="button"
                className={s.btnCancel}
                onClick={() => setStockModal(null)}
              >
                Hủy
              </button>
              <button type="button" className={s.btnConfirm} onClick={handleSaveStock}>
                Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {notice && (
        <div className={s.toast}>
          <CheckCircle2 size={16} color="#52c41a" />
          <span>{notice}</span>
          <button type="button" className={s.toastClose} onClick={() => setNotice("")}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}
