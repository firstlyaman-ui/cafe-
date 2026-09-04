import React from 'react';
import { 
  ShoppingBag, 
  Utensils, 
  QrCode, 
  Clock, 
  ChefHat, 
  Sparkles,
  Lock,
  Hourglass,
  Building2,
  Globe
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { CafeProfile } from '../types';
import { LastOrderBanner } from './LastOrderBanner';

interface HeaderProps {
  currentTable: number | null;
  onOpenCart: () => void;
  cartCount: number;
  activeOrderCount: number;
  onOpenTracking: () => void;
  onOpenStaff: () => void;
  onOpenQrStation: () => void;
  onOpenMultiCafeHub?: () => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  cafeProfile: CafeProfile;
  customerProfile?: any;
}

export const Header: React.FC<HeaderProps> = ({
  currentTable,
  onOpenCart,
  cartCount,
  activeOrderCount,
  onOpenTracking,
  onOpenStaff,
  onOpenQrStation,
  onOpenMultiCafeHub,
  searchQuery,
  onSearchChange,
  cafeProfile,
  customerProfile,
}) => {
  const [now, setNow] = React.useState<number>(() => Date.now());

  React.useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isStoreOnline = cafeProfile.isOnline !== false;
  const isLastOrderActive = Boolean(
    cafeProfile.lastOrderActive &&
    cafeProfile.lastOrderDeadlineTimestamp &&
    cafeProfile.lastOrderDeadlineTimestamp > now
  );
  const isLastOrderExpired = Boolean(
    cafeProfile.lastOrderActive &&
    cafeProfile.lastOrderDeadlineTimestamp &&
    cafeProfile.lastOrderDeadlineTimestamp <= now
  );

  let bannerMessage = cafeProfile.topBannerMessage || 'CASH ONLY PAYMENT • LIVE PREP TIMERS • VERIFY PIN AT COUNTER';
  if (!isStoreOnline) {
    bannerMessage = '🔴 ORDERING CURRENTLY PAUSED • MENU BROWSING ONLY • VISIT COUNTER FOR ASSISTANCE';
  } else if (isLastOrderExpired) {
    bannerMessage = '🔴 KITCHEN LAST ORDER CUTOFF REACHED • ORDER TAKING CLOSED FOR TODAY • CASH ONLY';
  } else if (isLastOrderActive) {
    bannerMessage = '⏳ KITCHEN LAST ORDER CALL ACTIVE • TIME LEFT TO SUBMIT ORDERS • CASH ONLY';
  }

  return (
    <header className="sticky top-0 z-40 bg-[#FDFCFB]/95 backdrop-blur-md border-b-2 border-[#1D1D1B]">
      {/* Top Banner Notice with Rotational Marquee ticker for lengthy text */}
      <div className={`px-3 sm:px-8 py-2 text-[10px] sm:text-xs font-mono uppercase tracking-widest flex items-center justify-between overflow-hidden ${
        !isStoreOnline || isLastOrderExpired
          ? 'bg-red-700 text-white' 
          : isLastOrderActive
          ? 'bg-[#1D1D1B] text-[#FFD54F] border-b border-[#FFD54F]/30'
          : 'bg-[#1D1D1B] text-[#FAF9F6]'
      }`}>
        {/* Continuous ticker marquee */}
        <div className="flex-1 overflow-hidden relative mr-3">
          <div className="animate-marquee flex items-center gap-8 cursor-default">
            <div className="flex items-center gap-2 shrink-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${!isStoreOnline || isLastOrderExpired ? 'bg-white animate-pulse' : isLastOrderActive ? 'bg-[#FFD54F] animate-ping' : 'bg-[#FFD54F]'}`} />
              <span className="font-bold">{bannerMessage}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${!isStoreOnline || isLastOrderExpired ? 'bg-white animate-pulse' : isLastOrderActive ? 'bg-[#FFD54F] animate-ping' : 'bg-[#FFD54F]'}`} />
              <span className="font-bold">{bannerMessage}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${!isStoreOnline || isLastOrderExpired ? 'bg-white animate-pulse' : isLastOrderActive ? 'bg-[#FFD54F] animate-ping' : 'bg-[#FFD54F]'}`} />
              <span className="font-bold">{bannerMessage}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-[10px] font-mono shrink-0">
          {onOpenMultiCafeHub && (
            <>
              <button
                type="button"
                id="header-multi-cafe-hub-btn"
                onClick={() => {
                  sounds.playClick();
                  onOpenMultiCafeHub();
                }}
                className="bg-[#FFD54F] text-[#1D1D1B] hover:bg-white px-2 py-0.5 font-black uppercase flex items-center gap-1 border border-[#1D1D1B]"
                title="Developer Multi-Café Switcher & Distribution Portal"
              >
                <Globe className="w-3.5 h-3.5 text-[#1D1D1B]" />
                <span>Cafes Hub</span>
              </button>
              <span className="opacity-30">|</span>
            </>
          )}
          <button
            type="button"
            onClick={onOpenQrStation}
            className="hover:text-[#FFD54F] transition-colors flex items-center gap-1 uppercase font-bold"
            title="Generate & Print Table QR Stand Cards"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">QR Cards</span>
          </button>
          <span className="opacity-30">|</span>
          <button
            type="button"
            id="header-staff-terminal-btn"
            onClick={onOpenStaff}
            className={`${!isStoreOnline || isLastOrderExpired ? 'bg-white text-red-700 px-2 py-0.5 font-black' : 'text-[#FFD54F] hover:underline'} transition-colors flex items-center gap-1 uppercase font-bold`}
            title="Staff POS & Kitchen Display System"
          >
            <ChefHat className="w-3.5 h-3.5" />
            <span>Staff POS</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-3 sm:gap-4">
        {/* Brand & Table Badge */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Clickable Cafe Logo -> Opens Admin Login */}
          <button
            type="button"
            id="cafe-logo-admin-btn"
            onClick={() => {
              sounds.playClick();
              onOpenStaff();
            }}
            title="Click to access Admin & Staff Terminal"
            className="w-10 h-10 sm:w-11 sm:h-11 bg-[#1D1D1B] hover:bg-[#333330] text-white flex items-center justify-center font-mono font-black text-xl shrink-0 border-2 border-[#1D1D1B] relative group transition-transform active:scale-95"
            aria-label="Cafe Logo - Admin Login"
          >
            <span>{cafeProfile.name.charAt(0).toUpperCase()}</span>
            <div className="absolute -bottom-1 -right-1 bg-[#FFD54F] text-[#1D1D1B] p-0.5 rounded-full border border-[#1D1D1B] opacity-90 group-hover:opacity-100 transition-opacity">
              <Lock className="w-2.5 h-2.5" />
            </div>
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h1 className="text-base sm:text-lg md:text-xl font-black text-[#1D1D1B] tracking-tight uppercase leading-tight break-words">
                {cafeProfile.name}
              </h1>
              {cafeProfile.address && (
                <span className="hidden md:inline-block text-[10px] uppercase font-mono px-1.5 py-0.5 bg-[#E8E6E1] text-[#1D1D1B] font-bold whitespace-nowrap">
                  {cafeProfile.address}
                </span>
              )}
            </div>
            
            {/* Scanned QR Table Pill & Store Status Pill */}
            <div className="mt-0.5 flex items-center gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#F5F4F0] border border-[#1D1D1B] text-[#1D1D1B] text-[10px] font-mono font-bold uppercase transition-colors">
                {currentTable ? (
                  <>
                    <Utensils className="w-3 h-3 text-[#1D1D1B]" />
                    <span>TABLE #{String(currentTable).padStart(2, '0')}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3 h-3 text-[#1D1D1B]" />
                    <span>TAKEAWAY COUNTER</span>
                  </>
                )}
              </div>

              {!isStoreOnline ? (
                <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 border border-red-600 text-red-700 text-[10px] font-mono font-black uppercase animate-pulse">
                  <span>● ORDERING PAUSED</span>
                </div>
              ) : isLastOrderExpired ? (
                <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 border border-red-600 text-red-700 text-[10px] font-mono font-black uppercase animate-pulse">
                  <span>● LAST CALL CLOSED</span>
                </div>
              ) : isLastOrderActive ? (
                <LastOrderBanner cafeProfile={cafeProfile} variant="compact" />
              ) : null}
            </div>
          </div>
        </div>

        {/* Right Navigation: Active Order Badge & Cart Button */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {customerProfile && !customerProfile.isGuest && (
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-2 bg-[#E8E6E1] border-2 border-[#1D1D1B] text-[#1D1D1B] text-xs font-mono font-black uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#1D1D1B]" />
              <span>{customerProfile.points} PTS</span>
            </div>
          )}
          {activeOrderCount > 0 && (
            <button
              type="button"
              id="active-order-pill"
              onClick={onOpenTracking}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 bg-[#FFD54F] border-2 border-[#1D1D1B] text-[#1D1D1B] text-xs font-mono font-black uppercase shadow-xs hover:bg-[#ffe082] transition-all"
            >
              <Clock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Order Tracking</span>
              <span className="sm:hidden">Tracking</span>
            </button>
          )}

          <button
            type="button"
            id="header-cart-button"
            onClick={onOpenCart}
            className="relative px-3 sm:px-4 py-2 bg-[#1D1D1B] text-white border-2 border-[#1D1D1B] font-mono font-black text-xs uppercase flex items-center gap-2 hover:bg-[#333330] transition-all active:scale-[0.98]"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#FFD54F]" />
            <span className="hidden sm:inline">Bag</span>
            {cartCount > 0 && (
              <span className="w-5 h-5 bg-[#FFD54F] text-[#1D1D1B] font-mono font-black text-[10px] flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

