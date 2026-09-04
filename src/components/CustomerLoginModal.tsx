import React, { useState } from 'react';
import { User, Smartphone, ArrowRight, UserCircle2 } from 'lucide-react';
import { useCafe } from '../context/CafeContext';

interface CustomerLoginModalProps {
  isOpen: boolean;
  onLogin: (profile: { isGuest: boolean; mobileNumber?: string; points?: number }) => void;
}

export function CustomerLoginModal({ isOpen, onLogin }: CustomerLoginModalProps) {
  const { cafeProfile } = useCafe();
  const [mobileNumber, setMobileNumber] = useState('');

  if (!isOpen) return null;

  const handleGuest = () => {
    onLogin({ isGuest: true });
  };

  const handleMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mobileNumber.length >= 10) {
      // Simulate checking points in a real backend, we'll assign random points for demo
      const randomPoints = Math.floor(Math.random() * 200) + 50;
      onLogin({ isGuest: false, mobileNumber, points: randomPoints });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D1D1B]/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FDFCFB] w-full max-w-sm p-6 sm:p-8 border-4 border-[#1D1D1B] shadow-[8px_8px_0px_0px_#1D1D1B] relative flex flex-col animate-in zoom-in-95 duration-300">
        
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="w-16 h-16 bg-[#1D1D1B] flex items-center justify-center border-4 border-[#1D1D1B] mb-4">
            <User className="w-8 h-8 text-[#FFD54F]" />
          </div>
          <h2 className="text-xl font-mono font-black uppercase text-[#1D1D1B] tracking-tight text-center leading-tight">
            Welcome to<br/>{cafeProfile.name}
          </h2>
          <p className="text-[10px] font-mono uppercase text-[#1D1D1B]/70 mt-2 text-center font-bold">
            Log in to earn loyalty points
          </p>
        </div>

        <form onSubmit={handleMobileSubmit} className="space-y-4 font-mono">
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
              <Smartphone className="w-5 h-5 text-[#1D1D1B]/50" />
            </div>
            <input
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
              placeholder="Mobile Number"
              className="w-full pl-10 pr-4 py-3 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-base font-black tracking-widest text-[#1D1D1B] focus:outline-none focus:bg-white transition-colors"
              autoFocus
            />
          </div>
          
          <button
            type="submit"
            disabled={mobileNumber.length < 10}
            className="w-full py-3.5 bg-[#1D1D1B] disabled:bg-[#1D1D1B]/50 hover:bg-[#333330] text-[#FFD54F] uppercase font-black text-xs border-2 border-[#1D1D1B] flex items-center justify-center gap-2 shadow-[4px_4px_0_0_#1D1D1B] hover:shadow-[2px_2px_0_0_#1D1D1B] transition-all active:translate-y-1 disabled:shadow-none disabled:translate-y-0"
          >
            <span>Login for Rewards</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="my-6 relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t-2 border-dashed border-[#1D1D1B]/20"></div>
          </div>
          <span className="relative bg-[#FDFCFB] px-3 text-[10px] font-mono font-bold uppercase text-[#1D1D1B]/50">Or</span>
        </div>
        
        <button
          onClick={handleGuest}
          className="w-full py-3.5 bg-[#F5F4F0] hover:bg-[#E8E6E1] text-[#1D1D1B] uppercase font-black text-xs border-2 border-[#1D1D1B] flex items-center justify-center gap-2 transition-all active:translate-y-1"
        >
          <UserCircle2 className="w-4 h-4" />
          <span>Continue as Guest</span>
        </button>
        
        <div className="mt-6 text-center">
          <button 
            type="button"
            onClick={() => onLogin({ isGuest: true })}
            className="text-[10px] font-mono font-bold uppercase text-[#1D1D1B]/40 hover:text-[#1D1D1B] underline underline-offset-2"
          >
            Staff Access
          </button>
        </div>
      </div>
    </div>
  );
}
