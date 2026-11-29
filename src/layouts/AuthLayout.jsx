import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  Sparkles,
  HelpCircle,
} from "lucide-react";
import Footer from "../components/Footer";
import s from "./AuthLayout.module.css";
export default function AuthLayout() {
  const { pathname } = useLocation();
  const title =
    pathname === "/login"
      ? "Đăng nhập"
      : pathname === "/forgot-password"
        ? "Đặt lại mật khẩu"
        : "Đăng ký";
  return (
    <>
      <header className={s.header}>
        <div>
          <Link className={s.logo} to="/" aria-label="Trang chủ Shopiz">
            <ShoppingBag strokeWidth={1.5} />
            <span>shopiz.</span>
          </Link>
          <span className={s.pageTitle}>{title}</span>
          <Link className={s.help} to="/help">
            <HelpCircle size={15} /> Cần trợ giúp?
          </Link>
        </div>
      </header>
      <main className={s.main}>
        <div className={s.content}>
          <section className={s.story} aria-label="Chào mừng đến với Shopiz">
            <span className={s.eyebrow}>THÊM NIỀM VUI MỖI NGÀY</span>
            <div className={s.brand}>
              <ShoppingBag strokeWidth={1} />
              <span>shopiz.</span>
            </div>
            <h2>
              Sản phẩm bạn yêu thích
              <br />
              bắt đầu từ đây.
            </h2>
            <p>
              Sản phẩm tốt. Giá hấp dẫn.
              <br />Vô vàn lựa chọn cho cuộc sống mỗi ngày.
            </p>
            <div className={s.benefits}>
              {[
                [ShieldCheck, "An tâm mua sắm"],
                [Truck, "Giao nhiều hơn, phí thấp hơn"],
                [Sparkles, "Khám phá điều mới"],
              ].map(([Icon, text]) => (
                <span key={text}>
                  <Icon size={17} strokeWidth={1.4} />
                  {text}
                </span>
              ))}
            </div>
          </section>
          <section className={s.card} aria-label={title}>
            <Outlet key={pathname} />
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
