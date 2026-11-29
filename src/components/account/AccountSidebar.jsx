import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  UserRound,
  Pencil,
  Bell,
  ClipboardList,
  Ticket,
  Coins,
} from "lucide-react";
import { useAccount } from "./AccountProvider";
import s from "./AccountSidebar.module.css";
export default function AccountSidebar() {
  const { profile } = useAccount();
  const { pathname } = useLocation();
  const expanded =
    pathname === "/account/profile" || pathname === "/account/addresses";
  return (
    <aside className={s.sidebar} aria-label="Điều hướng tài khoản">
      <div className={s.profile}>
        <span className={s.avatar}>
          {profile.avatar ? (
            <img src={profile.avatar} alt="Ảnh đại diện" />
          ) : (
            <UserRound size={23} />
          )}
        </span>
        <div>
          <strong>{profile.name}</strong>
          <Link to="/account/profile">
            <Pencil size={11} />
            Sửa hồ sơ
          </Link>
        </div>
      </div>
      <nav aria-label="Các mục tài khoản">
        <Link to="/notifications">
          <Bell size={17} />
          Thông báo
        </Link>
        <div className={s.accountGroup}>
          <Link to="/account/profile" className={expanded ? s.selected : ""}>
            <UserRound size={17} />
            Tài khoản của tôi
          </Link>
          {expanded && (
            <div className={s.subnav}>
              <Link
                to="/account/profile"
                aria-current={
                  pathname === "/account/profile" ? "page" : undefined
                }
              >
                Hồ sơ
              </Link>
              <Link
                to="/account/addresses"
                aria-current={
                  pathname === "/account/addresses" ? "page" : undefined
                }
              >
                Địa chỉ
              </Link>
            </div>
          )}
        </div>
        <Link
          to="/account/purchases"
          aria-current={pathname === "/account/purchases" ? "page" : undefined}
        >
          <ClipboardList size={17} />
          Đơn mua
        </Link>
        <Link to="/vouchers">
          <Ticket size={17} />
          Mã giảm giá của tôi
        </Link>
        <Link to="/info/coins">
          <Coins size={17} />
          Xu Shopiz
        </Link>
      </nav>
    </aside>
  );
}
