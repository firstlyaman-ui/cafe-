import React, { useState, useEffect } from 'react';
import { 
  UserPlus, 
  Sparkles, 
  QrCode, 
  Copy, 
  Check, 
  ExternalLink, 
  Download, 
  Printer, 
  Share2, 
  MessageSquare, 
  Mail, 
  RefreshCw, 
  Store, 
  Smartphone, 
  ChevronRight, 
  Layers, 
  Clock, 
  ShieldCheck,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import QRCode from 'qrcode';
import { CafeProfile, MenuItem, CafeRegistryEntry } from '../types';
import { CAFE_PRESET_TEMPLATES, CafePresetTemplate } from '../data/cafeTemplates';
import { createCafeInCloud, slugifyCafeId, syncCafeRegistryEntry } from '../utils/firebase';
import { sounds } from '../utils/audio';

export interface GeneratedInviteRecord {
  id: string;
  cafeId: string;
  suggestedName: string;
  ownerName?: string;
  templateId: string;
  currencySymbol: string;
  currencyCode: string;
  onboardingUrl: string;
  createdAt: number;
  isPreProvisioned?: boolean;
}

const INVITES_STORAGE_KEY = 'cafeqr_generated_invites_v1';

const PREFIXES = ['amber', 'copper', 'velvet', 'artisan', 'roast', 'urban', 'golden', 'zen', 'bloom', 'hazel', 'timber', 'rustic', 'cozy', 'cedar', 'craft'];
const SUFFIXES = ['brew', 'roasters', 'bistro', 'cafe', 'lab', 'loft', 'haven', 'corner', 'parlor', 'grind', 'depot', 'lounge', 'kitchen', 'station'];

function generateRandomSlug(): string {
  const p = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
  const s = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
  const num = Math.floor(100 + Math.random() * 900);
  return `${p}-${s}-${num}`;
}

interface InviteCafeSectionProps {
  currentCafeProfile: CafeProfile;
  onOpenMultiCafeHub?: () => void;
  onLaunchOnboardingDirectly?: (cafeId: string, templateId: string, initialName?: string) => void;
}

export const InviteCafeSection: React.FC<InviteCafeSectionProps> = ({
  currentCafeProfile,
  onOpenMultiCafeHub,
  onLaunchOnboardingDirectly,
}) => {
  // Form State
  const [cafeSlug, setCafeSlug] = useState<string>(() => generateRandomSlug());
  const [suggestedName, setSuggestedName] = useState<string>('');
  const [ownerName, setOwnerName] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('specialty-espresso-lab');
  const [currencySymbol, setCurrencySymbol] = useState<string>('$');
  const [currencyCode, setCurrencyCode] = useState<string>('USD');
  const [preProvisionNow, setPreProvisionNow] = useState<boolean>(true);
  
  // QR & Link State
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isProvisioning, setIsProvisioning] = useState<boolean>(false);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // History of generated invites
  const [invitesHistory, setInvitesHistory] = useState<GeneratedInviteRecord[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(INVITES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveInvitesToStorage = (records: GeneratedInviteRecord[]) => {
    setInvitesHistory(records);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(INVITES_STORAGE_KEY, JSON.stringify(records));
      } catch (e) {
        console.warn("Storage write error:", e);
      }
    }
  };

  // Helper to build URLs
  const getPublicBaseUrl = (): string => {
    if (typeof window !== 'undefined' && window.location.origin) {
      let origin = window.location.origin;
      if (origin.includes('ais-dev-')) {
        origin = origin.replace('ais-dev-', 'ais-pre-');
      }
      return origin.replace(/\/+$/, '');
    }
    return 'https://cafe-qr.app';
  };

  const currentSlug = slugifyCafeId(cafeSlug || 'new-cafe');
  const onboardingUrl = `${getPublicBaseUrl()}/?cafeId=${currentSlug}&onboard=true&tmpl=${selectedTemplateId}${suggestedName ? `&name=${encodeURIComponent(suggestedName)}` : ''}`;
  const customerMenuUrl = `${getPublicBaseUrl()}/?cafeId=${currentSlug}`;
  const staffPosUrl = `${getPublicBaseUrl()}/?cafeId=${currentSlug}&view=staff`;

  // Generate QR Code for Onboarding URL
  useEffect(() => {
    let isCancelled = false;
    const generateQr = async () => {
      setIsGenerating(true);
      try {
        const url = await QRCode.toDataURL(onboardingUrl, {
          width: 320,
          margin: 1.5,
          color: {
            dark: '#1D1D1B',
            light: '#FDFCFB',
          },
          errorCorrectionLevel: 'H',
        });
        if (!isCancelled) {
          setQrCodeDataUrl(url);
        }
      } catch (err) {
        console.error("Failed to generate QR code:", err);
      } finally {
        if (!isCancelled) setIsGenerating(false);
      }
    };

    generateQr();
    return () => {
      isCancelled = true;
    };
  }, [onboardingUrl]);

  // Randomize slug handler
  const handleRandomizeSlug = () => {
    sounds.playClick();
    const newSlug = generateRandomSlug();
    setCafeSlug(newSlug);
    setSuccessNotice(null);
  };

  const handleCopy = (text: string, key: string) => {
    sounds.playClick();
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // Download QR Code image
  const handleDownloadQr = () => {
    if (!qrCodeDataUrl) return;
    sounds.playClick();
    const a = document.createElement('a');
    a.href = qrCodeDataUrl;
    a.download = `invite-qr-${currentSlug}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Pre-provision or Save Invite record
  const handleCreateAndSaveInvite = async () => {
    sounds.playClick();
    setIsProvisioning(true);
    try {
      const template = CAFE_PRESET_TEMPLATES.find((t) => t.id === selectedTemplateId) || CAFE_PRESET_TEMPLATES[0];
      const finalName = suggestedName.trim() || `${template.name.split(' ')[0]} ${currentSlug.split('-')[1] || 'Cafe'}`;

      if (preProvisionNow) {
        const profileToCreate: CafeProfile = {
          id: currentSlug,
          name: finalName,
          tagline: template.tagline,
          address: 'Main St Bistro Walk',
          phoneNumber: '+1 555-0199',
          taxRate: template.taxRate,
          currencySymbol: currencySymbol,
          currencyCode: currencyCode,
          cashPolicyNotice: template.cashPolicyNotice,
          topBannerMessage: template.topBannerMessage,
          estimatedTableCount: template.estimatedTableCount || 10,
          isOnline: true,
          adminPassword: '8888',
        };

        const dishesToCreate: MenuItem[] = template.menuItems.map((item, idx) => ({
          ...item,
          id: `dish-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`
        }));

        await createCafeInCloud(currentSlug, profileToCreate, dishesToCreate);
        sounds.playCashReceived();
      }

      // Add to history
      const newRecord: GeneratedInviteRecord = {
        id: `inv-${Date.now()}`,
        cafeId: currentSlug,
        suggestedName: finalName,
        ownerName: ownerName.trim() || undefined,
        templateId: selectedTemplateId,
        currencySymbol,
        currencyCode,
        onboardingUrl,
        createdAt: Date.now(),
        isPreProvisioned: preProvisionNow,
      };

      const updated = [newRecord, ...invitesHistory.filter((i) => i.cafeId !== currentSlug)].slice(0, 15);
      saveInvitesToStorage(updated);

      setSuccessNotice(`🎉 Invitation generated for "${finalName}" (${currentSlug})!`);
      setTimeout(() => setSuccessNotice(null), 5000);
    } catch (err: any) {
      alert(`Provision error: ${err?.message || err}`);
    } finally {
      setIsProvisioning(false);
    }
  };

  const getWhatsAppInviteMessage = (): string => {
    const template = CAFE_PRESET_TEMPLATES.find((t) => t.id === selectedTemplateId) || CAFE_PRESET_TEMPLATES[0];
    const cafeTitle = suggestedName.trim() || template.name;
    return `👋 *Hello${ownerName ? ` ${ownerName}` : ''}! You are invited to launch your Digital QR Menu.*

🏪 *Your Cafe Space:* ${cafeTitle}
🔑 *Unique Cafe ID:* \`${currentSlug}\`

🚀 *Click below to onboard and customize your live menu:*
${onboardingUrl}

✨ *What's included in your system:*
1. 📱 *Instant Customer QR Menu:* Contactless table browsing & cash ordering.
2. 👨‍🍳 *Live Staff POS & Kitchen Display:* Real-time order tickets & 6-digit cash PIN verification.
3. 📸 *AI Menu Scanner:* Upload photos of physical paper menus to auto-extract dishes in 3 seconds.
4. 🖨️ *Table QR Card Generator:* 1-click printable tent cards for all your tables.

*Default Staff Master PIN:* \`8888\`

_Tap the link to set up your cafe menu in under 60 seconds!_`;
  };

  const getEmailSubject = (): string => {
    return `Invitation: Setup Your Digital QR Menu for ${suggestedName.trim() || currentSlug}`;
  };

  const handlePrintInvitePass = () => {
    sounds.playClick();
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to print invitation pass.');
      return;
    }

    const template = CAFE_PRESET_TEMPLATES.find((t) => t.id === selectedTemplateId) || CAFE_PRESET_TEMPLATES[0];
    const cafeTitle = suggestedName.trim() || template.name;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Cafe QR Onboarding Pass - ${currentSlug}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700;900&display=swap');
            body {
              font-family: 'JetBrains Mono', monospace;
              padding: 40px;
              color: #1D1D1B;
              background: #FAF9F6;
              text-align: center;
            }
            .pass-card {
              border: 4px solid #1D1D1B;
              background: #FFF;
              padding: 30px;
              max-width: 550px;
              margin: 0 auto;
              box-shadow: 8px 8px 0px 0px #1D1D1B;
            }
            .header {
              background: #1D1D1B;
              color: #FFD54F;
              padding: 12px;
              font-size: 16px;
              font-weight: 900;
              text-transform: uppercase;
              letter-spacing: 2px;
              margin-bottom: 20px;
            }
            .cafe-title {
              font-size: 22px;
              font-weight: 900;
              margin-bottom: 6px;
              text-transform: uppercase;
            }
            .slug-badge {
              display: inline-block;
              background: #FFD54F;
              color: #1D1D1B;
              padding: 4px 12px;
              font-weight: 900;
              font-size: 13px;
              border: 2px solid #1D1D1B;
              margin-bottom: 20px;
            }
            .qr-container {
              margin: 15px 0;
              padding: 10px;
              background: #F5F4F0;
              display: inline-block;
              border: 2px solid #1D1D1B;
            }
            .qr-container img {
              width: 220px;
              height: 220px;
              display: block;
            }
            .instructions {
              text-align: left;
              background: #F5F4F0;
              padding: 15px;
              border: 2px solid #1D1D1B;
              font-size: 11px;
              line-height: 1.6;
              margin-top: 20px;
            }
            .instructions strong {
              color: #000;
            }
            .pin-box {
              background: #1D1D1B;
              color: #FFF;
              padding: 8px;
              margin-top: 15px;
              font-size: 12px;
              font-weight: 900;
            }
            @media print {
              body { padding: 0; background: #FFF; }
              .pass-card { box-shadow: none; border-width: 3px; }
            }
          </style>
        </head>
        <body>
          <div class="pass-card">
            <div class="header">VIP Café Digital Menu Onboarding Pass</div>
            <div class="cafe-title">${cafeTitle}</div>
            <div class="slug-badge">Partition ID: ${currentSlug}</div>
            
            <div>
              <div class="qr-container">
                <img src="${qrCodeDataUrl}" alt="Onboarding QR Code" />
              </div>
            </div>

            <p style="font-size: 12px; font-weight: 700; margin: 8px 0;">
              Scan with phone camera to launch & configure your digital menu
            </p>

            <div class="instructions">
              <strong>Quick 3-Step Setup:</strong><br/>
              1. <strong>Scan:</strong> Point any smartphone camera at this QR code.<br/>
              2. <strong>Upload Menu:</strong> Snap a photo of your paper menu or choose dishes from our curated template.<br/>
              3. <strong>Print Table QR Cards:</strong> Open the Staff Terminal to print your Table #1-#12 QR tent cards!
            </div>

            <div class="pin-box">
              DEFAULT STAFF TERMINAL PIN: 8888
            </div>

            <p style="font-size: 10px; color: #666; margin-top: 15px;">
              Direct URL: ${onboardingUrl}
            </p>
          </div>
          <script>
            window.onload = () => { window.print(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const selectedTemplate = CAFE_PRESET_TEMPLATES.find((t) => t.id === selectedTemplateId) || CAFE_PRESET_TEMPLATES[0];

  return (
    <div className="space-y-6 font-mono text-[#1D1D1B]">
      {/* Top Banner */}
      <div className="bg-[#1D1D1B] text-[#FDFCFB] p-5 border-2 border-[#1D1D1B] shadow-[4px_4px_0px_0px_#1D1D1B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-[#FFD54F] text-[#1D1D1B] border border-[#1D1D1B] shrink-0">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 bg-[#FFD54F] text-[#1D1D1B]">
                Tenant Onboarding Portal
              </span>
              <span className="text-xs text-white/60">
                Independent Slug & Database Isolation
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-white mt-0.5">
              Invite New Café & Generate Onboarding QR
            </h2>
          </div>
        </div>

        {onOpenMultiCafeHub && (
          <button
            type="button"
            onClick={onOpenMultiCafeHub}
            className="px-3.5 py-2 bg-[#333330] hover:bg-[#444440] text-[#FFD54F] text-xs font-bold uppercase border border-white/20 flex items-center gap-1.5 transition-colors shrink-0"
          >
            <Store className="w-4 h-4" />
            <span>View All Client Cafes</span>
          </button>
        )}
      </div>

      {successNotice && (
        <div className="p-4 bg-emerald-100 border-2 border-emerald-600 text-emerald-950 text-xs font-bold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{successNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessNotice(null)}
            className="text-[10px] uppercase underline hover:text-emerald-800"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: Left Configuration Form, Right Live QR & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Unique ID & Concept Config (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Section 1: Unique Cafe Identifier Generator */}
          <div className="bg-white border-2 border-[#1D1D1B] p-5 shadow-[3px_3px_0px_0px_#1D1D1B] space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#1D1D1B] pb-2">
              <h3 className="text-xs font-black uppercase text-[#1D1D1B] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-700" />
                1. Unique Cafe ID & Partition Slug
              </h3>
              <span className="text-[10px] bg-purple-100 text-purple-900 font-bold px-2 py-0.5 border border-purple-300">
                Auto-Isolated DB
              </span>
            </div>

            {/* Generated Cafe Slug with Randomize button */}
            <div>
              <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1 flex items-center justify-between">
                <span>Unique Cafe ID (Slug) <span className="text-red-500">*</span></span>
                <span className="text-[10px] text-[#1D1D1B]/60 font-mono normal-case">
                  URL param: ?cafeId={currentSlug}
                </span>
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={cafeSlug}
                  onChange={(e) => setCafeSlug(slugifyCafeId(e.target.value))}
                  placeholder="e.g. copper-kettle-402"
                  className="flex-1 p-2.5 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono font-black text-purple-950 lowercase focus:outline-hidden focus:bg-white"
                />
                
                <button
                  type="button"
                  onClick={handleRandomizeSlug}
                  title="Generate a fresh memorable unique cafe ID"
                  className="px-3.5 py-2.5 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center gap-1.5 transition-transform active:scale-95 shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Randomize ID</span>
                </button>
              </div>
              <p className="text-[10px] text-[#1D1D1B]/60 mt-1">
                This unique slug isolates orders, menu items, table QR codes, and cashier PINs for this specific business.
              </p>
            </div>

            {/* Optional Proposed Business Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">
                  Proposed Café Name
                </label>
                <input
                  type="text"
                  value={suggestedName}
                  onChange={(e) => setSuggestedName(e.target.value)}
                  placeholder="e.g. Skyline Espresso Bar"
                  className="w-full p-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono uppercase font-bold focus:outline-hidden focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">
                  Owner / Contact Person
                </label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full p-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono font-bold focus:outline-hidden focus:bg-white"
                />
              </div>
            </div>

            {/* Regional Currency */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">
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
                  <option value="$">$ (USD / CAD / AUD)</option>
                  <option value="€">€ (EUR Euro)</option>
                  <option value="£">£ (GBP British Pound)</option>
                  <option value="¥">¥ (JPY Japanese Yen)</option>
                  <option value="₹">₹ (INR Indian Rupee)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">
                  Currency Code
                </label>
                <input
                  type="text"
                  readOnly
                  value={currencyCode}
                  className="w-full p-2 bg-gray-200 border-2 border-[#1D1D1B] text-xs font-mono font-bold"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Starter Concept Blueprint Selection */}
          <div className="bg-white border-2 border-[#1D1D1B] p-5 shadow-[3px_3px_0px_0px_#1D1D1B] space-y-3">
            <div className="flex items-center justify-between border-b-2 border-[#1D1D1B] pb-2">
              <h3 className="text-xs font-black uppercase text-[#1D1D1B] flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-700" />
                2. Starter Menu & Cuisine Concept
              </h3>
              <span className="text-[10px] text-[#1D1D1B]/70 font-mono">
                Owner can edit or replace via AI photo scan
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {CAFE_PRESET_TEMPLATES.map((tmpl) => {
                const isSelected = selectedTemplateId === tmpl.id;
                return (
                  <div
                    key={tmpl.id}
                    onClick={() => setSelectedTemplateId(tmpl.id)}
                    className={`p-3 border-2 cursor-pointer transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-[#FFD54F]/20 border-[#1D1D1B] shadow-[2px_2px_0px_0px_#1D1D1B]'
                        : 'bg-[#F5F4F0] border-[#1D1D1B]/30 hover:border-[#1D1D1B]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="invite_tmpl"
                      checked={isSelected}
                      onChange={() => setSelectedTemplateId(tmpl.id)}
                      className="mt-0.5 accent-[#1D1D1B]"
                    />
                    <div className="min-w-0">
                      <span className="text-[9px] font-black uppercase text-purple-900 block truncate">
                        {tmpl.categoryName}
                      </span>
                      <span className="text-xs font-black text-[#1D1D1B] block truncate">
                        {tmpl.name}
                      </span>
                      <span className="text-[10px] text-[#1D1D1B]/70 block mt-0.5">
                        {tmpl.currencySymbol} • {tmpl.menuItems.length} Signature Dishes Included
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Provisioning Option & Action */}
          <div className="bg-purple-50 border-2 border-purple-800 p-4 space-y-3">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-black uppercase text-purple-950">
              <input
                type="checkbox"
                checked={preProvisionNow}
                onChange={(e) => setPreProvisionNow(e.target.checked)}
                className="w-4 h-4 accent-purple-800 cursor-pointer"
              />
              <span>Pre-Provision in Firestore Cloud immediately</span>
            </label>
            <p className="text-[11px] text-purple-900/80 leading-relaxed">
              When enabled, the database document and default menu are seeded into Firestore right away. When the cafe owner scans the QR code, their digital menu loads instantly with no waiting.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCreateAndSaveInvite}
                disabled={isProvisioning}
                className="px-5 py-2.5 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center gap-2 shadow-[2px_2px_0px_0px_#1D1D1B] transition-transform active:scale-95"
              >
                <Sparkles className="w-4 h-4 text-[#FFD54F]" />
                <span>{isProvisioning ? 'Provisioning Cloud Space...' : 'Register & Save Invite'}</span>
              </button>

              {onLaunchOnboardingDirectly && (
                <button
                  type="button"
                  onClick={() => onLaunchOnboardingDirectly(currentSlug, selectedTemplateId, suggestedName)}
                  className="px-4 py-2.5 bg-white hover:bg-purple-100 text-purple-950 font-bold text-xs uppercase border-2 border-purple-900 flex items-center gap-1.5 transition-colors"
                >
                  <Smartphone className="w-3.5 h-3.5 text-purple-700" />
                  <span>Test Onboarding Flow Now</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live QR Code & Multi-Channel Distribution (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Main QR Card */}
          <div className="bg-[#FAF9F6] border-4 border-[#1D1D1B] p-5 shadow-[6px_6px_0px_0px_#1D1D1B] text-center space-y-4">
            <div className="border-b-2 border-[#1D1D1B] pb-2 text-left">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#1D1D1B]/60 block">
                Live Dynamic Invitation QR Code
              </span>
              <h3 className="text-sm font-black uppercase text-[#1D1D1B] truncate">
                {suggestedName || `Cafe: ${currentSlug}`}
              </h3>
            </div>

            {/* QR Visual Canvas */}
            <div className="bg-white p-4 border-2 border-[#1D1D1B] inline-block mx-auto shadow-inner relative group">
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="Onboarding QR Code"
                  className="w-52 h-52 object-contain mx-auto transition-transform group-hover:scale-[1.02]"
                />
              ) : (
                <div className="w-52 h-52 flex items-center justify-center text-xs text-[#1D1D1B]/50 font-bold">
                  {isGenerating ? 'Generating QR...' : 'Loading QR Code...'}
                </div>
              )}

              <div className="mt-2 text-[10px] font-black uppercase bg-[#FFD54F] text-[#1D1D1B] py-1 border border-[#1D1D1B]">
                SCAN TO ONBOARD DIGITAL MENU
              </div>
            </div>

            {/* Link Box & Copy */}
            <div className="text-left space-y-1.5">
              <label className="text-[10px] font-black uppercase text-[#1D1D1B]/70 block">
                Owner Onboarding URL:
              </label>
              <div className="bg-[#1D1D1B] text-[#FFD54F] p-2.5 text-[11px] font-mono flex items-center justify-between gap-2">
                <span className="truncate">{onboardingUrl}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(onboardingUrl, 'onboard_link')}
                  className="px-2 py-0.5 bg-white/20 hover:bg-white text-black hover:text-black text-[10px] font-black uppercase border border-white/30 shrink-0"
                >
                  {copiedKey === 'onboard_link' ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handlePrintInvitePass}
                className="py-2 px-3 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center justify-center gap-1.5 transition-transform active:scale-95"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invite Pass</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadQr}
                className="py-2 px-3 bg-white hover:bg-[#F5F4F0] text-[#1D1D1B] font-bold text-xs uppercase border-2 border-[#1D1D1B] flex items-center justify-center gap-1.5 transition-transform active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG</span>
              </button>
            </div>

            {/* Multi-Channel Handover Buttons */}
            <div className="border-t-2 border-[#1D1D1B] pt-3 space-y-2 text-left">
              <label className="text-[10px] font-black uppercase text-[#1D1D1B]/70 block">
                Direct Handover Channels:
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(getWhatsAppInviteMessage())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 bg-[#25D366] hover:bg-[#20bd5a] text-white font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center justify-center gap-1.5 transition-transform active:scale-95 text-center"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Send WhatsApp</span>
                </a>

                <a
                  href={`mailto:?subject=${encodeURIComponent(getEmailSubject())}&body=${encodeURIComponent(getWhatsAppInviteMessage())}`}
                  className="py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center justify-center gap-1.5 transition-transform active:scale-95 text-center"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Send Email</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(getWhatsAppInviteMessage(), 'invite_text')}
                className="w-full py-1.5 bg-[#F5F4F0] hover:bg-gray-200 text-[#1D1D1B] font-bold text-[11px] uppercase border border-[#1D1D1B] flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedKey === 'invite_text' ? 'Invite Message Copied!' : 'Copy Full Invite Text'}</span>
              </button>
            </div>
          </div>

          {/* Quick Explainer Box */}
          <div className="bg-amber-50 border-2 border-amber-600 p-4 space-y-1.5">
            <h4 className="text-xs font-black uppercase text-amber-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              What Happens When The Owner Scans?
            </h4>
            <p className="text-[11px] text-amber-950/80 leading-relaxed">
              The owner lands directly in their branded setup wizard. They can tweak dish prices, upload photos from their phone gallery, add new categories, and immediately launch live table QR ordering.
            </p>
          </div>
        </div>
      </div>

      {/* RECENT GENERATED INVITATIONS TABLE */}
      {invitesHistory.length > 0 && (
        <div className="bg-white border-2 border-[#1D1D1B] p-5 shadow-[4px_4px_0px_0px_#1D1D1B] space-y-3">
          <div className="flex items-center justify-between border-b-2 border-[#1D1D1B] pb-2">
            <h3 className="text-xs font-black uppercase text-[#1D1D1B] flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-700" />
              Recent Generated Cafe Invitations ({invitesHistory.length})
            </h3>
            
            <button
              type="button"
              onClick={() => {
                if (confirm('Clear invitation history?')) {
                  saveInvitesToStorage([]);
                }
              }}
              className="text-[10px] text-red-600 hover:underline uppercase font-bold flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear History</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#1D1D1B] text-[#FFD54F] uppercase text-[10px]">
                  <th className="p-2 border border-[#1D1D1B]">Café Name</th>
                  <th className="p-2 border border-[#1D1D1B]">Unique Cafe ID</th>
                  <th className="p-2 border border-[#1D1D1B]">Owner / Note</th>
                  <th className="p-2 border border-[#1D1D1B]">Created</th>
                  <th className="p-2 border border-[#1D1D1B] text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invitesHistory.map((item) => (
                  <tr key={item.id} className="border-b border-[#1D1D1B]/20 hover:bg-[#F5F4F0]">
                    <td className="p-2 font-bold uppercase text-[#1D1D1B]">
                      {item.suggestedName}
                    </td>
                    <td className="p-2 font-mono text-purple-900 font-bold">
                      {item.cafeId}
                    </td>
                    <td className="p-2 text-[#1D1D1B]/70">
                      {item.ownerName || '—'}
                    </td>
                    <td className="p-2 text-[#1D1D1B]/60 text-[10px]">
                      {new Date(item.createdAt).toLocaleDateString()} {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-2 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopy(item.onboardingUrl, `hist_${item.id}`)}
                          className="px-2 py-1 bg-[#1D1D1B] text-[#FFD54F] text-[10px] font-black uppercase"
                        >
                          {copiedKey === `hist_${item.id}` ? 'Copied!' : 'Copy Link'}
                        </button>

                        <a
                          href={item.onboardingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 bg-[#F5F4F0] hover:bg-gray-300 text-[#1D1D1B] border border-[#1D1D1B]"
                          title="Open onboarding link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
