import { useCafe } from '../context/CafeContext';
import React, { useEffect, useState } from 'react';
import { Order } from '../types';
import { 
  Clock, 
  Banknote, 
  Utensils, 
  ShoppingBag, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  ShieldCheck, 
  Bell, 
  ChevronRight, 
  ArrowLeft,
  Flame
} from 'lucide-react';
import QRCode from 'qrcode';
import { sounds } from '../utils/audio';

interface OrderTrackingViewProps {
  order: Order;
  onBackToMenu: () => void;
  onNewOrder: () => void;
  onCancelOrder?: (orderId: string, reason?: string) => void;
}

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  order,
  onBackToMenu,
  onNewOrder,
  onCancelOrder,
}) => {
  const { cafeProfile } = useCafe();

  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    const diff = Math.floor((order.estimatedReadyAt - Date.now()) / 1000);
    return Math.max(0, diff);
  });
  const [waterRequested, setWaterRequested] = useState(false);
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);
  const [selectedCancelReason, setSelectedCancelReason] = useState('Changed mind');

  // Generate QR code for counter cashier verification
  useEffect(() => {
    if (order.status === 'cancelled') return;

    const payload = JSON.stringify({
      orderId: order.id,
      orderNumber: order.orderNumber,
      pin: order.verificationPin,
      total: order.total,
    });

    QRCode.toDataURL(payload, {
      width: 200,
      margin: 1,
      color: {
        dark: '#1D1D1B',
        light: '#FDFCFB',
      },
    })
      .then(setQrCodeDataUrl)
      .catch((err) => console.error('Failed generating QR code', err));
  }, [order]);

  // Countdown timer
  useEffect(() => {
    if (order.status === 'completed' || order.status === 'ready' || order.status === 'cancelled') return;

    const interval = setInterval(() => {
      const diff = Math.floor((order.estimatedReadyAt - Date.now()) / 1000);
      setRemainingSeconds(Math.max(0, diff));
    }, 1000);

    return () => clearInterval(interval);
  }, [order.estimatedReadyAt, order.status]);

  const minutesLeft = Math.floor(remainingSeconds / 60);
  const secondsLeft = remainingSeconds % 60;

  const isCancelled = order.status === 'cancelled';

  const getStatusStepIndex = () => {
    switch (order.status) {
      case 'pending_cash':
        return 0;
      case 'cash_received':
        return 1;
      case 'preparing':
        return 2;
      case 'ready':
        return 3;
      case 'completed':
        return 4;
      case 'cancelled':
        return -1;
      default:
        return 0;
    }
  };

  const currentStep = getStatusStepIndex();

  const handleCallWater = () => {
    sounds.playClick();
    setWaterRequested(true);
    setTimeout(() => setWaterRequested(false), 5000);
  };

  const handleConfirmCancel = () => {
    sounds.playClick();
    if (onCancelOrder) {
      onCancelOrder(order.id, selectedCancelReason);
    }
    setShowCancelConfirmation(false);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 animate-in fade-in duration-300">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToMenu}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FDFCFB] border-2 border-[#1D1D1B] text-[#1D1D1B] text-xs font-mono font-bold uppercase hover:bg-[#FFD54F]/20 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Menu</span>
        </button>

        <span className="text-[10px] font-mono font-bold uppercase text-[#1D1D1B] bg-[#FFD54F] px-3 py-1 border border-[#1D1D1B]">
          {isCancelled ? 'Order Cancelled' : 'Live Café Status'}
        </span>
      </div>

      {/* Cancelled Banner if cancelled */}
      {isCancelled && (
        <div className="bg-red-50 border-2 border-red-600 p-6 space-y-3 font-mono">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 text-white flex items-center justify-center font-bold text-lg">
              ✕
            </div>
            <div>
              <h2 className="text-base font-black text-red-900 uppercase">Order Was Cancelled</h2>
              <p className="text-xs text-red-800">
                {order.cancelReason ? `Reason: ${order.cancelReason}` : 'This order has been cancelled and closed.'}
              </p>
            </div>
          </div>
          <p className="text-xs text-[#1D1D1B]/80 font-sans">
            If you need further help or placed this by accident, visit counter staff or place a new order below.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onNewOrder}
              className="px-5 py-2.5 bg-[#1D1D1B] hover:bg-[#333330] text-white font-mono text-xs font-black uppercase border-2 border-[#1D1D1B] transition-colors"
            >
              Start New Order
            </button>
          </div>
        </div>
      )}

      {/* Hero Status Card */}
      <div className={`bg-[#FDFCFB] p-6 border-2 ${isCancelled ? 'border-[#1D1D1B]/40 opacity-75' : 'border-[#1D1D1B] shadow-lg'} space-y-6`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#1D1D1B] pb-5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-2xl font-mono font-black text-[#1D1D1B] tracking-tight">
                {order.orderNumber}
              </span>
              <span
                className={`px-2.5 py-0.5 font-mono text-xs font-black uppercase tracking-wide border-2 ${
                  order.status === 'pending_cash'
                    ? 'bg-[#FFD54F] text-[#1D1D1B] border-[#1D1D1B]'
                    : order.status === 'ready'
                    ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B] animate-pulse'
                    : order.status === 'completed'
                    ? 'bg-[#E8E6E1] text-[#1D1D1B] border-[#1D1D1B]'
                    : order.status === 'cancelled'
                    ? 'bg-red-600 text-white border-red-700'
                    : 'bg-[#1D1D1B] text-white border-[#1D1D1B]'
                }`}
              >
                {order.status === 'pending_cash' && 'Awaiting Cash Payment'}
                {order.status === 'cash_received' && 'Cash Verified'}
                {order.status === 'preparing' && 'Kitchen Preparing'}
                {order.status === 'ready' && 'Ready for Pickup'}
                {order.status === 'completed' && 'Order Completed'}
                {order.status === 'cancelled' && 'Cancelled'}
              </span>
            </div>
            <p className="text-xs font-mono text-[#1D1D1B]/70 mt-1 uppercase">
              {order.diningDetails.diningOption === 'dine_in'
                ? `Table #${order.diningDetails.tableNumber} • Table Dining`
                : `Takeaway Pickup for ${order.diningDetails.customerName}`}
            </p>
          </div>

          {/* Cashier Verification PIN Token */}
          {!isCancelled && (
            <div className="bg-[#1D1D1B] text-[#FAF9F6] px-4 py-3 border-2 border-[#1D1D1B] flex flex-col items-center justify-center">
              <span className="text-[10px] text-[#FFD54F] font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Cashier PIN
              </span>
              <span className="text-xl font-black tracking-widest font-mono text-[#FAF9F6]">
                {order.verificationPin}
              </span>
            </div>
          )}
        </div>

        {/* Status Stepper */}
        {!isCancelled && (
          <div className="space-y-2 font-mono">
            <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-black uppercase">
              <div className={currentStep >= 0 ? 'text-[#1D1D1B]' : 'text-[#1D1D1B]/30'}>
                1. Cash Due
              </div>
              <div className={currentStep >= 1 ? 'text-[#1D1D1B]' : 'text-[#1D1D1B]/30'}>
                2. Verified
              </div>
              <div className={currentStep >= 2 ? 'text-[#1D1D1B]' : 'text-[#1D1D1B]/30'}>
                3. Cooking
              </div>
              <div className={currentStep >= 3 ? 'text-[#1D1D1B] font-black' : 'text-[#1D1D1B]/30'}>
                4. Ready!
              </div>
            </div>

            <div className="w-full bg-[#E8E6E1] h-3 border-2 border-[#1D1D1B] flex">
              <div
                className={`h-full transition-all duration-500 ${
                  currentStep >= 3 ? 'bg-[#FFD54F]' : 'bg-[#1D1D1B]'
                }`}
                style={{
                  width:
                    currentStep === 0
                      ? '25%'
                      : currentStep === 1
                      ? '50%'
                      : currentStep === 2
                      ? '75%'
                      : '100%',
                }}
              />
            </div>
          </div>
        )}

        {/* Interactive Notice based on Status */}
        {order.status === 'pending_cash' && (
          <div className="space-y-3 font-mono">
            <div className="p-4 bg-[#FFD54F]/25 border-2 border-[#1D1D1B] flex items-start gap-3">
              <Banknote className="w-5 h-5 text-[#1D1D1B] shrink-0 mt-0.5" />
              <div className="text-xs text-[#1D1D1B] space-y-1">
                <p className="font-black text-sm uppercase">Please pay {cafeProfile.currencySymbol}{order.total.toFixed(2)} in cash at the counter</p>
                <p className="text-[#1D1D1B]/80 leading-relaxed">
                  Provide your PIN <strong>{order.verificationPin}</strong> or show the QR code below to the cashier to begin preparation immediately.
                  {order.diningDetails.needChange && order.diningDetails.cashTendered && (
                    <span className="block mt-1 font-bold text-[#1D1D1B]">
                      Cashier prepared with {cafeProfile.currencySymbol}{(order.diningDetails.changeAmount || 0).toFixed(2)} change for your {cafeProfile.currencySymbol}{order.diningDetails.cashTendered} bill.
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Customer Self-Cancel before cash received */}
            {!showCancelConfirmation ? (
              <div className="flex items-center justify-between p-3 bg-[#F5F4F0] border border-[#1D1D1B]/30 text-xs">
                <span className="text-[#1D1D1B]/70">Made a mistake or need to cancel?</span>
                <button
                  type="button"
                  onClick={() => setShowCancelConfirmation(true)}
                  className="px-2.5 py-1 bg-white hover:bg-red-50 text-red-700 border border-red-400 font-bold uppercase text-[11px] transition-colors"
                >
                  Cancel Order
                </button>
              </div>
            ) : (
              <div className="p-4 bg-red-50 border-2 border-red-600 space-y-3 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-red-900">
                    Are you sure you want to cancel this order?
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCancelConfirmation(false)}
                    className="text-xs font-bold text-red-900 hover:underline"
                  >
                    ✕ Close
                  </button>
                </div>
                
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-red-800">Select reason:</label>
                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    {['Changed mind', 'Ordered wrong items', 'Need to leave', 'Other'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSelectedCancelReason(r)}
                        className={`px-2 py-1.5 text-left border text-[11px] font-bold ${
                          selectedCancelReason === r
                            ? 'bg-red-600 text-white border-red-800'
                            : 'bg-white text-[#1D1D1B] border-red-300'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleConfirmCancel}
                    className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase border border-red-900"
                  >
                    Confirm Cancellation
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCancelConfirmation(false)}
                    className="px-4 py-2 bg-white hover:bg-gray-100 text-[#1D1D1B] text-xs font-bold uppercase border border-[#1D1D1B]"
                  >
                    Keep Order
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Live Prep Timer Card */}
        {(order.status === 'cash_received' || order.status === 'preparing') && (
          <div className="p-5 bg-[#1D1D1B] text-[#FAF9F6] border-2 border-[#1D1D1B] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#333330] text-[#FFD54F] flex items-center justify-center">
                <Flame className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <p className="text-[10px] font-mono font-bold text-[#FFD54F] uppercase tracking-widest">Kitchen In Progress</p>
                <p className="text-lg font-mono font-black text-white">
                  {minutesLeft > 0 || secondsLeft > 0 ? (
                    <span>~{minutesLeft}M {secondsLeft}S REMAINING</span>
                  ) : (
                    <span>PLATING UP NOW!</span>
                  )}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-mono text-[#FAF9F6]/60 block uppercase">Est. Prep</span>
              <span className="text-xs font-mono font-black text-[#FFD54F]">
                {order.totalEstimatedPrepTimeMinutes} MINS
              </span>
            </div>
          </div>
        )}

        {order.status === 'ready' && (
          <div className="p-5 bg-[#FFD54F] text-[#1D1D1B] border-2 border-[#1D1D1B] flex items-center justify-between animate-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#1D1D1B] text-[#FFD54F] flex items-center justify-center">
                <Bell className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-mono font-black uppercase">Order Is Ready for Serving!</p>
                <p className="text-xs font-mono text-[#1D1D1B]/80">
                  {order.diningDetails.diningOption === 'dine_in'
                    ? `Staff is bringing it to Table #${order.diningDetails.tableNumber}.`
                    : 'Please collect from the barista counter.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* QR Code for Cashier Scan */}
        {qrCodeDataUrl && order.status !== 'completed' && (
          <div className="pt-2 flex flex-col items-center justify-center text-center space-y-2">
            <div className="p-3 bg-[#FDFCFB] border-2 border-[#1D1D1B] shadow-xs">
              <img
                src={qrCodeDataUrl}
                alt="Order verification QR code"
                className="w-36 h-36"
              />
            </div>
            <p className="text-[11px] font-mono uppercase text-[#1D1D1B]/70 font-bold">
              Staff scan token • Order {order.orderNumber}
            </p>
          </div>
        )}
      </div>

      {/* Dine-In Extra Actions */}
      {order.diningDetails.diningOption === 'dine_in' && order.status !== 'completed' && (
        <div className="bg-[#FDFCFB] p-4 border-2 border-[#1D1D1B] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Utensils className="w-4 h-4 text-[#1D1D1B]" />
            <div>
              <p className="text-xs font-mono font-black uppercase text-[#1D1D1B]">Table #{order.diningDetails.tableNumber}</p>
              <p className="text-[11px] font-mono text-[#1D1D1B]/70">Complimentary iced water / napkins</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCallWater}
            disabled={waterRequested}
            className={`px-3 py-1.5 text-xs font-mono font-black uppercase border-2 border-[#1D1D1B] transition-all ${
              waterRequested
                ? 'bg-[#1D1D1B] text-white'
                : 'bg-[#FFD54F] text-[#1D1D1B] hover:bg-[#FFD54F]/80'
            }`}
          >
            {waterRequested ? '✓ Server Notified' : 'Request Water 💧'}
          </button>
        </div>
      )}

      {/* Order Items Receipt Breakdown */}
      <div className="bg-[#FDFCFB] p-6 border-2 border-[#1D1D1B] space-y-4 relative shadow-[4px_4px_0_0_#1D1D1B] before:content-[''] before:absolute before:-top-[6px] before:left-0 before:right-0 before:h-[12px] before:bg-[linear-gradient(-45deg,transparent_33.33%,#FDFCFB_33.33%,#FDFCFB_66.66%,transparent_66.66%),linear-gradient(45deg,transparent_33.33%,#FDFCFB_33.33%,#FDFCFB_66.66%,transparent_66.66%)] before:bg-[length:12px_12px] after:content-[''] after:absolute after:-bottom-[6px] after:left-0 after:right-0 after:h-[12px] after:bg-[linear-gradient(-45deg,transparent_33.33%,#FDFCFB_33.33%,#FDFCFB_66.66%,transparent_66.66%),linear-gradient(45deg,transparent_33.33%,#FDFCFB_33.33%,#FDFCFB_66.66%,transparent_66.66%)] after:bg-[length:12px_12px] font-mono">
        <h3 className="text-xs font-mono font-black uppercase text-[#1D1D1B] flex items-center justify-between pb-3 border-b-2 border-[#1D1D1B]">
          <span>Digital Cash Receipt</span>
          <span className="text-[10px] font-normal text-[#1D1D1B]/70">
            {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </h3>

        <div className="divide-y-2 divide-dashed divide-[#1D1D1B]/30 font-mono">
          {order.items.map((item) => (
            <div key={item.id} className="py-3 flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-black text-[#FFD54F] bg-[#1D1D1B] px-1.5 py-0.5">
                    {item.quantity}x
                  </span>
                  <span className="text-xs font-bold uppercase text-[#1D1D1B]">{item.menuItem.name}</span>
                  {/* Dish prep time */}
                  <span className="text-[10px] font-mono font-bold text-[#1D1D1B] bg-[#E8E6E1] px-1.5 py-0.5 border border-[#1D1D1B]/20">
                    ⏱️ {item.menuItem.prepTimeMinutes}m
                  </span>
                </div>
                {item.selectedOptions.length > 0 && (
                  <p className="text-[11px] text-[#1D1D1B]/70 mt-1 pl-6">
                    {item.selectedOptions.map((o) => o.optionName).join(', ')}
                  </p>
                )}
                {item.specialInstructions && (
                  <p className="text-[11px] text-[#1D1D1B] italic mt-0.5 pl-6 font-mono">
                    &ldquo;{item.specialInstructions}&rdquo;
                  </p>
                )}
              </div>
              <span className="text-xs font-mono font-black text-[#1D1D1B]">{cafeProfile.currencySymbol}{item.totalPrice.toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t-2 border-dashed border-[#1D1D1B] space-y-1.5 text-xs font-mono text-[#1D1D1B]">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{cafeProfile.currencySymbol}{order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Sales Tax ({(cafeProfile.taxRate * 100).toFixed(1)}%)</span>
            <span>{cafeProfile.currencySymbol}{order.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-black text-sm pt-2 border-t-2 border-[#1D1D1B]">
            <span>Total (Cash)</span>
            <span className="text-base">{cafeProfile.currencySymbol}{order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Start New Order Button */}
      <div className="text-center pt-2">
        <button
          type="button"
          onClick={onNewOrder}
          className="text-xs font-mono font-bold uppercase text-[#1D1D1B] hover:bg-[#FFD54F] px-3 py-1 border border-[#1D1D1B]"
        >
          Place Another Order
        </button>
      </div>
    </div>
  );
};
