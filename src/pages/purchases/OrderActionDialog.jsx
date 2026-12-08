import { viLabels } from "../../data/viLabels";
import React, { useRef, useState } from "react";
import { Star, Upload, Image as ImageIcon } from "lucide-react";
import CheckoutDialog from "../checkout/CheckoutDialog";
import { money } from "../../data/catalog";
import d from "../checkout/CheckoutPage.module.css";
import s from "./PurchasesPage.module.css";
export default function OrderActionDialog({ type, order, onClose, onSubmit }) {
  const [rating, setRating] = useState(order.review?.rating || 0);
  const [comment, setComment] = useState(order.review?.comment || "");
  const [reason, setReason] = useState("");
  const [solution, setSolution] = useState("RETURN_REFUND");
  const [description, setDescription] = useState("");
  const [proofFiles, setProofFiles] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const fileInputRef = useRef(null);

  async function submit(e) {
    e.preventDefault();
    if (submittingRef.current) return;
    if (type === "review" && !rating) {
      setError("Chọn số sao trước khi gửi đánh giá.");
      return;
    }
    if (type === "cancel" && !reason) {
      setError("Chọn lý do hủy đơn.");
      return;
    }
    if (type === "return" && !reason) {
      setError("Vui lòng chọn lý do trả hàng.");
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    try {
      if (type === "review") {
        await onSubmit({ rating, comment: comment.trim() });
      } else if (type === "cancel") {
        await onSubmit(reason);
      } else if (type === "return") {
        await onSubmit({ reason, solution, description: description.trim(), files: proofFiles });
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }
  const titles = {
    review: order.review ? "Sửa đánh giá" : "Kiểm tra đơn hàng",
    cancel: "Hủy đơn hàng",
    cancellation: "Chi tiết hủy đơn",
    return: "Yêu cầu trả hàng / hoàn tiền",
  };
  return (
    <CheckoutDialog title={titles[type]} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className={d.dialogBody}>
          <p className={s.detailId}>{order.id}</p>
          {type === "review" ? (
            <>
              <p className={s.demoNote}>
                Bạn thấy đơn hàng thế nào? Đánh giá chỉ được lưu trong bản mô phỏng này.
              </p>
              <fieldset className={s.reviewStars}>
                <legend>Đánh giá tổng thể</legend>
                {[1, 2, 3, 4, 5].map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name="order-rating"
                      aria-label={`${value} ${value === 1 ? "sao" : "sao"}`}
                      checked={rating === value}
                      onChange={() => {
                        setRating(value);
                        setError("");
                      }}
                    />
                    <Star
                      size={27}
                      fill={value <= rating ? "currentColor" : "none"}
                      strokeWidth={1.4}
                    />
                  </label>
                ))}
              </fieldset>
              <label className={s.formLabel} htmlFor="review-comment">
                Nhận xét của bạn (không bắt buộc)
              </label>
              <textarea
                id="review-comment"
                maxLength={1000}
                rows={4}
                placeholder="Chia sẻ trải nghiệm mua hàng"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </>
          ) : type === "cancel" ? (
            <>
              <p className={s.demoNote}>
                Hủy đơn hàng mô phỏng trước khi hoàn thành. Thao tác này không hoàn tiền thực tế hoặc liên hệ người bán.
              </p>
              <label className={s.formLabel} htmlFor="cancel-reason">
                Lý do hủy đơn
              </label>
              <select
                id="cancel-reason"
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setError("");
                }}
              >
                <option value="">Chọn lý do</option>
                {[
                  "Changed my mind",
                  "Ordered the wrong item",
                  "Need to change delivery address",
                  "Delivery is taking too long",
                  "Other",
                ].map((value) => (
                  <option key={value} value={value}>{viLabels[value] || value}</option>
                ))}
              </select>
            </>
          ) : type === "return" ? (
            <>
              <p className={s.demoNote}>
                Gửi yêu cầu trả hàng và hoàn tiền để Shopee xem xét. Số tiền hoàn được tự động tính theo tổng tiền đơn hàng.
              </p>
              <label className={s.formLabel} htmlFor="return-solution">
                Phương án hỗ trợ
              </label>
              <select
                id="return-solution"
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
                style={{ marginBottom: "0.75rem" }}
              >
                <option value="RETURN_REFUND">Trả hàng & Hoàn tiền (Gửi lại hàng cho Cửa hàng)</option>
                <option value="REFUND">Chỉ hoàn tiền (Không cần trả hàng)</option>
              </select>

              <label className={s.formLabel} htmlFor="return-reason">
                Lý do trả hàng / hoàn tiền
              </label>
              <select
                id="return-reason"
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setError("");
                }}
              >
                <option value="">Chọn lý do</option>
                <option value="NOT_RECEIVED">Không nhận được hàng / Nhận thiếu hàng</option>
                <option value="DAMAGED_FAULTY">Nhận được hàng nhưng hàng có vấn đề (bể vỡ, sai hàng, lỗi...)</option>
                <option value="CHANGE_OF_MIND">Đổi ý (Sản phẩm còn nguyên tem, nhãn mác, bao bì)</option>
              </select>
              {reason === "CHANGE_OF_MIND" && (
                <p className={s.demoNote} style={{ marginTop: "0.5rem", color: "#b45309" }}>
                  Lưu ý: Lý do Đổi ý yêu cầu sản phẩm còn nguyên tem/nhãn mác và không áp dụng cho một số danh mục hạn chế (điện tử, đồ lót, thực phẩm tươi sống, mã giảm giá...).
                </p>
              )}
              <label className={s.formLabel} htmlFor="return-description" style={{ marginTop: "1rem" }}>
                Mô tả (không bắt buộc)
              </label>
              <textarea
                id="return-description"
                rows={3}
                placeholder="Mô tả vấn đề với kiện hàng đã nhận..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div style={{ marginTop: "1rem" }}>
                <label className={s.formLabel}>Tải ảnh bằng chứng lên</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    setProofFiles(files);
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    padding: "0.5rem 0.8rem",
                    border: "1px dashed var(--color-border, #ccc)",
                    borderRadius: "4px",
                    cursor: "pointer",
                    background: "none",
                  }}
                >
                  <Upload size={16} />
                  {proofFiles.length ? `${proofFiles.length} tệp đã chọn` : "Chọn ảnh từ thiết bị"}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className={s.cancellationBadge}>Đã hủy</p>
              <dl className={s.breakdown}>
                <div>
                  <dt>Người hủy</dt>
                  <dd>Bạn</dd>
                </div>
                <div>
                  <dt>Lý do</dt>
                  <dd>
                    {order.cancellationReason ||
                      "Đã được người mua hủy trong lịch sử mẫu."}
                  </dd>
                </div>
                {order.cancelledAt && (
                  <div>
                    <dt>Thời điểm hủy</dt>
                    <dd>
                      {new Date(order.cancelledAt).toLocaleString("vi-VN")}
                    </dd>
                  </div>
                )}
                <div>
                  <dt>Tổng tiền đơn hàng</dt>
                  <dd>
                    {money(order.total)}
                  </dd>
                </div>
              </dl>
              <p className={s.demoNote}>
                Đây là đơn hàng mô phỏng. Không có thanh toán hoặc hoàn tiền thực tế.
              </p>
            </>
          )}
          {error && (
            <p className={s.actionError} role="alert">
              {error}
            </p>
          )}
        </div>
        <footer className={d.dialogFooter}>
          <button type="button" className={d.secondary} onClick={onClose} disabled={submitting}>
            {type === "cancel" ? "Giữ đơn hàng" : "Đóng"}
          </button>
          {type !== "cancellation" && (
            <button type="submit" className={d.primary} disabled={submitting}>
              {submitting
                ? "Đang gửi..."
                : type === "review"
                  ? "Gửi đánh giá"
                  : type === "return"
                    ? "Gửi yêu cầu trả hàng"
                    : "Xác nhận hủy"}
            </button>
          )}
        </footer>
      </form>
    </CheckoutDialog>
  );
}
