import { useCafe } from '../context/CafeContext';
import React from 'react';
import { MenuItem } from '../types';
import { Clock, Plus, Minus, Sparkles, Check, AlertCircle } from 'lucide-react';
import { sounds } from '../utils/audio';

interface MenuCardProps {
  item: MenuItem;
  quantityInCart: number;
  onOpenDetails: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  onQuickRemove: (item: MenuItem) => void;
}

export const MenuCard: React.FC<MenuCardProps> = ({
  item,
  quantityInCart,
  onOpenDetails,
  onQuickAdd,
  onQuickRemove,
}) => {
  const { cafeProfile } = useCafe();
  const discountedPrice = item.discountRate ? item.price * (1 - item.discountRate / 100) : item.price;

  const hasOptions = item.optionGroups && item.optionGroups.length > 0;

  const isLastOrderExpired = Boolean(
    cafeProfile.lastOrderActive &&
    cafeProfile.lastOrderDeadlineTimestamp &&
    Date.now() >= cafeProfile.lastOrderDeadlineTimestamp
  );
  const isOrderingDisabled = cafeProfile.isOnline === false || isLastOrderExpired;

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOrderingDisabled) {
      onOpenDetails(item);
      return;
    }
    sounds.playClick();
    if (hasOptions && quantityInCart === 0) {
      onOpenDetails(item);
    } else {
      onQuickAdd(item);
    }
  };

  const handleRemoveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    sounds.playClick();
    onQuickRemove(item);
  };

  return (
    <div
      id={`menu-item-${item.id}`}
      onClick={() => item.isAvailable && onOpenDetails(item)}
      className={`group relative bg-[#FDFCFB] border-2 transition-all duration-200 overflow-hidden flex flex-col justify-between ${
        item.isAvailable
          ? 'border-[#1D1D1B] hover:bg-[#F5F4F0] cursor-pointer shadow-[4px_4px_0_0_#1D1D1B] hover:shadow-[6px_6px_0_0_#1D1D1B] hover:-translate-y-1'
          : 'border-[#1D1D1B]/30 bg-[#E8E6E1]/50 opacity-60 cursor-not-allowed'
      }`}
    >
      {/* Image & Badges */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E8E6E1] border-b-2 border-[#1D1D1B]">
        <img
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 ${
            item.isAvailable ? 'group-hover:scale-105' : 'grayscale'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D1D1B]/70 via-transparent to-transparent pointer-events-none" />

        {/* Top Badges: Popular / Dietary */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 z-10 font-mono text-[10px] uppercase font-bold">
          {item.isPopular && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#FFD54F] text-[#1D1D1B] border border-[#1D1D1B]">
              <Sparkles className="w-3 h-3 fill-[#1D1D1B]" />
              Popular
            </span>
          )}
          {item.isVegetarian && (
            <span className="px-2 py-0.5 bg-[#FDFCFB] text-[#1D1D1B] border border-[#1D1D1B]">
              Veg
            </span>
          )}
          {item.isVegan && (
            <span className="px-2 py-0.5 bg-[#1D1D1B] text-white border border-[#1D1D1B]">
              Vegan
            </span>
          )}
          {item.isGlutenFree && (
            <span className="px-2 py-0.5 bg-[#E8E6E1] text-[#1D1D1B] border border-[#1D1D1B]">
              GF
            </span>
          )}
        </div>

        {/* Sold out overlay */}
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-[#1D1D1B]/80 flex items-center justify-center">
            <span className="px-3 py-1.5 bg-[#FFD54F] text-[#1D1D1B] text-xs font-mono font-black uppercase tracking-widest border-2 border-[#1D1D1B]">
              Sold Out Today
            </span>
          </div>
        )}

        {/* Price Tag in Image Corner */}
        <div className="absolute bottom-2.5 left-2.5 text-white font-mono font-black text-lg drop-shadow-md">
          {cafeProfile.currencySymbol}{item.price.toFixed(2)}
        </div>

        {/* PROMINENT PREPARATION TIME BADGE - Explicit Geometric Balance */}
        <div className="absolute bottom-2.5 right-2.5 z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#1D1D1B] text-[#FAF9F6] border border-[#FAF9F6]/40 font-mono text-[10px] font-bold uppercase tracking-wider">
            <div className="w-1.5 h-1.5 rounded-full bg-[#FFD54F]" />
            <span>Prep: {item.prepTimeMinutes} Mins</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="font-black text-[#1D1D1B] text-base sm:text-lg uppercase tracking-tight leading-snug">
              {item.name}
            </h3>
          </div>
          <p className="text-[#1D1D1B]/70 text-xs leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Footer info & Add Action */}
        <div className="pt-3 border-t border-[#1D1D1B]/15 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] font-mono text-[#1D1D1B]/70 uppercase font-bold">
            <span>{item.category}</span>
            {hasOptions && <span className="opacity-40">• Options</span>}
          </div>

          {/* Add / Quantity Stepper Button */}
          {item.isAvailable && (
            <div>
              {isOrderingDisabled ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.playClick();
                    onOpenDetails(item);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#E8E6E1] text-[#1D1D1B]/70 border border-[#1D1D1B]/30 text-[11px] font-mono font-bold uppercase transition-all hover:border-[#1D1D1B]"
                  title={isLastOrderExpired ? "Last order cutoff reached. Click to view item details." : "Store is offline for orders. Click to view item details."}
                >
                  <span>{isLastOrderExpired ? 'Cutoff Reached' : 'View Details'}</span>
                </button>
              ) : quantityInCart > 0 ? (
                <div
                  id={`cart-stepper-${item.id}`}
                  className="flex items-center gap-1.5 bg-[#1D1D1B] border-2 border-[#1D1D1B] p-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={handleRemoveClick}
                    className="w-7 h-7 bg-[#FDFCFB] text-[#1D1D1B] flex items-center justify-center hover:bg-[#E8E6E1] transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-mono font-black text-white px-1.5 min-w-5 text-center">
                    {quantityInCart}
                  </span>
                  <button
                    type="button"
                    onClick={handleAddClick}
                    className="w-7 h-7 bg-[#FFD54F] text-[#1D1D1B] flex items-center justify-center hover:bg-[#ffe082] transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  id={`add-btn-${item.id}`}
                  onClick={handleAddClick}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#1D1D1B] text-white hover:bg-[#333330] border-2 border-[#1D1D1B] text-xs font-mono font-black uppercase tracking-wider transition-all"
                >
                  <Plus className="w-3.5 h-3.5 text-[#FFD54F]" />
                  <span>Add</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
