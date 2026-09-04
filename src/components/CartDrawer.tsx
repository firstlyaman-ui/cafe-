import { useCafe } from '../context/CafeContext';
import React from 'react';
import { CartItem } from '../types';
import { 
  ShoppingBag, 
  X, 
  Plus, 
  Minus, 
  Clock, 
  Banknote, 
  ChevronRight, 
  Trash2, 
  AlertCircle 
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { LastOrderBanner } from './LastOrderBanner';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQuantity: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onProceedToDining: () => void;
  subtotal: number;
  tax: number;
  discount?: number;
  total: number;
  maxPrepTimeMinutes: number;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToDining,
  subtotal,
  tax,
  discount,
  total,
  maxPrepTimeMinutes,
}) => {
  const { cafeProfile } = useCafe();


  const totalItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1D1D1B]/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        id="cart-drawer-panel"
        className="bg-[#FDFCFB] text-[#1D1D1B] w-full max-w-md h-full flex flex-col shadow-2xl border-l-2 border-[#1D1D1B] animate-in slide-in-from-right duration-300"
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 bg-[#1D1D1B] text-[#FAF9F6] flex items-center justify-between border-b-2 border-[#1D1D1B]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#FFD54F] text-[#1D1D1B] flex items-center justify-center font-mono font-black text-xs">
              <ShoppingBag className="w-4 h-4 text-[#1D1D1B]" />
            </div>
            <div>
              <h2 className="text-base font-black uppercase tracking-wider">Your Order Bag</h2>
              <span className="text-[11px] font-mono text-[#FFD54F] font-bold">
                {totalItemCount} {totalItemCount === 1 ? 'ITEM' : 'ITEMS'} SELECTED
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 bg-[#333330] hover:bg-[#444440] text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        {cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <div className="w-16 h-16 bg-[#F5F4F0] border-2 border-[#1D1D1B] flex items-center justify-center text-[#1D1D1B]">
              <ShoppingBag className="w-8 h-8 opacity-40" />
            </div>
            <h3 className="text-sm font-mono uppercase font-black">Your bag is empty</h3>
            <p className="text-xs text-[#1D1D1B]/60 max-w-xs">
              Explore the menu and add your favorite coffees, teas, or all-day brunch dishes.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2.5 bg-[#1D1D1B] text-white text-xs font-mono uppercase font-black hover:bg-[#333330] transition-colors"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            {/* Last Order Call Countdown Warning if active */}
            <LastOrderBanner cafeProfile={cafeProfile} variant="drawer" />

            {/* Prep Time Highlight */}
            <div className="px-6 py-3 bg-[#F5F4F0] border-b-2 border-[#1D1D1B] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#1D1D1B]" />
                <span className="text-xs font-mono uppercase font-bold text-[#1D1D1B]">Est. Order Prep Time</span>
              </div>
              <span className="text-xs font-mono font-black bg-[#FFD54F] px-2.5 py-0.5 border border-[#1D1D1B] text-[#1D1D1B]">
                ~{maxPrepTimeMinutes} MINS
              </span>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cartItems.map((item) => (
                <div key={item.id} className="p-4 bg-[#F5F4F0] border-2 border-[#1D1D1B] space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-black text-sm uppercase text-[#1D1D1B]">{item.menuItem.name}</h4>
                      </div>

                      {/* Dish Prep Time Tag */}
                      <div className="inline-flex items-center gap-1.5 my-1 px-2 py-0.5 bg-[#1D1D1B] text-[#FAF9F6] font-mono text-[10px] uppercase font-bold">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#FFD54F]" />
                        <span>Prep: {item.menuItem.prepTimeMinutes} Mins</span>
                      </div>

                      {item.selectedOptions.length > 0 && (
                        <p className="text-[11px] font-mono text-[#1D1D1B]/70 mt-1">
                          {item.selectedOptions.map((o) => o.optionName).join(' • ')}
                        </p>
                      )}

                      {item.specialInstructions && (
                        <p className="text-[11px] text-[#1D1D1B]/80 italic mt-1 bg-white/60 p-1.5 border border-[#1D1D1B]/15">
                          Note: &ldquo;{item.specialInstructions}&rdquo;
                        </p>
                      )}

                      <span className="text-xs font-mono font-bold text-[#1D1D1B] block mt-1.5">
                        {cafeProfile.currencySymbol}{item.unitPrice.toFixed(2)} each
                      </span>
                    </div>

                    {/* Quantity and Actions */}
                    <div className="flex flex-col items-end gap-3">
                      <span className="text-sm font-mono font-black text-[#1D1D1B]">
                        {cafeProfile.currencySymbol}{item.totalPrice.toFixed(2)}
                      </span>

                      <div className="flex items-center gap-1 bg-[#1D1D1B] border border-[#1D1D1B] p-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            if (item.quantity > 1) {
                              onUpdateQuantity(item.id, item.quantity - 1);
                            } else {
                              onRemoveItem(item.id);
                            }
                          }}
                          className="w-6 h-6 bg-[#FDFCFB] text-[#1D1D1B] flex items-center justify-center hover:bg-[#E8E6E1] transition-colors"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-mono font-black text-white w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            onUpdateQuantity(item.id, item.quantity + 1);
                          }}
                          className="w-6 h-6 bg-[#FFD54F] text-[#1D1D1B] flex items-center justify-center hover:bg-[#ffe082] transition-colors"
                          aria-label="Increase"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cash & Cost Summary Footer */}
            <div className="p-6 bg-[#F5F4F0] border-t-2 border-[#1D1D1B] space-y-4">
              {/* Cash notice banner */}
              <div className="p-3 bg-[#FFD54F]/20 border-2 border-[#1D1D1B] flex items-center gap-2.5 text-xs text-[#1D1D1B]">
                <Banknote className="w-4 h-4 text-[#1D1D1B] shrink-0" />
                <span className="font-mono text-[11px] uppercase font-bold">
                  <strong>Cash Exclusive:</strong> Hand exact cash to counter cashier.
                </span>
              </div>

              <div className="space-y-1 text-xs font-mono text-[#1D1D1B]/70">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{cafeProfile.currencySymbol}{subtotal.toFixed(2)}</span>
                </div>
                {discount !== undefined && discount > 0 && (
                  <div className="flex justify-between text-[#FFD54F] font-bold">
                    <span>Discount</span>
                    <span>-{cafeProfile.currencySymbol}{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Estimated Tax ({(cafeProfile.taxRate * 100).toFixed(1)}%)</span>
                  <span>{cafeProfile.currencySymbol}{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-black text-[#1D1D1B] text-base pt-2 border-t-2 border-[#1D1D1B]">
                  <span className="uppercase">Total Due (Cash)</span>
                  <span className="text-xl">{cafeProfile.currencySymbol}{total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              {cafeProfile.isOnline === false ? (
                <div className="p-4 bg-red-100 border-2 border-red-500 text-red-800 text-center font-mono text-xs font-black uppercase space-y-1">
                  <div>Ordering Currently Paused</div>
                  <p className="text-[10px] font-normal normal-case text-red-700">
                    The kitchen is temporarily not accepting orders. Please check back shortly.
                  </p>
                </div>
              ) : cafeProfile.lastOrderActive && cafeProfile.lastOrderDeadlineTimestamp && Date.now() >= cafeProfile.lastOrderDeadlineTimestamp ? (
                <div className="p-4 bg-red-100 border-2 border-red-500 text-red-800 text-center font-mono text-xs font-black uppercase space-y-1">
                  <div>Kitchen Last Call Closed</div>
                  <p className="text-[10px] font-normal normal-case text-red-700">
                    The last order cutoff time has passed. New orders cannot be submitted for preparation today.
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  id="cart-checkout-btn"
                  onClick={() => {
                    sounds.playClick();
                    onProceedToDining();
                  }}
                  className="w-full py-4 px-5 bg-[#1D1D1B] hover:bg-[#333330] active:scale-[0.98] text-white font-mono uppercase font-black text-xs border-2 border-[#1D1D1B] flex items-center justify-between transition-all"
                >
                  <span>Select Dining Option</span>
                  <div className="flex items-center gap-1.5 text-[#FFD54F]">
                    <span className="bg-[#333330] px-2 py-0.5 text-white font-mono font-black">
                      {cafeProfile.currencySymbol}{total.toFixed(2)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#FFD54F]" />
                  </div>
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
