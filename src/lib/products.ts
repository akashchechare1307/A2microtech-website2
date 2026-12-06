import type { Product } from '@/types';
import { TECHNEST_PRODUCTS } from '@/data/technestProducts';
import { DEFAULT_GSM_PRODUCT } from '@/hooks/useGsmProduct';

// Combined master catalog: Flagship GSM Motor Controller + 209 TechNest components
export const ALL_PRODUCTS: Product[] = [
  DEFAULT_GSM_PRODUCT,
  ...TECHNEST_PRODUCTS,
];

export const CATEGORIES = [
  'All',
  'Agricultural Automation',
  'Arduino Boards',
  'Raspberry Pi Boards',
  'Development Boards',
  'Sensors',
  'Motors',
  'Display',
  'GSM & GPS',
  "IC's",
  'Transistors',
  'Diodes',
  'Resistors',
  'Capacitors',
  'LEDs',
  'Switches',
  'Battery',
  'Wires',
  'IOT & Wireless',
  'Programmers',
  'PCB Boards',
  'Transformers',
  'Projects',
];

export function getAllProducts(): Product[] {
  return ALL_PRODUCTS;
}

export function getProductBySlugOrId(idOrSlug: string | number): Product | undefined {
  const str = String(idOrSlug).toLowerCase();
  return ALL_PRODUCTS.find(
    (p) =>
      p.slug.toLowerCase() === str ||
      String(p.id) === str ||
      p.originalId === str ||
      (p.sku && p.sku.toLowerCase() === str)
  );
}

export function searchProducts(query: string, category: string = 'All'): Product[] {
  let list = ALL_PRODUCTS;
  if (category && category !== 'All') {
    list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (!query || !query.trim()) return list;

  const q = query.toLowerCase().trim();
  return list.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      (p.sku && p.sku.toLowerCase().includes(q))
  );
}

// Stored order interface for My Orders & Order Tracking
export interface StoredOrder {
  id: string;
  orderNumber: string;
  date: string;
  status: 'Order Placed' | 'Order Confirm' | 'Paid' | 'Out for delivery' | 'Delivered' | string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    zipcode: string;
  };
  items: {
    productId: number | string;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }[];
  paymentMethod: string;
  paymentStatus?: 'Paid' | 'Pending';
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  utr?: string;
  subtotal: number;
  shipping: number;
  total: number;
}

const ORDERS_KEY = 'a2microtech_orders';

export function getStoredOrders(): StoredOrder[] {
  try {
    const data = localStorage.getItem(ORDERS_KEY);
    if (!data) return [];
    const orders: StoredOrder[] = JSON.parse(data);
    return orders.map((o) => {
      const full = `${o.customer?.firstName || ''} ${o.customer?.lastName || ''}`.trim().toLowerCase();
      if (full.includes('akash') || full.includes('chechare')) {
        return {
          ...o,
          customer: {
            ...o.customer,
            firstName: 'Customer',
            lastName: '(A2 Microtech)',
          },
        };
      }
      return o;
    });
  } catch {
    return [];
  }
}

export function getStoredOrderById(idOrNumber: string): StoredOrder | undefined {
  const orders = getStoredOrders();
  return orders.find(
    (o) =>
      o.id.toLowerCase() === idOrNumber.toLowerCase() ||
      o.orderNumber.toLowerCase() === idOrNumber.toLowerCase()
  );
}

export function saveStoredOrder(order: StoredOrder): void {
  try {
    const orders = getStoredOrders();
    const updated = [order, ...orders.filter((o) => o.id !== order.id)];
    localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error saving order to localStorage:', err);
  }
}
