import { viLabels } from "../../data/viLabels";
import React, { useState } from "react";
import { Plus, MapPin } from "lucide-react";
import AccountSidebar from "../../components/account/AccountSidebar";
import { useAccount } from "../../components/account/AccountProvider";
import AddressEditor from "./AddressEditor";
import CheckoutDialog from "../checkout/CheckoutDialog";
import d from "../checkout/CheckoutPage.module.css";
import s from "./AccountPages.module.css";
export default function AddressesPage() {
  const {
    addresses,
    saveAddress,
    removeAddress,
    setDefaultAddress,
    storageError,
  } = useAccount();
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState("");
  function save(address) {
    if (!saveAddress(address)) {
      setNotice(
        "Bạn có thể lưu tối đa 20 địa chỉ. Hãy xóa một địa chỉ trước khi thêm mới.",
      );
      return;
    }
    setEditor(null);
    setNotice("Đã lưu địa chỉ của bạn.");
  }
  return (
    <div className={s.page}>
      <AccountSidebar />
      <section className={s.panel}>
        <header className={s.heading}>
          <h1>Địa chỉ của tôi</h1>
          <button
            className={s.primary}
            disabled={addresses.length >= 20}
            onClick={() => setEditor({})}
          >
            <Plus size={16} />
            Thêm địa chỉ mới
          </button>
        </header>
        <div className={s.addressBody}>
          <h2>Địa chỉ</h2>
          {addresses.length >= 20 && (
            <p className={s.hint}>
              Bạn có thể lưu tối đa 20 địa chỉ. Hãy xóa một địa chỉ để thêm mới.
            </p>
          )}
          {notice && (
            <p className={s.feedback} role="status">
              {notice}
            </p>
          )}
          {storageError && (
            <p className={s.error} role="status">
              Bộ nhớ trình duyệt không khả dụng. Thay đổi chỉ được giữ trong phiên truy cập này.
            </p>
          )}
          {addresses.length ? (
            addresses.map((address) => (
              <article
                key={address.id}
                className={s.address}
                aria-label={`${viLabels[address.label] || address.label} - địa chỉ của ${address.name}`}
              >
                <div className={s.addressInfo}>
                  <h3>
                    {address.name}
                    <span>{address.phone}</span>
                  </h3>
                  <p>
                    {address.street}
                    <br />
                    {address.ward}, {address.district}, {address.city}
                  </p>
                  <div className={s.badges}>
                    {address.isDefault && <span>Mặc định</span>}
                    <small>{viLabels[address.label] || address.label}</small>
                  </div>
                </div>
                <div className={s.addressActions}>
                  <div>
                    <button onClick={() => setEditor({ address })}>Sửa</button>
                    {!address.isDefault && (
                      <button onClick={() => setDeleting(address)}>
                        Xóa
                      </button>
                    )}
                  </div>
                  <button
                    className={s.secondary}
                    disabled={address.isDefault}
                    onClick={() => {
                      setDefaultAddress(address.id);
                      setNotice("Đã cập nhật địa chỉ mặc định.");
                    }}
                  >
                    Đặt làm mặc định
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className={s.empty}>
              <MapPin size={36} strokeWidth={1.2} />
              <h3>Chưa có địa chỉ</h3>
              <p>Thêm địa chỉ giao hàng vào tài khoản.</p>
            </div>
          )}
          <p className={s.hint}>
            Địa chỉ được lưu trên trình duyệt này cho tài khoản mô phỏng của bạn.
          </p>
        </div>
      </section>
      {editor && (
        <AddressEditor
          address={editor.address}
          onSave={save}
          onClose={() => setEditor(null)}
        />
      )}
      {deleting && (
        <CheckoutDialog
          title="Xóa địa chỉ"
          onClose={() => setDeleting(null)}
        >
          <div className={d.dialogBody}>
            <p>Bạn muốn xóa địa chỉ này khỏi sổ địa chỉ?</p>
            <p className={s.hint}>
              {deleting.street}, {deleting.city}
            </p>
          </div>
          <footer className={d.dialogFooter}>
            <button className={d.secondary} onClick={() => setDeleting(null)}>
              Hủy
            </button>
            <button
              className={d.primary}
              onClick={() => {
                removeAddress(deleting.id);
                setDeleting(null);
                setNotice("Đã xóa địa chỉ.");
              }}
            >
              Xóa địa chỉ
            </button>
          </footer>
        </CheckoutDialog>
      )}
    </div>
  );
}
