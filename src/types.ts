export type DiningOption = 'dine_in' | 'takeaway';

export type OrderStatus = 
  | 'pending_cash'      // Order placed, waiting for customer to pay cash at counter/table
  | 'cash_received'     // Cash confirmed by cashier
  | 'preparing'         // Kitchen is actively preparing
  | 'ready'             // Ready to serve at table or pickup at counter
  | 'completed'         // Order delivered and finished
  | 'cancelled';

export interface MenuItemOption {
  name: string;
  price: number;
}

export interface MenuItemOptionGroup {
  id: string;
  name: string;
  required?: boolean;
  maxSelect?: number;
  options: MenuItemOption[];
}

export interface MenuItem {
  isSpecial?: boolean;
  id: string;
  name: string;
  category: 'Coffee & Drinks' | 'Artisan Teas' | 'All-Day Brunch' | 'Bakery & Pastries' | 'Sandwiches & Bowls';
  description: string;
  price: number;
  prepTimeMinutes: number; // Estimated timing written beside dishes
  imageUrl: string;
  isVegetarian?: boolean;
  isVegan?: boolean;
  isGlutenFree?: boolean;
  isPopular?: boolean;
  calories?: number;
  optionGroups?: MenuItemOptionGroup[];
  isAvailable: boolean; // For 86-ing items
  discountRate?: number;
}

export interface CartItemOption {
  groupName: string;
  optionName: string;
  price: number;
}

export interface CartItem {
  id: string; // unique cart line id
  menuItem: MenuItem;
  quantity: number;
  selectedOptions: CartItemOption[];
  specialInstructions?: string;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderCustomerDetails {
  diningOption: DiningOption;
  tableNumber?: number;
  guestCount?: number;
  customerName?: string;
  phoneNumber?: string;
  takeawayPackPreference?: 'eco_box' | 'paper_bag' | 'standard';
  cashTendered?: number; // e.g. Paying with $50 bill
  needChange?: boolean;
  changeAmount?: number;
  notes?: string;
}

export interface Order {
  discountApplied?: number;
  cafeId: string;
  id: string;
  orderNumber: string; // e.g. #C-104
  verificationPin: string; // 6-digit PIN for cash verification
  createdAt: number;
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  diningDetails: OrderCustomerDetails;
  totalEstimatedPrepTimeMinutes: number;
  estimatedReadyAt: number; // timestamp
  cashReceivedAt?: number;
  preparedAt?: number;
  completedAt?: number;
}

export interface CafeProfile {
  globalDiscountRate?: number;
  adminPassword?: string;
  secretQuestion?: string;
  secretAnswer?: string;
  id: string;
  name: string;
  tagline: string;
  address: string;
  phoneNumber: string;
  taxRate: number; // e.g. 0.08 for 8%
  currencySymbol: string;
  currencyCode: string;
  cashPolicyNotice: string;
  topBannerMessage?: string;
  estimatedTableCount: number;
  isOnline?: boolean; // Controls whether the cafe is currently accepting online/QR orders
  offlineMessage?: string; // Custom message shown to customers when ordering is paused
  lastOrderActive?: boolean; // Controls whether the Last Order countdown timer is active
  lastOrderDeadlineTimestamp?: number | null; // Exact epoch timestamp when kitchen last order cutoff expires
  lastOrderMinutes?: number; // Duration configured by staff (e.g. 60 min, 45 min, 30 min)
  lastOrderCustomMessage?: string; // Custom message displayed during last order countdown
}

export interface CustomerProfile {
  isGuest: boolean;
  mobileNumber?: string;
  points?: number;
}

export interface CafeRegistryEntry {
  id: string;
  name: string;
  tagline?: string;
  address?: string;
  phoneNumber?: string;
  currencySymbol: string;
  currencyCode: string;
  taxRate: number;
  estimatedTableCount: number;
  isOnline?: boolean;
  dishCount: number;
  updatedAt: number;
  createdAt?: number;
}
