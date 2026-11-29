import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { QrCode, Check } from "lucide-react";
import {
  PasswordField,
  SocialButtons,
  Terms,
} from "../../components/auth/AuthFields";
import f from "../../components/auth/AuthFields.module.css";
import s from "./LoginPage.module.css";
import { useAuth } from "../../components/auth/AuthProvider";
export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [authError, setAuthError] = useState("");
  const [identity, setIdentity] = useState(location.state?.identity || "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const next = {};
    if (!identity.trim())
      next.identity = "Nhập số điện thoại, email hoặc tên đăng nhập.";
    else if (
      identity.includes("@") &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity.trim())
    )
      next.identity = "Nhập địa chỉ email hợp lệ.";
    if (!password) next.password = "Nhập mật khẩu của bạn.";
    setErrors(next);
    setMessage("");
    setAuthError("");

    if (!Object.keys(next).length) {
      const loggedUser = await login(identity, password, remember);
      if (!loggedUser) {
        setAuthError("Số điện thoại, email, tên đăng nhập hoặc mật khẩu không đúng.");
        return;
      }
      setPassword("");

      const returnTo = location.state?.returnTo;

      // Role-based navigation:
      if (loggedUser.role === "seller") {
        const dest = returnTo && returnTo.startsWith("/seller") ? returnTo : "/seller";
        navigate(dest, { replace: true });
        return;
      }

      // If buyer attempted to access Seller Center, redirect to marketplace homepage
      if (returnTo === "/seller" || (returnTo && returnTo.startsWith("/seller"))) {
        navigate("/", { replace: true });
        return;
      }

      setSuccess(true);
    }
  }
  if (success)
    return (
      <div>
        <span className={f.successIcon}>
          <Check size={25} />
        </span>
        <h1 className={f.heading}>Bạn đã sẵn sàng khám phá.</h1>
        <p className={f.successText} role="status">
          Chào mừng, {user?.name}. Bạn đã đăng nhập bằng tài khoản mô phỏng.
        </p>
        <Link className={f.submit} to={location.state?.returnTo || "/"}>
          Tiếp tục mua sắm
        </Link>
        <button className={s.startOver} onClick={() => setSuccess(false)}>
          Quay lại đăng nhập
        </button>
      </div>
    );
  return (
    <>
      <div className={s.title}>
        <h1 className={f.heading}>Đăng nhập</h1>
        <button
          type="button"
          aria-label="Đăng nhập bằng mã QR"
          onClick={() =>
            setMessage(
              "Đăng nhập bằng mã QR chưa được kết nối. Vui lòng sử dụng biểu mẫu đăng nhập.",
            )
          }
        >
          <span>Đăng nhập bằng QR</span>
          <QrCode size={28} />
        </button>
      </div>
      {message && (
        <p className={f.message} role="status">
          {message}
        </p>
      )}
      {location.state?.notice === "seller_required" && (
        <div style={{
          background: "#fff5f0",
          border: "1px solid #ffd8cc",
          borderRadius: 8,
          padding: "10px 14px",
          marginBottom: 16,
          fontSize: 13,
          color: "#d03e20",
          display: "flex",
          alignItems: "center",
          gap: 8
        }}>
          <span>Vui lòng đăng nhập với tài khoản Người bán để truy cập Kênh Người Bán (Seller Center).</span>
        </div>
      )}
      <form noValidate onSubmit={submit}>
        {authError && (
          <p className={f.error} role="alert">
            {authError}
          </p>
        )}
        <div className={f.field}>
          <label htmlFor="identity">Số điện thoại / Email / Tên đăng nhập</label>
          <input
            id="identity"
            name="username"
            autoComplete="username"
            placeholder="Số điện thoại / Email / Tên đăng nhập"
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
            aria-invalid={Boolean(errors.identity)}
            aria-describedby={errors.identity ? "identity-error" : undefined}
          />
          {errors.identity && (
            <p className={f.error} id="identity-error">
              {errors.identity}
            </p>
          )}
        </div>
        <PasswordField
          id="password"
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div className={s.options}>
          <label className={f.checkbox}>
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Duy trì đăng nhập
          </label>
          <Link to="/forgot-password">Quên mật khẩu?</Link>
        </div>
        <button className={f.submit} type="submit">
          ĐĂNG NHẬP
        </button>
        <p className={f.hint}>
          Đăng nhập bằng tài khoản mô phỏng.
        </p>
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px dashed #eee", fontSize: 12, color: "#666" }}>
          <p style={{ fontWeight: 600, marginBottom: 8, color: "#444" }}>Tài khoản demo:</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button
              type="button"
              onClick={() => { setIdentity("demo"); setPassword("Shopiz@123"); }}
              style={{ padding: "5px 10px", background: "#f5f5f5", border: "1px solid #ddd", borderRadius: 4, cursor: "pointer", fontSize: 12 }}
            >
              👤 Người mua: <strong>demo</strong> / Shopiz@123
            </button>
            <button
              type="button"
              onClick={() => { setIdentity("seller"); setPassword("Shopiz@123"); }}
              style={{ padding: "5px 10px", background: "#fef0ed", border: "1px solid #f9ccbf", color: "#ee4d2d", borderRadius: 4, cursor: "pointer", fontSize: 12 }}
            >
              🏪 Người bán: <strong>seller</strong> / Shopiz@123
            </button>
          </div>
        </div>
      </form>
      <SocialButtons
        onSelect={(provider) =>
          setMessage(`${provider} chưa hỗ trợ đăng nhập trong mô phỏng này.`)
        }
      />
      <Terms />
      <p className={f.switch}>
        Bạn mới biết đến Shopee?<Link to="/register">Đăng ký</Link>
      </p>
    </>
  );
}
