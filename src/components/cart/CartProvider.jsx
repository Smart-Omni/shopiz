import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { products } from "../../data/catalog";
import { findVoucher, voucherStatus } from "../../data/vouchers";
import {
  addCartItem,
  cartStorageKey,
  lineId,
  normalizeCart,
  updateCartQuantity,
} from "./cartUtils";

const CartContext = createContext(null);
const voucherKey = "shopiz-cart-voucher-v1";
const liveVoucherKey = "shopiz-cart-live-voucher-v1";

function readLiveVoucher() {
  try {
    const raw = localStorage.getItem(liveVoucherKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.code === "string" ? parsed : null;
  } catch {
    return null;
  }
}

function readVoucher() {
  try {
    const stored = localStorage.getItem(voucherKey);
    if (!stored) return null;
    const mock = findVoucher(stored);
    if (mock) return mock.code;
    const live = readLiveVoucher();
    return live && live.code.toUpperCase() === stored.toUpperCase()
      ? live.code
      : null;
  } catch {
    return null;
  }
}
function readCart() {
  try {
    return normalizeCart(
      JSON.parse(localStorage.getItem(cartStorageKey) || "[]"),
    );
  } catch {
    return [];
  }
}
export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);
  const current = useRef(items);
  const [storageError, setStorageError] = useState(false);
  const [voucherCode, setVoucherCode] = useState(readVoucher);
  const [liveVoucher, setLiveVoucher] = useState(readLiveVoucher);
  function commit(next) {
    current.current = next;
    setItems(next);
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }
  useEffect(() => {
    function sync(event) {
      if (event.key === cartStorageKey || event.key === null) {
        const next = readCart();
        current.current = next;
        setItems(next);
      }
      if (
        event.key === voucherKey ||
        event.key === liveVoucherKey ||
        event.key === null
      ) {
        setLiveVoucher(readLiveVoucher());
        setVoucherCode(readVoucher());
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function addItem(item) {
    const result = addCartItem(current.current, item);
    if (result.added) commit(result.items);
    return result;
  }
  function setQuantity(id, value) {
    commit(updateCartQuantity(current.current, id, value));
  }
  function removeItem(id) {
    commit(current.current.filter((item) => lineId(item) !== id));
  }
  function toggleItem(id) {
    commit(
      current.current.map((item) =>
        lineId(item) === id ? { ...item, selected: !item.selected } : item,
      ),
    );
  }
  function selectAll(selected) {
    commit(current.current.map((item) => ({ ...item, selected })));
  }
  function selectItems(ids, selected) {
    commit(
      current.current.map((item) =>
        ids.includes(lineId(item)) ? { ...item, selected } : item,
      ),
    );
  }
  function removeSelected() {
    commit(current.current.filter((item) => !item.selected));
  }
  const lines = items.map((item) => {
    const product =
      products.find((p) => String(p.id) === String(item.productId)) || {
        id: String(item.productId),
        itemId: item.itemId || item.productId,
        modelId: item.modelId || null,
        title: item.title || `Sản phẩm #${item.productId}`,
        image:
          item.image ||
          "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=500&q=85",
        price: Number(item.price || 0),
        original: Number(item.original || item.price || 0),
        stock: item.stock || 50,
        discount:
          item.original > item.price
            ? Math.round((1 - item.price / item.original) * 100)
            : 0,
        category: item.category || "General",
        mall: true,
        shopId: item.shopId || null,
        shopName: item.shopName || "",
        seller: {
          id: item.shopId || "shop-001",
          name: item.shopName || "Cửa hàng chính hãng",
        },
      };
    return {
      ...item,
      id: lineId(item),
      product,
    };
  });
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const selected = lines.filter((item) => item.selected);
  const selectedCount = selected.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = selected.reduce(
    (sum, item) => sum + Math.round(Number(item.product.price) || 0) * item.quantity,
    0,
  );
  const savings = selected.reduce(
    (sum, item) =>
      sum +
      Math.max(
        0,
        (Math.round(Number(item.product.original) || Number(item.product.price)) -
          Math.round(Number(item.product.price) || 0)) *
          item.quantity,
      ),
    0,
  );
  const appliedVoucher =
    findVoucher(voucherCode) ||
    (liveVoucher &&
    voucherCode &&
    liveVoucher.code.toUpperCase() === voucherCode.toUpperCase()
      ? liveVoucher
      : null);
  const shopSubtotalFor = (shopId) => {
    if (!shopId) return subtotal;
    return selected
      .filter((line) => {
        const lineShop = Number(line.product.shopId || line.product.seller?.id);
        return !Number.isNaN(lineShop) && lineShop === Number(shopId);
      })
      .reduce(
        (sum, item) =>
          sum + Math.round(Number(item.product.price) || 0) * item.quantity,
        0,
      );
  };
  const voucherBaseSubtotal = appliedVoucher?.shopId
    ? shopSubtotalFor(appliedVoucher.shopId)
    : subtotal;
  const voucherEligibility = voucherStatus(appliedVoucher, {
    subtotal: voucherBaseSubtotal,
    selectedCount,
  });
  const voucherDiscount = voucherEligibility.discount;
  const total = Math.max(0, subtotal - voucherDiscount);
  function applyVoucher(code, { shippingFee = 0, live = null } = {}) {
    if (!code) {
      setVoucherCode(null);
      setLiveVoucher(null);
      try {
        localStorage.removeItem(voucherKey);
        localStorage.removeItem(liveVoucherKey);
      } catch {
        setStorageError(true);
      }
      return { success: true };
    }
    const voucher =
      findVoucher(code) ||
      (live && live.code?.toUpperCase() === String(code).trim().toUpperCase()
        ? live
        : liveVoucher &&
            liveVoucher.code?.toUpperCase() === String(code).trim().toUpperCase()
          ? liveVoucher
          : null);
    const eligibleSubtotal = voucher?.shopId
      ? shopSubtotalFor(voucher.shopId)
      : subtotal;
    const status = voucherStatus(voucher, {
      subtotal: eligibleSubtotal,
      selectedCount,
      shippingFee,
    });
    if (!status.eligible) return { success: false, error: status.reason };
    setVoucherCode(voucher.code);
    if (voucher.live) {
      setLiveVoucher(voucher);
      try {
        localStorage.setItem(liveVoucherKey, JSON.stringify(voucher));
      } catch {
        setStorageError(true);
      }
    } else {
      setLiveVoucher(null);
      try {
        localStorage.removeItem(liveVoucherKey);
      } catch {
        setStorageError(true);
      }
    }
    try {
      localStorage.setItem(voucherKey, voucher.code);
    } catch {
      setStorageError(true);
    }
    return { success: true };
  }
  function completeCheckout(expected) {
    if (!expected.length) return false;
    const valid = expected.every((line) =>
      current.current.some(
        (item) =>
          lineId(item) === line.id &&
          item.selected &&
          item.quantity === line.quantity,
      ),
    );
    if (!valid) return false;
    const ids = new Set(expected.map((line) => line.id));
    commit(current.current.filter((item) => !ids.has(lineId(item))));
    return true;
  }
  return (
    <CartContext.Provider
      value={{
        lines,
        itemCount,
        selectedCount,
        subtotal,
        savings,
        appliedVoucher,
        voucherEligibility,
        voucherDiscount,
        total,
        applyVoucher,
        completeCheckout,
        storageError,
        addItem,
        setQuantity,
        removeItem,
        toggleItem,
        selectAll,
        selectItems,
        removeSelected,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
export function useCart() {
  return useContext(CartContext);
}
