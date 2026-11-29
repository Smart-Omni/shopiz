import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HelpCircle, Info, Ticket, Truck, X } from "lucide-react";
import { mockVouchers, findVoucher, voucherStatus } from "../../data/vouchers";
import checkoutService from "../../services/checkoutService";
import { money } from "../../data/catalog";
import { useCart } from "../../components/cart/CartProvider";
import s from "./VoucherDialog.module.css";

function toLiveVoucher(res) {
  const isPercent = Number(res.reward_type) === 2 && Number(res.percentage) > 0;
  const endDate = res.end_time
    ? new Date(Number(res.end_time) * 1000).toISOString().slice(0, 10)
    : "2026-12-31";
  return {
    code: res.voucher_code,
    title: res.voucher_name || `Voucher ${res.voucher_code}`,
    description: res.shop_name ? `Shop voucher · ${res.shop_name}` : "Shopee voucher",
    type: isPercent ? "percent" : "fixed",
    percent: isPercent ? Number(res.percentage) : 0,
    amount: isPercent ? 0 : Number(res.discount_amount || 0),
    minimum: Number(res.min_basket_price || 0),
    maxDiscount:
      res.max_price !== null && res.max_price !== undefined && Number(res.max_price) > 0
        ? Number(res.max_price)
        : undefined,
    expiresAt: endDate,
    shopId: res.shop_id ? Number(res.shop_id) : undefined,
    shopName: res.shop_name || "",
    live: true,
  };
}

export default function VoucherDialog({ onClose, shippingFee = 0 }) {
  const { selected, subtotal, selectedCount, appliedVoucher, applyVoucher } =
    useCart();
  const dialog = useRef(null);
  const input = useRef(null);
  const [code, setCode] = useState("");
  const [draft, setDraft] = useState(appliedVoucher?.code || "");
  const [liveDraft, setLiveDraft] = useState(
    appliedVoucher?.live ? appliedVoucher : null,
  );
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const shopSubtotals = (selected || []).reduce((acc, line) => {
    const rawId = Number(line.product?.shopId || line.product?.seller?.id);
    if (!Number.isNaN(rawId) && rawId > 0) {
      acc[rawId] =
        (acc[rawId] || 0) +
        Math.round(Number(line.product?.price) || 0) * line.quantity;
    }
    return acc;
  }, {});
  const draftVoucher =
    findVoucher(draft) ||
    (liveDraft && draft && liveDraft.code.toUpperCase() === draft.toUpperCase()
      ? liveDraft
      : null);
  const draftSubtotal = draftVoucher?.shopId
    ? shopSubtotals[draftVoucher.shopId] || 0
    : subtotal;
  const status = draft
    ? voucherStatus(draftVoucher, {
        subtotal: draftSubtotal,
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
      setMessage(`${voucher.code} selected. Confirm to apply it to your cart.`);
      return;
    }

    const candidateShops = Object.entries(shopSubtotals);
    const probes = candidateShops.length
      ? candidateShops.map(([sid, amount]) => ({ shopId: Number(sid), basketAmount: amount }))
      : [{ shopId: undefined, basketAmount: subtotal }];

    let lastError = "";
    for (const probe of probes) {
      try {
        const res = await checkoutService.validateVoucher({
          voucherCode: cleanCode,
          shopId: probe.shopId,
          basketAmount: probe.basketAmount,
        });
        if (res?.valid) {
          const live = toLiveVoucher(res);
          setLiveDraft(live);
          setDraft(live.code);
          setError("");
          const offText =
            live.type === "percent"
              ? `${live.percent}% OFF${live.maxDiscount ? ` (up to ${money(live.maxDiscount)})` : ""}`
              : `${money(live.amount)} OFF`;
          setMessage(
            `${live.code} (${offText}) validated! Click Confirm to apply it.`,
          );
          return;
        }
      } catch (err) {
        if (err?.message && !lastError) {
          lastError = err.message;
        }
      }
    }

    const check = voucherStatus(null, {
      subtotal,
      selectedCount,
      shippingFee,
    });
    setMessage("");
    setError(lastError || check.reason);
  }
  function confirm() {
    const result = applyVoucher(draft, { shippingFee, live: liveDraft });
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
        <h2 id="voucher-heading">Select Shopiz Voucher</h2>
        <Link to="/help">
          Help
          <HelpCircle size={14} />
        </Link>
        <button aria-label="Close voucher popup" onClick={close}>
          <X size={19} />
        </button>
      </header>
      <div className={s.body}>
        <form className={s.codeForm} onSubmit={enterCode}>
          <label htmlFor="voucher-code">Voucher code</label>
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
            Apply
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
          aria-label="Available vouchers"
        >
          {["shipping", "shopping"].map((group) => (
            <section key={group}>
              <h3>
                {group === "shipping"
                  ? "Free shipping vouchers"
                  : "Shopping vouchers"}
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
                              ? "FREE SHIP"
                              : v.type === "percent"
                                ? `${v.percent}% OFF`
                                : money(v.amount) + " OFF"}
                          </strong>
                          <small>SHOPIZ</small>
                        </span>
                        <span className={s.details}>
                          <strong>{v.title}</strong>
                          <span>
                            Min. spend {money(v.minimum)}
                            {v.maxDiscount && v.type !== "shipping"
                              ? ` · Up to ${money(v.maxDiscount)}`
                              : ""}
                          </span>
                          <span className={s.code}>{v.code}</span>
                          <small>Valid until Dec 31, 2026</small>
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
                        <summary>Terms & conditions</summary>
                        <p>
                          {v.description} Minimum selected-item spend:{" "}
                          {money(v.minimum)}. One voucher per cart. Applies only
                          to selected products. Valid through {v.expiresAt}.
                          Demo offer only.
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
              "No voucher selected. Confirm to remove the current voucher.",
            );
          }}
        >
          Clear selection
        </button>
        <button className={s.back} onClick={close}>
          Back
        </button>
        <button
          className={s.confirm}
          disabled={Boolean(draft && !status?.eligible)}
          onClick={confirm}
        >
          Confirm
        </button>
      </footer>
    </dialog>
  );
}
