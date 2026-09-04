import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, Hourglass, Bell, Sparkles } from 'lucide-react';
import { CafeProfile } from '../types';

interface LastOrderBannerProps {
  cafeProfile: CafeProfile;
  variant?: 'banner' | 'compact' | 'drawer';
  onExpire?: () => void;
}

export const LastOrderBanner: React.FC<LastOrderBannerProps> = ({
  cafeProfile,
  variant = 'banner',
  onExpire,
}) => {
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(() => {
    if (!cafeProfile.lastOrderActive || !cafeProfile.lastOrderDeadlineTimestamp) return 0;
    const diff = Math.floor((cafeProfile.lastOrderDeadlineTimestamp - Date.now()) / 1000);
    return Math.max(0, diff);
  });

  useEffect(() => {
    if (!cafeProfile.lastOrderActive || !cafeProfile.lastOrderDeadlineTimestamp) {
      setTimeLeftSeconds(0);
      return;
    }

    const calculateTimeLeft = () => {
      const diff = Math.floor((cafeProfile.lastOrderDeadlineTimestamp! - Date.now()) / 1000);
      if (diff <= 0) {
        setTimeLeftSeconds(0);
        if (onExpire) onExpire();
      } else {
        setTimeLeftSeconds(diff);
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [cafeProfile.lastOrderActive, cafeProfile.lastOrderDeadlineTimestamp, onExpire]);

  if (!cafeProfile.lastOrderActive || timeLeftSeconds <= 0) {
    return null;
  }

  const hours = Math.floor(timeLeftSeconds / 3600);
  const minutes = Math.floor((timeLeftSeconds % 3600) / 60);
  const seconds = timeLeftSeconds % 60;

  const isUrgent = timeLeftSeconds <= 900; // Under 15 minutes
  const isVeryUrgent = timeLeftSeconds <= 300; // Under 5 minutes

  // Compact variant for header or small cards
  if (variant === 'compact') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-black uppercase border-2 transition-all shadow-xs ${
          isVeryUrgent
            ? 'bg-red-600 text-white border-red-800 animate-pulse'
            : isUrgent
            ? 'bg-[#FFD54F] text-[#1D1D1B] border-[#1D1D1B]'
            : 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B]'
        }`}
      >
        <Hourglass className={`w-3.5 h-3.5 ${isUrgent ? 'animate-spin' : ''}`} />
        <span>Time Left: </span>
        <span className="font-mono tracking-wider">
          {hours > 0 ? `${hours}h ` : ''}
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </span>
      </div>
    );
  }

  // Drawer variant for cart checkout
  if (variant === 'drawer') {
    return (
      <div
        className={`p-3 border-2 font-mono text-xs space-y-1.5 ${
          isVeryUrgent
            ? 'bg-red-50 text-red-900 border-red-600 animate-pulse'
            : isUrgent
            ? 'bg-[#FFD54F]/25 text-[#1D1D1B] border-[#1D1D1B]'
            : 'bg-[#F5F4F0] text-[#1D1D1B] border-[#1D1D1B]'
        }`}
      >
        <div className="flex items-center justify-between font-black uppercase">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-red-600" />
            <span>Kitchen Last Order Window</span>
          </div>
          <span className="bg-[#1D1D1B] text-[#FFD54F] px-2 py-0.5 font-mono font-bold text-[11px]">
            Time Left: {hours > 0 ? `${hours}h ` : ''}
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
        </div>
        <p className="text-[11px] leading-tight text-[#1D1D1B]/80 normal-case">
          Please submit your order before the timer expires to ensure kitchen preparation.
        </p>
      </div>
    );
  }

  // Full Hero Banner variant for main customer menu
  return (
    <div
      id="last-order-call-banner"
      className={`border-2 p-4 sm:p-5 transition-all shadow-md ${
        isVeryUrgent
          ? 'bg-red-600 text-white border-[#1D1D1B]'
          : isUrgent
          ? 'bg-[#FFD54F] text-[#1D1D1B] border-[#1D1D1B]'
          : 'bg-[#1D1D1B] text-[#FAF9F6] border-[#1D1D1B]'
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left info */}
        <div className="flex items-start gap-3.5">
          <div
            className={`w-11 h-11 flex items-center justify-center shrink-0 border-2 ${
              isVeryUrgent
                ? 'bg-white text-red-600 border-white animate-bounce'
                : isUrgent
                ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B]'
                : 'bg-[#FFD54F] text-[#1D1D1B] border-[#FFD54F]'
            }`}
          >
            <Hourglass className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-2 py-0.5 text-[10px] font-mono font-black uppercase tracking-wider ${
                  isVeryUrgent
                    ? 'bg-white text-red-700'
                    : isUrgent
                    ? 'bg-[#1D1D1B] text-[#FFD54F]'
                    : 'bg-[#FFD54F] text-[#1D1D1B]'
                }`}
              >
                Kitchen Last Order Call
              </span>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-90 flex items-center gap-1">
                <Bell className="w-3 h-3" />
                Closing Soon
              </span>
            </div>

            <h3
              className={`text-sm sm:text-base font-black uppercase tracking-tight ${
                isVeryUrgent ? 'text-white' : isUrgent ? 'text-[#1D1D1B]' : 'text-white'
              }`}
            >
              {cafeProfile.lastOrderCustomMessage ||
                'Kitchen is accepting final orders for today! Place your order before time runs out.'}
            </h3>
            
            <p className="text-xs font-mono opacity-85">
              Orders placed after the cutoff will not be prepared by the kitchen.
            </p>
          </div>
        </div>

        {/* Right Countdown Clock Display */}
        <div className="shrink-0 flex items-center gap-3">
          <div
            className={`px-4 py-2.5 border-2 flex flex-col items-center justify-center ${
              isVeryUrgent
                ? 'bg-white text-red-700 border-white'
                : isUrgent
                ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B]'
                : 'bg-[#262624] text-[#FFD54F] border-[#3D3D3A]'
            }`}
          >
            <span className="text-[9px] font-mono font-bold uppercase tracking-widest opacity-80">
              Time Left
            </span>
            <div className="text-xl sm:text-2xl font-black font-mono tracking-widest flex items-center gap-1">
              {hours > 0 && (
                <>
                  <span>{String(hours).padStart(2, '0')}</span>
                  <span className="text-xs opacity-60">H</span>
                  <span className="opacity-40">:</span>
                </>
              )}
              <span>{String(minutes).padStart(2, '0')}</span>
              <span className="text-xs opacity-60">M</span>
              <span className="opacity-40">:</span>
              <span>{String(seconds).padStart(2, '0')}</span>
              <span className="text-xs opacity-60">S</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
