import { useCafe } from '../context/CafeContext';
import React, { useState } from 'react';
import { MenuItem, CartItemOption } from '../types';
import { X, Clock, Plus, Minus, Check, Sparkles, ChefHat } from 'lucide-react';
import { sounds } from '../utils/audio';

interface ItemDetailModalProps {
  item: MenuItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (
    item: MenuItem,
    quantity: number,
    selectedOptions: CartItemOption[],
    specialInstructions: string
  ) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart,
}) => {
  const { cafeProfile } = useCafe();


  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<CartItemOption[]>(() => {
    // Pick default required choices
    const initial: CartItemOption[] = [];
    item?.optionGroups?.forEach((group) => {
      if (group.required && group.options.length > 0) {
        initial.push({
          groupName: group.name,
          optionName: group.options[0].name,
          price: group.options[0].price,
        });
      }
    });
    return initial;
  });
  const [instructions, setInstructions] = useState('');

  // Calculate unit price including options
  const optionsTotal = selectedOptions.reduce((sum, opt) => sum + opt.price, 0);
  const itemDiscount = item?.discountRate ? item.price * (item.discountRate / 100) : 0;
  const unitPrice = ((item?.price || 0) - itemDiscount) + optionsTotal;
  const totalPrice = unitPrice * quantity;

  const handleSelectOption = (groupName: string, optionName: string, optionPrice: number, isSingleSelect: boolean) => {
    sounds.playClick();
    if (isSingleSelect) {
      setSelectedOptions((prev) => [
        ...prev.filter((o) => o.groupName !== groupName),
        { groupName, optionName, price: optionPrice },
      ]);
    } else {
      setSelectedOptions((prev) => {
        const exists = prev.some((o) => o.groupName === groupName && o.optionName === optionName);
        if (exists) {
          return prev.filter((o) => !(o.groupName === groupName && o.optionName === optionName));
        } else {
          return [...prev, { groupName, optionName, price: optionPrice }];
        }
      });
    }
  };

  const handleAddToCart = () => {
    sounds.playClick();
    onAddToCart(item, quantity, selectedOptions, instructions);
    onClose();
  };

  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D1D1B]/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        id="item-detail-modal"
        className="bg-[#FDFCFB] text-[#1D1D1B] max-w-lg w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border-2 border-[#1D1D1B] animate-in zoom-in-95 duration-200"
      >
        {/* Modal Image Header */}
        <div className="relative aspect-[16/9] w-full bg-[#E8E6E1] border-b-2 border-[#1D1D1B]">
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 bg-[#1D1D1B] text-white flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Prep Time Ribbon */}
          <div className="absolute bottom-3 left-3 bg-[#1D1D1B] text-[#FFD54F] text-xs font-mono font-black uppercase px-3 py-1.5 flex items-center gap-1.5 border border-[#1D1D1B]">
            <Clock className="w-3.5 h-3.5 text-[#FFD54F]" />
            <span>EST. PREP: {item.prepTimeMinutes} MINS</span>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-xl font-black uppercase font-mono tracking-tight text-[#1D1D1B]">{item.name}</h2>
              {item.discountRate ? (
                <div className="flex flex-col items-end">
                  <span className="text-xs font-mono font-black text-[#1D1D1B]/50 line-through">
                    {cafeProfile.currencySymbol}{item.price.toFixed(2)}
                  </span>
                  <span className="text-xl font-mono font-black text-[#1D1D1B]">
                    {cafeProfile.currencySymbol}{(item.price - itemDiscount).toFixed(2)}
                  </span>
                </div>
              ) : (
                <span className="text-xl font-mono font-black text-[#1D1D1B]">
                  {cafeProfile.currencySymbol}{item.price.toFixed(2)}
                </span>
              )}
            </div>
            <p className="text-[#1D1D1B]/75 text-sm mt-1 leading-relaxed">{item.description}</p>
          </div>

          {/* Option Groups */}
          {item.optionGroups?.map((group) => {
            const isSingle = group.required || group.maxSelect === 1;
            return (
              <div key={group.id} className="space-y-3 pt-3 border-t-2 border-[#1D1D1B]/20">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs uppercase text-[#1D1D1B]">
                    {group.name}
                    {group.required && <span className="text-red-500 ml-1">*</span>}
                  </span>
                  <span className="text-[10px] font-mono uppercase text-[#1D1D1B]/60">
                    {group.required ? 'Required' : 'Optional'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.options.map((opt) => {
                    const isSelected = selectedOptions.some(
                      (o) => o.groupName === group.name && o.optionName === opt.name
                    );
                    return (
                      <button
                        key={opt.name}
                        type="button"
                        onClick={() => handleSelectOption(group.name, opt.name, opt.price, isSingle)}
                        className={`flex items-center justify-between p-3 border-2 text-left transition-all ${
                          isSelected
                            ? 'border-[#1D1D1B] bg-[#FFD54F]/25 text-[#1D1D1B] font-bold'
                            : 'border-[#1D1D1B]/20 hover:border-[#1D1D1B] text-[#1D1D1B] bg-[#FDFCFB]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-4 h-4 flex items-center justify-center ${
                              isSelected ? 'bg-[#1D1D1B] text-white' : 'border border-[#1D1D1B]/40'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 text-[#FFD54F]" />}
                          </div>
                          <span className="text-xs font-mono font-bold uppercase">{opt.name}</span>
                        </div>
                        {opt.price > 0 && (
                          <span className="text-xs font-mono font-black text-[#1D1D1B]">
                            +{cafeProfile.currencySymbol}{opt.price.toFixed(2)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Special Instructions */}
          <div className="pt-3 border-t-2 border-[#1D1D1B]/20">
            <label className="block text-xs font-mono font-bold uppercase text-[#1D1D1B] mb-1.5 flex items-center gap-1.5">
              <ChefHat className="w-3.5 h-3.5 text-[#1D1D1B]" />
              Kitchen Notes (Optional)
            </label>
            <input
              type="text"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g., Extra hot, oat milk, no ice..."
              className="w-full text-xs p-3 border-2 border-[#1D1D1B] bg-[#F5F4F0] focus:outline-none focus:bg-[#FDFCFB] font-mono"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 bg-[#F5F4F0] border-t-2 border-[#1D1D1B] flex items-center justify-between gap-4">
          {/* Quantity Stepper */}
          <div className="flex items-center gap-2 bg-[#FDFCFB] border-2 border-[#1D1D1B] p-1">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setQuantity((q) => Math.max(1, q - 1));
              }}
              className="w-8 h-8 bg-[#E8E6E1] hover:bg-[#1D1D1B] hover:text-white text-[#1D1D1B] flex items-center justify-center transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono font-black text-sm text-[#1D1D1B] w-6 text-center">{quantity}</span>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setQuantity((q) => q + 1);
              }}
              className="w-8 h-8 bg-[#E8E6E1] hover:bg-[#1D1D1B] hover:text-white text-[#1D1D1B] flex items-center justify-center transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add to Order Button */}
          {cafeProfile.isOnline === false ? (
            <div className="flex-1 py-3 px-4 bg-red-100 border-2 border-red-500 text-red-800 font-mono text-center text-xs font-black uppercase">
              <span>Ordering Paused by Cafe</span>
            </div>
          ) : cafeProfile.lastOrderActive && cafeProfile.lastOrderDeadlineTimestamp && Date.now() >= cafeProfile.lastOrderDeadlineTimestamp ? (
            <div className="flex-1 py-3 px-4 bg-red-100 border-2 border-red-500 text-red-800 font-mono text-center text-xs font-black uppercase">
              <span>Cutoff Passed • Orders Closed</span>
            </div>
          ) : (
            <button
              type="button"
              id="modal-add-to-cart-btn"
              onClick={handleAddToCart}
              className="flex-1 py-3.5 px-5 bg-[#1D1D1B] hover:bg-[#333330] active:scale-[0.98] text-white font-mono uppercase font-black text-xs border-2 border-[#1D1D1B] flex items-center justify-between shadow-md transition-all"
            >
              <span>Add to Order</span>
              <span className="bg-[#FFD54F] text-[#1D1D1B] px-2.5 py-0.5 font-mono font-black">
                {cafeProfile.currencySymbol}{totalPrice.toFixed(2)}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
