import React from "react";
import { Link } from "react-router-dom";
import { Bell, CircleHelp, Store, ArrowLeftRight, ShoppingBag, Menu, Sliders } from "lucide-react";
import s from "./SellerHeader.module.css";

export default function SellerHeader({
  shopName = "SmartOmni Official Flagship",
  breadcrumb = "Tất cả",
  shopId = "",
  onToggleMobileMenu,
}) {
  return (
    <header className={s.header}>
      <div className={s.left}>
        <button
          type="button"
          className={s.mobileMenuBtn}
          onClick={onToggleMobileMenu}
          aria-label="Mở menu"
        >
          <Menu size={20} />
        </button>

        <Link to="/seller?tab=orders_all" className={s.brand}>
          <div className={s.logoIcon}>
            <ShoppingBag size={22} strokeWidth={2.2} />
          </div>
          <div className={s.brandTitles}>
            <span className={s.shopeeTitle}>Shopee</span>
            <span className={s.subTitle}>Kênh Người Bán</span>
          </div>
        </Link>

        <div className={s.divider} />

        <nav className={s.breadcrumb} aria-label="Đường dẫn điều hướng">
          <Link to="/seller?tab=orders_all" className={s.crumbLink}>
            Trang chủ
          </Link>
          <span className={s.crumbSeparator}>&gt;</span>
          <span className={s.crumbCurrent}>{breadcrumb}</span>
        </nav>
      </div>

      <div className={s.right}>
        <Link
          to="/test-control"
          className={s.switchShopBtn}
          style={{ background: "#f3e8ff", color: "#7b2cbf", borderColor: "#d8b4fe" }}
          title="Bảng điều khiển quản trị & Kiểm thử mô phỏng"
          aria-label="Trung tâm kiểm thử"
        >
          <Sliders size={14} />
          <span>Trung tâm kiểm thử</span>
        </Link>

        <Link
          to="/seller/select-shop"
          className={s.switchShopBtn}
          title="Chuyển đổi Cửa hàng đang quản lý"
          aria-label="Đổi cửa hàng"
        >
          <ArrowLeftRight size={14} />
          <span>Đổi cửa hàng</span>
        </Link>

        <div className={s.divider} />

        <div className={s.shopInfo}>
          <div className={s.shopAvatar}>
            <Store size={16} />
          </div>
          <h1 className={s.shopName}>{shopName}</h1>
        </div>

        <button
          type="button"
          className={s.iconBtn}
          title="Thông báo"
          aria-label="Thông báo"
        >
          <Bell size={18} />
        </button>

        <button
          type="button"
          className={s.iconBtn}
          title="Trợ giúp"
          aria-label="Trợ giúp"
        >
          <CircleHelp size={18} />
        </button>
      </div>
    </header>
  );
}
