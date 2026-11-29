import React, { useState } from "react";
import { Link } from "react-router-dom";
import f from "../../components/auth/AuthFields.module.css";
import s from "./LoginPage.module.css";
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <>
      <h1 className={f.heading}>Đặt lại mật khẩu</h1>
      <p className={f.intro}>Nhập email để xem trước quy trình khôi phục mật khẩu.</p>
      {sent ? (
        <p className={f.message} role="status">
          Đã hoàn tất xem trước khôi phục mật khẩu. Không gửi email vì dịch vụ tài khoản chưa được kết nối.
        </p>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
              setError("Nhập địa chỉ email hợp lệ.");
              return;
            }
            setError("");
            setSent(true);
          }}
        >
          <div className={f.field}>
            <label htmlFor="recovery-email">Địa chỉ email</label>
            <input
              id="recovery-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "recovery-error" : undefined}
            />
            {error && (
              <p className={f.error} id="recovery-error">
                {error}
              </p>
            )}
          </div>
          <button className={f.submit} type="submit">
            TIẾP TỤC
          </button>
        </form>
      )}
      <Link className={s.back} to="/login">
        Quay lại đăng nhập
      </Link>
    </>
  );
}
