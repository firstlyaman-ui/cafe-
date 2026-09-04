import React, { useEffect, useState } from 'react';
import { useCafe } from '../context/CafeContext';
import { QrCode, Printer, Check, Copy, Sparkles, Utensils, ShoppingBag, ExternalLink } from 'lucide-react';
import QRCode from 'qrcode';
import { sounds } from '../utils/audio';
import { syncToCloud } from '../utils/firebase';
import { getStoredMenuItems } from '../utils/storage';

interface QrCodeStationProps {
  onClose: () => void;
}

export const QrCodeStation: React.FC<QrCodeStationProps> = ({ onClose }) => {
  const [selectedTable, setSelectedTable] = useState<number | 'takeaway'>(4);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const { cafeProfile } = useCafe();

  const getFullScanUrl = (table: number | 'takeaway', cafeId: string): string => {
    let baseUrl: string;
    if (typeof window !== 'undefined' && window.location.origin) {
      baseUrl = window.location.origin;
      // Auto-convert development container origin (ais-dev-) to public share origin (ais-pre-)
      // This is crucial because ais-dev- URLs require Google session auth and fail with 400 on mobile devices.
      if (baseUrl.includes('ais-dev-')) {
        baseUrl = baseUrl.replace('ais-dev-', 'ais-pre-');
      }
    } else {
      baseUrl = 'https://cafe-qr.app';
    }

    // Ensure baseUrl has no trailing slash
    baseUrl = baseUrl.replace(/\/+$/, '');

    const params = new URLSearchParams();
    if (table === 'takeaway') {
      params.set('takeaway', 'true');
    } else {
      params.set('table', String(table));
    }
    if (cafeId && cafeId !== 'primary-store') {
      params.set('cafeId', cafeId);
    }

    return `${baseUrl}/?${params.toString()}`;
  };

  useEffect(() => {
    const fullScanUrl = getFullScanUrl(selectedTable, cafeProfile.id);
    // Ensure the cafe exists in the cloud so scanners can load it
    syncToCloud(cafeProfile.id, cafeProfile, getStoredMenuItems());

    QRCode.toDataURL(fullScanUrl, {
      width: 260,
      margin: 1.5,
      color: {
        dark: '#1D1D1B',
        light: '#FDFCFB',
      },
    })
      .then(setQrDataUrl)
      .catch((err) => console.error(err));
  }, [selectedTable, cafeProfile]);

  const handlePrint = () => {
    sounds.playClick();
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1D1D1B] p-4 sm:p-8 flex flex-col items-center justify-center animate-in fade-in">
      <div className="max-w-xl w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FFD54F] text-[#1D1D1B] text-xs font-mono font-black uppercase border-2 border-[#1D1D1B]">
            <QrCode className="w-4 h-4" />
            <span>Table QR Generator</span>
          </div>
          <h2 className="text-2xl font-mono font-black uppercase tracking-tight text-[#1D1D1B]">Print Table QR Stands</h2>
          <p className="text-xs font-mono text-[#1D1D1B]/70 max-w-md mx-auto uppercase">
            Deploy physical QR codes for café tables or pickup counters. Customers scan to order immediately.
          </p>
        </div>

        {/* Table Selector */}
        <div className="bg-[#F5F4F0] p-5 border-2 border-[#1D1D1B] space-y-3 font-mono">
          <label className="text-xs font-black uppercase text-[#1D1D1B] block">Select Table or Counter Target:</label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedTable('takeaway')}
              className={`px-3.5 py-2 text-xs font-mono font-black uppercase flex items-center gap-1.5 border-2 transition-all ${
                selectedTable === 'takeaway'
                  ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B]'
                  : 'bg-[#FDFCFB] text-[#1D1D1B] border-[#1D1D1B]/30 hover:border-[#1D1D1B]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Takeaway Counter</span>
            </button>

            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setSelectedTable(num)}
                className={`w-10 h-9 text-xs font-mono font-black transition-all flex items-center justify-center border-2 ${
                  selectedTable === num
                    ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B]'
                    : 'bg-[#FDFCFB] text-[#1D1D1B] border-[#1D1D1B]/30 hover:border-[#1D1D1B]'
                }`}
              >
                #{num}
              </button>
            ))}
          </div>
        </div>

        {/* Printable Table Tent Card Preview */}
        <div
          id="printable-qr-card"
          className="bg-[#FDFCFB] text-[#1D1D1B] p-8 border-4 border-[#1D1D1B] shadow-2xl text-center space-y-4 max-w-sm mx-auto"
        >
          <div className="space-y-1 font-mono">
            <span className="text-[10px] font-black uppercase tracking-widest bg-[#FFD54F] px-2 py-0.5 border border-[#1D1D1B]">
              {cafeProfile.name}
            </span>
            <h3 className="text-xl font-black uppercase tracking-tight text-[#1D1D1B] pt-2">
              {selectedTable === 'takeaway' ? 'Takeaway Pickup QR' : `Table #${selectedTable}`}
            </h3>
            <p className="text-[10px] uppercase text-[#1D1D1B]/70 font-semibold">Scan with camera to view live menu & order</p>
          </div>

          {/* Generated QR Code */}
          <div className="p-3 bg-[#FDFCFB] border-2 border-[#1D1D1B] inline-block shadow-inner">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="Table QR code" className="w-48 h-48 mx-auto" />
            ) : (
              <div className="w-48 h-48 bg-[#E8E6E1] flex items-center justify-center text-xs font-mono text-[#1D1D1B]/60">
                Generating QR...
              </div>
            )}
          </div>

          <div className="p-2.5 bg-[#F5F4F0] border-2 border-[#1D1D1B] text-[10px] font-mono font-black uppercase text-[#1D1D1B] flex items-center justify-center gap-1.5">
            <span>⏱️ Live Prep Timers • 💵 Cash Only</span>
          </div>

          <div className="p-2 bg-[#E8E6E1] border border-[#1D1D1B]/30 text-[9px] font-mono text-[#1D1D1B]/80 break-all select-all">
            <span className="font-bold text-[#1D1D1B]">Scan Target:</span> {getFullScanUrl(selectedTable, cafeProfile.id)}
          </div>
          {typeof window !== 'undefined' && window.location.origin.includes('ais-dev-') && (
            <div className="mt-2 p-2.5 bg-rose-50 border border-rose-200 text-rose-800 text-[10px] rounded-md leading-relaxed">
              <strong className="block mb-1">Testing on iPhone/iOS?</strong>
              iOS Safari blocks the Google dev server authentication. To scan this code on an iPhone, you must first click the <strong>Share</strong> button (top right of the editor) to deploy the app to the public <code>ais-pre</code> environment.
            </div>
          )}
          {/* Action buttons under card */}
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                const fullUrl = getFullScanUrl(selectedTable, cafeProfile.id);
                navigator.clipboard.writeText(fullUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
              }}
              className="px-3 py-2 bg-[#F5F4F0] hover:bg-[#E8E6E1] text-[#1D1D1B] text-[11px] font-mono font-bold uppercase border border-[#1D1D1B] flex items-center gap-1.5 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied!' : 'Copy Direct Link'}</span>
            </button>

            <a
              href={getFullScanUrl(selectedTable, cafeProfile.id)}
              target="_blank"
              rel="noreferrer"
              onClick={() => sounds.playClick()}
              className="px-3 py-2 bg-[#F5F4F0] hover:bg-[#E8E6E1] text-[#1D1D1B] text-[11px] font-mono font-bold uppercase border border-[#1D1D1B] flex items-center gap-1.5 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Test in New Tab</span>
            </a>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-2 bg-[#FFD54F] hover:bg-[#FBC02D] text-[#1D1D1B] text-[11px] font-mono font-bold uppercase border border-[#1D1D1B] flex items-center gap-1.5 transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Stand</span>
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto py-3.5 px-6 bg-[#E8E6E1] hover:bg-[#1D1D1B] hover:text-white text-[#1D1D1B] font-mono uppercase font-bold text-xs border-2 border-[#1D1D1B] transition-colors"
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
};
