export const sampleAddresses = [
  {
    id: "home",
    name: "Khách hàng mô phỏng",
    phone: "0901234567",
    street: "12 Đường Mẫu",
    ward: "Bến Nghé",
    district: "Quận 1",
    city: "Ho Chi Minh City",
    label: "Home",
    isDefault: true,
  },
  {
    id: "work",
    name: "Khách hàng mô phỏng",
    phone: "0901234567",
    street: "24 Đại lộ Mẫu",
    ward: "Dịch Vọng",
    district: "Cầu Giấy",
    city: "Hanoi",
    label: "Office",
    isDefault: false,
  },
];
export function validateAddress(address) {
  const errors = {};
  if (address.name.trim().length < 2)
    errors.name = "Nhập họ và tên người nhận.";
  if (!/^\+?\d{9,15}$/.test(address.phone.replace(/[\s().-]/g, "")))
    errors.phone = "Nhập số điện thoại hợp lệ (9–15 chữ số).";
  if (address.street.trim().length < 5)
    errors.street = "Nhập địa chỉ cụ thể đầy đủ.";
  for (const key of ["ward", "district", "city"])
    if (!address[key].trim()) errors[key] = `Vui lòng nhập thông tin địa chỉ còn thiếu.`;
  return errors;
}
export const formatAddress = (address) =>
  [address.street, address.ward, address.district, address.city]
    .filter(Boolean)
    .join(", ");
