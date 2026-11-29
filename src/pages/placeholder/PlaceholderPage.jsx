import { viLabels } from "../../data/viLabels";
import React from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowRight, ShoppingBag, ShoppingCart } from "lucide-react";

import shared from "../../styles/Page.module.css";
import page from "./PlaceholderPage.module.css";
const s = { ...shared, ...page };
const pageNames = {
  seller: "Kênh người bán",
  download: "Tải ứng dụng Shopiz",
  notifications: "Thông báo",
  help: "Chúng tôi có thể giúp gì cho bạn?",
  language: "Ngôn ngữ & Khu vực",
  login: "Chào mừng bạn trở lại",
  signup: "Tham gia Shopiz",
  vouchers: "Thêm ưu đãi dành cho bạn",
};
export default function Placeholder({ title }) {
  const location = useLocation();
  const path = location.pathname.split("/")[1];
  const { slug, name } = useParams();
  const heading =
    title ||
    pageNames[path] ||
    (slug || name || "Không tìm thấy trang")
      .split("-")
      .map((x) => x[0]?.toUpperCase() + x.slice(1))
      .join(" ");
  return (
    <div className={s.placeholder}>
      <span className={s.placeholderIcon}>
        {path === "cart" ? (
          <ShoppingCart size={35} strokeWidth={1.3} />
        ) : (
          <ShoppingBag size={35} strokeWidth={1.3} />
        )}
      </span>
      <span className={s.kicker}>SÀN MUA SẮM SHOPIZ</span>
      <h1>{path === "cart" ? "Sản phẩm yêu thích đang chờ bạn." : viLabels[heading] || heading}</h1>
      <p>
        {path === "cart"
          ? "Giỏ hàng đang trống. Khám phá các sản phẩm hằng ngày và tìm món đồ bạn yêu thích."
          : path === "seller"
            ? "Hành trình bán hàng của bạn bắt đầu từ đây. Kênh người bán sẽ có trong phiên bản mô phỏng sắp tới."
            : "Trang này thuộc hệ thống mô phỏng Shopiz và sẽ sớm ra mắt. Hãy khám phá các sản phẩm trên sàn mua sắm."}
      </p>
      <Link className={s.primary} to="/">
        Khám phá sàn mua sắm <ArrowRight size={16} />
      </Link>
    </div>
  );
}
