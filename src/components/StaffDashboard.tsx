import React, { useState, useEffect } from 'react';
import { Order, MenuItem, OrderStatus, CafeProfile } from '../types';
import { 
  Banknote, 
  ChefHat, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Utensils, 
  ShoppingBag, 
  Search, 
  Sparkles, 
  Sliders, 
  Check, 
  X, 
  ShieldCheck, 
  RefreshCw,
  TrendingUp,
  DollarSign,
  Settings,
  Plus,
  Trash2,
  Lock,
  Layers,
  Power,
  Ban,
  Radio,
  PauseCircle,
  PlayCircle,
  Hourglass,
  Timer,
  Bell,
  Sparkle,
  Camera,
  Image as ImageIcon,
  Download,
  Upload,
  FileJson,
  Copy,
  ExternalLink,
  HelpCircle,
  FileText,
  Smartphone,
  Globe,
  UserPlus
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { compressImage } from '../utils/image';
import { MenuItemOptionEditorModal } from './MenuItemOptionEditorModal';
import { InviteCafeSection } from './InviteCafeSection';

interface StaffDashboardProps {
  orders: Order[];
  menuItems: MenuItem[];
  cafeProfile: CafeProfile;
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
  onToggleItemAvailability: (itemId: string) => void;
  onUpdateItemPrepTime: (itemId: string, newTime: number) => void;
  onUpdateItemPrice: (itemId: string, newPrice: number) => void;
  onUpdateMenuItem: (itemId: string, updates: Partial<MenuItem>) => void;
  onAddMenuItem?: (newItem: MenuItem) => void;
  onBatchAddMenuItems?: (newItems: MenuItem[]) => void;
  onDeleteMenuItem?: (itemId: string) => void;
  onBatchReplaceMenuItems?: (newItems: MenuItem[]) => void;
  onUpdateCafeProfile: (profile: CafeProfile) => void;
  onOpenMultiCafeHub?: () => void;
  onLaunchOnboardingDirectly?: (cafeId: string, templateId: string, initialName?: string) => void;
  onClose: () => void;
}

const CANCEL_REASONS = [
  'Customer Changed Mind',
  'Item Sold Out',
  'Unpaid Cash / Left Counter',
  'Duplicate Order Ticket',
  'Kitchen Rush Pause',
];

const CAFE_TEMPLATES = [
  {
    name: 'Specialty Espresso & Pour-Over Lab',
    tagline: 'Single Origin Beans, Nitro Cold Brew & Precision Extraction',
    currencySymbol: '$',
    currencyCode: 'USD',
    taxRate: 0.08,
    cashPolicyNotice: 'Cash payment confirmed with 6-digit verification PIN at pickup counter.',
    topBannerMessage: 'DIRECT TRADE BEANS • LIVE ROASTING • CASH-AT-COUNTER PAYMENT',
    menuItems: [
      {
        id: 'dish-roast-1',
        name: 'Single Origin Ethiopian Pour-Over',
        category: 'Coffee & Drinks',
        description: 'Floral jasmine notes with bright bergamot and candied peach finish.',
        price: 5.50,
        prepTimeMinutes: 4,
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isSpecial: true,
        optionGroups: [
          {
            id: 'grp-pour-temp',
            name: 'Serving Style',
            required: true,
            options: [{ name: 'Hot Pour-Over (V60)', price: 0 }, { name: 'Japanese Flash-Chilled Iced', price: 0.50 }]
          },
          {
            id: 'grp-pour-beans',
            name: 'Bean Selection',
            required: true,
            options: [{ name: 'Yirgacheffe Washed', price: 0 }, { name: 'Sidama Natural Anaerobic', price: 1.00 }]
          }
        ]
      },
      {
        id: 'dish-roast-2',
        name: 'Oat Flat White with Cinnamon Dust',
        category: 'Coffee & Drinks',
        description: 'Velvety microfoam over a double ristretto shot with organic oat milk.',
        price: 4.75,
        prepTimeMinutes: 3,
        imageUrl: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isPopular: true,
        optionGroups: [
          {
            id: 'grp-milk-opt',
            name: 'Milk Preference',
            required: true,
            options: [{ name: 'Minor Figures Oat Milk', price: 0 }, { name: 'Almond Milk', price: 0.50 }, { name: 'Whole Dairy Milk', price: 0 }]
          },
          {
            id: 'grp-shot-opt',
            name: 'Extra Shots',
            required: false,
            options: [{ name: 'Extra Espresso Shot', price: 1.00 }, { name: 'Vanilla Bean Syrup', price: 0.75 }]
          }
        ]
      },
      {
        id: 'dish-roast-3',
        name: 'Smoked Salmon Sourdough Toast',
        category: 'All-Day Brunch',
        description: 'House-cured Atlantic salmon, herbed cream cheese, caper berries & dill on toasted sourdough.',
        price: 12.50,
        prepTimeMinutes: 8,
        imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        optionGroups: [
          {
            id: 'grp-egg-opt',
            name: 'Add Organic Egg',
            required: false,
            options: [{ name: 'Poached Egg', price: 1.50 }, { name: 'Sunny Side Up', price: 1.50 }]
          }
        ]
      }
    ]
  },
  {
    name: 'Artisan Sourdough Bakery & Brunch',
    tagline: 'Freshly Baked Pastries, Viennoiserie & Farm-to-Table Plates',
    currencySymbol: '€',
    currencyCode: 'EUR',
    taxRate: 0.10,
    cashPolicyNotice: 'Pay cash to cashier upon ticket confirmation at our pickup window.',
    topBannerMessage: 'WILD YEAST SOURDOUGH • FRENCH BUTTER CROISSANTS • COUNTER SERVICE',
    menuItems: [
      {
        id: 'dish-bakery-1',
        name: 'Almond Crème Croissant',
        category: 'Bakery & Pastries',
        description: 'Twice-baked butter croissant filled with frangipane almond cream and toasted flakes.',
        price: 4.20,
        prepTimeMinutes: 2,
        imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isPopular: true,
      },
      {
        id: 'dish-bakery-2',
        name: 'Avocado Tartine with Feta & Zaatar',
        category: 'All-Day Brunch',
        description: 'Crushed Hass avocados, Greek sheep feta, pickled radishes, and toasted sesame zaatar.',
        price: 9.80,
        prepTimeMinutes: 6,
        imageUrl: 'https://images.unsplash.com/photo-1588137378633-dea1336ce1e2?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
      },
      {
        id: 'dish-bakery-3',
        name: 'Café au Lait with Roasted Chicory',
        category: 'Coffee & Drinks',
        description: 'Dark French roast brewed with chicory and steamed whole milk in a ceramic bowl.',
        price: 3.80,
        prepTimeMinutes: 3,
        imageUrl: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
      }
    ]
  },
  {
    name: 'Zen Matcha & Artisan Tea Sanctuary',
    tagline: 'Ceremonial Grade Uji Matcha, Herbal Infusions & Mochi Sweets',
    currencySymbol: '¥',
    currencyCode: 'JPY',
    taxRate: 0.10,
    cashPolicyNotice: 'Please present your 6-digit verification PIN at the counter for cash settlement.',
    topBannerMessage: 'CEREMONIAL GRADE MATCHA • HAND-WHISKED TEAS • TABLE QR ORDERING',
    menuItems: [
      {
        id: 'dish-tea-1',
        name: 'Ceremonial Uji Matcha Latte',
        category: 'Artisan Teas',
        description: 'Stone-ground first harvest ceremonial matcha hand-whisked with creamy oat milk.',
        price: 650,
        prepTimeMinutes: 4,
        imageUrl: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
        isSpecial: true,
        optionGroups: [
          {
            id: 'grp-sweet-opt',
            name: 'Sweetness Level',
            required: true,
            options: [{ name: 'Unsweetened (Zero Sugar)', price: 0 }, { name: 'Light Honey (25%)', price: 0 }, { name: 'Classic (50%)', price: 0 }]
          },
          {
            id: 'grp-tea-temp',
            name: 'Temperature',
            required: true,
            options: [{ name: 'Iced with Cold Foam', price: 50 }, { name: 'Warm Whisked', price: 0 }]
          }
        ]
      },
      {
        id: 'dish-tea-2',
        name: 'Toasted Hojicha Cloud Tea',
        category: 'Artisan Teas',
        description: 'Slow-roasted green tea with earthy nutty notes and a silky cream top.',
        price: 580,
        prepTimeMinutes: 3,
        imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600',
        isAvailable: true,
      }
    ]
  }
];

export const StaffDashboard: React.FC<StaffDashboardProps> = ({
  orders,
  menuItems,
  cafeProfile,
  onUpdateOrderStatus,
  onToggleItemAvailability,
  onUpdateItemPrepTime,
  onUpdateItemPrice,
  onUpdateMenuItem,
  onAddMenuItem,
  onBatchAddMenuItems,
  onDeleteMenuItem,
  onBatchReplaceMenuItems,
  onUpdateCafeProfile,
  onOpenMultiCafeHub,
  onLaunchOnboardingDirectly,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'cashier' | 'kitchen' | 'menu' | 'summary' | 'settings' | 'invite'>('cashier');
  const [pinInput, setPinInput] = useState<{ [orderId: string]: string }>({});
  const [pinError, setPinError] = useState<{ [orderId: string]: string }>({});
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancelReasonMap, setCancelReasonMap] = useState<{ [orderId: string]: string }>({});
  const [searchTerm, setSearchTerm] = useState('');
  
  // Customization modal state
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [isCustomizingModalOpen, setIsCustomizingModalOpen] = useState(false);

  // Settings Form State
  const [editingProfile, setEditingProfile] = useState<CafeProfile>(cafeProfile);
  const [saveStatus, setSaveStatus] = useState<string>('');

  const isStoreOnline = cafeProfile.isOnline !== false;
  const isLastOrderActive = cafeProfile.lastOrderActive && cafeProfile.lastOrderDeadlineTimestamp && cafeProfile.lastOrderDeadlineTimestamp > Date.now();

  // Real-time ticking for Last Order Timer remaining seconds
  const [lastOrderSecondsLeft, setLastOrderSecondsLeft] = useState<number>(() => {
    if (!cafeProfile.lastOrderActive || !cafeProfile.lastOrderDeadlineTimestamp) return 0;
    return Math.max(0, Math.floor((cafeProfile.lastOrderDeadlineTimestamp - Date.now()) / 1000));
  });

  useEffect(() => {
    if (!cafeProfile.lastOrderActive || !cafeProfile.lastOrderDeadlineTimestamp) {
      setLastOrderSecondsLeft(0);
      return;
    }
    const calculateSeconds = () => {
      const diff = Math.max(0, Math.floor((cafeProfile.lastOrderDeadlineTimestamp! - Date.now()) / 1000));
      setLastOrderSecondsLeft(diff);
    };
    calculateSeconds();
    const interval = setInterval(calculateSeconds, 1000);
    return () => clearInterval(interval);
  }, [cafeProfile.lastOrderActive, cafeProfile.lastOrderDeadlineTimestamp]);

  const handleToggleOnlineStatus = () => {
    sounds.playClick();
    const newStatus = !isStoreOnline;
    const updated = {
      ...cafeProfile,
      isOnline: newStatus,
    };
    setEditingProfile(updated);
    onUpdateCafeProfile(updated);
  };

  // Start or configure Last Order countdown timer
  const handleStartLastOrderTimer = (minutes: number = 60, customMessage?: string) => {
    sounds.playClick();
    const deadline = Date.now() + minutes * 60 * 1000;
    const updated: CafeProfile = {
      ...cafeProfile,
      lastOrderActive: true,
      lastOrderMinutes: minutes,
      lastOrderDeadlineTimestamp: deadline,
      lastOrderCustomMessage: customMessage || cafeProfile.lastOrderCustomMessage || 'Kitchen Last Call: Please place your final orders before the closing cutoff time!',
    };
    setEditingProfile(updated);
    onUpdateCafeProfile(updated);
  };

  // Extend active timer by X minutes
  const handleExtendLastOrderTimer = (additionalMinutes: number = 15) => {
    sounds.playClick();
    const currentDeadline = cafeProfile.lastOrderDeadlineTimestamp && cafeProfile.lastOrderDeadlineTimestamp > Date.now()
      ? cafeProfile.lastOrderDeadlineTimestamp
      : Date.now();
    const newDeadline = currentDeadline + additionalMinutes * 60 * 1000;
    const remainingMins = Math.round((newDeadline - Date.now()) / (60 * 1000));
    const updated: CafeProfile = {
      ...cafeProfile,
      lastOrderActive: true,
      lastOrderMinutes: remainingMins,
      lastOrderDeadlineTimestamp: newDeadline,
    };
    setEditingProfile(updated);
    onUpdateCafeProfile(updated);
  };

  // Deactivate or reset Last Order timer
  const handleStopLastOrderTimer = () => {
    sounds.playClick();
    const updated: CafeProfile = {
      ...cafeProfile,
      lastOrderActive: false,
      lastOrderDeadlineTimestamp: null,
    };
    setEditingProfile(updated);
    onUpdateCafeProfile(updated);
  };

  // Filtering orders
  const pendingCashOrders = orders.filter((o) => o.status === 'pending_cash');
  const activeKitchenOrders = orders.filter((o) => o.status === 'cash_received' || o.status === 'preparing');
  const readyOrders = orders.filter((o) => o.status === 'ready');

  // Handle Cash Payment Collection
  const handleVerifyCash = (order: Order, skipPinCheck: boolean = false) => {
    const input = pinInput[order.id]?.trim();
    if (!skipPinCheck && input && input !== order.verificationPin) {
      sounds.playClick();
      setPinError((prev) => ({ ...prev, [order.id]: `Incorrect PIN. Customer PIN is ${order.verificationPin}` }));
      setTimeout(() => {
        setPinError((prev) => {
          const copy = { ...prev };
          delete copy[order.id];
          return copy;
        });
      }, 4000);
      return;
    }

    sounds.playCashReceived();
    onUpdateOrderStatus(order.id, 'cash_received');
    setPinInput((prev) => ({ ...prev, [order.id]: '' }));
    setPinError((prev) => {
      const copy = { ...prev };
      delete copy[order.id];
      return copy;
    });
  };

  const handleQuickFillPin = (order: Order) => {
    sounds.playClick();
    setPinInput((prev) => ({ ...prev, [order.id]: order.verificationPin }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, itemId: string) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressed = await compressImage(file, 600, 600, 0.75);
        onUpdateMenuItem(itemId, { imageUrl: compressed });
      } catch {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            onUpdateMenuItem(itemId, { imageUrl: reader.result });
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleQuickAdvance = (orderId: string, nextStatus: OrderStatus) => {
    sounds.playClick();
    onUpdateOrderStatus(orderId, nextStatus);
  };

  const handleCancelOrder = (orderId: string) => {
    sounds.playClick();
    onUpdateOrderStatus(orderId, 'cancelled');
    setConfirmCancelId(null);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playCashReceived();
    onUpdateCafeProfile(editingProfile);
    setSaveStatus('Settings Saved & Synced to Cloud for All Mobile Devices!');
    setTimeout(() => setSaveStatus(''), 4000);
  };

  const [isGeneratingMenu, setIsGeneratingMenu] = useState(false);
  const [isDevGuideOpen, setIsDevGuideOpen] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const normalizeScannedCategory = (cat: string): MenuItem['category'] => {
    const lower = (cat || '').toLowerCase();
    if (lower.includes('tea') || lower.includes('chai') || lower.includes('matcha') || lower.includes('boba')) {
      return 'Artisan Teas';
    }
    if (lower.includes('bake') || lower.includes('pastry') || lower.includes('croissant') || lower.includes('cake') || lower.includes('cookie') || lower.includes('muffin') || lower.includes('dessert') || lower.includes('sweet')) {
      return 'Bakery & Pastries';
    }
    if (lower.includes('brunch') || lower.includes('egg') || lower.includes('toast') || lower.includes('pancake') || lower.includes('waffle') || lower.includes('breakfast') || lower.includes('omelet')) {
      return 'All-Day Brunch';
    }
    if (lower.includes('sandwich') || lower.includes('bowl') || lower.includes('salad') || lower.includes('burger') || lower.includes('wrap') || lower.includes('panini') || lower.includes('lunch') || lower.includes('dinner') || lower.includes('savory')) {
      return 'Sandwiches & Bowls';
    }
    return 'Coffee & Drinks';
  };

  const handleExportCafeConfig = () => {
    try {
      const exportData = {
        version: '2.0',
        exportedAt: new Date().toISOString(),
        cafeProfile,
        menuItems,
      };
      const jsonStr = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cafe-setup-${(cafeProfile.name || 'cafe').toLowerCase().replace(/[^a-z0-9]/g, '-')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      sounds.playCashReceived();
      alert('Cafe profile & full menu structure exported successfully as JSON!');
    } catch (e: any) {
      alert('Export failed: ' + e.message);
    }
  };

  const handleImportCafeConfigFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const parsed = JSON.parse(text);
        if (!parsed.cafeProfile && !parsed.menuItems && !Array.isArray(parsed)) {
          throw new Error('Invalid JSON format. Expected cafeProfile and menuItems.');
        }

        if (parsed.cafeProfile) {
          const mergedProfile = { ...cafeProfile, ...parsed.cafeProfile };
          onUpdateCafeProfile(mergedProfile);
          setEditingProfile(mergedProfile);
        }

        const itemsToLoad = Array.isArray(parsed) ? parsed : parsed.menuItems;
        if (itemsToLoad && Array.isArray(itemsToLoad)) {
          if (onBatchReplaceMenuItems) {
            onBatchReplaceMenuItems(itemsToLoad);
          } else if (onAddMenuItem) {
            itemsToLoad.forEach((item: MenuItem) => onAddMenuItem(item));
          }
        }

        sounds.playCashReceived();
        alert('Cafe profile and menu items imported successfully!');
      } catch (err: any) {
        alert('Failed to import JSON: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  const handleApplyPresetTemplate = (preset: any) => {
    if (!window.confirm(`Are you sure you want to load the "${preset.name}" preset? This will configure store details and load preset dishes.`)) {
      return;
    }

    const updatedProfile: CafeProfile = {
      ...cafeProfile,
      name: preset.name,
      tagline: preset.tagline,
      currencySymbol: preset.currencySymbol,
      currencyCode: preset.currencyCode,
      taxRate: preset.taxRate,
      topBannerMessage: preset.topBannerMessage,
      cashPolicyNotice: preset.cashPolicyNotice,
    };

    onUpdateCafeProfile(updatedProfile);
    setEditingProfile(updatedProfile);

    if (preset.menuItems && onBatchReplaceMenuItems) {
      onBatchReplaceMenuItems(preset.menuItems);
    } else if (preset.menuItems && onAddMenuItem) {
      preset.menuItems.forEach((it: MenuItem) => onAddMenuItem(it));
    }

    sounds.playCashReceived();
    alert(`Loaded "${preset.name}" preset successfully!`);
  };

  const handleGenerateMenuFromImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsGeneratingMenu(true);
      
      // Compress large photos to optimal 1200px width/height for fast AI Vision OCR
      let imageBase64 = '';
      let mimeType = 'image/jpeg';

      try {
        const compressed = await compressImage(file, 1200, 1200, 0.85);
        const parts = compressed.split(',');
        mimeType = parts[0].split(';')[0].split(':')[1] || 'image/jpeg';
        imageBase64 = parts[1];
      } catch {
        // Fallback to direct FileReader
        const readerResult = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const parts = readerResult.split(',');
        mimeType = parts[0].split(';')[0].split(':')[1] || file.type || 'image/jpeg';
        imageBase64 = parts[1];
      }

      if (!imageBase64) {
        alert('Failed to process the menu image. Please try another photo.');
        setIsGeneratingMenu(false);
        return;
      }

      const response = await fetch('/api/generate-menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, mimeType })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to generate menu');
      }

      const data = await response.json();
      if (data.items && Array.isArray(data.items) && data.items.length > 0) {
        const newDishes: MenuItem[] = data.items.map((item: any, index: number) => ({
          id: 'dish-' + Date.now() + '-' + index + '-' + Math.random().toString(36).substr(2, 6),
          name: item.name || 'New Dish',
          description: item.description || '',
          price: typeof item.price === 'number' ? item.price : parseFloat(item.price) || 0,
          prepTimeMinutes: 5,
          category: normalizeScannedCategory(item.category),
          imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=600',
          isAvailable: true,
          optionGroups: [],
        }));

        if (onBatchAddMenuItems) {
          onBatchAddMenuItems(newDishes);
        } else if (onAddMenuItem) {
          newDishes.forEach((d) => onAddMenuItem(d));
        }

        sounds.playCashReceived();
        alert(`Successfully extracted and imported all ${newDishes.length} dishes from physical menu!`);
      } else {
        alert('No menu items could be detected in this photo. Please try a clearer or closer shot.');
      }
    } catch (apiErr: any) {
      alert('AI Menu Generation error: ' + (apiErr.message || 'Server is busy, please retry in a moment.'));
    } finally {
      setIsGeneratingMenu(false);
      e.target.value = '';
    }
  };

  const handleCreateNewDish = () => {
    const newBlankItem: MenuItem = {
      id: 'dish-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      name: 'New Custom Dish',
      description: 'Prepared fresh to order.',
      price: 8.50,
      prepTimeMinutes: 5,
      category: 'Coffee & Drinks',
      imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=600',
      isAvailable: true,
      optionGroups: [
        {
          id: 'grp-options-' + Date.now(),
          name: 'Custom Options',
          required: false,
          options: [
            { name: 'Regular', price: 0 },
            { name: 'Large', price: 1.50 },
          ],
        },
      ],
    };
    if (onAddMenuItem) {
      onAddMenuItem(newBlankItem);
    }
    setCustomizingItem(newBlankItem);
    setIsCustomizingModalOpen(true);
  };

  // Analytics & Summary calculations
  const totalCashCollected = orders
    .filter((o) => o.status !== 'pending_cash' && o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const dineInCount = orders.filter((o) => o.diningDetails.diningOption === 'dine_in').length;
  const takeawayCount = orders.filter((o) => o.diningDetails.diningOption === 'takeaway').length;

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#1D1D1B] flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="bg-[#1D1D1B] text-[#FAF9F6] px-4 sm:px-6 py-3.5 border-b-2 border-[#1D1D1B] sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#FFD54F] text-[#1D1D1B] flex items-center justify-center font-black">
            <ChefHat className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#FFD54F] font-bold">Terminal POS & Kitchen</span>
              <span className={`w-2 h-2 rounded-full ${isStoreOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
            </div>
            <h1 className="text-base font-black uppercase tracking-wider">{cafeProfile.name} Control Station</h1>
          </div>
        </div>

        {/* Quick Actions & Store Status */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Quick Last Order Call Controls in Top Navbar */}
          {isLastOrderActive ? (
            <div className="flex items-center gap-1.5 bg-[#FFD54F] text-[#1D1D1B] border-2 border-[#1D1D1B] px-2.5 py-1 text-xs font-mono font-black uppercase shadow-xs">
              <Hourglass className="w-3.5 h-3.5 animate-spin" />
              <span>
                Last Call: {Math.floor(lastOrderSecondsLeft / 3600) > 0 ? `${Math.floor(lastOrderSecondsLeft / 3600)}h ` : ''}
                {String(Math.floor((lastOrderSecondsLeft % 3600) / 60)).padStart(2, '0')}:
                {String(lastOrderSecondsLeft % 60).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => handleExtendLastOrderTimer(15)}
                title="Add 15 minutes to last order countdown"
                className="ml-1 px-1.5 py-0.5 bg-[#1D1D1B] hover:bg-[#333330] text-white text-[10px] font-bold"
              >
                +15m
              </button>
              <button
                type="button"
                onClick={handleStopLastOrderTimer}
                title="Deactivate Last Order Call"
                className="px-1.5 py-0.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold"
              >
                End
              </button>
            </div>
          ) : (
            <button
              type="button"
              id="start-last-call-btn"
              onClick={() => handleStartLastOrderTimer(60)}
              title="Activate Kitchen Last Order Countdown for Customers"
              className="px-3 py-1.5 bg-[#FFD54F] hover:bg-[#ffe082] text-[#1D1D1B] text-xs font-mono font-black uppercase flex items-center gap-1.5 border-2 border-[#1D1D1B] shadow-xs active:scale-95 transition-all"
            >
              <Hourglass className="w-3.5 h-3.5" />
              <span>Start Last Call (1h)</span>
            </button>
          )}

          {/* Multi-Cafe Switcher & Hub */}
          {onOpenMultiCafeHub && (
            <button
              type="button"
              id="staff-multi-cafe-hub-btn"
              onClick={onOpenMultiCafeHub}
              title="Open Multi-Cafe Management & Client Distribution Hub"
              className="px-3 py-1.5 bg-[#FFD54F] hover:bg-[#ffe082] text-[#1D1D1B] text-xs font-mono font-black uppercase flex items-center gap-1.5 border-2 border-[#1D1D1B] shadow-xs active:scale-95 transition-all"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Multi-Café Hub</span>
            </button>
          )}

          {/* Quick Store Online/Offline Toggle */}
          <button
            type="button"
            id="store-online-offline-toggle"
            onClick={handleToggleOnlineStatus}
            title={isStoreOnline ? 'Click to Pause Incoming Online Orders' : 'Click to Resume Online Orders'}
            className={`px-3 py-1.5 text-xs font-mono font-black uppercase flex items-center gap-2 border-2 transition-all cursor-pointer shadow-xs active:scale-95 ${
              isStoreOnline
                ? 'bg-emerald-700 hover:bg-emerald-800 text-white border-emerald-400'
                : 'bg-red-600 hover:bg-red-700 text-white border-red-300 animate-pulse'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isStoreOnline ? 'bg-emerald-200 animate-ping' : 'bg-white'}`} />
            <span>{isStoreOnline ? 'ONLINE: OPEN' : 'OFFLINE: PAUSED'}</span>
            <span className="text-[9px] bg-black/40 px-1.5 py-0.5 font-bold uppercase tracking-wider">
              {isStoreOnline ? 'Pause' : 'Open'}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 bg-[#333330] hover:bg-[#444440] text-xs font-mono font-bold uppercase transition-colors flex items-center gap-1.5 border border-[#444440]"
          >
            <X className="w-4 h-4" />
            <span>Exit</span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-[#E8E6E1] border-b-2 border-[#1D1D1B] px-6 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('cashier')}
          className={`py-3 px-4 text-xs font-mono font-black uppercase border-b-2 transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'cashier'
              ? 'border-[#1D1D1B] bg-[#F5F4F0] text-[#1D1D1B]'
              : 'border-transparent text-[#1D1D1B]/60 hover:text-[#1D1D1B]'
          }`}
        >
          <Banknote className="w-4 h-4" />
          <span>Pending Cash</span>
          {pendingCashOrders.length > 0 && (
            <span className="w-5 h-5 bg-[#1D1D1B] text-[#FFD54F] text-[10px] font-mono font-bold flex items-center justify-center">
              {pendingCashOrders.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('kitchen')}
          className={`py-3 px-4 text-xs font-mono font-black uppercase border-b-2 transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'kitchen'
              ? 'border-[#1D1D1B] bg-[#F5F4F0] text-[#1D1D1B]'
              : 'border-transparent text-[#1D1D1B]/60 hover:text-[#1D1D1B]'
          }`}
        >
          <ChefHat className="w-4 h-4" />
          <span>Kitchen Display (KDS)</span>
          {activeKitchenOrders.length > 0 && (
            <span className="w-5 h-5 bg-[#FFD54F] text-[#1D1D1B] text-[10px] font-mono font-bold flex items-center justify-center">
              {activeKitchenOrders.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          className={`py-3 px-4 text-xs font-mono font-black uppercase border-b-2 transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'menu'
              ? 'border-[#1D1D1B] bg-[#F5F4F0] text-[#1D1D1B]'
              : 'border-transparent text-[#1D1D1B]/60 hover:text-[#1D1D1B]'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Menu & Customizations</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('summary')}
          className={`py-3 px-4 text-xs font-mono font-black uppercase border-b-2 transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'summary'
              ? 'border-[#1D1D1B] bg-[#F5F4F0] text-[#1D1D1B]'
              : 'border-transparent text-[#1D1D1B]/60 hover:text-[#1D1D1B]'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Analytics & Sales</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`py-3 px-4 text-xs font-mono font-black uppercase border-b-2 transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'settings'
              ? 'border-[#1D1D1B] bg-[#F5F4F0] text-[#1D1D1B]'
              : 'border-transparent text-[#1D1D1B]/60 hover:text-[#1D1D1B]'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Store Settings</span>
        </button>

        <button
          type="button"
          id="staff-tab-invite-cafe"
          onClick={() => setActiveTab('invite')}
          className={`py-3 px-4 text-xs font-mono font-black uppercase border-b-2 transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'invite'
              ? 'border-[#1D1D1B] bg-[#F5F4F0] text-[#1D1D1B]'
              : 'border-transparent text-purple-900 hover:text-purple-950 font-black'
          }`}
        >
          <UserPlus className="w-4 h-4 text-purple-700" />
          <span>Invite New Cafe</span>
          <span className="text-[9px] bg-[#FFD54F] text-[#1D1D1B] font-black px-1.5 py-0.5 border border-[#1D1D1B]">
            NEW
          </span>
        </button>
      </div>

      {/* Body Area */}
      <div className="flex-1 p-6 max-w-7xl w-full mx-auto">
        {/* TAB 1: PENDING CASH COLLECTION */}
        {activeTab === 'cashier' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-mono font-black uppercase text-[#1D1D1B] flex items-center gap-2">
                  <Banknote className="w-5 h-5 text-[#1D1D1B]" />
                  Awaiting Cash Payment at Counter
                </h2>
                <p className="text-xs font-mono text-[#1D1D1B]/70">
                  Customers present their 6-digit Cash Verification PIN when handing cash to cashier.
                </p>
              </div>
              <span className="text-xs font-mono font-black bg-[#1D1D1B] text-[#FFD54F] px-3 py-1.5 self-start sm:self-auto">
                {pendingCashOrders.length} ORDERS PENDING CASH
              </span>
            </div>

            {pendingCashOrders.length === 0 ? (
              <div className="p-12 bg-[#FDFCFB] border-2 border-dashed border-[#1D1D1B]/30 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h3 className="font-mono font-black text-sm uppercase text-[#1D1D1B]">No Pending Cash Collections</h3>
                <p className="text-xs font-mono text-[#1D1D1B]/60">
                  All placed orders have been verified or no active orders in queue.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingCashOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#FDFCFB] border-2 border-[#1D1D1B] shadow-sm flex flex-col justify-between"
                  >
                    <div className="p-4 border-b-2 border-[#1D1D1B] bg-[#FFD54F]/20 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-mono uppercase font-bold text-[#1D1D1B]/70">Order</span>
                        <h3 className="text-lg font-mono font-black text-[#1D1D1B]">{order.orderNumber}</h3>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-mono uppercase font-bold text-[#1D1D1B]/70">Type</span>
                        <div className="flex items-center gap-1 font-mono text-xs font-black uppercase text-[#1D1D1B]">
                          {order.diningDetails.diningOption === 'dine_in' ? (
                            <>
                              <Utensils className="w-3.5 h-3.5" />
                              <span>Table #{order.diningDetails.tableNumber}</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Takeaway</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-3 font-mono">
                      <div className="space-y-1 divide-y divide-[#1D1D1B]/10">
                        {order.items.map((it) => (
                          <div key={it.id} className="pt-1.5 first:pt-0 flex items-start justify-between text-xs">
                            <div>
                              <span className="font-black text-[#1D1D1B]">{it.quantity}x </span>
                              <span className="font-bold text-[#1D1D1B]">{it.menuItem.name}</span>
                              {it.selectedOptions.length > 0 && (
                                <p className="text-[10px] text-[#1D1D1B]/70">
                                  {it.selectedOptions.map((o) => o.name).join(', ')}
                                </p>
                              )}
                            </div>
                            <span className="font-bold text-[#1D1D1B]">{cafeProfile.currencySymbol}{it.totalPrice.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t-2 border-[#1D1D1B] space-y-1 text-xs">
                        <div className="flex justify-between font-bold">
                          <span>Total to Collect:</span>
                          <span className="text-base font-black text-[#1D1D1B]">{cafeProfile.currencySymbol}{order.total.toFixed(2)}</span>
                        </div>
                        {order.diningDetails.needChange && order.diningDetails.changeAmount && (
                          <div className="p-2 bg-[#FFD54F]/30 border border-[#1D1D1B] text-[11px] flex justify-between font-bold">
                            <span>Tendered ${order.diningDetails.cashTendered}:</span>
                            <span className="text-red-700">Give {cafeProfile.currencySymbol}{order.diningDetails.changeAmount.toFixed(2)} Change</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-4 bg-[#F5F4F0] border-t-2 border-[#1D1D1B] space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-bold text-[#1D1D1B]">Customer PIN:</span>
                        <button
                          type="button"
                          onClick={() => handleQuickFillPin(order)}
                          title="Click to auto-fill PIN into input"
                          className="px-2.5 py-1 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-mono font-black text-xs tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer border border-[#1D1D1B]"
                        >
                          <span>{order.verificationPin}</span>
                          <span className="text-[9px] text-[#FAF9F6]/70 uppercase font-normal">(Auto-fill)</span>
                        </button>
                      </div>

                      {pinError[order.id] && (
                        <div className="p-2 bg-red-100 border border-red-400 text-red-800 text-[11px] font-mono font-bold">
                          {pinError[order.id]}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={pinInput[order.id] || ''}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '');
                            setPinInput({ ...pinInput, [order.id]: val });
                            if (pinError[order.id]) {
                              setPinError((prev) => {
                                const copy = { ...prev };
                                delete copy[order.id];
                                return copy;
                              });
                            }
                          }}
                          placeholder="6-digit PIN"
                          className="w-32 px-3 py-2 text-center text-xs font-mono font-black bg-[#FDFCFB] border-2 border-[#1D1D1B] focus:outline-none placeholder:text-gray-400 tracking-wider"
                        />
                        <button
                          type="button"
                          onClick={() => handleVerifyCash(order)}
                          className="flex-1 py-2 px-3 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-mono text-xs font-black uppercase border-2 border-[#1D1D1B] transition-all flex items-center justify-center gap-1"
                        >
                          <Check className="w-4 h-4" />
                          <span>Cash Received</span>
                        </button>
                      </div>

                      {confirmCancelId === order.id ? (
                        <div className="p-3.5 bg-red-50/95 border-2 border-red-600 space-y-2.5 animate-in fade-in-50">
                          <div className="flex items-center gap-1.5 text-red-800">
                            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                            <p className="text-xs font-mono font-black uppercase">
                              Cancel Order #{order.orderNumber}?
                            </p>
                          </div>
                          <p className="text-[11px] text-red-700 font-mono">
                            Ticket will be cancelled and removed from active cashier & kitchen queues.
                          </p>

                          {/* Reason Selector Chips */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono font-bold uppercase text-red-900 block">
                              Reason (Optional):
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {CANCEL_REASONS.map((reason) => {
                                const isSelected = cancelReasonMap[order.id] === reason;
                                return (
                                  <button
                                    key={reason}
                                    type="button"
                                    onClick={() => setCancelReasonMap((prev) => ({ ...prev, [order.id]: reason }))}
                                    className={`text-[10px] font-mono px-2 py-0.5 border transition-all ${
                                      isSelected
                                        ? 'bg-red-700 text-white border-red-800 font-black'
                                        : 'bg-white text-red-800 border-red-300 hover:bg-red-100 font-medium'
                                    }`}
                                  >
                                    {reason}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex gap-2 pt-1 border-t border-red-200">
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(order.id)}
                              className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white font-mono text-xs font-black uppercase flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Confirm Cancel</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-[#1D1D1B] font-mono text-xs font-bold uppercase transition-colors"
                            >
                              Keep Order
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setConfirmCancelId(order.id);
                          }}
                          className="w-full py-1.5 px-3 text-center text-xs font-mono font-bold text-red-600 hover:text-white hover:bg-red-600 border border-red-300 hover:border-red-600 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Cancel Order</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: KITCHEN DISPLAY SYSTEM (KDS) */}
        {activeTab === 'kitchen' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-mono font-black uppercase text-[#1D1D1B] flex items-center gap-2">
                  <ChefHat className="w-5 h-5 text-[#1D1D1B]" />
                  Live Kitchen Preparation Tickets
                </h2>
                <p className="text-xs font-mono text-[#1D1D1B]/70">
                  Kitchen order line for chef & baristas with live ticket timers.
                </p>
              </div>
            </div>

            {activeKitchenOrders.length === 0 ? (
              <div className="p-12 bg-[#FDFCFB] border-2 border-dashed border-[#1D1D1B]/30 text-center space-y-2">
                <ChefHat className="w-8 h-8 text-[#1D1D1B]/40 mx-auto" />
                <h3 className="font-mono font-black text-sm uppercase text-[#1D1D1B]">Kitchen Board Clear</h3>
                <p className="text-xs font-mono text-[#1D1D1B]/60">
                  No tickets currently in preparation.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeKitchenOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#FDFCFB] border-2 border-[#1D1D1B] shadow-sm flex flex-col justify-between"
                  >
                    <div className="p-4 bg-[#1D1D1B] text-[#FAF9F6] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#FFD54F] font-bold">Ticket #{order.orderNumber}</span>
                        <h3 className="text-base font-mono font-black">
                          {order.diningDetails.diningOption === 'dine_in'
                            ? `TABLE #${order.diningDetails.tableNumber}`
                            : `TAKEAWAY: ${order.diningDetails.customerName}`}
                        </h3>
                      </div>
                      <div className="text-right font-mono">
                        <span className="px-2 py-0.5 bg-[#FFD54F] text-[#1D1D1B] text-[10px] font-black uppercase">
                          {order.status === 'cash_received' ? 'QUEUED' : 'IN PREP'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-3 font-mono flex-1">
                      <div className="space-y-2">
                        {order.items.map((it) => (
                          <div key={it.id} className="p-2.5 bg-[#F5F4F0] border border-[#1D1D1B]/20 text-xs">
                            <div className="flex items-center justify-between font-black text-[#1D1D1B]">
                              <span>{it.quantity}x {it.menuItem.name}</span>
                              <span className="text-[10px] text-[#1D1D1B]/70">{it.menuItem.prepTimeMinutes}m</span>
                            </div>
                            {it.selectedOptions.length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-1">
                                {it.selectedOptions.map((opt, i) => (
                                  <span key={i} className="px-1.5 py-0.5 bg-[#1D1D1B] text-white text-[9px] font-bold uppercase">
                                    {opt.name}
                                  </span>
                                ))}
                              </div>
                            )}
                            {it.specialInstructions && (
                              <p className="mt-1 text-[10px] text-amber-900 bg-amber-100 p-1 border border-amber-300">
                                <strong>Note:</strong> {it.specialInstructions}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>

                      {order.diningDetails.notes && (
                        <div className="p-2 bg-yellow-50 border border-yellow-300 text-[11px] text-[#1D1D1B]">
                          <strong>Table Request:</strong> {order.diningDetails.notes}
                        </div>
                      )}
                    </div>

                    <div className="p-4 bg-[#F5F4F0] border-t-2 border-[#1D1D1B] flex flex-col gap-2">
                      <div className="flex gap-2">
                        {order.status === 'cash_received' ? (
                          <button
                            type="button"
                            onClick={() => handleQuickAdvance(order.id, 'preparing')}
                            className="flex-1 py-2.5 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-mono text-xs font-black uppercase border-2 border-[#1D1D1B] transition-all flex items-center justify-center gap-1.5"
                          >
                            <ChefHat className="w-4 h-4" />
                            <span>Start Prep</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickAdvance(order.id, 'ready')}
                            className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-black uppercase border-2 border-[#1D1D1B] transition-all flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Mark Ready for Pickup</span>
                          </button>
                        )}
                      </div>

                      {confirmCancelId === order.id ? (
                        <div className="p-3.5 bg-red-50/95 border-2 border-red-600 space-y-2.5 animate-in fade-in-50">
                          <div className="flex items-center gap-1.5 text-red-800">
                            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                            <p className="text-xs font-mono font-black uppercase">
                              Cancel Kitchen Ticket #{order.orderNumber}?
                            </p>
                          </div>
                          <p className="text-[11px] text-red-700 font-mono">
                            Ticket will be discarded from the kitchen display.
                          </p>

                          {/* Reason Selector Chips */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono font-bold uppercase text-red-900 block">
                              Reason (Optional):
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {CANCEL_REASONS.map((reason) => {
                                const isSelected = cancelReasonMap[order.id] === reason;
                                return (
                                  <button
                                    key={reason}
                                    type="button"
                                    onClick={() => setCancelReasonMap((prev) => ({ ...prev, [order.id]: reason }))}
                                    className={`text-[10px] font-mono px-2 py-0.5 border transition-all ${
                                      isSelected
                                        ? 'bg-red-700 text-white border-red-800 font-black'
                                        : 'bg-white text-red-800 border-red-300 hover:bg-red-100 font-medium'
                                    }`}
                                  >
                                    {reason}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex gap-2 pt-1 border-t border-red-200">
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(order.id)}
                              className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white font-mono text-xs font-black uppercase flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Confirm Cancel</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-[#1D1D1B] font-mono text-xs font-bold uppercase transition-colors"
                            >
                              Keep Ticket
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setConfirmCancelId(order.id);
                          }}
                          className="w-full py-1.5 px-3 text-center text-xs font-mono font-bold text-red-600 hover:text-white hover:bg-red-600 border border-red-300 hover:border-red-600 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Cancel Ticket</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MENU & CUSTOMIZATIONS MANAGER */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-mono font-black uppercase text-[#1D1D1B] flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-[#1D1D1B]" />
                  Menu Dishes & Full Customization Options
                </h2>
                <p className="text-xs font-mono text-[#1D1D1B]/70">
                  Add or edit dishes, prices, prep timers, 86 stock status, and configure custom options (Milk, Temperature, Toppings).
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                {/* AI Physical Menu Scanner: Upload from Gallery / Photos */}
                <label className="relative flex items-center justify-center cursor-pointer shrink-0">
                  <div className={`px-3 py-2 ${isGeneratingMenu ? 'bg-purple-800' : 'bg-purple-700 hover:bg-purple-800'} text-white text-xs font-mono font-black uppercase border-2 border-[#1D1D1B] flex items-center gap-1.5 transition-all shadow-xs`}>
                    {isGeneratingMenu ? <Hourglass className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5 text-purple-200" />}
                    <span>{isGeneratingMenu ? 'Scanning Menu...' : 'Scan via Gallery'}</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleGenerateMenuFromImage}
                    disabled={isGeneratingMenu}
                  />
                </label>

                {/* AI Physical Menu Scanner: Direct Camera Capture */}
                <label className="relative flex items-center justify-center cursor-pointer shrink-0">
                  <div className={`px-3 py-2 ${isGeneratingMenu ? 'bg-purple-800' : 'bg-purple-600 hover:bg-purple-700'} text-white text-xs font-mono font-black uppercase border-2 border-[#1D1D1B] flex items-center gap-1.5 transition-all shadow-xs`}>
                    {isGeneratingMenu ? <Hourglass className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                    <span>{isGeneratingMenu ? 'Scanning...' : 'Scan via Camera'}</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={handleGenerateMenuFromImage}
                    disabled={isGeneratingMenu}
                  />
                </label>

                <button
                  type="button"
                  onClick={handleCreateNewDish}
                  className="px-3.5 py-2 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] text-xs font-mono font-black uppercase border-2 border-[#1D1D1B] flex items-center gap-1.5 transition-all shadow-xs shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Dish</span>
                </button>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#1D1D1B]/60 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search dishes..."
                    className="pl-9 pr-4 py-1.5 bg-[#FDFCFB] border-2 border-[#1D1D1B] text-xs font-mono text-[#1D1D1B] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems
                .filter((item) => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((item) => {
                  const optionCount = item.optionGroups ? item.optionGroups.length : 0;
                  return (
                    <div
                      key={item.id}
                      className={`p-4 border-2 transition-all flex flex-col justify-between ${
                        item.isAvailable
                          ? 'bg-[#FDFCFB] border-[#1D1D1B]'
                          : 'bg-[#E8E6E1] border-[#1D1D1B]/40 opacity-70'
                      }`}
                    >
                      <div>
                        <div className="flex items-start gap-3">
                          <label className="relative cursor-pointer group shrink-0" title="Click to upload new photo from gallery or camera">
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-16 h-16 object-cover border-2 border-[#1D1D1B]"
                            />
                            <div className="absolute inset-0 bg-black/60 hidden group-hover:flex flex-col items-center justify-center border-2 border-[#1D1D1B] p-1">
                              <ImageIcon className="w-3.5 h-3.5 text-[#FFD54F] mb-0.5" />
                              <span className="text-[7.5px] text-white font-bold text-center leading-tight">CHANGE<br/>PHOTO</span>
                            </div>
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => handleImageUpload(e, item.id)} 
                            />
                          </label>

                          <div className="flex-1 space-y-1.5">
                            <div className="flex items-center justify-between gap-1">
                              <input
                                type="text"
                                value={item.name}
                                onChange={(e) => onUpdateMenuItem(item.id, { name: e.target.value })}
                                className="text-xs font-mono font-black uppercase text-[#1D1D1B] leading-tight bg-transparent border-b border-transparent hover:border-[#1D1D1B]/30 focus:border-[#1D1D1B] focus:outline-none w-full"
                              />
                              <div className="flex items-center gap-0.5 shrink-0">
                                <span className="text-xs font-mono font-black text-[#1D1D1B]">{cafeProfile.currencySymbol}</span>
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  value={item.price}
                                  onChange={(e) => onUpdateItemPrice(item.id, parseFloat(e.target.value) || 0)}
                                  className="w-14 px-1 py-0.5 bg-[#FDFCFB] border border-[#1D1D1B] text-xs font-mono font-black text-right focus:outline-none"
                                />
                              </div>
                            </div>

                            <p className="text-[10px] font-mono text-[#1D1D1B]/70 line-clamp-1">
                              {item.category} • {item.prepTimeMinutes}m prep
                            </p>

                            {/* Option groups badge */}
                            <div className="flex items-center gap-1 pt-1">
                              <span className="px-1.5 py-0.5 bg-[#E8E6E1] text-[#1D1D1B] text-[9px] font-mono font-bold uppercase border border-[#1D1D1B]/30">
                                {optionCount === 0 ? 'No Options' : `${optionCount} Option Set${optionCount > 1 ? 's' : ''}`}
                              </span>
                              {item.discountRate ? (
                                <span className="px-1.5 py-0.5 bg-[#FFD54F] text-[#1D1D1B] text-[9px] font-mono font-bold uppercase border border-[#1D1D1B]">
                                  {item.discountRate}% Off
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Controls at bottom of card */}
                      <div className="mt-3 pt-3 border-t-2 border-[#1D1D1B]/20 flex flex-col gap-2 font-mono">
                        {/* Customize Options Button */}
                        <button
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setCustomizingItem(item);
                            setIsCustomizingModalOpen(true);
                          }}
                          className="w-full py-1.5 bg-[#FFD54F] hover:bg-[#ffe082] text-[#1D1D1B] font-mono text-[11px] font-black uppercase border-2 border-[#1D1D1B] flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          <span>Customize Dish & Options</span>
                        </button>

                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onUpdateMenuItem(item.id, { isSpecial: !item.isSpecial })}
                            className={`flex-1 py-1 text-[10px] font-mono font-black uppercase border transition-colors ${
                              item.isSpecial
                                ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B]'
                                : 'bg-transparent text-[#1D1D1B]/60 border-[#1D1D1B]/30 hover:border-[#1D1D1B]'
                            }`}
                          >
                            {item.isSpecial ? '★ Special' : 'Standard'}
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleItemAvailability(item.id)}
                            className={`flex-1 py-1 text-[10px] font-mono font-black uppercase border transition-colors ${
                              item.isAvailable
                                ? 'bg-[#1D1D1B] text-white border-[#1D1D1B] hover:bg-[#333330]'
                                : 'bg-red-600 text-white border-red-700'
                            }`}
                          >
                            {item.isAvailable ? 'In Stock (86)' : 'Sold Out (86)'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* TAB 4: DAILY CASH SUMMARY */}
        {activeTab === 'summary' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <h2 className="text-lg font-mono font-black uppercase text-[#1D1D1B] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#1D1D1B]" />
              Store Analytics & Cash Summary
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#FDFCFB] p-5 border-2 border-[#1D1D1B] space-y-1 font-mono">
                <span className="text-xs text-[#1D1D1B]/70 font-bold uppercase">Total Cash Collected</span>
                <p className="text-3xl font-black text-[#1D1D1B]">{cafeProfile.currencySymbol}{totalCashCollected.toFixed(2)}</p>
                <p className="text-[10px] text-[#1D1D1B]/60 uppercase">Verified cash payments received</p>
              </div>

              <div className="bg-[#FDFCFB] p-5 border-2 border-[#1D1D1B] space-y-1 font-mono">
                <span className="text-xs text-[#1D1D1B]/70 font-bold uppercase">Table Dining Orders</span>
                <p className="text-3xl font-black text-[#1D1D1B]">{dineInCount}</p>
                <p className="text-[10px] text-[#1D1D1B]/60 uppercase">Dine-in café table orders</p>
              </div>

              <div className="bg-[#FDFCFB] p-5 border-2 border-[#1D1D1B] space-y-1 font-mono">
                <span className="text-xs text-[#1D1D1B]/70 font-bold uppercase">Takeaway Orders</span>
                <p className="text-3xl font-black text-[#1D1D1B]">{takeawayCount}</p>
                <p className="text-[10px] text-[#1D1D1B]/60 uppercase">Counter pickup orders</p>
              </div>
            </div>

            {/* All Orders Ledger */}
            <div className="bg-[#FDFCFB] p-6 border-2 border-[#1D1D1B] space-y-4 font-mono">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] pb-2 border-b-2 border-[#1D1D1B]">
                Full Transaction History ({orders.length})
              </h3>
              <div className="divide-y-2 divide-[#1D1D1B]/15">
                {orders.map((ord) => (
                  <div key={ord.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-black text-[#1D1D1B] mr-2">{ord.orderNumber}</span>
                      <span className="text-[#1D1D1B]/70 uppercase">
                        {ord.diningDetails.diningOption === 'dine_in'
                          ? `Table #${ord.diningDetails.tableNumber}`
                          : `Takeaway: ${ord.diningDetails.customerName}`}
                      </span>
                      <span className="text-[#1D1D1B]/50 ml-2">
                        {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-black uppercase border ${
                          ord.status === 'completed'
                            ? 'bg-[#E8E6E1] text-[#1D1D1B] border-[#1D1D1B]'
                            : ord.status === 'pending_cash'
                            ? 'bg-[#FFD54F] text-[#1D1D1B] border-[#1D1D1B]'
                            : 'bg-[#1D1D1B] text-white border-[#1D1D1B]'
                        }`}
                      >
                        {ord.status.toUpperCase()}
                      </span>
                      <span className="font-black text-[#1D1D1B]">{cafeProfile.currencySymbol}{ord.total.toFixed(2)} (CASH)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS (CLEANED UP - SINGLE PASSWORD INPUT & LOGICAL GROUPS) */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-lg font-mono font-black uppercase text-[#1D1D1B] flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#1D1D1B]" />
              Store Profile & Security Settings
            </h2>

            <form onSubmit={handleSaveSettings} className="bg-[#FDFCFB] p-6 border-2 border-[#1D1D1B] space-y-6 font-mono">
              {/* Group 1: Store Online / Offline Status */}
              <div className="space-y-4 bg-[#F5F4F0] p-4 border-2 border-[#1D1D1B]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5">
                    <Power className="w-4 h-4 text-[#1D1D1B]" />
                    1. Live Order Intake Status (Online / Offline)
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono font-black uppercase border ${
                      editingProfile.isOnline !== false
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-500'
                        : 'bg-red-100 text-red-800 border-red-500 animate-pulse'
                    }`}
                  >
                    {editingProfile.isOnline !== false ? '● OPEN / ONLINE' : '● PAUSED / OFFLINE'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingProfile({ ...editingProfile, isOnline: true })}
                    className={`p-3 border-2 flex items-center justify-center gap-2 text-xs font-mono font-black uppercase transition-all cursor-pointer ${
                      editingProfile.isOnline !== false
                        ? 'bg-emerald-700 text-white border-[#1D1D1B] shadow-xs'
                        : 'bg-[#FAF9F6] text-[#1D1D1B]/70 border-[#1D1D1B]/30 hover:border-[#1D1D1B]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Accepting Orders (Online)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingProfile({ ...editingProfile, isOnline: false })}
                    className={`p-3 border-2 flex items-center justify-center gap-2 text-xs font-mono font-black uppercase transition-all cursor-pointer ${
                      editingProfile.isOnline === false
                        ? 'bg-red-600 text-white border-[#1D1D1B] shadow-xs'
                        : 'bg-[#FAF9F6] text-[#1D1D1B]/70 border-[#1D1D1B]/30 hover:border-[#1D1D1B]'
                    }`}
                  >
                    <Ban className="w-4 h-4" />
                    <span>Pause Orders (Offline)</span>
                  </button>
                </div>

                {editingProfile.isOnline === false && (
                  <div className="space-y-2 pt-2 border-t border-[#1D1D1B]/20">
                    <label className="block text-xs font-bold uppercase text-red-900">
                      Offline Notice Displayed to Customers
                    </label>
                    <textarea
                      rows={2}
                      value={editingProfile.offlineMessage || ''}
                      onChange={(e) => setEditingProfile({ ...editingProfile, offlineMessage: e.target.value })}
                      placeholder="e.g. We are temporarily paused during rush hour. Kitchen resumes in 15 minutes."
                      className="w-full px-3 py-2 bg-[#FAF9F6] border-2 border-red-400 focus:outline-none focus:bg-white text-xs font-medium"
                    />

                    {/* Quick Preset Message Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="text-[10px] uppercase font-bold text-[#1D1D1B]/60 mr-1 self-center">Presets:</span>
                      {[
                        'We are currently experiencing rush volume. Kitchen is paused for 15 mins.',
                        'Kitchen is closed for the day. Thank you for visiting Velvet Bean!',
                        'Taking a short restocking break. Back taking orders shortly!',
                        'Ordering paused for counter maintenance. Visit counter staff for help.',
                      ].map((msg, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setEditingProfile({ ...editingProfile, offlineMessage: msg })}
                          className="text-[10px] bg-white hover:bg-gray-100 border border-[#1D1D1B]/40 px-2 py-1 text-left transition-colors"
                        >
                          "{msg.slice(0, 30)}..."
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Group 2: Kitchen Last Order Call & Closing Timer */}
              <div className="space-y-4 bg-[#F5F4F0] p-4 border-2 border-[#1D1D1B]">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5">
                    <Hourglass className="w-4 h-4 text-[#1D1D1B]" />
                    2. Kitchen Last Order Call & Closing Timer
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono font-black uppercase border ${
                      editingProfile.lastOrderActive && editingProfile.lastOrderDeadlineTimestamp && editingProfile.lastOrderDeadlineTimestamp > Date.now()
                        ? 'bg-[#FFD54F] text-[#1D1D1B] border-[#1D1D1B] animate-pulse'
                        : 'bg-[#E8E6E1] text-[#1D1D1B]/70 border-[#1D1D1B]/30'
                    }`}
                  >
                    {editingProfile.lastOrderActive && editingProfile.lastOrderDeadlineTimestamp && editingProfile.lastOrderDeadlineTimestamp > Date.now()
                      ? `● ACTIVE LAST CALL (${Math.floor(lastOrderSecondsLeft / 3600) > 0 ? `${Math.floor(lastOrderSecondsLeft / 3600)}h ` : ''}${String(Math.floor((lastOrderSecondsLeft % 3600) / 60)).padStart(2, '0')}:${String(lastOrderSecondsLeft % 60).padStart(2, '0')} LEFT)`
                      : '○ INACTIVE / NORMAL HOURS'}
                  </span>
                </div>

                <p className="text-[11px] text-[#1D1D1B]/80 leading-relaxed">
                  Inform dining and takeaway customers how much time remains before the kitchen closes for final orders. A prominent live countdown timer will display on the customer menu, header ticker, and cart drawer.
                </p>

                {/* Duration Presets */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B]">
                    Select Last Order Countdown Duration:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { label: '15 Mins', mins: 15 },
                      { label: '30 Mins', mins: 30 },
                      { label: '45 Mins', mins: 45 },
                      { label: '1 Hour (60m)', mins: 60, highlight: true },
                      { label: '90 Mins', mins: 90 },
                      { label: '2 Hours (120m)', mins: 120 },
                    ].map((preset) => {
                      const isSelected = editingProfile.lastOrderMinutes === preset.mins;
                      return (
                        <button
                          key={preset.mins}
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            const newDeadline = Date.now() + preset.mins * 60 * 1000;
                            setEditingProfile({
                              ...editingProfile,
                              lastOrderActive: true,
                              lastOrderMinutes: preset.mins,
                              lastOrderDeadlineTimestamp: newDeadline,
                            });
                          }}
                          className={`p-2.5 border-2 text-xs font-mono font-black uppercase text-center transition-all ${
                            isSelected && editingProfile.lastOrderActive
                              ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B] shadow-xs'
                              : preset.highlight
                              ? 'bg-[#FFD54F]/30 hover:bg-[#FFD54F]/60 text-[#1D1D1B] border-[#1D1D1B]'
                              : 'bg-white hover:bg-gray-100 text-[#1D1D1B] border-[#1D1D1B]/40'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Minutes Input & Action Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">
                      Custom Duration (Minutes):
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="360"
                        value={editingProfile.lastOrderMinutes || 60}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 60;
                          setEditingProfile({ ...editingProfile, lastOrderMinutes: val });
                        }}
                        className="w-24 px-3 py-2 bg-white border-2 border-[#1D1D1B] text-xs font-bold font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const mins = editingProfile.lastOrderMinutes || 60;
                          handleStartLastOrderTimer(mins, editingProfile.lastOrderCustomMessage);
                        }}
                        className="flex-1 py-2 px-3 bg-[#FFD54F] hover:bg-[#ffe082] text-[#1D1D1B] text-xs font-mono font-black uppercase border-2 border-[#1D1D1B] transition-colors"
                      >
                        Start {editingProfile.lastOrderMinutes || 60}m Timer
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">
                      Timer Status Controls:
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleExtendLastOrderTimer(15)}
                        className="flex-1 py-2 px-2.5 bg-white hover:bg-gray-100 text-[#1D1D1B] text-xs font-mono font-bold uppercase border-2 border-[#1D1D1B] transition-colors"
                      >
                        +15m Extend
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleStopLastOrderTimer();
                          setEditingProfile({
                            ...editingProfile,
                            lastOrderActive: false,
                            lastOrderDeadlineTimestamp: null,
                          });
                        }}
                        className="flex-1 py-2 px-2.5 bg-red-100 hover:bg-red-200 text-red-800 text-xs font-mono font-black uppercase border-2 border-red-400 transition-colors"
                      >
                        Stop Timer
                      </button>
                    </div>
                  </div>
                </div>

                {/* Customer Announcement Message */}
                <div className="space-y-2 pt-2 border-t border-[#1D1D1B]/20">
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B]">
                    Custom Announcement Message for Customers:
                  </label>
                  <textarea
                    rows={2}
                    value={editingProfile.lastOrderCustomMessage || ''}
                    onChange={(e) => setEditingProfile({ ...editingProfile, lastOrderCustomMessage: e.target.value })}
                    placeholder="e.g. Kitchen Last Call! 1 hour left to place orders before kitchen closes."
                    className="w-full px-3 py-2 bg-white border-2 border-[#1D1D1B] focus:outline-none text-xs font-medium"
                  />

                  {/* Quick message presets */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[10px] uppercase font-bold text-[#1D1D1B]/60 mr-1 self-center">Presets:</span>
                    {[
                      'Kitchen Last Call: Please place your final orders before the closing cutoff time!',
                      'Final order window before kitchen closure. Place your orders before time expires!',
                      'Last order call! Final minutes remaining to submit your tickets today.',
                      'Barista & kitchen last call: All food & coffee orders must be placed within the countdown.',
                    ].map((msg, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setEditingProfile({ ...editingProfile, lastOrderCustomMessage: msg })}
                        className="text-[10px] bg-white hover:bg-gray-100 border border-[#1D1D1B]/40 px-2 py-1 text-left transition-colors"
                      >
                        "{msg.slice(0, 32)}..."
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Group 3: General Cafe Information */}
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] pb-2 border-b-2 border-[#1D1D1B]">
                  3. General Store Information
                </h3>
                
                <div>
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">Café Name</label>
                  <input
                    type="text"
                    required
                    value={editingProfile.name}
                    onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">Tagline / Subtitle</label>
                  <input
                    type="text"
                    required
                    value={editingProfile.tagline}
                    onChange={(e) => setEditingProfile({ ...editingProfile, tagline: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">
                    Top Header Rotational Banner Message
                  </label>
                  <input
                    type="text"
                    value={editingProfile.topBannerMessage || ''}
                    placeholder="CASH ONLY PAYMENT • LIVE PREP TIMERS • VERIFY PIN AT COUNTER"
                    onChange={(e) => setEditingProfile({ ...editingProfile, topBannerMessage: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">Address</label>
                    <input
                      type="text"
                      required
                      value={editingProfile.address}
                      onChange={(e) => setEditingProfile({ ...editingProfile, address: e.target.value })}
                      className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={editingProfile.phoneNumber}
                      onChange={(e) => setEditingProfile({ ...editingProfile, phoneNumber: e.target.value })}
                      className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Group 4: Currency & Tax Rates */}
              <div className="space-y-4 pt-4 border-t-2 border-[#1D1D1B]">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] pb-2 border-b-2 border-[#1D1D1B]">
                  4. Financial & Tax Configuration
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">Currency Symbol</label>
                    <select
                      value={editingProfile.currencySymbol}
                      onChange={(e) => setEditingProfile({ ...editingProfile, currencySymbol: e.target.value })}
                      className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs font-bold"
                    >
                      <option value="$">$ (USD/CAD/AUD)</option>
                      <option value="€">€ (EUR)</option>
                      <option value="£">£ (GBP)</option>
                      <option value="₹">₹ (INR)</option>
                      <option value="Rs">Rs (NPR/PKR)</option>
                      <option value="৳">৳ (BDT)</option>
                      <option value="¥">¥ (JPY/CNY)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">Currency Code</label>
                    <input
                      type="text"
                      required
                      value={editingProfile.currencyCode}
                      onChange={(e) => setEditingProfile({ ...editingProfile, currencyCode: e.target.value })}
                      className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs uppercase font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">Tax Rate (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={(editingProfile.taxRate * 100).toFixed(1)}
                      onChange={(e) => setEditingProfile({ ...editingProfile, taxRate: (parseFloat(e.target.value) || 0) / 100 })}
                      className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Group 5: Terminal Access & Single Admin Password */}
              <div className="space-y-4 pt-4 border-t-2 border-[#1D1D1B]">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] pb-2 border-b-2 border-[#1D1D1B] flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-[#1D1D1B]" />
                  5. Terminal Security & Admin Password
                </h3>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">
                    Terminal Admin Password <span className="text-[#1D1D1B]/60">(Single unified password)</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProfile.adminPassword || 'admin'}
                    placeholder="e.g. admin"
                    onChange={(e) => setEditingProfile({ ...editingProfile, adminPassword: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs font-mono font-bold"
                  />
                  <p className="text-[10px] text-[#1D1D1B]/70 mt-1">
                    Used to unlock this Staff & Cashier Terminal from the homepage or logo.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">Password Recovery Question</label>
                    <input
                      type="text"
                      value={editingProfile.secretQuestion || ''}
                      placeholder="e.g. What is your favorite roast?"
                      onChange={(e) => setEditingProfile({ ...editingProfile, secretQuestion: e.target.value })}
                      className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">Secret Recovery Answer</label>
                    <input
                      type="text"
                      value={editingProfile.secretAnswer || ''}
                      placeholder="e.g. Espresso"
                      onChange={(e) => setEditingProfile({ ...editingProfile, secretAnswer: e.target.value })}
                      className="w-full px-3.5 py-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] focus:outline-none focus:bg-white text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Group 6: Multi-Cafe Management, JSON Backup & Developer Customization */}
              <div className="space-y-4 pt-4 border-t-2 border-[#1D1D1B]">
                <div className="flex items-center justify-between pb-2 border-b-2 border-[#1D1D1B]">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-[#1D1D1B]" />
                    6. Multi-Café Operations & Developer Tooling
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsDevGuideOpen(true)}
                    className="text-[11px] font-mono font-bold uppercase text-purple-700 hover:text-purple-900 flex items-center gap-1 underline"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Developer Multi-Café Guide
                  </button>
                </div>

                <p className="text-xs text-[#1D1D1B]/80 font-mono">
                  Export complete cafe profiles and menus into shareable JSON files, import templates from other cafes, or load instant cafe concept presets.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* Export Setup */}
                  <button
                    type="button"
                    onClick={handleExportCafeConfig}
                    className="p-3 bg-[#F5F4F0] hover:bg-white border-2 border-[#1D1D1B] text-left flex items-start gap-3 transition-colors group"
                  >
                    <div className="p-2 bg-[#1D1D1B] text-[#FFD54F] shrink-0 border border-[#1D1D1B]">
                      <Download className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase text-[#1D1D1B] group-hover:text-black">
                        Export Setup (JSON Backup)
                      </h4>
                      <p className="text-[10px] text-[#1D1D1B]/70 mt-0.5">
                        Download full store profile, prices, tax & dishes into a single JSON file.
                      </p>
                    </div>
                  </button>

                  {/* Import Setup */}
                  <label className="p-3 bg-[#F5F4F0] hover:bg-white border-2 border-[#1D1D1B] text-left flex items-start gap-3 transition-colors group cursor-pointer">
                    <div className="p-2 bg-[#1D1D1B] text-[#FFD54F] shrink-0 border border-[#1D1D1B]">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase text-[#1D1D1B] group-hover:text-black">
                        Import Setup (JSON Restore)
                      </h4>
                      <p className="text-[10px] text-[#1D1D1B]/70 mt-0.5">
                        Load an exported cafe config to instantly configure this app for another cafe.
                      </p>
                    </div>
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={handleImportCafeConfigFile}
                    />
                  </label>
                </div>

                {/* Instant Concept Presets */}
                <div className="pt-2">
                  <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-700" />
                    Instant Franchise / Concept Presets (1-Click Switcher)
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {CAFE_TEMPLATES.map((tmpl, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleApplyPresetTemplate(tmpl)}
                        className="p-2.5 bg-[#F5F4F0] hover:bg-[#FFD54F]/20 hover:border-[#1D1D1B] border border-[#1D1D1B]/30 text-left transition-all"
                      >
                        <span className="text-[10px] font-black uppercase text-purple-800 block">Preset {i + 1}</span>
                        <span className="text-xs font-bold text-[#1D1D1B] block truncate">{tmpl.name}</span>
                        <span className="text-[10px] text-[#1D1D1B]/70 block mt-0.5">{tmpl.currencySymbol} • {tmpl.menuItems.length} curated dishes</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t-2 border-[#1D1D1B]">
                <button
                  type="submit"
                  className="w-full py-3 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-mono uppercase font-black text-xs border-2 border-[#1D1D1B] flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.98]"
                >
                  <Check className="w-4 h-4" />
                  <span>{saveStatus || 'Save Store & Security Settings'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 6: INVITE NEW CAFE & ONBOARDING QR */}
        {activeTab === 'invite' && (
          <div className="animate-in fade-in duration-200">
            <InviteCafeSection
              currentCafeProfile={cafeProfile}
              onOpenMultiCafeHub={onOpenMultiCafeHub}
              onLaunchOnboardingDirectly={onLaunchOnboardingDirectly}
            />
          </div>
        )}
      </div>

      {/* Developer Multi-Cafe Architecture & Customization Guide Modal */}
      {isDevGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-mono">
          <div className="bg-[#FDFCFB] border-4 border-[#1D1D1B] max-w-2xl w-full max-h-[85vh] flex flex-col shadow-[8px_8px_0px_0px_#1D1D1B]">
            <div className="p-4 bg-[#1D1D1B] text-[#FDFCFB] flex items-center justify-between border-b-2 border-[#1D1D1B]">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#FFD54F]" />
                <h3 className="font-black text-sm uppercase tracking-wider">Multi-Café Architecture & Developer Guide</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDevGuideOpen(false)}
                className="p-1 hover:bg-[#333330] text-[#FFD54F] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs text-[#1D1D1B]">
              <div className="bg-purple-50 border-2 border-purple-800 p-4 space-y-2">
                <h4 className="font-black uppercase text-purple-900 text-sm flex items-center gap-2">
                  <Smartphone className="w-4 h-4" />
                  How Multi-Tenancy Works (Zero Server Re-deployments)
                </h4>
                <p className="leading-relaxed">
                  This app is engineered with <strong>Dynamic URL Scoping & Cloud Database Multi-Tenancy</strong>. A single deployment can power hundreds of independent cafes and tables.
                </p>
              </div>

              <div className="space-y-4">
                <div className="border-2 border-[#1D1D1B] p-3.5 bg-[#F5F4F0]">
                  <h5 className="font-black uppercase text-[#1D1D1B] mb-1.5 flex items-center gap-1.5">
                    <span>1. URL Routing with Cafe ID</span>
                  </h5>
                  <p className="text-[11px] text-[#1D1D1B]/80 mb-2">
                    Give each cafe client their custom link or QR code URL:
                  </p>
                  <div className="bg-[#1D1D1B] text-[#FFD54F] p-2.5 rounded-none font-mono text-[11px] flex items-center justify-between">
                    <code>https://yourdomain.com/?cafeId=artisan_roast&table=3</code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText('https://yourdomain.com/?cafeId=artisan_roast&table=3');
                        setCopyFeedback('Copied URL!');
                        setTimeout(() => setCopyFeedback(null), 2000);
                      }}
                      className="text-[10px] uppercase font-bold text-white hover:text-[#FFD54F] px-2 py-0.5 border border-white/40"
                    >
                      {copyFeedback || 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="border-2 border-[#1D1D1B] p-3.5 bg-[#F5F4F0]">
                  <h5 className="font-black uppercase text-[#1D1D1B] mb-1.5">
                    2. Firestore Cloud Database Partitioning
                  </h5>
                  <p className="text-[11px] text-[#1D1D1B]/80 leading-relaxed">
                    All orders, dishes, categories, and settings are saved under document paths indexed by <code className="bg-white px-1 py-0.5 border border-[#1D1D1B]/20">cafeId</code>. Orders made at Cafe A will never bleed into Cafe B.
                  </p>
                </div>

                <div className="border-2 border-[#1D1D1B] p-3.5 bg-[#F5F4F0]">
                  <h5 className="font-black uppercase text-[#1D1D1B] mb-1.5">
                    3. Developer Customization Checklist for Each Cafe
                  </h5>
                  <ul className="list-disc list-inside text-[11px] text-[#1D1D1B]/80 space-y-1">
                    <li><strong>Branding:</strong> Name, tagline, rotational top banner announcements.</li>
                    <li><strong>Currency & Tax:</strong> Set $, €, £, ₹, ¥ and customized regional sales tax rate.</li>
                    <li><strong>Menu & Photos:</strong> Scan physical menus via AI or upload custom dish photos from the mobile gallery.</li>
                    <li><strong>Table QR Codes:</strong> Generate branded table QR tent cards from the built-in QR Station tab.</li>
                    <li><strong>JSON Backup:</strong> Export the cafe's JSON setup to quickly replicate for franchises or multi-branch chains.</li>
                  </ul>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsDevGuideOpen(false)}
                  className="px-5 py-2.5 bg-[#1D1D1B] text-[#FFD54F] font-black uppercase text-xs border-2 border-[#1D1D1B] hover:bg-[#333330]"
                >
                  Close Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Menu Item & Customizations Full Editor Modal */}
      {isCustomizingModalOpen && customizingItem && (
        <MenuItemOptionEditorModal
          isOpen={isCustomizingModalOpen}
          item={customizingItem}
          cafeProfile={cafeProfile}
          onClose={() => {
            setIsCustomizingModalOpen(false);
            setCustomizingItem(null);
          }}
          onSaveItem={(updatedDish) => {
            onUpdateMenuItem(updatedDish.id, updatedDish);
            setIsCustomizingModalOpen(false);
            setCustomizingItem(null);
          }}
          onDeleteItem={onDeleteMenuItem ? (itemId) => {
            onDeleteMenuItem(itemId);
            setIsCustomizingModalOpen(false);
            setCustomizingItem(null);
          } : undefined}
        />
      )}
    </div>
  );
};
