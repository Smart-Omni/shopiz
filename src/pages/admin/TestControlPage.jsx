import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ShieldAlert,
  Gavel,
  Radio,
  ZapOff,
  Layers,
  KeyRound,
  Store,
  ExternalLink,
  RefreshCw,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Info,
  Truck
} from "lucide-react";
import adminService from "../../services/adminService";
import ArbitrationTab from "./tabs/ArbitrationTab";
import WebhookTab from "./tabs/WebhookTab";
import FaultInjectionTab from "./tabs/FaultInjectionTab";
import OrderLifecycleTab from "./tabs/OrderLifecycleTab";
import CarrierSimulationTab from "./tabs/CarrierSimulationTab";
import OAuthTab from "./tabs/OAuthTab";
import s from "./TestControl.module.css";

export default function TestControlPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "disputes";
  const [activeTab, setActiveTab] = useState(initialTab);

  const [selectedShop, setSelectedShop] = useState("ALL");
  const [shopsList, setShopsList] = useState([
    { shop_id: 727720655, shop_name: "SmartOmni Official Flagship" },
    { shop_id: 839910244, shop_name: "Hanoi Streetwear Co." },
    { shop_id: 910283751, shop_name: "Saigon Modern Living" },
  ]);
  const [returnsData, setReturnsData] = useState({ summary: {}, returns: [] });
  const [kpiStats, setKpiStats] = useState({
    disputes: 0,
    webhookLogs: 0,
    activeFaults: 0,
    activeShops: 3,
  });
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Toast notifier
  const showToast = (message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    setSearchParams({ tab: tabKey });
  };

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Returns & Disputes
      const retRes = await adminService.getReturns(selectedShop);
      setReturnsData(retRes);

      // 2. Webhooks
      let whCount = 0;
      try {
        const whRes = await adminService.getWebhookLogs();
        whCount = whRes?.total || whRes?.logs?.length || 0;
      } catch {
        // Ignore
      }

      // 3. Fault injection stats
      let activeFaults = 0;
      try {
        const cfg = await adminService.getFaultConfig();
        if (cfg?.rateLimitEnabled) activeFaults++;
        if (cfg?.forceExpiredToken) activeFaults++;
        if (cfg?.forceInvalidSign) activeFaults++;
        if (cfg?.artificialDelayMs > 0) activeFaults++;
        if (cfg?.strictTimestamp === false) activeFaults++;
      } catch {
        // Ignore
      }

      // 4. Shops
      let shopsTotal = 3;
      try {
        const shRes = await adminService.getShops();
        if (Array.isArray(shRes) && shRes.length > 0) {
          shopsTotal = shRes.length;
          setShopsList(shRes);
        }
      } catch {
        // Ignore
      }

      const disputedCount =
        retRes?.summary?.disputed ??
        (retRes?.returns || []).filter((r) => r.status === "SELLER_DISPUTE").length;

      setKpiStats({
        disputes: disputedCount,
        webhookLogs: whCount,
        activeFaults,
        activeShops: shopsTotal,
      });
    } catch (err) {
      showToast(`Lỗi đồng bộ dữ liệu Admin: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedShop]);

  // Keep search params in sync if url changes directly
  useEffect(() => {
    const tabFromUrl = searchParams.get("tab");
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  return (
    <div className={s.container}>
      {/* Workspace header */}
      <header className={s.header}>
        <div className={s.headerInner}>
          <div className={s.brandGroup}>
            <div className={s.brandIcon}>
              <Sliders size={22} />
            </div>
            <div className={s.brandTitles}>
              <div className={s.brandTitleRow}>
                <span className={s.brandName}>Shopee</span>
                <span className={s.workspaceName}>Trung tâm kiểm thử</span>
                <span className={s.badgeAdmin}>Môi trường kiểm thử quản trị</span>
              </div>
              <span className={s.brandSubtitle}>
                Mô phỏng Shopee Open API v2 & Vận hành thương mại điện tử doanh nghiệp
              </span>
            </div>
          </div>

          <div className={s.headerActions}>
            <div className={s.onlineBadge}>
              <span className={s.pulseDot}></span>
              Hệ thống mô phỏng đang hoạt động
            </div>
            <Link to="/seller/vouchers" className={`${s.navLinkBtn} ${s.sellerBtn}`}>
              <Store size={14} /> Kênh Người Bán
            </Link>
            <Link to="/" className={s.navLinkBtn}>
              <ExternalLink size={14} /> Cửa hàng Shopee
            </Link>
          </div>
        </div>
      </header>

      {/* Workspace overview */}
      <div className={s.banner}>
        <div className={s.bannerInner}>
          <div className={s.bannerContent}>
            <div className={s.breadcrumb}>Shopee / Quản trị nền tảng</div>
            <h1>Trung tâm Kiểm thử & Điều khiển Nền tảng</h1>
            <p>
              Bảng điều khiển quản trị toàn diện: Thẩm định khiếu nại Trả hàng/Hoàn tiền,
              giám sát & bắn webhook thời gian thực, mô phỏng lỗi API (Fault Injection),
              tua nhanh vòng đời đơn hàng và kiểm tra xác thực Shopee OAuth 2.0.
            </p>
          </div>

          <div className={s.shopSelectorWrap}>
            <label className={s.shopSelectorLabel} htmlFor="test-control-shop">Cửa hàng mục tiêu</label>
            <select
              id="test-control-shop"
              className={s.shopSelect}
              value={selectedShop}
              onChange={(e) => setSelectedShop(e.target.value)}
            >
              <option value="ALL">Tất cả cửa hàng (Tổng hợp nhiều cửa hàng)</option>
              {shopsList.map((shop) => (
                <option key={shop.shop_id} value={String(shop.shop_id)}>
                  {shop.shop_id} - {shop.shop_name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3. Main Body */}
      <main className={s.mainContent}>
        {/* KPI Summary Cards */}
        <div className={s.kpiGrid} aria-label="Tổng quan nền tảng">
          <div className={s.kpiCard}>
            <Gavel className={s.kpiIcon} size={18} aria-hidden="true" />
            <span className={s.kpiTitle}>Khiếu nại chờ Shopee xử lý</span>
            <span className={s.kpiValue} style={{ color: "#dc2626" }}>
              {kpiStats.disputes}
            </span>
            <span className={s.kpiSubtitle}>
              {returnsData.returns?.length || 0} yêu cầu trả hàng trong hệ thống
            </span>
          </div>

          <div className={s.kpiCard}>
            <Radio className={s.kpiIcon} size={18} aria-hidden="true" />
            <span className={s.kpiTitle}>Lịch sử Webhook Outbound</span>
            <span className={s.kpiValue}>
              {kpiStats.webhookLogs}
            </span>
            <span className={s.kpiSubtitle}>Bản tin push events đã phát</span>
          </div>

          <div className={s.kpiCard}>
            <ZapOff className={s.kpiIcon} size={18} aria-hidden="true" />
            <span className={s.kpiTitle}>Mô phỏng Lỗi Đang Kích hoạt</span>
            <span
              className={s.kpiValue}
              style={{ color: kpiStats.activeFaults > 0 ? "#d97706" : "#059669" }}
            >
              {kpiStats.activeFaults}
            </span>
            <span className={s.kpiSubtitle}>
              {kpiStats.activeFaults > 0 ? "Đang tiêm lỗi / độ trễ" : "Hệ thống hoạt động chuẩn"}
            </span>
          </div>

          <div className={s.kpiCard}>
            <Store className={s.kpiIcon} size={18} aria-hidden="true" />
            <span className={s.kpiTitle}>Gian hàng Đã Liên kết</span>
            <span className={s.kpiValue}>
              {kpiStats.activeShops}
            </span>
            <span className={s.kpiSubtitle}>Đã kết nối nhiều cửa hàng qua OAuth 2.0</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className={s.tabsNav} aria-label="Các chức năng kiểm thử">
          <button
            className={`${s.tabBtn} ${activeTab === "disputes" ? s.activeTab : ""}`}
            aria-pressed={activeTab === "disputes"}
            onClick={() => handleTabChange("disputes")}
          >
            <Gavel size={16} />
            <span>Xử lý Khiếu nại & Trả hàng</span>
            {kpiStats.disputes > 0 && (
              <span className={s.tabBadge}>{kpiStats.disputes}</span>
            )}
          </button>

          <button
            className={`${s.tabBtn} ${activeTab === "webhooks" ? s.activeTab : ""}`}
            aria-pressed={activeTab === "webhooks"}
            onClick={() => handleTabChange("webhooks")}
          >
            <Radio size={16} />
            <span>Webhook Trực quan & Giám sát</span>
            {kpiStats.webhookLogs > 0 && (
              <span className={s.tabBadge}>{kpiStats.webhookLogs}</span>
            )}
          </button>

          <button
            className={`${s.tabBtn} ${activeTab === "faults" ? s.activeTab : ""}`}
            aria-pressed={activeTab === "faults"}
            onClick={() => handleTabChange("faults")}
          >
            <ZapOff size={16} />
            <span>Mô phỏng lỗi & Độ trễ</span>
            {kpiStats.activeFaults > 0 && (
              <span className={s.tabBadge} style={{ background: "#fef3c7", color: "#b45309" }}>
                Đang hoạt động
              </span>
            )}
          </button>

          <button
            className={`${s.tabBtn} ${activeTab === "orders" ? s.activeTab : ""}`}
            aria-pressed={activeTab === "orders"}
            onClick={() => handleTabChange("orders")}
          >
            <Layers size={16} />
            <span>Vòng đời đơn hàng & Thời hạn xử lý</span>
          </button>

          <button
            className={`${s.tabBtn} ${activeTab === "logistics" ? s.activeTab : ""}`}
            aria-pressed={activeTab === "logistics"}
            onClick={() => handleTabChange("logistics")}
          >
            <Truck size={16} />
            <span>Vận chuyển & Quét mã</span>
          </button>

          <button
            className={`${s.tabBtn} ${activeTab === "oauth" ? s.activeTab : ""}`}
            aria-pressed={activeTab === "oauth"}
            onClick={() => handleTabChange("oauth")}
          >
            <KeyRound size={16} />
            <span>OAuth 2.0 & Quản lý Gian hàng</span>
          </button>
        </nav>

        {/* Tab Content Display */}
        {activeTab === "disputes" && (
          <ArbitrationTab
            returns={returnsData.returns}
            summary={returnsData.summary}
            onRefresh={loadData}
            showToast={showToast}
          />
        )}

        {activeTab === "webhooks" && (
          <WebhookTab showToast={showToast} onRefresh={loadData} />
        )}

        {activeTab === "faults" && (
          <FaultInjectionTab showToast={showToast} onRefresh={loadData} />
        )}

        {activeTab === "orders" && (
          <OrderLifecycleTab showToast={showToast} />
        )}

        {activeTab === "logistics" && (
          <CarrierSimulationTab showToast={showToast} />
        )}

        {activeTab === "oauth" && (
          <OAuthTab showToast={showToast} />
        )}
      </main>

      {/* Floating Toast Notification Stack */}
      <div className={s.toastWrap}>
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`${s.toast} ${
              t.type === "success"
                ? s.toastSuccess
                : t.type === "error"
                ? s.toastError
                : ""
            }`}
          >
            {t.type === "success" && <CheckCircle2 size={16} />}
            {t.type === "error" && <AlertTriangle size={16} />}
            {t.type === "info" && <Info size={16} />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
