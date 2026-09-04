import { useCafe } from '../context/CafeContext';
import React, { useState } from 'react';
import { DiningOption, OrderCustomerDetails, CartItem } from '../types';
import { 
  Utensils, 
  ShoppingBag, 
  Banknote, 
  Clock, 
  Users, 
  User, 
  Phone, 
  PackageCheck, 
  ChevronRight, 
  X, 
  AlertCircle,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { sounds } from '../utils/audio';

interface DiningOptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  totalAmount: number;
  maxPrepTimeMinutes: number;
  initialTableNumber: number | null;
  onConfirmDiningDetails: (details: OrderCustomerDetails) => void;
}

export const DiningOptionModal: React.FC<DiningOptionModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  totalAmount,
  maxPrepTimeMinutes,
  initialTableNumber,
  onConfirmDiningDetails,
}) => {
  const { cafeProfile } = useCafe();

  // If initialTableNumber exists, lock to dine_in; if null, lock to takeaway
  const [diningOption, setDiningOption] = useState<DiningOption>(
    initialTableNumber ? 'dine_in' : 'takeaway'
  );
  
  // Fixed Table dining state - locked to scanned QR table number
  const fixedTableNumber = initialTableNumber || 1;
  const [guestCount, setGuestCount] = useState<number>(2);
  const [tableNotes, setTableNotes] = useState<string>('');

  // Takeaway state
  const [customerName, setCustomerName] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [packPreference, setPackPreference] = useState<'paper_bag' | 'eco_box' | 'standard'>('paper_bag');

  // Cash Payment Preferences
  const [cashType, setCashType] = useState<'exact' | 'larger_bill'>('exact');
  const [tenderedBill, setTenderedBill] = useState<number>(() => {
    if (totalAmount <= 20) return 20;
    if (totalAmount <= 50) return 50;
    return 100;
  });

  const [validationError, setValidationError] = useState<string | null>(null);

  const changeDue = Math.max(0, tenderedBill - totalAmount);

  const handleOptionSwitch = (option: DiningOption) => {
    sounds.playClick();
    setDiningOption(option);
    setValidationError(null);
  };

  const handleProceed = () => {
    sounds.playClick();
    if (diningOption === 'takeaway' && !customerName.trim()) {
      setValidationError('Please enter customer name for takeaway pickup.');
      return;
    }

    const details: OrderCustomerDetails = {
      diningOption,
      tableNumber: diningOption === 'dine_in' ? fixedTableNumber : undefined,
      guestCount: diningOption === 'dine_in' ? guestCount : undefined,
      customerName: diningOption === 'takeaway' ? customerName.trim() : undefined,
      phoneNumber: diningOption === 'takeaway' ? phoneNumber.trim() : undefined,
      takeawayPackPreference: diningOption === 'takeaway' ? packPreference : undefined,
      cashTendered: cashType === 'larger_bill' ? tenderedBill : totalAmount,
      needChange: cashType === 'larger_bill' && changeDue > 0,
      changeAmount: cashType === 'larger_bill' ? changeDue : 0,
      notes: tableNotes.trim() || undefined,
    };

    onConfirmDiningDetails(details);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D1D1B]/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        id="dining-option-modal"
        className="bg-[#FDFCFB] text-[#1D1D1B] max-w-lg w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border-2 border-[#1D1D1B] animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#1D1D1B] text-[#FAF9F6] flex items-center justify-between border-b-2 border-[#1D1D1B]">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#FFD54F] font-bold">Step 1 of 2</span>
            <h2 className="text-base font-black uppercase tracking-wider">Select Dining Option</h2>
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
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Estimated Preparation Time Alert Box */}
          <div className="p-4 bg-[#F5F4F0] border-2 border-[#1D1D1B] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#1D1D1B] text-[#FFD54F] flex items-center justify-center font-bold">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-mono font-bold uppercase text-[#1D1D1B]">Est. Kitchen Prep Time</p>
                <p className="text-[11px] text-[#1D1D1B]/70">Calibrated against queue & longest item</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-black text-[#1D1D1B] bg-[#FFD54F] px-2.5 py-1 border border-[#1D1D1B]">
                ~{maxPrepTimeMinutes} MINS
              </span>
            </div>
          </div>

          {/* Option Selector: Dine-In vs Takeaway */}
          <div className="grid grid-cols-2 gap-3">
            {/* Table Dining Button */}
            <button
              type="button"
              id="opt-dine-in"
              onClick={() => handleOptionSwitch('dine_in')}
              className={`p-4 border-2 text-left transition-all flex flex-col items-start gap-2 relative ${
                diningOption === 'dine_in'
                  ? 'border-[#1D1D1B] bg-[#FFD54F]/20'
                  : 'border-[#1D1D1B]/20 hover:border-[#1D1D1B] bg-[#FDFCFB]'
              }`}
            >
              <div
                className={`w-9 h-9 flex items-center justify-center ${
                  diningOption === 'dine_in' ? 'bg-[#1D1D1B] text-white' : 'bg-[#E8E6E1] text-[#1D1D1B]'
                }`}
              >
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <p className="font-mono font-black text-xs uppercase text-[#1D1D1B]">Table Dining</p>
                <p className="text-[11px] text-[#1D1D1B]/70">Eat in at café table</p>
              </div>
              {diningOption === 'dine_in' && (
                <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-[#1D1D1B]" />
              )}
            </button>

            {/* Takeaway Button */}
            <button
              type="button"
              id="opt-takeaway"
              onClick={() => handleOptionSwitch('takeaway')}
              className={`p-4 border-2 text-left transition-all flex flex-col items-start gap-2 relative ${
                diningOption === 'takeaway'
                  ? 'border-[#1D1D1B] bg-[#FFD54F]/20'
                  : 'border-[#1D1D1B]/20 hover:border-[#1D1D1B] bg-[#FDFCFB]'
              }`}
            >
              <div
                className={`w-9 h-9 flex items-center justify-center ${
                  diningOption === 'takeaway' ? 'bg-[#1D1D1B] text-white' : 'bg-[#E8E6E1] text-[#1D1D1B]'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <p className="font-mono font-black text-xs uppercase text-[#1D1D1B]">Takeaway</p>
                <p className="text-[11px] text-[#1D1D1B]/70">Pick up at counter</p>
              </div>
              {diningOption === 'takeaway' && (
                <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-[#1D1D1B]" />
              )}
            </button>
          </div>

          {/* Dynamic Form based on Dining Option */}
          {diningOption === 'dine_in' ? (
            <div className="space-y-4 p-4 bg-[#F5F4F0] border-2 border-[#1D1D1B]">
              {/* FIXED / LOCKED TABLE IDENTIFIER */}
              <div className="p-3.5 bg-[#FDFCFB] border-2 border-[#1D1D1B] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#1D1D1B] text-[#FFD54F] flex items-center justify-center font-mono font-black text-base border border-[#1D1D1B]">
                    #{String(fixedTableNumber).padStart(2, '0')}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono font-black uppercase text-[#1D1D1B]">
                        Assigned Table #{fixedTableNumber}
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#1D1D1B] text-[#FFD54F] text-[9px] font-mono font-bold uppercase">
                        <Lock className="w-2.5 h-2.5" />
                        Fixed by QR
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-[#1D1D1B]/70 mt-0.5">
                      Food & beverages will be served directly to this table.
                    </p>
                  </div>
                </div>
              </div>

              {/* Guest Count */}
              <div>
                <label className="text-xs font-mono font-bold uppercase text-[#1D1D1B] mb-1.5 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#1D1D1B]" />
                  Guest Count at Table
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5, 6].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setGuestCount(count)}
                      className={`flex-1 py-1.5 font-mono text-xs font-bold border transition-colors ${
                        guestCount === count
                          ? 'bg-[#1D1D1B] text-white border-[#1D1D1B]'
                          : 'bg-[#FDFCFB] text-[#1D1D1B] border-[#1D1D1B]/20 hover:border-[#1D1D1B]'
                      }`}
                    >
                      {count}{count === 6 ? '+' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Seating / Table Notes */}
              <div>
                <label className="text-[11px] font-mono uppercase text-[#1D1D1B]/80 mb-1 block font-bold">
                  Special Table Request (Optional)
                </label>
                <input
                  type="text"
                  value={tableNotes}
                  onChange={(e) => setTableNotes(e.target.value)}
                  placeholder="e.g. Extra napkins, baby chair, hot water"
                  className="w-full text-xs p-2.5 bg-[#FDFCFB] border-2 border-[#1D1D1B] focus:outline-none font-mono"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4 p-4 bg-[#F5F4F0] border-2 border-[#1D1D1B]">
              <div>
                <label className="text-xs font-mono font-black uppercase text-[#1D1D1B] mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#1D1D1B]" />
                  Customer Name for Pickup <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="takeaway-customer-name"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="e.g. Alex Morgan"
                  className="w-full text-xs p-3 bg-[#FDFCFB] border-2 border-[#1D1D1B] focus:outline-none font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-mono font-bold uppercase text-[#1D1D1B] mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#1D1D1B]" />
                  Mobile Number (Optional)
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full text-xs p-2.5 bg-[#FDFCFB] border-2 border-[#1D1D1B] focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-mono font-bold uppercase text-[#1D1D1B] mb-1.5 flex items-center gap-1.5">
                  <PackageCheck className="w-3.5 h-3.5 text-[#1D1D1B]" />
                  Packaging Preference
                </label>
                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => setPackPreference('paper_bag')}
                    className={`p-2.5 border-2 font-bold uppercase flex items-center gap-2 ${
                      packPreference === 'paper_bag'
                        ? 'bg-[#1D1D1B] text-white border-[#1D1D1B]'
                        : 'bg-[#FDFCFB] border-[#1D1D1B]/20 text-[#1D1D1B]'
                    }`}
                  >
                    <span>🛍️ Kraft Bag</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPackPreference('eco_box')}
                    className={`p-2.5 border-2 font-bold uppercase flex items-center gap-2 ${
                      packPreference === 'eco_box'
                        ? 'bg-[#1D1D1B] text-white border-[#1D1D1B]'
                        : 'bg-[#FDFCFB] border-[#1D1D1B]/20 text-[#1D1D1B]'
                    }`}
                  >
                    <span>📦 Eco Box</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CASH ONLY PAYMENT NOTICE & CHANGE CALCULATOR */}
          <div className="p-4 bg-[#FFD54F]/20 border-2 border-[#1D1D1B] space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-[#1D1D1B] text-[#FFD54F] flex items-center justify-center shrink-0">
                <Banknote className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="text-xs font-mono uppercase font-black text-[#1D1D1B]">
                  Payment Method: Cash Only 💵
                </h4>
                <p className="text-xs text-[#1D1D1B]/80 leading-relaxed mt-0.5 font-mono">
                  Café policy: Hand cash to the cashier at the counter upon order placement.
                </p>
              </div>
            </div>

            {/* Cash Tender Preference */}
            <div className="pt-2 border-t border-[#1D1D1B]/20 space-y-2">
              <span className="text-xs font-mono uppercase font-bold text-[#1D1D1B]">Tender amount:</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCashType('exact')}
                  className={`p-2.5 border-2 font-mono text-xs font-bold uppercase transition-all ${
                    cashType === 'exact'
                      ? 'bg-[#1D1D1B] text-white border-[#1D1D1B]'
                      : 'bg-[#FDFCFB] text-[#1D1D1B] border-[#1D1D1B]/20'
                  }`}
                >
                  Exact Cash ({cafeProfile.currencySymbol}{totalAmount.toFixed(2)})
                </button>
                <button
                  type="button"
                  onClick={() => setCashType('larger_bill')}
                  className={`p-2.5 border-2 font-mono text-xs font-bold uppercase transition-all ${
                    cashType === 'larger_bill'
                      ? 'bg-[#1D1D1B] text-white border-[#1D1D1B]'
                      : 'bg-[#FDFCFB] text-[#1D1D1B] border-[#1D1D1B]/20'
                  }`}
                >
                  Need Change
                </button>
              </div>

              {cashType === 'larger_bill' && (
                <div className="p-3 bg-[#FDFCFB] border-2 border-[#1D1D1B] space-y-2 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#1D1D1B]/70 uppercase font-bold">Tender Bill:</span>
                    <div className="flex gap-1.5">
                      {[20, 50, 100].map((bill) => (
                        <button
                          key={bill}
                          type="button"
                          disabled={bill < totalAmount}
                          onClick={() => setTenderedBill(bill)}
                          className={`px-2.5 py-1 text-xs font-mono font-black border ${
                            tenderedBill === bill
                              ? 'bg-[#1D1D1B] text-white border-[#1D1D1B]'
                              : bill < totalAmount
                              ? 'opacity-30 cursor-not-allowed bg-stone-100 text-stone-400'
                              : 'bg-[#F5F4F0] text-[#1D1D1B] border-[#1D1D1B]/20'
                          }`}
                        >
                          ${bill}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono pt-1 border-t border-[#1D1D1B]/15">
                    <span className="text-[#1D1D1B]/70 uppercase font-bold">Cashier Change Due:</span>
                    <span className="font-mono font-black text-[#1D1D1B] text-sm">
                      {cafeProfile.currencySymbol}{changeDue.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Validation error if any */}
          {validationError && (
            <div className="p-3 bg-red-50 text-red-800 border-2 border-red-500 text-xs font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 bg-[#F5F4F0] border-t-2 border-[#1D1D1B] flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase text-[#1D1D1B]/60 block font-bold">Total (Cash)</span>
            <span className="text-xl font-mono font-black text-[#1D1D1B]">{cafeProfile.currencySymbol}{totalAmount.toFixed(2)}</span>
          </div>

          <button
            type="button"
            id="proceed-to-confirmation-btn"
            onClick={handleProceed}
            className="flex-1 py-3.5 px-5 bg-[#1D1D1B] hover:bg-[#333330] text-white font-mono uppercase font-black text-xs border-2 border-[#1D1D1B] flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            <span>Review & Confirm</span>
            <ChevronRight className="w-4 h-4 text-[#FFD54F]" />
          </button>
        </div>
      </div>
    </div>
  );
};

