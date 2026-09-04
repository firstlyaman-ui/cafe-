import { useCafe } from '../context/CafeContext';
import React, { useState } from 'react';
import { CartItem, OrderCustomerDetails } from '../types';
import { 
  ShieldCheck, 
  Clock, 
  Banknote, 
  Utensils, 
  ShoppingBag, 
  CheckCircle2, 
  ArrowLeft, 
  AlertTriangle 
} from 'lucide-react';
import { sounds } from '../utils/audio';
import confetti from 'canvas-confetti';

interface OrderConfirmationModalProps {
  isOpen: boolean;
  onBackToDining: () => void;
  onClose: () => void;
  cartItems: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  diningDetails: OrderCustomerDetails;
  maxPrepTimeMinutes: number;
  onPlaceOrder: () => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  isOpen,
  onBackToDining,
  onClose,
  cartItems,
  subtotal,
  tax,
  total,
  diningDetails,
  maxPrepTimeMinutes,
  onPlaceOrder,
}) => {
  const { cafeProfile } = useCafe();


  const [isSubmitting, setIsSubmitting] = useState(false);

  const readyTime = new Date(Date.now() + maxPrepTimeMinutes * 60 * 1000);
  const formattedReadyTime = readyTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleConfirmOrder = () => {
    setIsSubmitting(true);
    sounds.playOrderPlaced();

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#1D1D1B', '#FFD54F', '#E8E6E1'],
      });
    } catch {
      // ignore
    }

    setTimeout(() => {
      onPlaceOrder();
      setIsSubmitting(false);
    }, 400);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D1D1B]/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        id="order-confirmation-modal"
        className="bg-[#FDFCFB] text-[#1D1D1B] max-w-lg w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border-2 border-[#1D1D1B] animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#1D1D1B] text-[#FAF9F6] flex items-center justify-between border-b-2 border-[#1D1D1B]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToDining}
              className="p-1.5 bg-[#333330] hover:bg-[#444440] text-[#FAF9F6] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#FFD54F] font-bold">Step 2 of 2</span>
              <h2 className="text-base font-black uppercase tracking-wider">Final Order Confirmation</h2>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* Order Mode Badge */}
          <div className="p-4 bg-[#F5F4F0] border-2 border-[#1D1D1B] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#1D1D1B] text-[#FFD54F] flex items-center justify-center">
                {diningDetails.diningOption === 'dine_in' ? (
                  <Utensils className="w-5 h-5" />
                ) : (
                  <ShoppingBag className="w-5 h-5" />
                )}
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#1D1D1B]/70 block">
                  {diningDetails.diningOption === 'dine_in' ? 'Table Dining' : 'Takeaway Order'}
                </span>
                <h3 className="text-sm font-mono font-black uppercase text-[#1D1D1B]">
                  {diningDetails.diningOption === 'dine_in'
                    ? `Table #${diningDetails.tableNumber} • ${diningDetails.guestCount || 1} Guests`
                    : `Pickup for ${diningDetails.customerName}`}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={onBackToDining}
              className="text-xs font-mono font-bold text-[#1D1D1B] underline uppercase hover:bg-[#FFD54F] px-1"
            >
              Edit
            </button>
          </div>

          {/* Prep Time Highlight */}
          <div className="p-4 bg-[#1D1D1B] text-[#FAF9F6] border-2 border-[#1D1D1B] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#333330] text-[#FFD54F] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-mono uppercase font-bold text-[#FAF9F6]">Estimated Prep Time</p>
                <p className="text-xs font-mono text-[#FFD54F]">Ready by ~{formattedReadyTime}</p>
              </div>
            </div>
            <span className="text-xs font-mono font-black text-[#1D1D1B] bg-[#FFD54F] px-2.5 py-1 border border-[#1D1D1B]">
              ~{maxPrepTimeMinutes} MINS
            </span>
          </div>

          {/* Items Summary with individual dish prep times */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-mono uppercase font-black tracking-widest text-[#1D1D1B]/70">
              Items Ordered ({cartItems.reduce((sum, i) => sum + i.quantity, 0)})
            </h4>
            <div className="divide-y-2 divide-[#1D1D1B] border-2 border-[#1D1D1B] bg-[#FDFCFB] overflow-hidden">
              {cartItems.map((item) => (
                <div key={item.id} className="p-3 flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs bg-[#1D1D1B] text-[#FFD54F] px-1.5 py-0.5">
                        {item.quantity}x
                      </span>
                      <span className="text-xs font-bold text-[#1D1D1B] uppercase">{item.menuItem.name}</span>
                      {/* Prep time explicitly beside dish */}
                      <span className="text-[10px] font-mono font-bold text-[#1D1D1B] bg-[#E8E6E1] px-1.5 py-0.5 border border-[#1D1D1B]/30 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5 text-[#1D1D1B]" />
                        {item.menuItem.prepTimeMinutes}m
                      </span>
                    </div>

                    {item.selectedOptions.length > 0 && (
                      <p className="text-[11px] text-[#1D1D1B]/70 mt-1 pl-6">
                        {item.selectedOptions.map((o) => o.optionName).join(', ')}
                      </p>
                    )}

                    {item.specialInstructions && (
                      <p className="text-[11px] text-[#1D1D1B] italic mt-0.5 pl-6 font-mono">
                        Note: &ldquo;{item.specialInstructions}&rdquo;
                      </p>
                    )}
                  </div>
                  <span className="text-xs font-mono font-black text-[#1D1D1B] shrink-0">
                    {cafeProfile.currencySymbol}{item.totalPrice.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment & Security Standard Notice */}
          <div className="p-4 bg-[#FFD54F]/25 border-2 border-[#1D1D1B] space-y-2">
            <div className="flex items-center gap-2 text-[#1D1D1B] font-mono font-bold uppercase text-xs">
              <Banknote className="w-4 h-4 text-[#1D1D1B]" />
              <span>Cash Payment at Counter / Table</span>
            </div>
            <div className="text-xs font-mono text-[#1D1D1B] space-y-1">
              <div className="flex justify-between">
                <span>Total Cash Due:</span>
                <span className="font-black text-sm">{cafeProfile.currencySymbol}{total.toFixed(2)}</span>
              </div>
              {diningDetails.needChange && diningDetails.cashTendered && (
                <div className="flex justify-between text-[#1D1D1B]/80 pt-1 border-t border-[#1D1D1B]/20">
                  <span>Tendering with {cafeProfile.currencySymbol}{diningDetails.cashTendered.toFixed(2)} bill:</span>
                  <span className="font-bold">Change Due: {cafeProfile.currencySymbol}{(diningDetails.changeAmount || 0).toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Security & Order Authenticity Info */}
          <div className="p-3 bg-[#F5F4F0] border border-[#1D1D1B]/40 flex items-start gap-2.5 text-[#1D1D1B]/80 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-[#1D1D1B] shrink-0 mt-0.5" />
            <p className="leading-relaxed font-mono">
              Standard security protocol: A unique tamper-proof order PIN and verification token is generated for cashier validation.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="p-5 bg-[#F5F4F0] border-t-2 border-[#1D1D1B] flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase text-[#1D1D1B]/60 block font-bold">Total (Cash)</span>
            <span className="text-xl font-mono font-black text-[#1D1D1B]">{cafeProfile.currencySymbol}{total.toFixed(2)}</span>
          </div>

          <button
            type="button"
            id="place-cash-order-btn"
            disabled={isSubmitting}
            onClick={handleConfirmOrder}
            className="flex-1 py-3.5 px-6 bg-[#1D1D1B] hover:bg-[#333330] active:scale-[0.98] text-white font-mono uppercase font-black text-xs border-2 border-[#1D1D1B] flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4 text-[#FFD54F]" />
            <span>{isSubmitting ? 'Transmitting...' : 'Confirm & Place Cash Order'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
