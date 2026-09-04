import React, { useState, useEffect, useMemo } from 'react';
import { 
  MenuItem, 
  CartItem, 
  CartItemOption, 
  OrderCustomerDetails, 
  Order, 
  OrderStatus,
  CafeProfile
} from './types';
import { 
  getStoredMenuItems, 
  saveStoredMenuItems, 
  getStoredOrders, 
  saveStoredOrders, 
  getActiveOrderId, 
  setActiveOrderId, 
  getScannedTable, 
  setScannedTable,
  getStoredCafeProfile,
  saveStoredCafeProfile,
  getCustomerProfile,
  saveCustomerProfile,
  subscribeToSyncEvents,
  clearCafeData
} from './utils/storage';
import { CafeProvider } from './context/CafeContext';
import { 
  syncToCloud, 
  fetchFromCloud, 
  isValidCafeId, 
  PRIMARY_CAFE_ID,
  subscribeToCafeCloud,
  subscribeToOrdersCloud,
  saveOrderToCloud,
  updateOrderInCloud
} from './utils/firebase';
import { Header } from './components/Header';
import { MenuCard } from './components/MenuCard';
import { ItemDetailModal } from './components/ItemDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { DiningOptionModal } from './components/DiningOptionModal';
import { OrderConfirmationModal } from './components/OrderConfirmationModal';
import { OrderTrackingView } from './components/OrderTrackingView';
import { StaffDashboard } from './components/StaffDashboard';
import { StaffLoginModal } from './components/StaffLoginModal';
import { CustomerLoginModal } from './components/CustomerLoginModal';
import { QrCodeStation } from './components/QrCodeStation';
import { LastOrderBanner } from './components/LastOrderBanner';
import { MultiCafeHubModal } from './components/MultiCafeHubModal';
import { OwnerOnboardingModal } from './components/OwnerOnboardingModal';
import { 
  Search, 
  Clock, 
  Sparkles, 
  Utensils, 
  ShoppingBag, 
  Banknote, 
  ShieldCheck, 
  SlidersHorizontal,
  ChevronRight,
  Ban,
  Hourglass,
  AlertCircle
} from 'lucide-react';
import { sounds } from './utils/audio';

export default function App() {
  // Config & Store state
  const [cafeProfile, setCafeProfile] = useState<CafeProfile>(getStoredCafeProfile);
  const [customerProfile, setCustomerProfile] = useState<any>(getCustomerProfile);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(getStoredMenuItems);
  const [isCloudLoading, setIsCloudLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>(getStoredOrders);
  const [activeOrderId, setActiveId] = useState<string | null>(getActiveOrderId);
  const [currentTable, setCurrentTableState] = useState<number | null>(getScannedTable);

  // Live real-time ticking for time calculations
  const [currentTimestamp, setCurrentTimestamp] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTimestamp(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isStoreOnline = cafeProfile.isOnline !== false;
  const isLastOrderExpired = Boolean(
    cafeProfile.lastOrderActive &&
    cafeProfile.lastOrderDeadlineTimestamp &&
    currentTimestamp >= cafeProfile.lastOrderDeadlineTimestamp
  );
  const isLastOrderActive = Boolean(
    cafeProfile.lastOrderActive &&
    cafeProfile.lastOrderDeadlineTimestamp &&
    currentTimestamp < cafeProfile.lastOrderDeadlineTimestamp
  );
  const isOrderingAllowed = isStoreOnline && !isLastOrderExpired;

  // Filter & Search states
  const [selectedCategory, setSelectedCategory] = useState<string>('All Items');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | 'veg' | 'vegan' | 'gf'>('all');

  // Cart state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Navigation & View Modals
  const [activeView, setActiveView] = useState<'menu' | 'tracking' | 'staff' | 'qr_station'>('menu');
  const [selectedItemForModal, setSelectedItemForModal] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isDiningModalOpen, setIsDiningModalOpen] = useState<boolean>(false);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState<boolean>(false);
  const [isStaffLoginModalOpen, setIsStaffLoginModalOpen] = useState<boolean>(false);
  const [isMultiCafeHubOpen, setIsMultiCafeHubOpen] = useState<boolean>(false);

  // New Cafe Owner Onboarding Wizard state
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState<boolean>(false);
  const [onboardingCafeId, setOnboardingCafeId] = useState<string>('');
  const [onboardingTemplateId, setOnboardingTemplateId] = useState<string>('specialty-espresso-lab');
  const [onboardingCafeName, setOnboardingCafeName] = useState<string>('');

  // Pending dining details from step 1
  const [pendingDiningDetails, setPendingDiningDetails] = useState<OrderCustomerDetails | null>(null);

  // Read URL params on initial mount & sync from Cloud Firestore
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCafeId = params.get('cafeId') || params.get('invite');
      const targetCafeId = urlCafeId && isValidCafeId(urlCafeId) ? urlCafeId : PRIMARY_CAFE_ID;

      // Check if user or owner arrived with ?onboard=true or ?invite=...
      if (params.get('onboard') === 'true' || params.has('invite') || params.get('setup') === 'true') {
        setOnboardingCafeId(targetCafeId);
        if (params.has('tmpl')) setOnboardingTemplateId(params.get('tmpl')!);
        if (params.has('name')) setOnboardingCafeName(params.get('name')!);
        setIsOnboardingModalOpen(true);
      }

      // Check if direct view=staff or view=qr
      if (params.get('view') === 'staff') {
        setActiveView('staff');
      } else if (params.get('view') === 'qr') {
        setActiveView('qr_station');
      }

      // Fetch latest cafe profile and menu from Firestore
      fetchFromCloud(targetCafeId)
        .then(data => {
          if (data && data.profile && data.menuItems) {
            setCafeProfile(data.profile);
            saveStoredCafeProfile(data.profile);
            setMenuItems(data.menuItems);
            saveStoredMenuItems(data.menuItems);
          }
        })
        .catch(err => {
          console.warn("Cloud cafe data notice:", err);
        });

      if (params.has('table')) {
        const tableNum = parseInt(params.get('table') || '4', 10);
        if (!isNaN(tableNum) && tableNum > 0) {
          setCurrentTableState(tableNum);
          setScannedTable(tableNum);
        }
      } else if (params.has('takeaway')) {
        setCurrentTableState(null);
        setScannedTable(null);
      }
    } catch (e) {
      console.warn("Error parsing URL search params:", e);
    }
  }, []);

  // Real-time Cloud listeners (syncs menu updates & orders live across devices)
  useEffect(() => {
    const targetCafeId = cafeProfile?.id || PRIMARY_CAFE_ID;

    // Listen for cafe profile and menu item changes from other devices/admins
    const unsubCafe = subscribeToCafeCloud(targetCafeId, (cloudData) => {
      if (cloudData.profile) {
        setCafeProfile(cloudData.profile);
        saveStoredCafeProfile(cloudData.profile);
      }
      if (cloudData.menuItems && Array.isArray(cloudData.menuItems)) {
        setMenuItems(cloudData.menuItems);
        saveStoredMenuItems(cloudData.menuItems);
      }
    });

    // Listen for live orders from Cloud Firestore
    const unsubOrders = subscribeToOrdersCloud(targetCafeId, (cloudOrders) => {
      setOrders(cloudOrders);
      saveStoredOrders(cloudOrders);
    });

    return () => {
      unsubCafe();
      unsubOrders();
    };
  }, [cafeProfile?.id]);

  // Multi-tab real-time sync listener (BroadcastChannel)
  useEffect(() => {
    const unsubscribe = subscribeToSyncEvents((event) => {
      if (event.type === 'ORDERS_UPDATED') {
        setOrders(event.orders as Order[]);
      } else if (event.type === 'MENU_UPDATED') {
        setMenuItems(event.items as MenuItem[]);
      } else if (event.type === 'ACTIVE_ORDER_CHANGED') {
        setActiveId(event.orderId as string | null);
      } else if (event.type === 'PROFILE_UPDATED') {
        setCafeProfile(event.profile as CafeProfile);
      } else if (event.type === 'CAFE_DATA_CLEARED') {
        setOrders([]);
        setActiveId(null);
        setCurrentTableState(null);
      }
    });
    return unsubscribe;
  }, []);

  // Find active customer order object
  const activeOrder = useMemo(() => {
    if (!activeOrderId) return null;
    return orders.find((o) => o.id === activeOrderId) || null;
  }, [activeOrderId, orders]);

  // Categories list
  const categories = ['All Items', 'Coffee & Drinks', 'Artisan Teas', 'All-Day Brunch', 'Bakery & Pastries', 'Sandwiches & Bowls'];

  // Filtered menu items
  const filteredMenuItems = useMemo(() => {
    return menuItems.filter((item) => {
      // Category filter
      if (selectedCategory !== 'All Items' && item.category !== selectedCategory) {
        return false;
      }
      // Dietary filter
      if (dietaryFilter === 'veg' && !item.isVegetarian) return false;
      if (dietaryFilter === 'vegan' && !item.isVegan) return false;
      if (dietaryFilter === 'gf' && !item.isGlutenFree) return false;
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesDesc = item.description.toLowerCase().includes(q);
        const matchesCat = item.category.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesCat) return false;
      }
      return true;
    });
  }, [menuItems, selectedCategory, dietaryFilter, searchQuery]);

  // Cart calculations
  const cartSubtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
  }, [cartItems]);

  const cartTax = useMemo(() => {
    return Number((cartSubtotal * cafeProfile.taxRate).toFixed(2));
  }, [cartSubtotal, cafeProfile.taxRate]);

  const cartDiscount = 0; // Handled at item level now

  const cartTotal = useMemo(() => {
    return Number((cartSubtotal + cartTax).toFixed(2));
  }, [cartSubtotal, cartTax]);

  // Estimated max prep time calculation
  const maxCartPrepTime = useMemo(() => {
    if (cartItems.length === 0) return 0;
    const maxDishTime = Math.max(...cartItems.map((i) => i.menuItem.prepTimeMinutes));
    // add small buffer if multiple complex hot dishes are ordered
    const complexDishesCount = cartItems.filter((i) => i.menuItem.prepTimeMinutes >= 8).length;
    return maxDishTime + (complexDishesCount > 1 ? 2 : 0);
  }, [cartItems]);

  const totalCartItemCount = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [cartItems]);

  // Cart Management Handlers
  const handleAddToCart = (
    item: MenuItem,
    quantity: number,
    selectedOptions: CartItemOption[],
    specialInstructions: string
  ) => {
    if (!isOrderingAllowed) {
      sounds.playClick();
      return;
    }

    const optionsCost = selectedOptions.reduce((sum, opt) => sum + opt.price, 0);
    const itemDiscount = item.discountRate ? item.price * (item.discountRate / 100) : 0;
    const unitPrice = (item.price - itemDiscount) + optionsCost;
    const totalPrice = unitPrice * quantity;

    const newCartItem: CartItem = {
      id: `${item.id}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      menuItem: item,
      quantity,
      selectedOptions,
      specialInstructions: specialInstructions.trim() || undefined,
      unitPrice,
      totalPrice,
    };

    setCartItems((prev) => [...prev, newCartItem]);
  };

  const handleQuickAdd = (item: MenuItem) => {
    if (!isOrderingAllowed) {
      sounds.playClick();
      return;
    }

    // If item has no mandatory options, add directly
    const existingIndex = cartItems.findIndex(
      (c) => c.menuItem.id === item.id && c.selectedOptions.length === 0
    );

    if (existingIndex > -1) {
      setCartItems((prev) => {
        const next = [...prev];
        const current = next[existingIndex];
        const newQty = current.quantity + 1;
        next[existingIndex] = {
          ...current,
          quantity: newQty,
          totalPrice: current.unitPrice * newQty,
        };
        return next;
      });
    } else {
      handleAddToCart(item, 1, [], '');
    }
  };

  const handleQuickRemove = (item: MenuItem) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex((c) => c.menuItem.id === item.id);
      if (existingIndex === -1) return prev;
      const current = prev[existingIndex];
      if (current.quantity > 1) {
        const next = [...prev];
        const newQty = current.quantity - 1;
        next[existingIndex] = {
          ...current,
          quantity: newQty,
          totalPrice: current.unitPrice * newQty,
        };
        return next;
      } else {
        return prev.filter((_, i) => i !== existingIndex);
      }
    });
  };

  const handleUpdateCartQuantity = (cartItemId: string, newQuantity: number) => {
    setCartItems((prev) =>
      prev.map((it) => {
        if (it.id === cartItemId) {
          return {
            ...it,
            quantity: newQuantity,
            totalPrice: it.unitPrice * newQuantity,
          };
        }
        return it;
      })
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    sounds.playClick();
    setCartItems((prev) => prev.filter((it) => it.id !== cartItemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Step 1: Open Dining Options Modal (Dine-in vs Takeaway)
  const handleProceedToDining = () => {
    if (!isOrderingAllowed) return;
    setIsCartOpen(false);
    setIsDiningModalOpen(true);
  };

  // Step 2: Receive confirmed Dining Option details, then open Final Order Confirmation
  const handleConfirmDiningDetails = (details: OrderCustomerDetails) => {
    if (!isOrderingAllowed) return;
    setPendingDiningDetails(details);
    setIsDiningModalOpen(false);
    setIsConfirmationModalOpen(true);
  };

  // Step 3: Place Order and register Cash Order in storage & broadcast
  const handlePlaceOrder = () => {
    if (!isOrderingAllowed || !pendingDiningDetails || cartItems.length === 0) return;

    // Double check availability
    const unavailableItems = cartItems.filter(cartItem => {
      const currentItem = menuItems.find(m => m.id === cartItem.menuItem.id);
      return !currentItem || !currentItem.isAvailable;
    });

    if (unavailableItems.length > 0) {
      alert('Some items in your cart are no longer available. Please review your cart.');
      setIsConfirmationModalOpen(false);
      setIsCartOpen(true);
      return;
    }

    const randomPin = Math.floor(100000 + Math.random() * 900000).toString();
    const orderNum = `#C-${Math.floor(100 + Math.random() * 900)}`;
    const now = Date.now();
    const readyAt = now + maxCartPrepTime * 60 * 1000;

    const newOrder: Order = {
      id: `order-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      cafeId: cafeProfile.id,
      orderNumber: orderNum,
      verificationPin: randomPin,
      createdAt: now,
      status: 'pending_cash',
      items: [...cartItems],
      subtotal: cartSubtotal,
      tax: cartTax,
      discountApplied: cartDiscount,
      total: cartTotal,
      diningDetails: pendingDiningDetails,
      totalEstimatedPrepTimeMinutes: maxCartPrepTime,
      estimatedReadyAt: readyAt,
    };

    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    saveStoredOrders(updatedOrders);
    saveOrderToCloud(cafeProfile?.id || PRIMARY_CAFE_ID, newOrder);

    // Set as active customer order
    setActiveId(newOrder.id);
    setActiveOrderId(newOrder.id);

    // Reset checkout & cart state
    setCartItems([]);
    setIsConfirmationModalOpen(false);
    setActiveView('tracking');
  };

  // Staff POS / Kitchen / Customer Order Status Updates
  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus, cancelReason?: string) => {
    let orderUpdates: Partial<Order> = { 
      status: newStatus,
      ...(cancelReason ? { cancelReason } : {})
    };
    const updated = orders.map((ord) => {
      if (ord.id === orderId) {
        orderUpdates = {
          status: newStatus,
          cashReceivedAt: newStatus === 'preparing' || newStatus === 'cash_received' ? Date.now() : ord.cashReceivedAt,
          preparedAt: newStatus === 'ready' ? Date.now() : ord.preparedAt,
          completedAt: newStatus === 'completed' ? Date.now() : ord.completedAt,
          ...(cancelReason ? { cancelReason } : {})
        };
        return {
          ...ord,
          ...orderUpdates
        };
      }
      return ord;
    });
    setOrders(updated);
    saveStoredOrders(updated);
    updateOrderInCloud(cafeProfile?.id || PRIMARY_CAFE_ID, orderId, orderUpdates);
  };

  // Staff Menu 86 Toggle & Prep time adjustment
  const handleToggleItemAvailability = (itemId: string) => {
    sounds.playClick();
    const updated = menuItems.map((item) => {
      if (item.id === itemId) {
        return { ...item, isAvailable: !item.isAvailable };
      }
      return item;
    });
    setMenuItems(updated);
    saveStoredMenuItems(updated);
    syncToCloud(cafeProfile.id, cafeProfile, updated);
  };

  const handleUpdateItemPrepTime = (itemId: string, newTime: number) => {
    sounds.playClick();
    const updated = menuItems.map((item) => {
      if (item.id === itemId) {
        return { ...item, prepTimeMinutes: newTime };
      }
      return item;
    });
    setMenuItems(updated);
    saveStoredMenuItems(updated);
    syncToCloud(cafeProfile.id, cafeProfile, updated);
  };

  const handleUpdateMenuItem = (itemId: string, updates: Partial<MenuItem>) => {
    const updated = menuItems.map(item => item.id === itemId ? { ...item, ...updates } : item);
    setMenuItems(updated);
    saveStoredMenuItems(updated);
    syncToCloud(cafeProfile.id, cafeProfile, updated);
  };

  const handleUpdateItemPrice = (itemId: string, newPrice: number) => {
    const updated = menuItems.map((item) => {
      if (item.id === itemId) {
        return { ...item, price: newPrice };
      }
      return item;
    });
    setMenuItems(updated);
    saveStoredMenuItems(updated);
    syncToCloud(cafeProfile.id, cafeProfile, updated);
  };

  const handleAddMenuItem = (newItem: MenuItem) => {
    setMenuItems((prev) => {
      const updated = [newItem, ...prev];
      saveStoredMenuItems(updated);
      syncToCloud(cafeProfile.id, cafeProfile, updated);
      return updated;
    });
  };

  const handleBatchAddMenuItems = (newItems: MenuItem[]) => {
    if (!newItems || newItems.length === 0) return;
    setMenuItems((prev) => {
      const updated = [...newItems, ...prev];
      saveStoredMenuItems(updated);
      syncToCloud(cafeProfile.id, cafeProfile, updated);
      return updated;
    });
  };

  const handleDeleteMenuItem = (itemId: string) => {
    setMenuItems((prev) => {
      const updated = prev.filter(item => item.id !== itemId);
      saveStoredMenuItems(updated);
      syncToCloud(cafeProfile.id, cafeProfile, updated);
      return updated;
    });
  };

  const handleBatchReplaceMenuItems = (newItems: MenuItem[]) => {
    setMenuItems(newItems);
    saveStoredMenuItems(newItems);
    syncToCloud(cafeProfile.id, cafeProfile, newItems);
  };

  const handleUpdateCafeProfile = (profile: CafeProfile) => {
    setCafeProfile(profile);
    saveStoredCafeProfile(profile);
    syncToCloud(profile.id, profile, menuItems);
  };

  // -------------------------------------------------------------
  // Filtered Orders specific to this Cafe ID to isolate between instances
  // -------------------------------------------------------------
  const cafeOrders = orders.filter((o) => !o.cafeId || o.cafeId === cafeProfile.id);

    if (isCloudLoading) {
    return (
      <div className="min-h-screen bg-[#FDFCFB] flex items-center justify-center">
        <div className="text-center font-mono animate-pulse text-[#1D1D1B]">
          <div className="w-16 h-16 bg-[#1D1D1B] mx-auto mb-4 border-4 border-[#1D1D1B] shadow-[8px_8px_0px_0px_#FFD54F]"></div>
          <p className="font-black uppercase tracking-widest text-lg">Fetching Menu...</p>
        </div>
      </div>
    );
  }

  // If in Staff Dashboard View
  if (activeView === 'staff') {
    return (
      <StaffDashboard
        orders={cafeOrders}
        menuItems={menuItems}
        cafeProfile={cafeProfile}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onToggleItemAvailability={handleToggleItemAvailability}
        onUpdateItemPrepTime={handleUpdateItemPrepTime}
        onUpdateItemPrice={handleUpdateItemPrice}
        onUpdateMenuItem={handleUpdateMenuItem}
        onAddMenuItem={handleAddMenuItem}
        onBatchAddMenuItems={handleBatchAddMenuItems}
        onDeleteMenuItem={handleDeleteMenuItem}
        onBatchReplaceMenuItems={handleBatchReplaceMenuItems}
        onUpdateCafeProfile={handleUpdateCafeProfile}
        onOpenMultiCafeHub={() => setIsMultiCafeHubOpen(true)}
        onLaunchOnboardingDirectly={(slug, tmpl, name) => {
          setOnboardingCafeId(slug);
          setOnboardingTemplateId(tmpl);
          setOnboardingCafeName(name || '');
          setIsOnboardingModalOpen(true);
        }}
        onClose={() => setActiveView('menu')}
      />
    );
  }

  // If in QR Code Station Generator View
  if (activeView === 'qr_station') {
    return (
      <QrCodeStation
        onClose={() => setActiveView('menu')}
      />
    );
  }

  return (
    <CafeProvider profile={cafeProfile}>
    <div className="min-h-screen bg-[#FDFCFB] text-[#1D1D1B] flex flex-col font-sans pb-32">
      {/* Top Header */}
      <Header
        currentTable={currentTable}
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={totalCartItemCount}
        activeOrderCount={activeOrder ? 1 : 0}
        onOpenTracking={() => setActiveView('tracking')}
        onOpenStaff={() => setIsStaffLoginModalOpen(true)}
        onOpenQrStation={() => setActiveView('qr_station')}
        onOpenMultiCafeHub={() => setIsMultiCafeHubOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cafeProfile={cafeProfile}
        customerProfile={customerProfile}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
        {activeView === 'tracking' && activeOrder ? (
          <OrderTrackingView
            order={activeOrder}
            onBackToMenu={() => setActiveView('menu')}
            onNewOrder={() => {
              setActiveId(null);
              setActiveOrderId(null);
              setActiveView('menu');
            }}
            onCancelOrder={(orderId, reason) => {
              handleUpdateOrderStatus(orderId, 'cancelled', reason);
            }}
          />
        ) : (
          <div className="space-y-8">
            {/* Store Offline Notice Banner (If Admin paused order taking) */}
            {!isStoreOnline && (
              <div className="bg-red-50 border-2 border-red-600 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-in fade-in duration-200">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 bg-red-600 text-white flex items-center justify-center shrink-0 border border-red-800">
                    <Ban className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-red-600 text-white font-mono font-black text-[10px] uppercase">
                        Orders Paused
                      </span>
                      <span className="text-xs font-mono font-bold text-red-900">
                        Kitchen Is Currently Offline
                      </span>
                    </div>
                    <p className="text-xs text-red-900 mt-1 font-medium leading-relaxed">
                      {cafeProfile.offlineMessage || 'We are temporarily not taking new orders. Feel free to browse our menu or speak with our staff at the counter.'}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setIsStaffLoginModalOpen(true);
                    }}
                    className="px-3.5 py-2 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-mono text-xs font-black uppercase border border-[#1D1D1B] transition-colors"
                  >
                    Admin Login
                  </button>
                </div>
              </div>
            )}

            {/* Last Order Cutoff Passed Notice */}
            {isStoreOnline && isLastOrderExpired && (
              <div className="bg-red-50 border-2 border-red-600 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-in fade-in duration-200">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 bg-red-600 text-white flex items-center justify-center shrink-0 border border-red-800">
                    <Hourglass className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-red-600 text-white font-mono font-black text-[10px] uppercase">
                        Cutoff Time Reached
                      </span>
                      <span className="text-xs font-mono font-bold text-red-900">
                        Kitchen Closed For New Orders Today
                      </span>
                    </div>
                    <p className="text-xs text-red-900 mt-1 font-medium leading-relaxed">
                      The kitchen last order cutoff time has ended. New orders are no longer being prepared for today. You can still browse our menu or consult our counter team.
                    </p>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setIsStaffLoginModalOpen(true);
                    }}
                    className="px-3.5 py-2 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-mono text-xs font-black uppercase border border-[#1D1D1B] transition-colors"
                  >
                    Staff POS
                  </button>
                </div>
              </div>
            )}

            {/* Kitchen Last Order Call Countdown Warning Banner (Active) */}
            {isStoreOnline && isLastOrderActive && (
              <LastOrderBanner cafeProfile={cafeProfile} variant="banner" />
            )}

            {/* Cafe Greeting & Dining Banner */}
            <div className="bg-[#F5F4F0] border-2 border-[#1D1D1B] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase font-black">
                  <span className="px-2.5 py-1 bg-[#1D1D1B] text-white">
                    {currentTable ? `SCAN: TABLE #${String(currentTable).padStart(2, '0')}` : 'SCAN: TAKEAWAY COUNTER'}
                  </span>
                  <span className="px-2.5 py-1 bg-[#FFD54F] text-[#1D1D1B] border border-[#1D1D1B]">
                    CASH EXCLUSIVE
                  </span>
                </div>
    
                <h2 className="text-2xl sm:text-3xl font-black text-[#1D1D1B] tracking-tight uppercase">
                  {cafeProfile.name} Menu
                </h2>
                <p className="text-xs sm:text-sm text-[#1D1D1B]/70 max-w-2xl leading-relaxed">
                  {cafeProfile.tagline}
                </p>
              </div>
    

    
            </div>
    

            {/* Search & Category Filter Navigation */}
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#1D1D1B]/40 absolute left-4 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search espresso, flat white, sourdough, pastries, tea..."
                  className="w-full pl-11 pr-16 py-3 bg-[#FDFCFB] border-2 border-[#1D1D1B] text-xs sm:text-sm font-medium text-[#1D1D1B] placeholder:text-[#1D1D1B]/40 focus:outline-none focus:bg-white"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-3 text-xs font-mono uppercase font-black text-[#1D1D1B]/60 hover:text-[#1D1D1B]"
                  >
                    Clear
                  </button>
                )}
              </div>
    

              {/* Categories Navigation Bar (Geometric Balance) */}
              <div className="border-b-2 border-[#1D1D1B] flex items-center gap-1 sm:gap-6 overflow-x-auto scrollbar-none pb-0">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setSelectedCategory(cat);
                    }}
                    className={`py-3 px-3 sm:px-4 text-xs font-mono uppercase font-black whitespace-nowrap transition-all border-b-2 -mb-[2px] ${
                      selectedCategory === cat
                        ? 'border-[#1D1D1B] text-[#1D1D1B] bg-[#F5F4F0]'
                        : 'border-transparent text-[#1D1D1B]/40 hover:text-[#1D1D1B]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
    

              {/* Dietary Tags Quick Filter */}
              <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                <span className="text-[#1D1D1B]/50 font-mono text-[10px] uppercase font-bold flex items-center gap-1">
                  <SlidersHorizontal className="w-3 h-3" />
                  Dietary Filter:
                </span>
                <button
                  type="button"
                  onClick={() => setDietaryFilter('all')}
                  className={`px-3 py-1 font-mono text-[10px] uppercase font-bold border ${
                    dietaryFilter === 'all'
                      ? 'bg-[#1D1D1B] text-white border-[#1D1D1B]'
                      : 'bg-[#FDFCFB] text-[#1D1D1B] border-[#1D1D1B]/20 hover:border-[#1D1D1B]'
                  }`}
                >
                  All Items
                </button>
                <button
                  type="button"
                  onClick={() => setDietaryFilter('veg')}
                  className={`px-3 py-1 font-mono text-[10px] uppercase font-bold border ${
                    dietaryFilter === 'veg'
                      ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B]'
                      : 'bg-[#FDFCFB] text-[#1D1D1B] border-[#1D1D1B]/20 hover:border-[#1D1D1B]'
                  }`}
                >
                  Vegetarian
                </button>
                <button
                  type="button"
                  onClick={() => setDietaryFilter('vegan')}
                  className={`px-3 py-1 font-mono text-[10px] uppercase font-bold border ${
                    dietaryFilter === 'vegan'
                      ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B]'
                      : 'bg-[#FDFCFB] text-[#1D1D1B] border-[#1D1D1B]/20 hover:border-[#1D1D1B]'
                  }`}
                >
                  Vegan
                </button>
                <button
                  type="button"
                  onClick={() => setDietaryFilter('gf')}
                  className={`px-3 py-1 font-mono text-[10px] uppercase font-bold border ${
                    dietaryFilter === 'gf'
                      ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B]'
                      : 'bg-[#FDFCFB] text-[#1D1D1B] border-[#1D1D1B]/20 hover:border-[#1D1D1B]'
                  }`}
                >
                  Gluten-Free
                </button>
              </div>
    
            </div>
    

            {/* Menu Items Grid */}
            <div>
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#1D1D1B]/15">
                <h3 className="text-lg font-black uppercase text-[#1D1D1B] tracking-tight">
                  {selectedCategory} ({filteredMenuItems.length})
                </h3>
                <span className="font-mono text-[11px] uppercase font-bold text-[#1D1D1B]/60">
                  Live Preparation Times Displayed
                </span>
              </div>
    

              {filteredMenuItems.length === 0 ? (
                <div className="bg-[#F5F4F0] border-2 border-[#1D1D1B] p-12 text-center">
                  <Utensils className="w-10 h-10 text-[#1D1D1B]/30 mx-auto mb-3" />
                  <h4 className="text-sm font-mono uppercase font-black text-[#1D1D1B]">No dishes match your filter</h4>
                  <p className="text-xs text-[#1D1D1B]/60 mt-1">Try resetting your search query or dietary filters.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All Items');
                      setDietaryFilter('all');
                    }}
                    className="mt-4 px-5 py-2 bg-[#1D1D1B] text-white text-xs font-mono uppercase font-black"
                  >
                    Reset Filters
                  </button>
                </div>
    
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMenuItems.map((item) => {
                    const quantityInCart = cartItems
                      .filter((c) => c.menuItem.id === item.id)
                      .reduce((sum, c) => sum + c.quantity, 0);

                    return (
                      <MenuCard
                        key={item.id}
                        item={item}
                        quantityInCart={quantityInCart}
                        onOpenDetails={(it) => setSelectedItemForModal(it)}
                        onQuickAdd={handleQuickAdd}
                        onQuickRemove={handleQuickRemove}
                      />
                    );
                  })}
                </div>
    
              )}
            </div>
    
          </div>
    
        )}
      </main>

      {/* Floating Bottom Cart Bar (App-like sticky bar) */}
      {cartItems.length > 0 && activeView === 'menu' && (
        <div className="fixed bottom-6 left-4 right-4 max-w-xl mx-auto z-40 animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-[#1D1D1B] text-[#FAF9F6] border-2 border-[#1D1D1B] p-4 shadow-[8px_8px_0px_0px_rgba(255,213,79,1)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-[#FFD54F] text-[#1D1D1B] font-mono font-black flex items-center justify-center text-sm">
                {totalCartItemCount}
              </div>
    
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-mono font-black text-white">{cafeProfile.currencySymbol}{cartTotal.toFixed(2)}</span>
                  <span className="text-[10px] font-mono uppercase bg-[#FFD54F] text-[#1D1D1B] px-1.5 py-0.2 font-black">
                    CASH
                  </span>
                </div>
    
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#FAF9F6]/70">
                  <Clock className="w-3 h-3 text-[#FFD54F]" />
                  <span>Est. Prep: ~{maxCartPrepTime} Mins</span>
                </div>
    
              </div>
    
            </div>
    

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="px-3.5 py-2.5 bg-[#333330] hover:bg-[#444440] text-white font-mono text-xs uppercase font-bold transition-colors"
              >
                View Bag
              </button>

              {isOrderingAllowed ? (
                <button
                  type="button"
                  id="floating-checkout-btn"
                  onClick={handleProceedToDining}
                  className="px-5 py-2.5 bg-[#FFD54F] hover:bg-[#ffe082] text-[#1D1D1B] font-mono text-xs uppercase font-black flex items-center gap-1.5 transition-all active:translate-y-1 shadow-[4px_4px_0_0_#1D1D1B] hover:shadow-[2px_2px_0_0_#1D1D1B] border-2 border-[#1D1D1B] animate-pulse"
                >
                  <span>Checkout</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="px-3.5 py-2.5 bg-red-800 text-white font-mono text-xs uppercase font-bold border border-red-500">
                  {isLastOrderExpired ? 'Cutoff Reached' : 'Orders Paused'}
                </div>
              )}
            </div>
    
          </div>
    
        </div>
    
      )}

      {/* Item Customizer Modal */}
      <ItemDetailModal
        item={selectedItemForModal}
        isOpen={!!selectedItemForModal}
        onClose={() => setSelectedItemForModal(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart Drawer Panel */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onProceedToDining={handleProceedToDining}
        subtotal={cartSubtotal}
        discount={cartDiscount}
        tax={cartTax}
        total={cartTotal}
        maxPrepTimeMinutes={maxCartPrepTime}
      />

      {/* Mandatory Dining Option Modal (Dine-in Table vs Takeaway) */}
      <DiningOptionModal
        isOpen={isDiningModalOpen}
        onClose={() => setIsDiningModalOpen(false)}
        cartItems={cartItems}
        totalAmount={cartTotal}
        maxPrepTimeMinutes={maxCartPrepTime}
        initialTableNumber={currentTable}
        onConfirmDiningDetails={handleConfirmDiningDetails}
      />

      {/* Final Order Confirmation Modal with Security Code and Cash Policy */}
      {pendingDiningDetails && (
        <OrderConfirmationModal
          isOpen={isConfirmationModalOpen}
          onBackToDining={() => {
            setIsConfirmationModalOpen(false);
            setIsDiningModalOpen(true);
          }}
          onClose={() => setIsConfirmationModalOpen(false)}
          cartItems={cartItems}
          subtotal={cartSubtotal}
          tax={cartTax}
          total={cartTotal}
          diningDetails={pendingDiningDetails}
          maxPrepTimeMinutes={maxCartPrepTime}
          onPlaceOrder={handlePlaceOrder}
        />
      )}
      
      {/* Customer Login Modal */}
      <CustomerLoginModal
        isOpen={!customerProfile && activeView !== 'staff' && activeView !== 'qr_station'}
        onLogin={(profile) => {
          setCustomerProfile(profile);
          saveCustomerProfile(profile);
        }}
      />
      
      {/* Staff Login Modal */}
      <StaffLoginModal
        isOpen={isStaffLoginModalOpen}
        onClose={() => setIsStaffLoginModalOpen(false)}
        onLoginSuccess={() => {
          setIsStaffLoginModalOpen(false);
          setActiveView('staff');
        }}
        onUpdateCafeProfile={handleUpdateCafeProfile}
      />

      {/* Developer Multi-Cafe Hub & Registry Switcher */}
      {isMultiCafeHubOpen && (
        <MultiCafeHubModal
          isOpen={isMultiCafeHubOpen}
          onClose={() => setIsMultiCafeHubOpen(false)}
          activeCafeProfile={cafeProfile}
          activeMenuItems={menuItems}
          onSwitchCafe={(switchedCafeId, newProfile, newItems) => {
            setCafeProfile(newProfile);
            saveStoredCafeProfile(newProfile);
            setMenuItems(newItems);
            saveStoredMenuItems(newItems);
            setIsMultiCafeHubOpen(false);
          }}
        />
      )}

      {/* New Cafe Owner Onboarding Wizard Modal */}
      {isOnboardingModalOpen && (
        <OwnerOnboardingModal
          isOpen={isOnboardingModalOpen}
          initialCafeId={onboardingCafeId}
          initialTemplateId={onboardingTemplateId}
          initialCafeName={onboardingCafeName}
          onClose={() => setIsOnboardingModalOpen(false)}
          onCompleteOnboarding={(createdProfile, createdMenuItems) => {
            setCafeProfile(createdProfile);
            saveStoredCafeProfile(createdProfile);
            setMenuItems(createdMenuItems);
            saveStoredMenuItems(createdMenuItems);
            setIsOnboardingModalOpen(false);
            // Switch to their brand new menu view or staff terminal
            setActiveView('menu');
          }}
        />
      )}
    </div>
    </CafeProvider>
  );
}
