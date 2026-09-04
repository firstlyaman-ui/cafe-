import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Plus, 
  Copy, 
  ExternalLink, 
  Share2, 
  Printer, 
  Download, 
  Upload, 
  Trash2, 
  Layers, 
  Check, 
  Sparkles, 
  Smartphone, 
  Utensils, 
  MessageSquare, 
  Mail, 
  QrCode, 
  ShieldCheck, 
  X, 
  RefreshCw, 
  ChevronRight,
  Globe,
  Sliders,
  Store,
  ArrowRight
} from 'lucide-react';
import QRCode from 'qrcode';
import { CafeProfile, MenuItem, CafeRegistryEntry } from '../types';
import { CAFE_PRESET_TEMPLATES } from '../data/cafeTemplates';
import { 
  fetchCafeRegistry, 
  subscribeToCafeRegistry, 
  createCafeInCloud, 
  deleteCafeFromCloud, 
  cloneCafeInCloud,
  slugifyCafeId,
  syncToCloud,
  fetchFromCloud
} from '../utils/firebase';
import { sounds } from '../utils/audio';

interface MultiCafeHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCafeProfile: CafeProfile;
  activeMenuItems: MenuItem[];
  onSwitchCafe: (cafeId: string, profile: CafeProfile, items: MenuItem[]) => void;
}

export const MultiCafeHubModal: React.FC<MultiCafeHubModalProps> = ({
  isOpen,
  onClose,
  activeCafeProfile,
  activeMenuItems,
  onSwitchCafe,
}) => {
  const [activeTab, setActiveTab] = useState<'cafes' | 'create' | 'handover' | 'batch_qr'>('cafes');
  const [registeredCafes, setRegisteredCafes] = useState<CafeRegistryEntry[]>([]);
  const [selectedCafeForAction, setSelectedCafeForAction] = useState<CafeRegistryEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // New Cafe Form State
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newTagline, setNewTagline] = useState('');
  const [newCurrencySymbol, setNewCurrencySymbol] = useState('$');
  const [newCurrencyCode, setNewCurrencyCode] = useState('USD');
  const [newTaxRate, setNewTaxRate] = useState(0.08);
  const [newTableCount, setNewTableCount] = useState(12);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('specialty-espresso-lab');
  const [cloneFromCurrent, setCloneFromCurrent] = useState(false);

  // Clone Modal State
  const [isCloneModalOpen, setIsCloneModalOpen] = useState(false);
  const [cloneTargetCafe, setCloneTargetCafe] = useState<CafeRegistryEntry | null>(null);
  const [cloneNewSlug, setCloneNewSlug] = useState('');
  const [cloneNewName, setCloneNewName] = useState('');

  // Batch QR State
  const [qrBatchDataUrls, setQrBatchDataUrls] = useState<{ label: string; table: number | 'takeaway'; url: string; qr: string }[]>([]);
  const [batchTableCount, setBatchTableCount] = useState<number>(activeCafeProfile.estimatedTableCount || 10);
  const [isGeneratingBatch, setIsGeneratingBatch] = useState(false);

  // Load registered cafes
  useEffect(() => {
    if (!isOpen) return;

    // Fetch initial
    fetchCafeRegistry().then((entries) => {
      if (entries.length === 0) {
        // Seed active cafe
        const initialEntry: CafeRegistryEntry = {
          id: activeCafeProfile.id || 'primary-store',
          name: activeCafeProfile.name,
          tagline: activeCafeProfile.tagline,
          currencySymbol: activeCafeProfile.currencySymbol,
          currencyCode: activeCafeProfile.currencyCode,
          taxRate: activeCafeProfile.taxRate,
          address: activeCafeProfile.address,
          phoneNumber: activeCafeProfile.phoneNumber,
          estimatedTableCount: activeCafeProfile.estimatedTableCount || 10,
          isOnline: activeCafeProfile.isOnline !== false,
          dishCount: activeMenuItems.length,
          updatedAt: Date.now(),
        };
        setRegisteredCafes([initialEntry]);
        syncToCloud(initialEntry.id, activeCafeProfile, activeMenuItems);
      } else {
        setRegisteredCafes(entries);
      }
    });

    const unsub = subscribeToCafeRegistry((entries) => {
      if (entries.length > 0) {
        setRegisteredCafes(entries);
      }
    });

    return () => unsub();
  }, [isOpen, activeCafeProfile, activeMenuItems]);

  // Auto-fill slug from name in Create form
  const handleNameChange = (val: string) => {
    setNewName(val);
    if (!newSlug || newSlug === slugifyCafeId(newName)) {
      setNewSlug(slugifyCafeId(val));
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

  const getCustomerUrl = (cafeId: string, table?: number | 'takeaway'): string => {
    const base = getPublicBaseUrl();
    const params = new URLSearchParams();
    params.set('cafeId', cafeId);
    if (table === 'takeaway') {
      params.set('takeaway', 'true');
    } else if (typeof table === 'number') {
      params.set('table', String(table));
    }
    return `${base}/?${params.toString()}`;
  };

  const getStaffUrl = (cafeId: string): string => {
    const base = getPublicBaseUrl();
    return `${base}/?cafeId=${cafeId}&view=staff`;
  };

  // Copy helper
  const handleCopy = (text: string, key: string) => {
    sounds.playClick();
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Switch active cafe
  const handleSwitchToCafe = async (cafe: CafeRegistryEntry) => {
    try {
      setIsLoading(true);
      sounds.playClick();
      const cloudData = await fetchFromCloud(cafe.id);
      if (cloudData && cloudData.profile && cloudData.menuItems) {
        onSwitchCafe(cafe.id, cloudData.profile, cloudData.menuItems);
        // Update URL query
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          url.searchParams.set('cafeId', cafe.id);
          window.history.pushState({}, '', url.toString());
        }
        sounds.playCashReceived();
        onClose();
      } else {
        alert(`Could not load cafe profile for "${cafe.name}". Creating fallback setup.`);
      }
    } catch (e: any) {
      alert(`Error loading cafe: ${e?.message || e}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Create new cafe
  const handleCreateCafe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      alert('Please enter a cafe name.');
      return;
    }
    const slug = slugifyCafeId(newSlug || newName);
    if (!slug) {
      alert('Please enter a valid cafe slug ID.');
      return;
    }

    try {
      setIsLoading(true);
      sounds.playClick();

      let startingDishes: MenuItem[] = [];
      let startingProfile: CafeProfile;

      if (cloneFromCurrent) {
        startingDishes = activeMenuItems.map((item, i) => ({
          ...item,
          id: `dish-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 4)}`
        }));
        startingProfile = {
          ...activeCafeProfile,
          id: slug,
          name: newName,
          tagline: newTagline || activeCafeProfile.tagline,
          currencySymbol: newCurrencySymbol,
          currencyCode: newCurrencyCode,
          taxRate: newTaxRate,
          estimatedTableCount: newTableCount,
        };
      } else {
        const template = CAFE_PRESET_TEMPLATES.find((t) => t.id === selectedTemplateId) || CAFE_PRESET_TEMPLATES[0];
        startingDishes = template.menuItems.map((item, i) => ({
          ...item,
          id: `dish-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 4)}`
        }));
        startingProfile = {
          id: slug,
          name: newName,
          tagline: newTagline || template.tagline,
          address: 'Main St Bistro Walk',
          phoneNumber: '+1 555-0199',
          taxRate: newTaxRate,
          currencySymbol: newCurrencySymbol,
          currencyCode: newCurrencyCode,
          cashPolicyNotice: template.cashPolicyNotice,
          topBannerMessage: template.topBannerMessage,
          estimatedTableCount: newTableCount,
          isOnline: true,
          adminPassword: '8888',
        };
      }

      await createCafeInCloud(slug, startingProfile, startingDishes);
      sounds.playCashReceived();
      alert(`🎉 Cafe "${newName}" successfully created! Switching context to new cafe.`);
      onSwitchCafe(slug, startingProfile, startingDishes);

      // Update URL query
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('cafeId', slug);
        window.history.pushState({}, '', url.toString());
      }

      onClose();
    } catch (err: any) {
      alert(`Failed to create cafe: ${err?.message || err}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Clone Cafe handler
  const handleExecuteClone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloneTargetCafe || !cloneNewName.trim()) return;
    const slug = slugifyCafeId(cloneNewSlug || cloneNewName);

    try {
      setIsLoading(true);
      sounds.playClick();
      const res = await cloneCafeInCloud(cloneTargetCafe.id, slug, cloneNewName);
      sounds.playCashReceived();
      alert(`🎉 Branch "${cloneNewName}" cloned successfully!`);
      setIsCloneModalOpen(false);
      onSwitchCafe(slug, res.profile, res.menuItems);
      onClose();
    } catch (err: any) {
      alert(`Failed to clone cafe: ${err?.message || err}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Delete Cafe handler
  const handleDeleteCafe = async (cafe: CafeRegistryEntry) => {
    if (cafe.id === activeCafeProfile.id && registeredCafes.length <= 1) {
      alert("Cannot delete the only active cafe.");
      return;
    }
    const confirmed = confirm(`Are you sure you want to delete "${cafe.name}" (${cafe.id})? This will delete its menu and orders.`);
    if (!confirmed) return;

    try {
      setIsLoading(true);
      await deleteCafeFromCloud(cafe.id);
      setRegisteredCafes((prev) => prev.filter((c) => c.id !== cafe.id));
      sounds.playClick();
      alert(`Cafe "${cafe.name}" removed.`);
    } catch (err: any) {
      alert(`Error deleting cafe: ${err?.message || err}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Export Cafe JSON
  const handleExportCafeJson = async (cafe: CafeRegistryEntry) => {
    try {
      const data = await fetchFromCloud(cafe.id);
      if (!data || !data.profile) {
        alert("Failed to fetch cafe data for export.");
        return;
      }
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cafe-${cafe.id}-backup.json`;
      a.click();
      URL.revokeObjectURL(url);
      sounds.playClick();
    } catch (e: any) {
      alert(`Export error: ${e?.message || e}`);
    }
  };

  // Batch QR Generation
  const generateBatchQRs = async (cafe: CafeProfile | CafeRegistryEntry, count: number) => {
    setIsGeneratingBatch(true);
    const results: { label: string; table: number | 'takeaway'; url: string; qr: string }[] = [];

    // 1. Takeaway Counter
    const takeawayUrl = getCustomerUrl(cafe.id, 'takeaway');
    const takeawayQr = await QRCode.toDataURL(takeawayUrl, {
      width: 240,
      margin: 1.5,
      color: { dark: '#1D1D1B', light: '#FDFCFB' }
    });
    results.push({
      label: 'Takeaway & Pickup Counter',
      table: 'takeaway',
      url: takeawayUrl,
      qr: takeawayQr
    });

    // 2. Tables 1..N
    for (let i = 1; i <= count; i++) {
      const tableUrl = getCustomerUrl(cafe.id, i);
      const tableQr = await QRCode.toDataURL(tableUrl, {
        width: 240,
        margin: 1.5,
        color: { dark: '#1D1D1B', light: '#FDFCFB' }
      });
      results.push({
        label: `Table #${i}`,
        table: i,
        url: tableUrl,
        qr: tableQr
      });
    }

    setQrBatchDataUrls(results);
    setIsGeneratingBatch(false);
  };

  // Generate batch QR on tab switch or count change
  useEffect(() => {
    if (activeTab === 'batch_qr') {
      const target = selectedCafeForAction || activeCafeProfile;
      generateBatchQRs(target, batchTableCount);
    }
  }, [activeTab, batchTableCount, selectedCafeForAction, activeCafeProfile]);

  const filteredCafes = registeredCafes.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || (c.tagline && c.tagline.toLowerCase().includes(q));
  });

  const targetHandoverCafe = selectedCafeForAction || registeredCafes.find((c) => c.id === activeCafeProfile.id) || registeredCafes[0];

  const getWhatsAppMessageText = (cafe: CafeRegistryEntry | CafeProfile): string => {
    const custUrl = getCustomerUrl(cafe.id);
    const stfUrl = getStaffUrl(cafe.id);
    return `☕ *Welcome to your Digital QR Menu & Cashier POS System!*

🏪 *Store:* ${cafe.name}
${cafe.tagline ? `📌 *Tagline:* ${cafe.tagline}\n` : ''}
📱 *Customer QR Menu Link:*
${custUrl}

👨‍🍳 *Staff POS & Kitchen Terminal Link:*
${stfUrl}

🔑 *Default Staff PIN:* 8888 (Change anytime in Staff Terminal -> Settings)

*Quick Start Guide:*
1. Open the Staff POS link on your counter tablet/laptop.
2. In the "QR Cards" tab, print out your Table QR stands for tables 1 to ${cafe.estimatedTableCount || 10}.
3. Customers scan the QR code to browse, choose dishes, and submit orders.
4. When customers pay cash at your counter, enter their 6-digit order verification code on your Staff POS to verify and print tickets.

_Powered by Cloud QR Ordering System_`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs font-mono animate-in fade-in">
      <div className="bg-[#FDFCFB] border-4 border-[#1D1D1B] max-w-5xl w-full max-h-[92vh] flex flex-col shadow-[10px_10px_0px_0px_#1D1D1B] overflow-hidden">
        
        {/* Modal Top Banner */}
        <div className="p-4 sm:p-5 bg-[#1D1D1B] text-[#FDFCFB] flex items-center justify-between border-b-4 border-[#1D1D1B] shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#FFD54F] text-[#1D1D1B] border border-[#1D1D1B]">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 bg-[#FFD54F] text-[#1D1D1B]">
                  Developer & Agency Portal
                </span>
                <span className="text-xs text-white/60">
                  {registeredCafes.length} Client {registeredCafes.length === 1 ? 'Café' : 'Cafés'} Connected
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-white mt-0.5">
                Multi-Café Management & Client Distribution Hub
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-[#333330] text-[#FFD54F] border border-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-[#F5F4F0] border-b-2 border-[#1D1D1B] px-4 py-2 flex items-center justify-between overflow-x-auto gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('cafes')}
              className={`px-3.5 py-2 text-xs font-black uppercase flex items-center gap-2 border-2 transition-all ${
                activeTab === 'cafes'
                  ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B] shadow-[2px_2px_0px_0px_#1D1D1B]'
                  : 'bg-white text-[#1D1D1B] border-[#1D1D1B]/40 hover:border-[#1D1D1B]'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>All Client Cafes ({registeredCafes.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('create')}
              className={`px-3.5 py-2 text-xs font-black uppercase flex items-center gap-2 border-2 transition-all ${
                activeTab === 'create'
                  ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B] shadow-[2px_2px_0px_0px_#1D1D1B]'
                  : 'bg-white text-[#1D1D1B] border-[#1D1D1B]/40 hover:border-[#1D1D1B]'
              }`}
            >
              <Plus className="w-4 h-4 text-green-600" />
              <span>+ Provision New Cafe</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('handover')}
              className={`px-3.5 py-2 text-xs font-black uppercase flex items-center gap-2 border-2 transition-all ${
                activeTab === 'handover'
                  ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B] shadow-[2px_2px_0px_0px_#1D1D1B]'
                  : 'bg-white text-[#1D1D1B] border-[#1D1D1B]/40 hover:border-[#1D1D1B]'
              }`}
            >
              <Share2 className="w-4 h-4 text-purple-600" />
              <span>Client Handover & Links</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('batch_qr')}
              className={`px-3.5 py-2 text-xs font-black uppercase flex items-center gap-2 border-2 transition-all ${
                activeTab === 'batch_qr'
                  ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B] shadow-[2px_2px_0px_0px_#1D1D1B]'
                  : 'bg-white text-[#1D1D1B] border-[#1D1D1B]/40 hover:border-[#1D1D1B]'
              }`}
            >
              <Printer className="w-4 h-4 text-amber-600" />
              <span>Printable Table QR Pack</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="text-[11px] text-[#1D1D1B]/70 uppercase font-bold">Active:</span>
            <span className="px-2 py-0.5 bg-[#FFD54F] border border-[#1D1D1B] font-black text-[11px] uppercase truncate max-w-[160px]">
              {activeCafeProfile.name}
            </span>
          </div>
        </div>

        {/* Modal Main Content Area */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-[#FDFCFB]">
          
          {/* TAB 1: ALL CLIENT CAFES DIRECTORY */}
          {activeTab === 'cafes' && (
            <div className="space-y-6">
              {/* Search and Top Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by cafe name, slug ID, or concept..."
                    className="w-full pl-9 pr-4 py-2.5 bg-white border-2 border-[#1D1D1B] text-xs font-mono uppercase focus:outline-hidden focus:bg-[#FFD54F]/10 placeholder:normal-case"
                  />
                  <Store className="w-4 h-4 text-[#1D1D1B]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('create')}
                    className="px-4 py-2.5 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center gap-2 transition-transform active:scale-95 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create New Cafe</span>
                  </button>
                </div>
              </div>

              {/* Cafes Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCafes.map((cafe) => {
                  const isActive = cafe.id === activeCafeProfile.id;
                  const custUrl = getCustomerUrl(cafe.id);
                  const stfUrl = getStaffUrl(cafe.id);

                  return (
                    <div
                      key={cafe.id}
                      className={`p-4 border-2 transition-all relative flex flex-col justify-between ${
                        isActive
                          ? 'bg-[#FFD54F]/15 border-[#1D1D1B] shadow-[4px_4px_0px_0px_#1D1D1B]'
                          : 'bg-white border-[#1D1D1B]/40 hover:border-[#1D1D1B] hover:shadow-[3px_3px_0px_0px_#1D1D1B]'
                      }`}
                    >
                      {/* Card Header */}
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="font-black text-sm uppercase text-[#1D1D1B] tracking-tight">
                                {cafe.name}
                              </h3>
                              {isActive && (
                                <span className="px-1.5 py-0.5 bg-[#1D1D1B] text-[#FFD54F] text-[9px] font-black uppercase tracking-wider">
                                  ● CURRENT ACTIVE
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#1D1D1B]/70 line-clamp-1 mt-0.5">
                              {cafe.tagline || 'Single origin beans & artisan dishes'}
                            </p>
                          </div>

                          <span className="text-[10px] font-mono font-bold bg-[#F5F4F0] px-2 py-1 border border-[#1D1D1B]/30 text-[#1D1D1B] shrink-0">
                            {cafe.currencySymbol} ({cafe.currencyCode})
                          </span>
                        </div>

                        {/* Metadata Pills */}
                        <div className="grid grid-cols-3 gap-1.5 py-2 my-2 border-y border-[#1D1D1B]/15 text-[10px] text-[#1D1D1B]">
                          <div>
                            <span className="text-[#1D1D1B]/60 block uppercase text-[9px]">Slug ID</span>
                            <span className="font-bold font-mono truncate block text-purple-800">
                              {cafe.id}
                            </span>
                          </div>
                          <div>
                            <span className="text-[#1D1D1B]/60 block uppercase text-[9px]">Menu Items</span>
                            <span className="font-bold font-mono block">
                              {cafe.dishCount || 0} Dishes
                            </span>
                          </div>
                          <div>
                            <span className="text-[#1D1D1B]/60 block uppercase text-[9px]">Tables</span>
                            <span className="font-bold font-mono block">
                              {cafe.estimatedTableCount || 10} Tables
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card Action Buttons */}
                      <div className="space-y-2 pt-2">
                        {/* Primary Launch / Switch */}
                        <div className="grid grid-cols-2 gap-2">
                          {isActive ? (
                            <div className="py-2 px-3 bg-[#1D1D1B] text-[#FFD54F] text-center font-black text-xs uppercase flex items-center justify-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>Active Context</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSwitchToCafe(cafe)}
                              disabled={isLoading}
                              className="py-2 px-3 bg-[#1D1D1B] hover:bg-[#333330] text-white hover:text-[#FFD54F] font-black text-xs uppercase border border-[#1D1D1B] flex items-center justify-center gap-1 transition-colors"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                              <span>Switch to Cafe</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCafeForAction(cafe);
                              setActiveTab('handover');
                            }}
                            className="py-2 px-3 bg-purple-50 hover:bg-purple-100 text-purple-950 font-bold text-xs uppercase border border-purple-900 flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Share2 className="w-3.5 h-3.5 text-purple-700" />
                            <span>Client Handover</span>
                          </button>
                        </div>

                        {/* Secondary utility actions */}
                        <div className="flex items-center justify-between gap-1 text-[11px] pt-1 text-[#1D1D1B]/80">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCafeForAction(cafe);
                              setBatchTableCount(cafe.estimatedTableCount || 10);
                              setActiveTab('batch_qr');
                            }}
                            className="hover:text-black font-bold uppercase flex items-center gap-1 px-1.5 py-1 hover:bg-[#F5F4F0]"
                            title="Generate and print table QR stand cards"
                          >
                            <Printer className="w-3 h-3 text-amber-700" />
                            <span>QR Pack</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setCloneTargetCafe(cafe);
                              setCloneNewName(`${cafe.name} (Branch 2)`);
                              setCloneNewSlug(`${cafe.id}-branch-2`);
                              setIsCloneModalOpen(true);
                            }}
                            className="hover:text-black font-bold uppercase flex items-center gap-1 px-1.5 py-1 hover:bg-[#F5F4F0]"
                            title="Duplicate menu & setup to a new cafe branch"
                          >
                            <Layers className="w-3 h-3 text-blue-700" />
                            <span>Clone</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleExportCafeJson(cafe)}
                            className="hover:text-black font-bold uppercase flex items-center gap-1 px-1.5 py-1 hover:bg-[#F5F4F0]"
                            title="Download JSON backup file"
                          >
                            <Download className="w-3 h-3 text-gray-700" />
                            <span>JSON</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteCafe(cafe)}
                            className="hover:text-red-700 font-bold uppercase flex items-center gap-1 px-1.5 py-1 hover:bg-red-50 text-red-600"
                            title="Delete this cafe tenant"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: PROVISION NEW CAFE TENANT WIZARD */}
          {activeTab === 'create' && (
            <form onSubmit={handleCreateCafe} className="max-w-2xl mx-auto space-y-5">
              <div className="bg-purple-50 border-2 border-purple-800 p-4 space-y-1">
                <h3 className="text-xs font-black uppercase text-purple-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-700" />
                  Instant Multi-Tenant Provisioning (Zero Re-deployments)
                </h3>
                <p className="text-[11px] text-purple-900/80">
                  Provision a new cafe brand in seconds. It gets isolated Firestore database partitions, custom currencies, and dedicated QR links.
                </p>
              </div>

              {/* Basic Details */}
              <div className="space-y-3 bg-white p-4 border-2 border-[#1D1D1B]">
                <h4 className="text-xs font-black uppercase text-[#1D1D1B] border-b pb-1">
                  1. Brand Identity & Scoping
                </h4>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">
                    Café Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Copper Kettle Roasters"
                    className="w-full p-2.5 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono uppercase font-bold focus:outline-hidden focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1 flex items-center justify-between">
                    <span>Café Slug ID (URL Partition) <span className="text-red-500">*</span></span>
                    <span className="text-[10px] text-[#1D1D1B]/60 font-mono normal-case">
                      Link: ?cafeId={newSlug || 'slug'}
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newSlug}
                    onChange={(e) => setNewSlug(slugifyCafeId(e.target.value))}
                    placeholder="e.g. copper-kettle"
                    className="w-full p-2.5 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono lowercase font-bold focus:outline-hidden focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">
                    Tagline / Subtitle
                  </label>
                  <input
                    type="text"
                    value={newTagline}
                    onChange={(e) => setNewTagline(e.target.value)}
                    placeholder="e.g. Single Origin Pour-Over, Sourdough & Nitro Brew"
                    className="w-full p-2.5 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono uppercase focus:outline-hidden focus:bg-white"
                  />
                </div>
              </div>

              {/* Currency & Tax */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 border-2 border-[#1D1D1B]">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">
                    Currency Symbol
                  </label>
                  <select
                    value={newCurrencySymbol}
                    onChange={(e) => {
                      setNewCurrencySymbol(e.target.value);
                      if (e.target.value === '$') setNewCurrencyCode('USD');
                      if (e.target.value === '€') setNewCurrencyCode('EUR');
                      if (e.target.value === '£') setNewCurrencyCode('GBP');
                      if (e.target.value === '¥') setNewCurrencyCode('JPY');
                      if (e.target.value === '₹') setNewCurrencyCode('INR');
                    }}
                    className="w-full p-2.5 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono font-bold"
                  >
                    <option value="$">$ (USD / CAD / AUD)</option>
                    <option value="€">€ (EUR Euro)</option>
                    <option value="£">£ (GBP British Pound)</option>
                    <option value="¥">¥ (JPY Japanese Yen)</option>
                    <option value="₹">₹ (INR Indian Rupee)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">
                    Sales Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="0.30"
                    value={newTaxRate}
                    onChange={(e) => setNewTaxRate(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">
                    Table Count
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={newTableCount}
                    onChange={(e) => setNewTableCount(parseInt(e.target.value, 10) || 10)}
                    className="w-full p-2.5 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono font-bold"
                  />
                </div>
              </div>

              {/* Starter Template Selection */}
              <div className="bg-white p-4 border-2 border-[#1D1D1B] space-y-3">
                <h4 className="text-xs font-black uppercase text-[#1D1D1B] border-b pb-1">
                  2. Starter Menu & Concept Blueprint
                </h4>

                <div className="flex items-center gap-3 pb-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold uppercase">
                    <input
                      type="radio"
                      checked={!cloneFromCurrent}
                      onChange={() => setCloneFromCurrent(false)}
                      className="accent-[#1D1D1B]"
                    />
                    <span>Curated Concept Template</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold uppercase text-purple-900">
                    <input
                      type="radio"
                      checked={cloneFromCurrent}
                      onChange={() => setCloneFromCurrent(true)}
                      className="accent-[#1D1D1B]"
                    />
                    <span>Clone from current cafe ({activeCafeProfile.name})</span>
                  </label>
                </div>

                {!cloneFromCurrent && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {CAFE_PRESET_TEMPLATES.map((tmpl) => (
                      <label
                        key={tmpl.id}
                        onClick={() => setSelectedTemplateId(tmpl.id)}
                        className={`p-3 border-2 cursor-pointer transition-all flex items-start gap-2.5 ${
                          selectedTemplateId === tmpl.id
                            ? 'bg-[#FFD54F]/20 border-[#1D1D1B] shadow-[2px_2px_0px_0px_#1D1D1B]'
                            : 'bg-[#F5F4F0] border-[#1D1D1B]/30 hover:border-[#1D1D1B]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="preset_tmpl"
                          checked={selectedTemplateId === tmpl.id}
                          onChange={() => setSelectedTemplateId(tmpl.id)}
                          className="mt-0.5 accent-[#1D1D1B]"
                        />
                        <div>
                          <span className="text-[10px] font-black uppercase text-purple-800 block">
                            {tmpl.categoryName}
                          </span>
                          <span className="text-xs font-bold text-[#1D1D1B] block">
                            {tmpl.name}
                          </span>
                          <span className="text-[10px] text-[#1D1D1B]/70 block mt-0.5">
                            {tmpl.menuItems.length} Signature Dishes Included
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('cafes')}
                  className="px-4 py-2.5 bg-[#F5F4F0] hover:bg-gray-200 text-[#1D1D1B] font-bold text-xs uppercase border-2 border-[#1D1D1B]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-2.5 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center gap-2 shadow-[3px_3px_0px_0px_#1D1D1B]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isLoading ? 'Provisioning...' : 'Launch & Switch to Cafe'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: CLIENT HANDOVER & SHARE CENTER */}
          {activeTab === 'handover' && (
            <div className="space-y-6 max-w-3xl mx-auto">
              {/* Select Target Cafe */}
              <div className="bg-[#F5F4F0] p-4 border-2 border-[#1D1D1B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-[#1D1D1B]/70 block">
                    Active Client Handover For:
                  </label>
                  <h3 className="text-base font-black uppercase text-[#1D1D1B]">
                    {targetHandoverCafe.name} ({targetHandoverCafe.id})
                  </h3>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <select
                    value={targetHandoverCafe.id}
                    onChange={(e) => {
                      const found = registeredCafes.find((c) => c.id === e.target.value);
                      if (found) setSelectedCafeForAction(found);
                    }}
                    className="p-2 bg-white border-2 border-[#1D1D1B] text-xs font-mono font-bold w-full sm:w-auto"
                  >
                    {registeredCafes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.id})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Direct URLs Card */}
              <div className="space-y-3 bg-white p-5 border-2 border-[#1D1D1B]">
                <h4 className="text-xs font-black uppercase text-[#1D1D1B] flex items-center gap-2 border-b pb-2">
                  <Globe className="w-4 h-4 text-purple-700" />
                  1. Instant Live Web URLs for this Café
                </h4>

                {/* Customer Menu Link */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1D1D1B] flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                      Customer Digital Menu (For Mobile Scanners):
                    </span>
                    <a
                      href={getCustomerUrl(targetHandoverCafe.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-blue-700 hover:underline flex items-center gap-1 font-bold"
                    >
                      <span>Open Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="bg-[#1D1D1B] text-[#FFD54F] p-2.5 text-xs font-mono flex items-center justify-between gap-2">
                    <span className="truncate">{getCustomerUrl(targetHandoverCafe.id)}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(getCustomerUrl(targetHandoverCafe.id), 'cust_url')}
                      className="px-2.5 py-1 bg-white/20 hover:bg-white text-black hover:text-black text-[10px] font-bold uppercase shrink-0 border border-white/30"
                    >
                      {copiedKey === 'cust_url' ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>

                {/* Staff POS Link */}
                <div className="space-y-1 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1D1D1B] flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 text-amber-600" />
                      Staff Cashier POS & Kitchen Display (KDS):
                    </span>
                    <a
                      href={getStaffUrl(targetHandoverCafe.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-amber-700 hover:underline flex items-center gap-1 font-bold"
                    >
                      <span>Open POS</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="bg-[#1D1D1B] text-[#FFD54F] p-2.5 text-xs font-mono flex items-center justify-between gap-2">
                    <span className="truncate">{getStaffUrl(targetHandoverCafe.id)}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(getStaffUrl(targetHandoverCafe.id), 'staff_url')}
                      className="px-2.5 py-1 bg-white/20 hover:bg-white text-black hover:text-black text-[10px] font-bold uppercase shrink-0 border border-white/30"
                    >
                      {copiedKey === 'staff_url' ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>

              {/* 1-Click WhatsApp / Email Client Handover Message */}
              <div className="bg-white p-5 border-2 border-[#1D1D1B] space-y-3">
                <div className="flex items-center justify-between border-b pb-2">
                  <h4 className="text-xs font-black uppercase text-[#1D1D1B] flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-green-700" />
                    2. Pre-Formatted Client Welcome Message (Ready to Send)
                  </h4>

                  <span className="text-[10px] bg-green-100 text-green-800 font-bold px-2 py-0.5 border border-green-300">
                    WhatsApp & Email Ready
                  </span>
                </div>

                <div className="bg-[#F5F4F0] p-3.5 border-2 border-[#1D1D1B]/30 font-mono text-[11px] text-[#1D1D1B] whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
                  {getWhatsAppMessageText(targetHandoverCafe)}
                </div>

                {/* Handover Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopy(getWhatsAppMessageText(targetHandoverCafe), 'msg_text')}
                    className="py-2.5 px-3 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center justify-center gap-1.5 transition-transform active:scale-95"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedKey === 'msg_text' ? 'Message Copied!' : 'Copy Message'}</span>
                  </button>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(getWhatsAppMessageText(targetHandoverCafe))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 bg-[#25D366] hover:bg-[#20bd5a] text-white font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center justify-center gap-1.5 text-center transition-transform active:scale-95"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Open in WhatsApp</span>
                  </a>

                  <a
                    href={`mailto:?subject=${encodeURIComponent(`Your Online QR Menu & Staff POS - ${targetHandoverCafe.name}`)}&body=${encodeURIComponent(getWhatsAppMessageText(targetHandoverCafe))}`}
                    className="py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center justify-center gap-1.5 text-center transition-transform active:scale-95"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send via Email</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BATCH PRINTABLE TABLE QR CODE PACK */}
          {activeTab === 'batch_qr' && (
            <div className="space-y-6">
              {/* Top Controls */}
              <div className="bg-[#F5F4F0] p-4 border-2 border-[#1D1D1B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-black uppercase text-[#1D1D1B]/70 block">
                    Generating Stand Cards For:
                  </span>
                  <h3 className="text-sm font-black uppercase text-[#1D1D1B]">
                    {selectedCafeForAction?.name || activeCafeProfile.name}
                  </h3>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold uppercase text-[#1D1D1B] whitespace-nowrap">
                      Tables:
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="40"
                      value={batchTableCount}
                      onChange={(e) => setBatchTableCount(parseInt(e.target.value, 10) || 10)}
                      className="w-16 p-2 bg-white border-2 border-[#1D1D1B] text-xs font-mono font-bold text-center"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      window.print();
                    }}
                    className="px-5 py-2 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] font-black text-xs uppercase border-2 border-[#1D1D1B] flex items-center gap-2 shadow-[2px_2px_0px_0px_#1D1D1B]"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print All ({qrBatchDataUrls.length} Cards)</span>
                  </button>
                </div>
              </div>

              {/* Printable Table Cards Grid */}
              <div id="printable-batch-grid" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {qrBatchDataUrls.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-[#FDFCFB] border-4 border-[#1D1D1B] p-5 text-center space-y-3 shadow-md print:break-inside-avoid print:shadow-none"
                  >
                    {/* Header */}
                    <div className="space-y-1">
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-[#FFD54F] text-[#1D1D1B] border border-[#1D1D1B] inline-block">
                        {selectedCafeForAction?.name || activeCafeProfile.name}
                      </span>
                      <h4 className="text-lg font-black uppercase text-[#1D1D1B] tracking-tight pt-1">
                        {item.label}
                      </h4>
                      <p className="text-[9px] uppercase text-[#1D1D1B]/70 font-semibold">
                        Scan with phone camera to order & pay cash
                      </p>
                    </div>

                    {/* QR Code Image */}
                    <div className="p-2 bg-white border-2 border-[#1D1D1B] inline-block shadow-inner">
                      <img src={item.qr} alt={item.label} className="w-40 h-40 mx-auto" />
                    </div>

                    {/* Footer instructions */}
                    <div className="text-[8px] uppercase font-mono text-[#1D1D1B]/80 pt-1 border-t border-[#1D1D1B]/20">
                      <span>Instant Menu • Cash Verification Code at Counter</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Clone Cafe Modal Sub-dialog */}
      {isCloneModalOpen && cloneTargetCafe && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs font-mono">
          <div className="bg-[#FDFCFB] border-4 border-[#1D1D1B] max-w-md w-full p-5 space-y-4 shadow-[8px_8px_0px_0px_#1D1D1B]">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-black text-sm uppercase text-[#1D1D1B] flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-700" />
                Clone Café to New Branch
              </h3>
              <button onClick={() => setIsCloneModalOpen(false)}>
                <X className="w-4 h-4 text-[#1D1D1B]" />
              </button>
            </div>

            <p className="text-xs text-[#1D1D1B]/80">
              Duplicating all dishes, categories, and options from <strong>{cloneTargetCafe.name}</strong>.
            </p>

            <form onSubmit={handleExecuteClone} className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">
                  New Branch Name:
                </label>
                <input
                  type="text"
                  required
                  value={cloneNewName}
                  onChange={(e) => {
                    setCloneNewName(e.target.value);
                    setCloneNewSlug(slugifyCafeId(e.target.value));
                  }}
                  className="w-full p-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono uppercase font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#1D1D1B] mb-1">
                  New Branch Slug ID:
                </label>
                <input
                  type="text"
                  required
                  value={cloneNewSlug}
                  onChange={(e) => setCloneNewSlug(slugifyCafeId(e.target.value))}
                  className="w-full p-2 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-xs font-mono lowercase font-bold"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCloneModalOpen(false)}
                  className="px-3 py-2 bg-[#F5F4F0] text-xs font-bold uppercase border-2 border-[#1D1D1B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 bg-[#1D1D1B] text-[#FFD54F] text-xs font-black uppercase border-2 border-[#1D1D1B]"
                >
                  {isLoading ? 'Cloning...' : 'Duplicate & Switch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
