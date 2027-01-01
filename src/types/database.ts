export type UserRole = "admin" | "kasir" | "member";

export type ServiceUnit = "kg" | "pcs";

export type OrderStatus =
  | "menunggu_ditimbang"
  | "antri"
  | "dicuci"
  | "setrika"
  | "siap_diambil"
  | "selesai";

export const ORDER_STATUS_LIST: OrderStatus[] = [
  "menunggu_ditimbang",
  "antri",
  "dicuci",
  "setrika",
  "siap_diambil",
  "selesai",
];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  menunggu_ditimbang: "Menunggu ditimbang",
  antri: "Antri",
  dicuci: "Dicuci",
  setrika: "Disetrika",
  siap_diambil: "Siap Diambil",
  selesai: "Selesai",
};

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
}

export interface Service {
  id: string;
  name: string;
  description: string | null;
  unit: ServiceUnit;
  price: number;
  duration_hours: number;
  is_active: boolean;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Order {
  id: string;
  order_code: string;
  customer_id: string;
  customer_name: string | null;
  customer_phone: string | null;
  service_id: string;
  weight_or_qty: number | null;
  total_price: number;
  status: OrderStatus;
  notes: string | null;
  due_at: string | null;
  created_at: string;
  updated_at: string;
  service?: Pick<Service, "id" | "name" | "unit" | "price">;
  customer?: Pick<Profile, "id" | "full_name" | "phone">;
  order_tags?: { tag: Pick<Tag, "id" | "name" | "color"> }[];
}
