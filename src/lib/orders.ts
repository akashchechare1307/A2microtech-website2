import type { StoredOrder } from './products';
import { supabase } from './supabase';

export interface OrderItemDetail {
  id?: string;
  productName: string;
  productImage: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface FullOrderRecord {
  id: string;
  orderNumber: string;
  createdAt: string;
  dateFormatted: string;
  status: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
  totalAmount: number;
  subtotalAmount: number;
  shippingFee: number;
  items: OrderItemDetail[];
}

interface RawOrderItemRow {
  id?: string;
  product_name?: string | null;
  product_image?: string | null;
  unit_price?: number | string | null;
  quantity?: number | string | null;
  subtotal?: number | string | null;
}

interface RawOrderRow {
  id: string;
  order_number: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  payment_method: string | null;
  total_amount: number | string | null;
  status: string | null;
  created_at: string;
  order_items?: RawOrderItemRow[] | null;
}

const ORDER_WITH_ITEMS_SELECT =
  'id, order_number, first_name, last_name, email, phone, address, city, state, pincode, payment_method, total_amount, status, created_at, order_items(id, product_name, product_image, unit_price, quantity, subtotal)';

function mapOrderRow(row: RawOrderRow): FullOrderRecord {
  const items: OrderItemDetail[] = Array.isArray(row.order_items)
    ? row.order_items.map((it) => {
        const qty = Number(it.quantity || 1);
        const unit = Number(it.unit_price || 0);
        const sub = it.subtotal !== null && it.subtotal !== undefined ? Number(it.subtotal) : unit * qty;
        return {
          id: it.id,
          productName: it.product_name || 'Electronic Component',
          productImage: it.product_image || '/products/gsm-motor-controller.jpg',
          unitPrice: unit,
          quantity: qty,
          subtotal: sub,
        };
      })
    : [];

  const totalAmount = Number(row.total_amount || 0);
  const itemsSubtotal = items.reduce((acc, it) => acc + it.subtotal, 0);
  const subtotalAmount = items.length > 0 ? itemsSubtotal : totalAmount;
  const shippingFee = items.length > 0 ? Math.max(0, totalAmount - itemsSubtotal) : 0;

  return {
    id: row.id,
    orderNumber: row.order_number,
    createdAt: row.created_at,
    dateFormatted: new Date(row.created_at).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
    status: row.status || 'Pending',
    firstName: row.first_name || '',
    lastName: row.last_name || '',
    email: row.email || '',
    phone: row.phone || '',
    address: row.address || '',
    city: row.city || '',
    state: row.state || '',
    pincode: row.pincode || '',
    paymentMethod: row.payment_method || 'Cash on Delivery',
    totalAmount,
    subtotalAmount,
    shippingFee,
    items,
  };
}

export function fullOrderToStoredOrder(order: FullOrderRecord): StoredOrder {
  const razorpayMatch = order.paymentMethod.match(/pay_[A-Za-z0-9]+/);
  return {
    id: order.orderNumber,
    orderNumber: order.orderNumber,
    date: order.dateFormatted,
    status: order.status,
    customer: {
      firstName: order.firstName,
      lastName: order.lastName,
      email: order.email,
      phone: order.phone,
      street: order.address,
      city: order.city,
      state: order.state,
      zipcode: order.pincode,
    },
    items: order.items.map((it) => ({
      productId: it.id || it.productName,
      name: it.productName,
      price: it.unitPrice,
      quantity: it.quantity,
      image: it.productImage,
    })),
    paymentMethod: order.paymentMethod,
    paymentStatus: order.status === 'Paid' ? 'Paid' : undefined,
    razorpayPaymentId: razorpayMatch ? razorpayMatch[0] : undefined,
    subtotal: order.subtotalAmount,
    shipping: order.shippingFee,
    total: order.totalAmount,
  };
}

/**
 * Fetches orders along with nested order_items from Supabase.
 * Pass `email` to scope to a specific user's email, or omit for all store orders (Admin).
 */
export async function fetchOrdersWithItems(options?: {
  email?: string;
  limit?: number;
}): Promise<{ orders: FullOrderRecord[]; error: string | null }> {
  let query = supabase
    .from('orders')
    .select(ORDER_WITH_ITEMS_SELECT)
    .order('created_at', { ascending: false })
    .limit(options?.limit ?? 50);

  if (options?.email) {
    query = query.ilike('email', options.email.trim());
  }

  const { data, error } = await query;
  if (error) {
    return { orders: [], error: error.message };
  }

  const orders = ((data || []) as unknown as RawOrderRow[]).map(mapOrderRow);
  return { orders, error: null };
}

/**
 * Fetches a single order and all ordered items by order_number.
 */
export async function fetchOrderWithItemsByNumber(
  orderNumber: string,
): Promise<FullOrderRecord | null> {
  const { data, error } = await supabase
    .from('orders')
    .select(ORDER_WITH_ITEMS_SELECT)
    .ilike('order_number', orderNumber.trim())
    .maybeSingle();

  if (error || !data) return null;
  return mapOrderRow(data as unknown as RawOrderRow);
}

/** Merges locally cached browser orders with authoritative DB orders (preferring DB items/status when local is empty). */
export function mergeLocalAndRemoteOrders(
  localOrders: StoredOrder[],
  remoteOrders: FullOrderRecord[],
): StoredOrder[] {
  const remoteByNumber = new Map<string, StoredOrder>(
    remoteOrders.map((o) => [o.orderNumber.toLowerCase(), fullOrderToStoredOrder(o)]),
  );

  const merged: StoredOrder[] = [];
  const seen = new Set<string>();

  for (const remote of remoteOrders) {
    const mapped = fullOrderToStoredOrder(remote);
    const localMatch = localOrders.find(
      (l) => l.orderNumber.toLowerCase() === remote.orderNumber.toLowerCase(),
    );
    merged.push({
      ...mapped,
      items: mapped.items.length > 0 ? mapped.items : localMatch?.items || [],
      subtotal: mapped.items.length > 0 ? mapped.subtotal : localMatch?.subtotal ?? mapped.subtotal,
      shipping: mapped.items.length > 0 ? mapped.shipping : localMatch?.shipping ?? mapped.shipping,
      utr: localMatch?.utr,
      razorpayOrderId: localMatch?.razorpayOrderId,
      razorpayPaymentId: mapped.razorpayPaymentId || localMatch?.razorpayPaymentId,
    });
    seen.add(remote.orderNumber.toLowerCase());
  }

  for (const local of localOrders) {
    const key = local.orderNumber.toLowerCase();
    if (!seen.has(key) && !remoteByNumber.has(key)) {
      merged.push(local);
      seen.add(key);
    }
  }

  return merged;
}
