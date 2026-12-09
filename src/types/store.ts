export type Language = 'en' | 'hi';

export type Category =
  | 'Men'
  | 'Women'
  | 'Kids'
  | 'Cotton Fabric'
  | 'Accessories'
  | 'Home Textile';

export type PriceTier = 'all' | 'under-199' | 'under-350' | 'under-550' | '750-2500';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'WhatsApp COD' | 'Store Pickup';

export interface Product {
  id: string;
  name: string;
  nameHi: string;
  category: Category;
  price: number;
  originalPrice?: number;
  description: string;
  descriptionHi: string;
  sizes: string[];
  colors: string[];
  stock: number;
  imageUrl: string;
  fabricType?: string;
  isActive: boolean;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  key: string; // `${productId}__${size}__${color}`
  productId: string;
  name: string;
  nameHi: string;
  price: number;
  imageUrl: string;
  size: string;
  color: string;
  quantity: number;
  maxStock: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerUid: string;
  customerName: string;
  customerEmail?: string;
  phone: string;
  address: string;
  pincode: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  itemCount: number;
  itemsSummary: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerProfile {
  uid: string;
  name: string;
  email?: string;
  phone: string;
  address: string;
  pincode: string;
  totalOrders: number;
  totalSpent: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminRecord {
  uid: string;
  email: string;
  grantedBy: string;
  createdAt?: unknown;
}
