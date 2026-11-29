import { viLabels } from "../data/viLabels";
import React from "react";
import { Link } from "react-router-dom";
import {
  Facebook,
  Instagram,
  Linkedin,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";
import s from "./Footer.module.css";
const groups = [
  [
    "Customer Service",
    "Help Center",
    "How to Buy",
    "Payment & Shipping",
    "Returns & Refunds",
    "Contact Us",
  ],
  [
    "About Shopiz",
    "Our Story",
    "Careers",
    "Privacy Policy",
    "Terms of Service",
    "Seller Center",
  ],
];
export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <div className={s.top}>
          <div className={s.intro}>
            <Link to="/" className={s.logo}>
              <ShoppingBag size={27} strokeWidth={1.4} />
              shopiz.
            </Link>
            <p>
              Khám phá nhiều hơn.
              <br />Thêm niềm vui mỗi ngày.
            </p>
            <span>
              Nền tảng mô phỏng mua sắm độc lập
              <br />
              được phát triển cho SmartOmni.
            </span>
          </div>
          {groups.map((group) => (
            <div className={s.group} key={group[0]}>
              <h3>{viLabels[group[0]] || group[0]}</h3>
              {group.slice(1).map((label) => (
                <Link
                  key={viLabels[label] || label}
                  to={
                    label === "Seller Center"
                      ? "/seller"
                      : `/info/${label.toLowerCase().replaceAll(" ", "-")}`
                  }
                >
                  {viLabels[label] || label}
                </Link>
              ))}
            </div>
          ))}
          <div className={s.group}>
            <h3>Phương thức thanh toán</h3>
            <div className={s.payments}>
              <span>VISA</span>
              <span>Mastercard</span>
              <span>PayPal</span>
              <span>Apple Pay</span>
            </div>
            <h3 className={s.shippingTitle}>Đối tác vận chuyển</h3>
            <div className={s.partners}>
              <span>DHL</span>
              <span>FedEx</span>
              <span>UPS</span>
            </div>
          </div>
          <div className={s.group}>
            <h3>Theo dõi chúng tôi</h3>
            {[
              [Instagram, "Instagram"],
              [Facebook, "Facebook"],
              [Linkedin, "LinkedIn"],
            ].map(([Icon, name]) => (
              <Link key={name} to={`/social/${name.toLowerCase()}`}>
                <Icon size={13} />
                {name}
                <ArrowUpRight size={11} />
              </Link>
            ))}
          </div>
        </div>
        <div className={s.bottom}>
          <span>© {new Date().getFullYear()} Shopiz. Bảo lưu mọi quyền.</span>
          <span>
            Quốc gia & Khu vực: Việt Nam <i /> Tiếng Việt <i /> Đơn vị tiền tệ: VNĐ
          </span>
        </div>
        <p className={s.disclaimer}>
          Shopiz là nền tảng mô phỏng thương mại điện tử độc lập. Sản phẩm, giá cả, thương hiệu, phương thức thanh toán và giao hàng chỉ phục vụ minh họa. Không xử lý giao dịch mua hàng hay thanh toán thực tế. Không liên kết với Shopee.
        </p>
      </div>
    </footer>
  );
}
