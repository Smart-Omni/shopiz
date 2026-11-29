import { viLabels } from "../data/viLabels";
import React, { useEffect, useId, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  Bell,
  ChevronDown,
  HelpCircle,
  Globe,
  Instagram,
  Facebook,
  Menu,
  X,
} from "lucide-react";
import s from "./Header.module.css";
import { useAuth } from "./auth/AuthProvider";
import { useCart } from "./cart/CartProvider";
import { useAccount } from "./account/AccountProvider";
function AccountMenu({ onNavigate }) {
  const { logout } = useAuth();
  const { profile } = useAccount();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const trigger = useRef(null);
  const id = useId();
  const location = useLocation();
  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!ref.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  function close() {
    setOpen(false);
    onNavigate?.();
  }
  return (
    <div
      className={s.accountMenu}
      ref={ref}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        className={s.accountTrigger}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        {profile.avatar && (
          <img className={s.accountAvatar} src={profile.avatar} alt="" />
        )}
        <span title={profile.name}>{profile.name}</span>
        <ChevronDown size={12} aria-hidden="true" />
      </button>
      {open && (
        <nav id={id} className={s.accountPopup} aria-label="Menu tài khoản">
          <Link to="/account/profile" onClick={close}>
            Tài khoản của tôi
          </Link>
          <Link to="/account/purchases" onClick={close}>
            Đơn mua
          </Link>
          <button
            onClick={() => {
              logout();
              close();
            }}
          >
            Đăng xuất
          </button>
        </nav>
      )}
    </div>
  );
}
export function UtilityNav() {
  const { user } = useAuth();
  const isSeller = user?.role === "seller";

  return (
    <div className={s.utility}>
      <div>
        <Link
          to={isSeller ? "/seller" : "/login"}
          state={isSeller ? undefined : { returnTo: "/seller", notice: user ? "seller_required" : undefined }}
        >
          Kênh người bán
        </Link>
        <i />
        <Link to="/test-control" style={{ color: "#7b2cbf", fontWeight: 700 }}>
          Trung tâm kiểm thử
        </Link>
        <i />
        <Link to="/download">Tải ứng dụng</Link>
        <i />
        <span>Theo dõi chúng tôi</span>
        <Link to="/social/facebook" aria-label="Facebook">
          <Facebook size={13} />
        </Link>
        <Link to="/social/instagram" aria-label="Instagram">
          <Instagram size={14} />
        </Link>
      </div>
      <div>
        <Link to="/notifications">
          <Bell size={13} /> Thông báo
        </Link>
        <Link to="/help">
          <HelpCircle size={13} /> Trợ giúp
        </Link>
        <Link to="/language">
          <Globe size={13} /> Tiếng Việt <ChevronDown size={11} />
        </Link>
        {user ? (
          <AccountMenu />
        ) : (
          <>
            <Link to="/login">Đăng nhập</Link>
            <i />
            <Link to="/register">
              <strong>Đăng ký</strong>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
export function SearchBar({ compact = false }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const routeQuery = params.get("q") || "";
  useEffect(() => setQuery(routeQuery), [routeQuery]);
  return (
    <div className={s.searchWrap}>
      <form
        className={s.search}
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim())
            navigate(`/search?q=${encodeURIComponent(query.trim())}`);
        }}
        role="search"
      >
        <input
          aria-label="Tìm sản phẩm"
          placeholder="Tìm sản phẩm bạn yêu thích"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button aria-label="Tìm kiếm" type="submit">
          <Search size={21} />
        </button>
      </form>
      {!compact && (
        <div className={s.suggestions}>
          {[
            "Wireless Headphones",
            "Summer Essentials",
            "Home & Living",
            "Sneakers",
            "Skincare",
            "Dưới 200.000₫",
          ].map((x) => (
            <Link
              key={viLabels[x] || x}
              to={`/search?q=${encodeURIComponent(x === "Dưới 200.000₫" ? "" : x)}${x === "Dưới 200.000₫" ? "&max=200000" : ""}`}
            >
              {viLabels[x] || x}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
export default function Header({ variant = "marketplace" }) {
  const isCart = variant === "cart";
  const isCheckout = variant === "checkout";
  const isCompact = isCart || isCheckout;
  const { itemCount } = useCart();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <header
      className={`${s.header} ${isCompact ? s.cartHeader : ""} ${isCheckout ? s.checkoutHeader : ""}`}
    >
      <div className={s.utilityBar}>
        <div className={s.container}>
          <UtilityNav />
        </div>
      </div>
      <div className={s.container}>
        <div className={s.main}>
          <Link className={s.logo} to="/" aria-label="Trang chủ Shopiz">
            <ShoppingBag strokeWidth={1.5} />
            <span>
              shopiz<span className={s.logoDot}>.</span>
            </span>
          </Link>
          {isCompact && (
            <h1 className={s.cartTitle}>
              {isCheckout ? "Thanh toán" : "Giỏ hàng"}
              {isCart && (
                <span
                  aria-live="polite"
                  aria-label={`${itemCount} sản phẩm trong giỏ hàng`}
                >
                  ({itemCount})
                </span>
              )}
            </h1>
          )}
          {!isCheckout && <SearchBar compact={isCart} />}
          {isCheckout && (
            <Link className={s.backToCart} to="/cart">
              Quay lại giỏ hàng
            </Link>
          )}
          {!isCompact && (
            <Link className={s.cart} to="/cart" aria-label="Giỏ hàng">
              <ShoppingCart size={27} />
              <span
                aria-live="polite"
                aria-label={`${itemCount} sản phẩm trong giỏ hàng`}
              >
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            </Link>
          )}
          <button
            className={s.menuButton}
            aria-label={open ? "Đóng điều hướng" : "Mở điều hướng"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav className={s.mobileNav}>
            {user && <AccountMenu onNavigate={() => setOpen(false)} />}
            {[
              ["Kênh người bán", "seller"],
              ["Tải ứng dụng", "download"],
              ["Thông báo", "notifications"],
              ["Trợ giúp", "help"],
              ["Tiếng Việt", "language"],
              ["Đăng nhập", "login"],
              ["Đăng ký", "register"],
            ]
              .filter(
                ([, path]) => !user || !["login", "register"].includes(path),
              )
              .map(([label, path]) => {
                const isSellerPath = path === "seller";
                const toPath = isSellerPath
                  ? user?.role === "seller"
                    ? "/seller"
                    : "/login"
                  : `/${path}`;
                const stateData =
                  isSellerPath && user?.role !== "seller"
                    ? { returnTo: "/seller", notice: user ? "seller_required" : undefined }
                    : undefined;

                return (
                  <Link
                    onClick={() => setOpen(false)}
                    key={path}
                    to={toPath}
                    state={stateData}
                  >
                    {label}
                  </Link>
                );
              })}
          </nav>
        )}
      </div>
    </header>
  );
}
