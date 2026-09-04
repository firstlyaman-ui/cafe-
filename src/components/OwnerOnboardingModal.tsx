import React, { useState } from 'react';
import { 
  Sparkles, 
  Store, 
  ChefHat, 
  CheckCircle2, 
  ChevronRight, 
  QrCode, 
  DollarSign, 
  Lock, 
  Layers, 
  Camera, 
  X, 
  ArrowLeft,
  Smartphone,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { CafeProfile, MenuItem } from '../types';
import { CAFE_PRESET_TEMPLATES, CafePresetTemplate } from '../data/cafeTemplates';
import { createCafeInCloud, slugifyCafeId } from '../utils/firebase';
import { sounds } from '../utils/audio';

interface OwnerOnboardingModalProps {
  isOpen: boolean;
  initialCafeId?: string;
  initialTemplateId?: string;
  initialCafeName?: string;
  onClose: () => void;
  onCompleteOnboarding: (createdProfile: CafeProfile, createdMenuItems: MenuItem[]) => void;
  onOpenAiMenuScanner?: () => void;
}

export const OwnerOnboardingModal: React.FC<OwnerOnboardingModalProps> = ({
  isOpen,
  initialCafeId,
  initialTemplateId = 'specialty-espresso-lab',
  initialCafeName,
  onClose,
  onCompleteOnboarding,
  onOpenAiMenuScanner,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cafeSlug, setCafeSlug] = useState<string>(() => slugifyCafeId(initialCafeId || 'my-cafe-spot'));
  const [cafeName, setCafeName] = useState<string>(initialCafeName || 'The Artisan Roastery');
  const [tagline, setTagline] = useState<string>('Specialty Single-Origin Coffee & Fresh Bakes');
  const [currencySymbol, setCurrencySymbol] = useState<string>('$');
  const [currencyCode, setCurrencyCode] = useState<string>('USD');
  const [taxRate, setTaxRate] = useState<number>(8.5);
  const [estimatedTableCount, setEstimatedTableCount] = useState<number>(10);
  const [adminPin, setAdminPin] = useState<string>('8888');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(initialTemplateId);
  const [isDeploying, setIsDeploying] = useState<boolean>(false);

  if (!isOpen) return null;

  const selectedTemplate = CAFE_PRESET_TEMPLATES.find((t) => t.id === selectedTemplateId) || CAFE_PRESET_TEMPLATES[0];

  const handleFinishAndLaunch = async () => {
    sounds.playCashReceived();
    setIsDeploying(true);
    try {
      const finalSlug = slugifyCafeId(cafeSlug || 'my-cafe');
      
      const profileToSave: CafeProfile = {
        id: finalSlug,
        name: cafeName.trim() || 'My Café',
        tagline: tagline.trim() || selectedTemplate.tagline,
        address: 'Downtown Main Street',
        phoneNumber: '+1 555-0100',
        taxRate: Number(taxRate) || 0,
        currencySymbol: currencySymbol || '$',
        currencyCode: currencyCode || 'USD',
        cashPolicyNotice: 'Please pay at counter upon ordering or when food arrives.',
        topBannerMessage: '✨ Welcome to our contactless digital menu! Freshly prepared on order.',
        estimatedTableCount: Number(estimatedTableCount) || 10,
        isOnline: true,
        adminPassword: adminPin || '8888',
      };

      const dishesToSave: MenuItem[] = selectedTemplate.menuItems.map((item, index) => ({
        ...item,
        id: `dish-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 4)}`,
      }));

      await createCafeInCloud(finalSlug, profileToSave, dishesToSave);
      
      // Notify parent app
      onCompleteOnboarding(profileToSave, dishesToSave);
    } catch (err: any) {
      alert(`Onboarding setup error: ${err?.message || err}`);
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs font-mono overflow-y-auto">
      <div className="bg-[#FDFCFB] border-4 border-[#1D1D1B] max-w-2xl w-full flex flex-col shadow-[8px_8px_0px_0px_#1D1D1B] my-auto animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 bg-[#1D1D1B] text-[#FDFCFB] flex items-center justify-between border-b-2 border-[#1D1D1B]">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[#FFD54F] text-[#1D1D1B]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-[#FFD54F] tracking-widest block">
                Quick Setup Wizard
              </span>
              <h3 className="font-black text-sm sm:text-base uppercase tracking-wider text-white">
                Launch Your Digital Café Menu
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#FFD54F] hover:bg-[#333330] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="bg-[#E8E6E1] border-b-2 border-[#1D1D1B] px-6 py-3 flex items-center justify-between text-xs font-bold uppercase">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-[#1D1D1B]' : 'text-gray-400'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 1 ? 'bg-[#1D1D1B] text-[#FFD54F]' : 'bg-gray-300 text-gray-600'}`}>
              1
            </span>
            <span>Branding & Currency</span>
          </div>

          <ChevronRight className="w-4 h-4 text-gray-400" />

          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-[#1D1D1B]' : 'text-gray-400'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 2 ? 'bg-[#1D1D1B] text-[#FFD54F]' : 'bg-gray-300 text-gray-600'}`}>
              2
            </span>
            <span>Starter Dishes</span>
          </div>

          <ChevronRight className="w-4 h-4 text-gray-400" />

          <div className={`flex items-center gap-2 ${step >= 3 ? 'text-[#1D1D1B]' : 'text-gray-400'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 3 ? 'bg-[#1D1D1B] text-[#FFD54F]' : 'bg-gray-300 text-gray-600'}`}>
              3
            </span>
            <span>Launch Live</span>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 text-[#1D1D1B] max-h-[70vh] overflow-y-auto">
          
          {/* STEP 1: BRANDING & CURRENCY */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="bg-amber-50 border-2 border-amber-500 p-3.5 text-xs text-amber-950">
                <p className="font-bold">
                  👋 Welcome to your new contactless digital ordering system! Let's set up your business details in 30 seconds.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Café / Restaurant Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={cafeName}
                  onChange={(e) => setCafeName(e.target.value)}
                  placeholder="e.g. Copper Kettle Roastery"
                  className="w-full p-2.5 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono uppercase font-bold focus:bg-white focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Tagline / Subtitle
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. Specialty Espresso & Artisanal Bakes"
                  className="w-full p-2.5 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono focus:bg-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">
                    Currency Symbol
                  </label>
                  <select
                    value={currencySymbol}
                    onChange={(e) => {
                      setCurrencySymbol(e.target.value);
                      if (e.target.value === '$') setCurrencyCode('USD');
                      if (e.target.value === '€') setCurrencyCode('EUR');
                      if (e.target.value === '£') setCurrencyCode('GBP');
                      if (e.target.value === '¥') setCurrencyCode('JPY');
                      if (e.target.value === '₹') setCurrencyCode('INR');
                    }}
                    className="w-full p-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono font-bold"
                  >
                    <option value="$">$ (USD/CAD/AUD)</option>
                    <option value="€">€ (EUR)</option>
                    <option value="£">£ (GBP)</option>
                    <option value="¥">¥ (JPY)</option>
                    <option value="₹">₹ (INR)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">
                    Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={taxRate}
                    onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                    className="w-full p-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">
                    Total Tables Count
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={estimatedTableCount}
                    onChange={(e) => setEstimatedTableCount(parseInt(e.target.value, 10) || 10)}
                    className="w-full p-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase mb-1 flex items-center justify-between">
                  <span>Staff Terminal Master PIN</span>
                  <span className="text-[10px] text-gray-500">Default: 8888</span>
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  className="w-full p-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono font-bold tracking-widest"
                />
              </div>
            </div>
          )}

          {/* STEP 2: STARTER DISHES & TEMPLATE */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase text-[#1D1D1B]">
                  Select Starting Menu Template
                </h4>
                {onOpenAiMenuScanner && (
                  <button
                    type="button"
                    onClick={onOpenAiMenuScanner}
                    className="px-2.5 py-1 bg-purple-900 text-[#FFD54F] text-[10px] font-black uppercase flex items-center gap-1 border border-[#1D1D1B]"
                  >
                    <Camera className="w-3 h-3" />
                    <span>Scan Paper Menu Photo</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CAFE_PRESET_TEMPLATES.map((tmpl) => {
                  const isSelected = selectedTemplateId === tmpl.id;
                  return (
                    <div
                      key={tmpl.id}
                      onClick={() => setSelectedTemplateId(tmpl.id)}
                      className={`p-3.5 border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#FFD54F]/20 border-[#1D1D1B] shadow-[2px_2px_0px_0px_#1D1D1B]'
                          : 'bg-[#F5F4F0] border-[#1D1D1B]/30 hover:border-[#1D1D1B]'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span className="text-[9px] font-black uppercase text-purple-900">
                          {tmpl.categoryName}
                        </span>
                        <input
                          type="radio"
                          name="onboard_tmpl"
                          checked={isSelected}
                          onChange={() => setSelectedTemplateId(tmpl.id)}
                          className="accent-[#1D1D1B]"
                        />
                      </div>
                      <h5 className="text-xs font-black text-[#1D1D1B] mt-1">{tmpl.name}</h5>
                      <p className="text-[10px] text-[#1D1D1B]/70 mt-1 line-clamp-2">{tmpl.tagline}</p>
                      <div className="mt-2 text-[10px] font-bold text-[#1D1D1B] bg-white/60 p-1 border border-[#1D1D1B]/10">
                        {tmpl.menuItems.length} Signature Dishes Included
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: REVIEW & LAUNCH */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border-2 border-emerald-600 p-4 space-y-2">
                <div className="flex items-center gap-2 text-emerald-950">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <h4 className="text-sm font-black uppercase">Ready to Launch Live!</h4>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  Your isolated cloud database partition and table ordering links are configured.
                </p>
              </div>

              <div className="border-2 border-[#1D1D1B] p-4 bg-[#F5F4F0] space-y-2 text-xs">
                <div className="flex justify-between border-b border-[#1D1D1B]/20 pb-1.5">
                  <span className="font-bold uppercase text-[#1D1D1B]/60">Café Name:</span>
                  <span className="font-black uppercase text-[#1D1D1B]">{cafeName}</span>
                </div>
                <div className="flex justify-between border-b border-[#1D1D1B]/20 pb-1.5">
                  <span className="font-bold uppercase text-[#1D1D1B]/60">Unique Partition ID:</span>
                  <span className="font-mono font-bold text-purple-900">{cafeSlug}</span>
                </div>
                <div className="flex justify-between border-b border-[#1D1D1B]/20 pb-1.5">
                  <span className="font-bold uppercase text-[#1D1D1B]/60">Currency & Tax:</span>
                  <span className="font-bold text-[#1D1D1B]">{currencySymbol} ({currencyCode}) • {taxRate}% Tax</span>
                </div>
                <div className="flex justify-between border-b border-[#1D1D1B]/20 pb-1.5">
                  <span className="font-bold uppercase text-[#1D1D1B]/60">Initial Menu Dishes:</span>
                  <span className="font-bold text-[#1D1D1B]">{selectedTemplate.menuItems.length} Items ({selectedTemplate.name})</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold uppercase text-[#1D1D1B]/60">Staff Terminal PIN:</span>
                  <span className="font-mono font-bold text-[#1D1D1B]">{adminPin}</span>
                </div>
              </div>

              <div className="bg-purple-50 border-2 border-purple-900 p-3.5 text-xs text-purple-950 space-y-1">
                <div className="font-black uppercase flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-purple-700" />
                  What to do after launching:
                </div>
                <ul className="list-disc list-inside text-[11px] text-purple-900/80 space-y-0.5">
                  <li>Open the <strong>QR Code Station</strong> to print table tent cards #1-{estimatedTableCount}.</li>
                  <li>Use the <strong>Menu & Customizations</strong> tab to adjust prices, milk options, and dish images.</li>
                </ul>
              </div>
            </div>
          )}

        </div>

        {/* Footer Navigation */}
        <div className="p-4 bg-[#E8E6E1] border-t-2 border-[#1D1D1B] flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setStep((s) => (s - 1) as any);
              }}
              className="px-4 py-2 bg-white hover:bg-gray-100 text-[#1D1D1B] font-bold text-xs uppercase border-2 border-[#1D1D1B] flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setStep((s) => (s + 1) as any);
              }}
              className="px-5 py-2 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center gap-1.5 transition-transform active:scale-95"
            >
              <span>Next Step</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinishAndLaunch}
              disabled={isDeploying}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center gap-2 shadow-[2px_2px_0px_0px_#1D1D1B] transition-transform active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-[#FFD54F]" />
              <span>{isDeploying ? 'Launching Live Menu...' : 'Launch Live Menu Now'}</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
