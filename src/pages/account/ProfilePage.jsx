import { viLabels } from "../../data/viLabels";
import React, { useEffect, useRef, useState } from "react";
import { UserRound } from "lucide-react";
import AccountSidebar from "../../components/account/AccountSidebar";
import {
  useAccount,
  validBirthday,
} from "../../components/account/AccountProvider";
import mediaService from "../../services/mediaService";
import CheckoutDialog from "../checkout/CheckoutDialog";
import d from "../checkout/CheckoutPage.module.css";
import s from "./AccountPages.module.css";
const maskEmail = (email) => {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}${"*".repeat(Math.max(3, name.length - 2))}@${domain}`;
};
export default function ProfilePage() {
  const { profile, username, saveProfile, storageError } = useAccount();
  const [draft, setDraft] = useState(profile);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState(null);
  const [contactValue, setContactValue] = useState("");
  const [contactError, setContactError] = useState("");
  const fileRef = useRef(null);
  const version = useRef(0);
  useEffect(() => {
    setDraft(profile);
  }, [profile]);
  useEffect(
    () => () => {
      version.current++;
    },
    [],
  );
  function change(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
    setMessage("");
  }
  function save(event) {
    event.preventDefault();
    const next = {};
    if (draft.name.trim().length < 2)
      next.name = "Nhập tên có ít nhất 2 ký tự.";
    if (!validBirthday(draft))
      next.birthday = "Chọn ngày sinh hợp lệ, không nằm trong tương lai.";
    setErrors(next);
    if (Object.keys(next).length) return;
    saveProfile({ ...draft, name: draft.name.trim() });
    setMessage("Đã lưu hồ sơ của bạn.");
  }
  function editContact(key) {
    setContact(key);
    setContactValue(draft[key]);
    setContactError("");
  }
  function updateContact(event) {
    event.preventDefault();
    const value = contactValue.trim();
    if (
      contact === "email"
        ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        : !/^\+?\d{9,15}$/.test(value.replace(/[\s().-]/g, ""))
    ) {
      setContactError(
        contact === "email"
          ? "Nhập địa chỉ email hợp lệ."
          : "Nhập số điện thoại hợp lệ (9–15 chữ số).",
      );
      return;
    }
    change(contact, value);
    setContact(null);
    setMessage("Đã cập nhật thông tin liên hệ. Hãy lưu hồ sơ để giữ thay đổi.");
  }
  function selectImage(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    const operation = ++version.current;
    if (!file) return;
    setErrors((current) => ({ ...current, avatar: "" }));
    if (
      !["image/png", "image/jpeg"].includes(file.type) ||
      file.size > 1048576
    ) {
      setErrors((current) => ({
        ...current,
        avatar: "Chọn ảnh JPEG hoặc PNG có dung lượng tối đa 1 MB.",
      }));
      return;
    }
    const reader = new FileReader();
    const fail = () => {
      if (operation === version.current)
        setErrors((current) => ({
          ...current,
          avatar: "Không thể mở ảnh này. Vui lòng chọn tệp khác.",
        }));
    };
    reader.onerror = fail;
    reader.onload = () => {
      const picture = new Image();
      picture.onerror = fail;
      picture.onload = () => {
        if (operation === version.current) {
          change("avatar", reader.result);
          setErrors((current) => ({ ...current, avatar: "" }));
          // Upload to cloud storage in background
          mediaService.uploadMedia(file).then((uploaded) => {
            if (uploaded?.url && operation === version.current) {
              change("avatar", uploaded.url);
            }
          }).catch(() => {});
        }
      };
      picture.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  const year = new Date().getFullYear();
  return (
    <div className={s.page}>
      <AccountSidebar />
      <section className={s.panel}>
        <header className={s.heading}>
          <div>
            <h1>Hồ sơ của tôi</h1>
            <p>
              Quản lý thông tin hồ sơ để cập nhật tài khoản của bạn.
            </p>
          </div>
        </header>
        <form className={s.profileBody} noValidate onSubmit={save}>
          <div className={s.fields}>
            <div className={s.row}>
              <span className={s.fieldLabel}>Tên đăng nhập</span>
              <span>{username}</span>
            </div>
            <div className={s.row}>
              <label className={s.fieldLabel} htmlFor="profile-name">
                Họ và tên
              </label>
              <div>
                <input
                  id="profile-name"
                  value={draft.name}
                  maxLength={80}
                  autoComplete="name"
                  onChange={(e) => change("name", e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "profile-name-error" : undefined
                  }
                />
                {errors.name && (
                  <p className={s.error} id="profile-name-error">
                    {errors.name}
                  </p>
                )}
              </div>
            </div>
            <div className={s.row}>
              <span className={s.fieldLabel}>Email</span>
              <div className={s.contact}>
                <span>{maskEmail(draft.email)}</span>
                <button
                  type="button"
                  aria-label="Đổi email"
                  onClick={() => editContact("email")}
                >
                  Thay đổi
                </button>
              </div>
            </div>
            <div className={s.row}>
              <span className={s.fieldLabel}>Số điện thoại</span>
              <div className={s.contact}>
                <span>********{draft.phone.slice(-2)}</span>
                <button
                  type="button"
                  aria-label="Đổi số điện thoại"
                  onClick={() => editContact("phone")}
                >
                  Thay đổi
                </button>
              </div>
            </div>
            <div className={s.row}>
              <span className={s.fieldLabel} id="gender-label">
                Giới tính
              </span>
              <div
                className={s.radios}
                role="group"
                aria-labelledby="gender-label"
              >
                {[
                  ["male", "Nam"],
                  ["female", "Nữ"],
                  ["other", "Other"],
                ].map(([value, label]) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name="gender"
                      checked={draft.gender === value}
                      onChange={() => change("gender", value)}
                    />
                    {viLabels[label] || label}
                  </label>
                ))}
              </div>
            </div>
            <div className={s.row}>
              <span className={s.fieldLabel} id="birthday-label">
                Ngày sinh
              </span>
              <div>
                <div
                  className={s.birthday}
                  role="group"
                  aria-labelledby="birthday-label"
                >
                  <select
                    aria-label="Ngày sinh"
                    value={draft.day}
                    onChange={(e) => change("day", e.target.value)}
                  >
                    <option value="">Ngày</option>
                    {Array.from({ length: 31 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Tháng sinh"
                    value={draft.month}
                    onChange={(e) => change("month", e.target.value)}
                  >
                    <option value="">Tháng</option>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {new Date(2000, i).toLocaleString("vi-VN", {
                          month: "short",
                        })}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Năm sinh"
                    value={draft.year}
                    onChange={(e) => change("year", e.target.value)}
                  >
                    <option value="">Năm</option>
                    {Array.from({ length: year - 1899 }, (_, i) => (
                      <option key={year - i} value={year - i}>
                        {year - i}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.birthday && (
                  <p className={s.error} role="alert">
                    {errors.birthday}
                  </p>
                )}
              </div>
            </div>
            <div className={s.row}>
              <span />
              <div>
                <button className={s.primary} type="submit">
                  Lưu
                </button>
                {message && (
                  <p className={s.feedback} role="status">
                    {message}
                  </p>
                )}
                {storageError && (
                  <p className={s.error} role="status">
                    Bộ nhớ trình duyệt không khả dụng. Thay đổi chỉ được giữ trong phiên truy cập này.
                  </p>
                )}
                <p className={s.hint}>
                  Thay đổi hồ sơ được lưu trên trình duyệt này. Thông tin đăng nhập mô phỏng vẫn giữ nguyên.
                </p>
              </div>
            </div>
          </div>
          <aside className={s.photo} aria-label="Ảnh đại diện">
            <div className={s.largeAvatar}>
              {draft.avatar ? (
                <img src={draft.avatar} alt="Xem trước ảnh đại diện" />
              ) : (
                <UserRound size={63} strokeWidth={1} />
              )}
            </div>
            <button
              className={s.secondary}
              type="button"
              onClick={() => fileRef.current.click()}
            >
              Chọn ảnh
            </button>
            <input
              className={s.srOnly}
              ref={fileRef}
              type="file"
              aria-label="Tải ảnh đại diện lên"
              accept="image/jpeg,image/png"
              onChange={selectImage}
            />
            <p>
              Dung lượng tối đa: 1 MB
              <br />
              Định dạng: JPEG, PNG
            </p>
            {draft.avatar && (
              <button
                className={s.textButton}
                type="button"
                onClick={() => {
                  version.current++;
                  change("avatar", "");
                }}
              >
                Xóa ảnh
              </button>
            )}
            {errors.avatar && (
              <p className={s.error} role="alert">
                {errors.avatar}
              </p>
            )}
          </aside>
        </form>
      </section>
      {contact && (
        <CheckoutDialog
          title={contact === "email" ? "Đổi email" : "Đổi số điện thoại"}
          onClose={() => setContact(null)}
        >
          <form noValidate onSubmit={updateContact}>
            <div className={d.dialogBody}>
              <label className={s.modalLabel} htmlFor="contact-value">
                {contact === "email" ? "Địa chỉ email" : "Số điện thoại"}
              </label>
              <input
                className={s.modalInput}
                id="contact-value"
                type={contact === "email" ? "email" : "tel"}
                maxLength={120}
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                aria-invalid={Boolean(contactError)}
                aria-describedby={contactError ? "contact-error" : undefined}
              />
              {contactError && (
                <p className={s.error} id="contact-error" role="alert">
                  {contactError}
                </p>
              )}
              <p className={s.hint}>
                Thao tác này chỉ cập nhật thông tin liên hệ trong hồ sơ mô phỏng.
              </p>
            </div>
            <footer className={d.dialogFooter}>
              <button
                className={d.secondary}
                type="button"
                onClick={() => setContact(null)}
              >
                Hủy
              </button>
              <button className={d.primary} type="submit">
                Cập nhật
              </button>
            </footer>
          </form>
        </CheckoutDialog>
      )}
    </div>
  );
}
