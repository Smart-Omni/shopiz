import { viLabels } from "../../data/viLabels";
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  Store,
  MessageCircle,
  Truck,
  PackageOpen,
  CheckCircle2,
} from "lucide-react";
import AccountSidebar from "../../components/account/AccountSidebar";
import { useCart } from "../../components/cart/CartProvider";
import { useAuth } from "../../components/auth/AuthProvider";
import orderService from "../../services/orderService";
import { getNumericBuyerId } from "../../services/authService";
import { products, money } from "../../data/catalog";
import { getProductDetails } from "../../data/productDetails";
import {
  readOrders,
  orderTabs,
  orderStatus,
  statusLabel,
  orderStorageKey,
  updateOrderAction,
} from "../../data/orders";
import { getThumbnailUrl } from "../../utils/imageUrl";
import OrderDetailModal from "../../components/order/OrderDetailModal";
import s from "./PurchasesPage.module.css";
import OrderActionDialog from "./OrderActionDialog";
import ChatDialog from "../../components/chat/ChatDialog";

export default function PurchasesPage() {
  const { addItem } = useCart();
  const { user } = useAuth();
  const buyerId = getNumericBuyerId(user?.id);
  const [params, setParams] = useSearchParams();
  const [orders, setOrders] = useState(readOrders);
  const [backendOrders, setBackendOrders] = useState([]);
  const [popup, setPopup] = useState(null);
  const [notice, setNotice] = useState("");
  const [feedback, setFeedback] = useState("");
  const active = orderTabs.some(([id]) => id === params.get("status"))
    ? params.get("status")
    : "all";
  const query = params.get("q") || "";

  const contactSeller = (shop, order) => {
    const productContext =
      order?.items?.[0] ||
      order?.lines?.[0]?.product ||
      order?.product ||
      null;
    setPopup({ type: "chat", shop, productContext });
  };

  function mapBackendOrder(o) {
    let status = "to-ship";
    if (o.order_status === "UNPAID") status = "to-pay";
    else if (o.order_status === "READY_TO_SHIP" || o.order_status === "PROCESSED") status = "to-ship";
    else if (o.order_status === "SHIPPED") status = "to-receive";
    else if (o.order_status === "COMPLETED") status = "completed";
    else if (o.order_status === "CANCELLED") status = "cancelled";
    if (o.has_return || o.return_status) status = "returns";

    return {
      id: o.order_sn,
      orderSn: o.order_sn,
      backendStatus: o.order_status,
      status,
      createdAt: o.create_time ? new Date(o.create_time * 1000).toISOString() : new Date().toISOString(),
      items: (o.items || []).map((it) => ({
        productId: String(it.item_id),
        itemId: it.item_id,
        modelId: it.model_id,
        title: it.item_name,
        variant: it.model_name ? it.model_name.split(",")[0]?.trim() : "Tiêu chuẩn",
        size: it.model_name && it.model_name.includes(",") ? it.model_name.split(",")[1]?.trim() : "",
        quantity: it.quantity || it.model_quantity_purchased || 1,
        price: it.item_price || it.model_discounted_price || it.model_original_price || 0,
        image: it.image || "",
        shopId: o.shop_id,
        shopName: o.shop_name,
      })),
      subtotal: Number(o.total_amount || 0),
      shippingFee: Number(o.buyer_paid_shipping_fee || 0),
      discount: 0,
      total: Number(o.total_amount || 0),
      payment: o.payment_method || "cod",
      shipping: [{ method: o.shipping_carrier || "Shopee Xpress", fee: Number(o.buyer_paid_shipping_fee || 0) }],
      hasReviewed: o.has_reviewed,
      hasReturn: o.has_return,
      returnStatus: o.return_status,
      activeReturn: o.returns?.[0] || null,
      completedAt: o.completed_at || null,
      isBackend: true,
    };
  }

  const loadBackendOrders = () => {
    orderService
      .getOrders(buyerId)
      .then((serverOrders) => {
        if (serverOrders && Array.isArray(serverOrders)) {
          setBackendOrders(serverOrders.map(mapBackendOrder));
        }
      })
      .catch((err) => {
        console.warn("Could not load backend orders:", err);
      });
  };

  useEffect(() => {
    loadBackendOrders();
  }, [buyerId]);

  useEffect(() => {
    function sync(e) {
      if (e.key === orderStorageKey || e.key === null) setOrders(readOrders());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key === "q" && value) {
      next.delete("status");
    }
    setParams(next, { replace: key === "q" });
  }

  const all = [
    ...backendOrders,
    ...orders.filter((o) => !backendOrders.some((b) => b.id === o.id || b.orderSn === o.id || b.id === o.orderSn)),
  ];

  async function handleConfirmDelivery(order) {
    try {
      await orderService.confirmDelivery(order.orderSn || order.id, buyerId);
      setNotice("Đã xác nhận nhận hàng! Đơn hàng của bạn đã hoàn thành.");
      loadBackendOrders();
    } catch (err) {
      setNotice(`Không thể xác nhận nhận hàng: ${err.message}`);
    }
  }

  async function submitAction(value) {
    if (popup.type === "return") {
      const orderSn = popup.order.orderSn || popup.order.id;
      const formData = new FormData();
      formData.append("order_sn", orderSn);
      formData.append("reason", value.reason);
      formData.append("solution", value.solution || "RETURN_REFUND");
      formData.append("refund_amount", String(popup.order.total));
      formData.append("text_reason", value.description || "");
      formData.append("description", value.description || "");
      if (value.files?.length) {
        value.files.forEach((file) => formData.append("files", file));
      }
      try {
        await orderService.requestReturn(formData);
        setPopup(null);
        setFeedback("Yêu cầu Trả hàng/Hoàn tiền đã được gửi tới Shopee.");
        loadBackendOrders();
      } catch (err) {
        setFeedback(`Gửi yêu cầu Trả hàng/Hoàn tiền thất bại: ${err.message}`);
      }
      return;
    }

    if (popup.type === "review" && popup.order.isBackend) {
      const firstItem = popup.order.items[0];
      try {
        await orderService.createReview({
          orderSn: popup.order.orderSn || popup.order.id,
          itemId: firstItem.itemId || Number(firstItem.productId) || 10001,
          modelId: firstItem.modelId,
          ratingStar: value.rating,
          comment: value.comment,
          buyerUsername: user?.username || "demo",
          buyerUserId: buyerId,
        });
        loadBackendOrders();
      } catch {}
    } else if (popup.type === "cancel" && popup.order.isBackend) {
      try {
        await orderService.cancelOrder(
          popup.order.orderSn || popup.order.id,
          value,
          popup.order.backendStatus,
        );
        loadBackendOrders();
      } catch {}
    }

    const result = updateOrderAction(popup.order.id, popup.type, value);
    setPopup(null);
    setOrders(readOrders());
    setFeedback(
      result.success
        ? `${popup.type === "review" ? "Đã lưu đánh giá của bạn." : "Đã hủy đơn hàng của bạn."}${result.saved ? "" : " Bộ nhớ trình duyệt không khả dụng; thay đổi chỉ được giữ trong phiên này."}`
        : result.error,
    );
  }
  const shown = all
    .filter((order) => active === "all" || orderStatus(order) === active)
    .filter((order) => {
      const text = [
        order.id,
        ...order.items.flatMap((item) => {
          const product = products.find(
            (product) => product.id === item.productId,
          );
          const sellerName =
            getProductDetails(product)?.seller?.name ||
            item.shopName ||
            "Cửa hàng chính hãng";
          return [item.title, sellerName];
        }),
      ]
        .join(" ")
        .toLowerCase();
      return text.includes(query.trim().toLowerCase());
    });
  function buyAgain(order) {
    let added = 0;
    const errors = [];
    for (const item of order.items) {
      const result = addItem(item);
      added += result.added || 0;
      if (result.error) errors.push(result.error);
      else if (result.limited) errors.push("Đã đạt giới hạn tồn kho.");
    }
    setNotice(
      added
        ? `Đã thêm ${added} ${added === 1 ? "sản phẩm" : "sản phẩm"} vào giỏ hàng.${errors.length ? " Một số sản phẩm đã đạt giới hạn tồn kho." : ""}`
        : "Các sản phẩm này đã đạt giới hạn tồn kho. Vui lòng kiểm tra giỏ hàng.",
    );
  }
  return (
    <div className={s.page}>
      <AccountSidebar />
      <section className={s.content} aria-label="Lịch sử mua hàng">
        <h1 className={s.srOnly}>Đơn mua</h1>
        <nav className={s.tabs} aria-label="Trạng thái đơn hàng">
          {orderTabs.map(([id, label]) => (
            <button
              key={id}
              className={active === id ? s.active : ""}
              aria-current={active === id ? "page" : undefined}
              onClick={() => update("status", id === "all" ? "" : id)}
            >
              {label}
            </button>
          ))}
        </nav>
        <label className={s.search}>
          <Search size={17} />
          <input
            aria-label="Tìm đơn hàng"
            placeholder="Tìm theo tên cửa hàng, mã đơn hàng hoặc tên sản phẩm"
            value={query}
            onChange={(e) => update("q", e.target.value)}
          />
          {query && <button onClick={() => update("q", "")}>Xóa</button>}
        </label>
        {notice && (
          <div className={s.notice} role="status">
            <CheckCircle2 size={16} />
            <span>{notice}</span>
            <Link to="/cart">Xem giỏ hàng</Link>
            <button
              aria-label="Đóng thông báo giỏ hàng"
              onClick={() => setNotice("")}
            >
              ×
            </button>
          </div>
        )}
        <p className={s.demoNote}>
          Đơn hàng mô phỏng lưu trên trình duyệt · Đơn hàng mẫu được ghi chú bên dưới.
        </p>
        {feedback && (
          <p className={s.actionFeedback} role="status">
            {feedback}
          </p>
        )}
        {shown.length ? (
          shown.map((order) => {
            const groups = order.items.reduce((list, item) => {
              const product = products.find(
                (product) => product.id === item.productId,
              );
              const details = getProductDetails(product);
              const shop = details?.seller || {
                id: item.shopId || "shop-001",
                name: item.shopName || "Cửa hàng chính hãng",
                rating: "4.9",
                followers: "15.4k",
                responseRate: "99%",
              };
              let group = list.find((group) => group.shop.id === shop.id);
              if (!group) {
                group = { shop, items: [] };
                list.push(group);
              }
              const safeProduct = product || {
                id: item.productId,
                title: item.title,
                image:
                  item.image ||
                  "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=500&q=85",
                price: item.price,
                original: item.price,
              };
              group.items.push({ ...item, product: safeProduct });
              return list;
            }, []);
            return (
              <article
                key={order.id}
                className={s.order}
                aria-label={`Đơn hàng ${order.id}`}
              >
                {groups.map((group) => (
                  <section key={group.shop.id}>
                    <header className={s.shopHeader}>
                      <Link
                        to={`/shop/${group.shop.id}`}
                        className={s.shopName}
                      >
                        {group.shop.name}
                      </Link>
                      <button
                        className={s.chat}
                        onClick={() =>
                          contactSeller(group.shop, order)
                        }
                      >
                        <MessageCircle size={12} />
                        Trò chuyện Ngay
                      </button>
                      <Link className={s.visit} to={`/shop/${group.shop.id}`}>
                        <Store size={12} />
                        Xem Cửa hàng
                      </Link>
                      <div className={s.status}>
                        {orderStatus(order) === "completed" && (
                          <span>
                            <Truck size={14} />
                            Giao hàng thành công
                          </span>
                        )}
                        <strong>{statusLabel(order)}</strong>
                      </div>
                    </header>
                    {group.items.map((item, index) => (
                      <div
                        className={s.product}
                        key={`${item.productId}-${index}`}
                      >
                        <Link to={`/product/${item.productId}`}>
                          <img
                            src={
                              getThumbnailUrl(
                                item.product?.image || item.image,
                                100
                              ) ||
                              "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=500&q=85"
                            }
                            alt={item.title}
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=500&q=85";
                            }}
                          />
                        </Link>
                        <div>
                          <Link to={`/product/${item.productId}`}>
                            {item.title}
                          </Link>
                          <p>
                            Phân loại: {viLabels[item.variant] || item.variant}
                            {item.size ? ` · ${item.size}` : ""}
                          </p>
                          <span>x{item.quantity}</span>
                        </div>
                        <div className={s.price}>
                          {item.product?.original > item.price && (
                            <del>{money(item.product.original)}</del>
                          )}
                          <strong>{money(item.price)}</strong>
                        </div>
                      </div>
                    ))}
                  </section>
                ))}
                <footer className={s.orderFooter}>
                  <div className={s.meta}>
                    <button
                      className={s.orderDetailsLink}
                      aria-label="Chi tiết đơn hàng"
                      onClick={() => setPopup({ type: "details", order })}
                    >
                      {order.isSample ? `Đơn mẫu · ${order.id}` : order.id}
                    </button>
                    <time dateTime={order.createdAt}>
                      {new Date(order.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </time>
                  </div>
                  <p className={s.total}>
                    Thành tiền: <strong>{money(order.total)}</strong>
                  </p>
                  <div className={s.actions}>
                    <span>
                      {order.backendStatus === "IN_CANCEL"
                        ? "Đang chờ Người bán phản hồi yêu cầu hủy (tối đa 24h)"
                        : orderStatus(order) === "cancelled"
                        ? order.isSample
                          ? "Đã hủy trong lịch sử mẫu"
                          : "Đã hủy bởi bạn"
                        : orderStatus(order) === "completed"
                          ? "Cảm ơn bạn đã mua sắm tại Shopiz"
                          : "Đang chờ người bán xác nhận hoặc chuẩn bị giao hàng"}
                    </span>
                    {order.isBackend && (order.status === "to-receive" || order.backendStatus === "SHIPPED") ? (
                      <>
                        <button
                          className={s.primary}
                          onClick={() => handleConfirmDelivery(order)}
                        >
                          Đã Nhận Được Hàng
                        </button>
                        <button
                          onClick={() =>
                            contactSeller(groups[0].shop, order)
                          }
                        >
                          Liên Hệ Người Bán
                        </button>
                        <button onClick={() => buyAgain(order)}>
                          Mua Lại
                        </button>
                      </>
                    ) : orderStatus(order) === "returns" && order.activeReturn ? (
                      <>
                        {order.activeReturn.negotiation_status === "PENDING_BUYER_RESPOND" &&
                          order.activeReturn.offer_amount && (
                          <button
                            className={s.primary}
                            onClick={async () => {
                              try {
                                await orderService.acceptReturnOffer(order.activeReturn.return_sn);
                                setNotice(`Đã đồng ý đề xuất hoàn ${money(order.activeReturn.offer_amount)}!`);
                                loadBackendOrders();
                              } catch (err) {
                                setNotice(`Lỗi chấp nhận đề xuất: ${err.message}`);
                              }
                            }}
                          >
                            Đồng ý hoàn {money(order.activeReturn.offer_amount)}
                          </button>
                        )}
                        {order.activeReturn.status === "PROCESSING" &&
                          order.activeReturn.needs_logistics && (
                          <button
                            className={s.primary}
                            onClick={async () => {
                              try {
                                await orderService.shipReturn(order.activeReturn.return_sn);
                                setNotice("Đã xác nhận gửi trả hàng cho ĐVVC!");
                                loadBackendOrders();
                              } catch (err) {
                                setNotice(`Lỗi gửi trả hàng: ${err.message}`);
                              }
                            }}
                          >
                            Gửi trả hàng (6 ngày)
                          </button>
                        )}
                        <button
                          onClick={() =>
                            contactSeller(groups[0].shop, order)
                          }
                        >
                          Liên hệ người bán
                        </button>
                      </>
                    ) : orderStatus(order) === "completed" ? (
                      <>
                        <button
                          className={s.primary}
                          onClick={() => setPopup({ type: "review", order })}
                        >
                          {order.review ? "Sửa Đánh Giá" : "Đánh Giá"}
                        </button>
                        <button
                          onClick={() => setPopup({ type: "return", order })}
                        >
                          Trả hàng / Hoàn tiền
                        </button>
                        <button
                          onClick={() =>
                            contactSeller(groups[0].shop, order)
                          }
                        >
                          Liên hệ người bán
                        </button>
                        <button onClick={() => buyAgain(order)}>
                          Mua lại
                        </button>
                      </>
                    ) : orderStatus(order) === "cancelled" ? (
                      <>
                        <button
                          className={s.primary}
                          onClick={() => buyAgain(order)}
                        >
                          Mua lại
                        </button>
                        <button
                          onClick={() =>
                            setPopup({ type: "cancellation", order })
                          }
                        >
                          Xem chi tiết hủy đơn
                        </button>
                        <button
                          onClick={() =>
                            contactSeller(groups[0].shop, order)
                          }
                        >
                          Liên hệ người bán
                        </button>
                      </>
                    ) : order.backendStatus === "IN_CANCEL" ? (
                      <>
                        <button className={s.pending} disabled>
                          Chờ Người bán duyệt hủy
                        </button>
                        <button
                          onClick={() =>
                            contactSeller(groups[0].shop, order)
                          }
                        >
                          Liên hệ người bán
                        </button>
                      </>
                    ) : (
                      <>
                        <button className={s.pending} disabled>
                          Đang chờ
                        </button>
                        <button
                          onClick={() =>
                            contactSeller(groups[0].shop, order)
                          }
                        >
                          Liên hệ người bán
                        </button>
                        <button
                          onClick={() => setPopup({ type: "cancel", order })}
                        >
                          Hủy đơn hàng
                        </button>
                      </>
                    )}
                  </div>
                </footer>
              </article>
            );
          })
        ) : (
          <section className={s.empty}>
            <PackageOpen size={43} strokeWidth={1.2} />
            <h2>Không tìm thấy đơn hàng</h2>
            <p>
              {query
                ? "Thử mã đơn hàng, sản phẩm hoặc tên cửa hàng khác."
                : "Bạn chưa có đơn hàng trong mục này."}
            </p>
            <button onClick={() => setParams({})}>Xem tất cả đơn hàng</button>
            <Link to="/">Tiếp tục mua sắm</Link>
          </section>
        )}
      </section>
      {popup &&
        ["review", "cancel", "cancellation", "return"].includes(popup.type) && (
        <OrderActionDialog
          key={`${popup.type}-${popup.order.id}`}
          type={popup.type}
          order={popup.order}
          onClose={() => setPopup(null)}
          onSubmit={submitAction}
        />
      )}
      {popup && popup.type === "chat" && (
        <ChatDialog
          isOpen={true}
          shop={popup.shop}
          productContext={popup.productContext}
          onClose={() => setPopup(null)}
        />
      )}
      {popup && popup.type === "details" && (
        <OrderDetailModal
          orderSn={popup.order.orderSn || popup.order.id}
          fallbackOrder={popup.order}
          isOpen={popup?.type === "details"}
          onClose={() => setPopup(null)}
          isSeller={false}
          onConfirmDelivery={handleConfirmDelivery}
          onReview={(ord) => setPopup({ type: "review", order: ord || popup.order })}
        />
      )}
    </div>
  );
}
