import { Order, MenuItem, CafeProfile } from '../types';
import { INITIAL_MENU_ITEMS, DEFAULT_CAFE_PROFILE } from '../data/menuData';

const ORDERS_KEY = 'cafeqr_orders_v1';
const ACTIVE_ORDER_ID_KEY = 'cafeqr_active_order_id';
const MENU_ITEMS_KEY = 'cafeqr_menu_items_v1';
const TABLE_PREF_KEY = 'cafeqr_scanned_table';
const CAFE_PROFILE_KEY = 'cafeqr_profile_v1';

// BroadcastChannel for instant real-time sync across open tabs
const channel = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('cafeqr_sync_channel')
  : null;

export function getStoredCafeProfile(): CafeProfile {
  if (typeof window === 'undefined') return DEFAULT_CAFE_PROFILE;
  try {
    const saved = localStorage.getItem(CAFE_PROFILE_KEY);
    if (!saved) {
      const newProfile = { ...DEFAULT_CAFE_PROFILE, id: 'primary-store' };
      localStorage.setItem(CAFE_PROFILE_KEY, JSON.stringify(newProfile));
      return newProfile;
    }
    const parsed = JSON.parse(saved);
    if (!parsed.id || parsed.id === 'default-cafe') {
      parsed.id = 'primary-store';
      localStorage.setItem(CAFE_PROFILE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return DEFAULT_CAFE_PROFILE;
  }
}

export function saveStoredCafeProfile(profile: CafeProfile) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CAFE_PROFILE_KEY, JSON.stringify(profile));
    channel?.postMessage({ type: 'PROFILE_UPDATED', profile });
  } catch (err) {
    console.error('Failed to save cafe profile', err);
  }
}

export function getStoredMenuItems(): MenuItem[] {
  if (typeof window === 'undefined') return INITIAL_MENU_ITEMS;
  try {
    const saved = localStorage.getItem(MENU_ITEMS_KEY);
    if (!saved) {
      localStorage.setItem(MENU_ITEMS_KEY, JSON.stringify(INITIAL_MENU_ITEMS));
      return INITIAL_MENU_ITEMS;
    }
    return JSON.parse(saved);
  } catch {
    return INITIAL_MENU_ITEMS;
  }
}

export function saveStoredMenuItems(items: MenuItem[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MENU_ITEMS_KEY, JSON.stringify(items));
    channel?.postMessage({ type: 'MENU_UPDATED', items });
  } catch (err) {
    console.error('Failed to save menu items', err);
  }
}

export function getStoredOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(ORDERS_KEY);
    if (!saved) {
      // Seed with initial realistic orders so Cashier POS & KDS display active tickets right away
      const initialOrders = createInitialOrders();
      localStorage.setItem(ORDERS_KEY, JSON.stringify(initialOrders));
      return initialOrders;
    }
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

export function saveStoredOrders(orders: Order[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    channel?.postMessage({ type: 'ORDERS_UPDATED', orders });
  } catch (err) {
    console.error('Failed to save orders', err);
  }
}

export function getActiveOrderId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACTIVE_ORDER_ID_KEY);
}

export function setActiveOrderId(orderId: string | null) {
  if (typeof window === 'undefined') return;
  if (orderId) {
    localStorage.setItem(ACTIVE_ORDER_ID_KEY, orderId);
  } else {
    localStorage.removeItem(ACTIVE_ORDER_ID_KEY);
  }
  channel?.postMessage({ type: 'ACTIVE_ORDER_CHANGED', orderId });
}

export function getScannedTable(): number | null {
  if (typeof window === 'undefined') return null;
  const val = localStorage.getItem(TABLE_PREF_KEY);
  return val ? parseInt(val, 10) : 4; // default to Table 4 for smooth demo experience
}

export function setScannedTable(tableNumber: number | null) {
  if (typeof window === 'undefined') return;
  if (tableNumber) {
    localStorage.setItem(TABLE_PREF_KEY, tableNumber.toString());
  } else {
    localStorage.removeItem(TABLE_PREF_KEY);
  }
}

export function subscribeToSyncEvents(callback: (event: { type: string; [key: string]: unknown }) => void) {
  if (!channel) return () => {};
  const handler = (e: MessageEvent) => {
    callback(e.data);
  };
  channel.addEventListener('message', handler);
  return () => {
    channel.removeEventListener('message', handler);
  };
}

function createInitialOrders(): Order[] {
  const now = Date.now();
  return [
    {
      id: 'ord-init-1', cafeId: 'default-cafe',
      orderNumber: '#C-101',
      verificationPin: '482910',
      createdAt: now - 8 * 60 * 1000, // 8 mins ago
      status: 'preparing',
      diningDetails: {
        diningOption: 'dine_in',
        tableNumber: 3,
        guestCount: 2,
        notes: 'Extra water please',
      },
      items: [
        {
          id: 'item-1',
          menuItem: INITIAL_MENU_ITEMS[0],
          quantity: 2,
          selectedOptions: [
            { groupName: 'Milk Type', optionName: 'Oat Milk', price: 0.75 },
            { groupName: 'Temperature', optionName: 'Hot (Standard)', price: 0 },
          ],
          unitPrice: 5.55,
          totalPrice: 11.10,
        },
        {
          id: 'item-2',
          menuItem: INITIAL_MENU_ITEMS[5],
          quantity: 1,
          selectedOptions: [
            { groupName: 'Brunch Add-ons', optionName: 'Crispy Smoked Bacon', price: 3.50 },
          ],
          unitPrice: 17.00,
          totalPrice: 17.00,
        },
      ],
      subtotal: 28.10,
      tax: 2.25,
      total: 30.35,
      totalEstimatedPrepTimeMinutes: 12,
      estimatedReadyAt: now + 4 * 60 * 1000,
      cashReceivedAt: now - 7 * 60 * 1000,
    },
    {
      id: 'ord-init-2', cafeId: 'default-cafe',
      orderNumber: '#C-102',
      verificationPin: '739104',
      createdAt: now - 3 * 60 * 1000, // 3 mins ago
      status: 'pending_cash',
      diningDetails: {
        diningOption: 'takeaway',
        customerName: 'Sarah Jenkins',
        phoneNumber: '+1 555-0192',
        takeawayPackPreference: 'paper_bag',
        cashTendered: 20.00,
        needChange: true,
        changeAmount: 6.95,
      },
      items: [
        {
          id: 'item-3',
          menuItem: INITIAL_MENU_ITEMS[3],
          quantity: 1,
          selectedOptions: [
            { groupName: 'Milk Choice', optionName: 'Oat Milk (Recommended)', price: 0.75 },
            { groupName: 'Sweetness Level', optionName: 'Less Sweet (50%)', price: 0 },
          ],
          unitPrice: 6.65,
          totalPrice: 6.65,
        },
        {
          id: 'item-4',
          menuItem: INITIAL_MENU_ITEMS[10],
          quantity: 1,
          selectedOptions: [
            { groupName: 'Preparation', optionName: 'Warm & Toasted', price: 0 },
          ],
          unitPrice: 4.75,
          totalPrice: 4.75,
        },
      ],
      subtotal: 11.40,
      tax: 0.91,
      total: 12.31,
      totalEstimatedPrepTimeMinutes: 4,
      estimatedReadyAt: now + 3 * 60 * 1000,
    },
    {
      id: 'ord-init-3', cafeId: 'default-cafe',
      orderNumber: '#C-100',
      verificationPin: '915243',
      createdAt: now - 22 * 60 * 1000,
      status: 'ready',
      diningDetails: {
        diningOption: 'dine_in',
        tableNumber: 7,
        guestCount: 1,
      },
      items: [
        {
          id: 'item-5',
          menuItem: INITIAL_MENU_ITEMS[1],
          quantity: 1,
          selectedOptions: [],
          unitPrice: 5.50,
          totalPrice: 5.50,
        },
      ],
      subtotal: 5.50,
      tax: 0.44,
      total: 5.94,
      totalEstimatedPrepTimeMinutes: 5,
      estimatedReadyAt: now - 15 * 60 * 1000,
      cashReceivedAt: now - 20 * 60 * 1000,
      preparedAt: now - 10 * 60 * 1000,
    },
  ];
}

const CUSTOMER_PROFILE_KEY = 'cafeqr_customer_profile';

export function getCustomerProfile(): any {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(CUSTOMER_PROFILE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveCustomerProfile(profile: any) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CUSTOMER_PROFILE_KEY, JSON.stringify(profile));
}

export function clearCafeData() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ORDERS_KEY);
  localStorage.removeItem(ACTIVE_ORDER_ID_KEY);
  localStorage.removeItem(TABLE_PREF_KEY);
  channel?.postMessage({ type: 'CAFE_DATA_CLEARED' });
}
