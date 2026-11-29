import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HelpCircle, Info, Ticket, Truck, X } from "lucide-react";
import { mockVouchers, findVoucher, voucherStatus } from "../../data/vouchers";
import checkoutService from "../../services/checkoutService";
import { money } from "../../data/catalog";
import { useCart } from "../../components/cart/CartProvider";
import s from "./VoucherDialog.module.css";

export default function VoucherDialog({ onClose, shippingFee = 0 }) {
  const { subtotal, selectedCount, appliedVoucher, applyVoucher } = useCart();
  const dialog = useRef(null);
  const input = useRef(null);
  const [code, setCode] = useState("");
  const [draft, setDraft] = useState(appliedVoucher?.code || "");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const status = draft
    ? voucherStatus(findVoucher(draft), {
        subtotal,
        selectedCount,
        shippingFee,
      })
    : null;
  useEffect(() => {
    const node = dialog.current;
    const previous = document.body.style.overflow;
    node.showModal();
    input.current.focus();
    document.body.style.overflow = "hidden";
    return () => {
      node.close();
      document.body.style.overflow = previous;
    };
  }, []);
  function close() {
    dialog.current.close();
    onClose();
  }
  async function enterCode(e) {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const voucher = findVoucher(cleanCode);
    if (voucher) {
      const check = voucherStatus(voucher, {
        subtotal,
        selectedCount,
        shippingFee,
      });
      setMessage("");
      if (!check.eligible) {
        setError(check.reason);
        return;
      }
      setDraft(voucher.code);
      setError("");
      setMessage(`${voucher.code} đã được chọn. Xác nhận để áp dụng vào giỏ hàng.`);
      return;
    }

    try {
      const res = await checkoutService.validateVoucher({
        voucherCode: cleanCode,
        shopId: 727720655,
        basketAmount: subtotal >= 1000 ? subtotal : subtotal * 25000,
      });
      if (res?.valid) {
        setDraft(cleanCode);
        setError("");
        setMessage(`${cleanCode} đã được Shopee xác thực thành công!`);
        return;
      }
    } catch {}

    const check = voucherStatus(null, {
      subtotal,
      selectedCount,
      shippingFee,
    });
    setMessage("");
    setError(check.reason);
  }
  function confirm() {
    const result = applyVoucher(draft, { shippingFee });
    if (result.success) close();
    else setError(result.error);
  }
  return (
    <dialog
      className={s.dialog}
      ref={dialog}
      aria-labelledby="voucher-heading"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <header className={s.header}>
        <h2 id="voucher-heading">Chọn mã giảm giá Shopiz</h2>
        <Link to="/help">
          Trợ giúp
          <HelpCircle size={14} />
        </Link>
        <button aria-label="Đóng cửa sổ mã giảm giá" onClick={close}>
          <X size={19} />
        </button>
      </header>
      <div className={s.body}>
        <form className={s.codeForm} onSubmit={enterCode}>
          <label htmlFor="voucher-code">Mã giảm giá</label>
          <input
            id="voucher-code"
            ref={input}
            autoComplete="off"
            spellCheck={false}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
              setMessage("");
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "voucher-error" : undefined}
          />
          <button type="submit" disabled={!code.trim()}>
            Áp dụng
          </button>
        </form>
        {error && (
          <p id="voucher-error" className={s.error} role="alert">
            <Info size={15} />
            {error}
          </p>
        )}
        {message && (
          <p className={s.notice} role="status">
            {message}
          </p>
        )}
        <div
          className={s.voucherList}
          role="group"
          aria-label="Mã giảm giá khả dụng"
        >
          {["shipping", "shopping"].map((group) => (
            <section key={group}>
              <h3>
                {group === "shipping"
                  ? "Mã miễn phí vận chuyển"
                  : "Mã giảm giá mua sắm"}
              </h3>
              {mockVouchers
                .filter((v) =>
                  group === "shipping"
                    ? v.type === "shipping"
                    : v.type !== "shipping",
                )
                .map((v) => {
                  const eligibility = voucherStatus(v, {
                    subtotal,
                    selectedCount,
                    shippingFee,
                  });
                  return (
                    <div
                      key={v.code}
                      className={`${s.offer} ${!eligibility.eligible ? s.unavailable : ""}`}
                    >
                      <label
                        className={`${s.card} ${draft === v.code ? s.selected : ""}`}
                      >
                        <span className={s.ticketArt}>
                          {v.type === "shipping" ? (
                            <Truck size={27} strokeWidth={1.3} />
                          ) : (
                            <Ticket size={27} strokeWidth={1.3} />
                          )}
                          <strong>
                            {v.type === "shipping"
                              ? "MIỄN PHÍ VẬN CHUYỂN"
                              : v.type === "percent"
                                ? `${v.percent}% GIẢM`
                                : money(v.amount) + " OFF"}
                          </strong>
                          <small>SHOPIZ</small>
                        </span>
                        <span className={s.details}>
                          <strong>{v.title}</strong>
                          <span>
                            Đơn tối thiểu {money(v.minimum)}
                            {v.maxDiscount && v.type !== "shipping"
                              ? ` · Tối đa ${money(v.maxDiscount)}`
                              : ""}
                          </span>
                          <span className={s.code}>{v.code}</span>
                          <small>Có hiệu lực đến 31/12/2026</small>
                        </span>
                        <input
                          type="radio"
                          name="voucher-choice"
                          value={v.code}
                          aria-label={v.code}
                          checked={draft === v.code}
                          disabled={!eligibility.eligible}
                          onChange={() => {
                            setDraft(v.code);
                            setError("");
                            setMessage("");
                          }}
                        />
                      </label>
                      <details className={s.conditions}>
                        <summary>Điều kiện áp dụng</summary>
                        <p>
                          {v.description} Tổng tiền sản phẩm đã chọn tối thiểu:{" "}
                          {money(v.minimum)}. Một mã cho mỗi giỏ hàng. Chỉ áp dụng cho sản phẩm đã chọn. Có hiệu lực đến {v.expiresAt}. Ưu đãi mô phỏng.
                        </p>
                      </details>
                      {eligibility.reason && (
                        <p className={s.eligibility}>
                          <Info size={14} />
                          {eligibility.reason}
                        </p>
                      )}
                    </div>
                  );
                })}
            </section>
          ))}
        </div>
      </div>
      <footer className={s.footer}>
        <button
          className={s.clear}
          disabled={!draft}
          onClick={() => {
            setDraft("");
            setError("");
            setMessage(
              "Chưa chọn mã giảm giá. Xác nhận để bỏ mã hiện tại.",
            );
          }}
        >
          Bỏ lựa chọn
        </button>
        <button className={s.back} onClick={close}>
          Quay lại
        </button>
        <button
          className={s.confirm}
          disabled={Boolean(draft && !status?.eligible)}
          onClick={confirm}
        >
          Xác nhận
        </button>
      </footer>
    </dialog>
  );
}
