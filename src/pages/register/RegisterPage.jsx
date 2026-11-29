import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import {
  PasswordField,
  SocialButtons,
  Terms,
} from "../../components/auth/AuthFields";
import f from "../../components/auth/AuthFields.module.css";
import s from "./RegisterPage.module.css";
export default function RegisterPage() {
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  function submit(e) {
    e.preventDefault();
    const next = {};
    if (step === 1) {
      if (!/^\+?\d{9,15}$/.test(phone.replace(/[\s().-]/g, "")))
        next.phone = "Nhập số điện thoại hợp lệ (9–15 chữ số).";
      setErrors(next);
      if (!Object.keys(next).length) {
        setStep(2);
        setMessage("");
      }
      return;
    }
    if (!name.trim()) next.name = "Nhập tên của bạn.";
    if (password.length < 8) next.password = "Sử dụng ít nhất 8 ký tự.";
    if (confirm !== password || !confirm)
      next.confirm = "Mật khẩu xác nhận phải trùng khớp.";
    if (!agree)
      next.agree = "Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.";
    setErrors(next);
    if (!Object.keys(next).length) {
      setPassword("");
      setConfirm("");
      setStep(3);
    }
  }
  if (step === 3)
    return (
      <>
        <span className={f.successIcon}>
          <Check size={25} />
        </span>
        <h1 className={f.heading}>Khởi đầu thật dễ dàng.</h1>
        <p className={f.successText} role="status">
          Đã hoàn tất xem trước đăng ký. Chưa tạo tài khoản và chưa gửi tin nhắn xác minh.
        </p>
        <Link className={f.submit} to="/login" state={{ identity: phone }}>
          Tiếp tục đăng nhập
        </Link>
        <p className={f.switch}>
          <Link to="/">Khám phá Shopiz</Link>
        </p>
      </>
    );
  return (
    <>
      <div className={s.title}>
        <h1 className={f.heading}>Đăng ký</h1>
        <span>Bước {step} trên 2</span>
      </div>
      {step === 2 && (
        <p className={s.phone}>
          {phone}
          <button
            type="button"
            onClick={() => {
              setStep(1);
              setErrors({});
            }}
          >
            Thay đổi
          </button>
        </p>
      )}
      {message && (
        <p className={f.message} role="status">
          {message}
        </p>
      )}
      <form noValidate onSubmit={submit}>
        {step === 1 ? (
          <div className={f.field}>
            <label htmlFor="phone">Số điện thoại</label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Số điện thoại"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "phone-error" : undefined}
            />
            {errors.phone && (
              <p className={f.error} id="phone-error">
                {errors.phone}
              </p>
            )}
          </div>
        ) : (
          <>
            <div className={f.field}>
              <label htmlFor="name">Tên của bạn</label>
              <input
                id="name"
                autoComplete="name"
                placeholder="Tên của bạn"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              {errors.name && (
                <p className={f.error} id="name-error">
                  {errors.name}
                </p>
              )}
            </div>
            <PasswordField
              id="new-password"
              label="Mật khẩu"
              placeholder="Ít nhất 8 ký tự"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />
            <PasswordField
              id="confirm-password"
              label="Xác nhận mật khẩu"
              placeholder="Nhập lại mật khẩu"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              error={errors.confirm}
            />
            <label className={f.checkbox}>
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                aria-invalid={Boolean(errors.agree)}
                aria-describedby={errors.agree ? "agreement-error" : undefined}
              />
              Tôi đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của Shopiz.
            </label>
            {errors.agree && (
              <p className={f.error} id="agreement-error">
                {errors.agree}
              </p>
            )}
          </>
        )}
        <button className={f.submit} type="submit">
          {step === 1 ? "TIẾP THEO" : "TẠO TÀI KHOẢN MÔ PHỎNG"}
        </button>
        <p className={f.hint}>
          Chỉ xem trước. Thông tin của bạn không được lưu hoặc gửi đi.
        </p>
      </form>
      {step === 1 && (
        <SocialButtons
          onSelect={(provider) =>
            setMessage(
              `${provider} chưa hỗ trợ đăng ký trong mô phỏng này.`,
            )
          }
        />
      )}
      <Terms />
      <p className={f.switch}>
        Bạn đã có tài khoản?<Link to="/login">Đăng nhập</Link>
      </p>
    </>
  );
}
