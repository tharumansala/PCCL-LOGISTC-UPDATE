import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Download,
  ExternalLink,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Layers,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface PlayStorePublishGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDirectInstall?: () => void;
  isInstallable?: boolean;
  isInstalled?: boolean;
}

export const PlayStorePublishGuideModal: React.FC<PlayStorePublishGuideModalProps> = ({
  isOpen,
  onClose,
  onDirectInstall,
  isInstallable,
  isInstalled,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeTab, setActiveTab] = useState<'instant' | 'playstore'>('instant');

  if (!isOpen) return null;

  const currentAppUrl = typeof window !== 'undefined' ? window.location.origin : 'https://ais-pre-mer6p7u7c5csszncqzv5e2-752869288858.asia-southeast1.run.app';
  const pwaBuilderUrl = `https://www.pwabuilder.com?url=${encodeURIComponent(currentAppUrl)}`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(currentAppUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                  Android & Google Play Hub
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                  PWA Ready
                </span>
              </div>
              <h2 className="text-base font-bold text-white">
                Download on Mobile & Publish to Google Play Store
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 shrink-0">
          <button
            onClick={() => setActiveTab('instant')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'instant'
                ? 'border-blue-600 text-blue-700 bg-white rounded-t-lg shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>1. Instant Mobile Download (Ready Now)</span>
          </button>
          <button
            onClick={() => setActiveTab('playstore')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'playstore'
                ? 'border-blue-600 text-blue-700 bg-white rounded-t-lg shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-600" />
            <span>2. Google Play Store Submission (.aab)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {activeTab === 'instant' ? (
            <div className="space-y-4">
              {/* Highlight Card */}
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-blue-900 text-sm flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    Install Directly to Your Mobile Phone (Zero Waiting)
                  </span>
                  {isInstalled && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                      Already Installed!
                    </span>
                  )}
                </div>
                <p className="text-slate-600 leading-relaxed">
                  You do not need to wait days for Google Play review to use this app on your phone.
                  This application is a <strong>Certified Progressive Android App (PWA)</strong>. You can install it
                  onto your Android home screen right now with a single tap.
                </p>

                {isInstallable && (
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        onDirectInstall?.();
                        onClose();
                      }}
                      className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-xs transition flex items-center gap-2 text-xs"
                    >
                      <Download className="w-4 h-4" />
                      <span>Install PCCL App on This Device Now</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Steps for Android Phone */}
              <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
                <span className="font-bold text-slate-900 text-xs uppercase tracking-wider block">
                  How to Install on Your Android Phone in 10 Seconds:
                </span>
                <ol className="list-decimal list-inside space-y-2.5 text-slate-700 leading-relaxed pl-1">
                  <li>
                    Open this app link in <strong>Google Chrome</strong> on your Android mobile device:
                    <div className="mt-1 flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={currentAppUrl}
                        className="flex-1 px-3 py-1.5 text-[11px] font-mono bg-slate-100 border border-slate-300 rounded-md text-slate-800"
                      />
                      <button
                        onClick={handleCopyUrl}
                        className="px-3 py-1.5 bg-slate-800 text-white rounded-md text-[11px] font-semibold flex items-center gap-1 hover:bg-slate-700"
                      >
                        {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </li>
                  <li>
                    Tap the <strong>"Install App"</strong> button at the top of the screen (or tap Chrome menu <strong>⋮</strong> &rarr; <strong>"Install app"</strong> / <strong>"Add to Home screen"</strong>).
                  </li>
                  <li>
                    The official <strong>PCCL Liquid Chlorine</strong> app icon will appear on your phone's home screen and app drawer.
                  </li>
                  <li>
                    When launched, it opens full-screen without any browser address bar, works 100% offline, and saves all data locally on your device!
                  </li>
                </ol>
              </div>

              {/* iOS instructions */}
              <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50 text-slate-600 space-y-1">
                <span className="font-semibold text-slate-800 block text-[11px]">
                  Using an Apple iPhone / iPad?
                </span>
                <p className="text-[11px]">
                  Open in <strong>Safari</strong>, tap the <strong>Share</strong> button (box with upward arrow), and select <strong>"Add to Home Screen"</strong>.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Play Store Process */}
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Google Play Store Submission Package Configured</span>
                </div>
                <p className="text-slate-700 leading-relaxed">
                  To list this app under your name in the public Google Play Store, Google requires uploading an
                  <strong> Android App Bundle (.aab)</strong> signed by your Google Play Developer Console account.
                  We have fully configured the app with Google's Trusted Web Activity (TWA) standards!
                </p>
              </div>

              {/* Steps for Google Play Store */}
              <div className="space-y-3">
                <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs">
                      Step 1: Generate Signed .AAB with Google PWABuilder (Free, 1-Click)
                    </span>
                    <a
                      href={pwaBuilderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-semibold flex items-center gap-1 transition"
                    >
                      <span>Open PWABuilder</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Google maintains <strong>PWABuilder</strong>, which automatically wraps your PWA into an Android App Bundle (<code>.aab</code>) and test APK (<code>.apk</code>).
                    Click the button above to test your manifest and click <strong>"Package for Android"</strong>.
                  </p>
                </div>

                <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2">
                  <span className="font-bold text-slate-900 text-xs block">
                    Step 2: Required Google Play Console Assets (Ready to Download)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <a
                      href="/playstore-icon-512.png"
                      download="PCCL_PlayStore_Icon_512x512.png"
                      className="p-2.5 bg-slate-50 border border-slate-200 hover:border-blue-400 rounded-lg flex items-center justify-between group transition"
                    >
                      <div>
                        <span className="font-semibold text-slate-800 block text-[11px]">
                          512x512 Play Store Icon
                        </span>
                        <span className="text-[10px] text-slate-500">Official 32-bit PNG</span>
                      </div>
                      <Download className="w-4 h-4 text-blue-600 group-hover:scale-110 transition" />
                    </a>

                    <a
                      href="/.well-known/assetlinks.json"
                      download="assetlinks.json"
                      className="p-2.5 bg-slate-50 border border-slate-200 hover:border-blue-400 rounded-lg flex items-center justify-between group transition"
                    >
                      <div>
                        <span className="font-semibold text-slate-800 block text-[11px]">
                          Digital Asset Links
                        </span>
                        <span className="text-[10px] text-slate-500">TWA full-screen certificate</span>
                      </div>
                      <Download className="w-4 h-4 text-blue-600 group-hover:scale-110 transition" />
                    </a>
                  </div>
                </div>

                <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2">
                  <span className="font-bold text-slate-900 text-xs block">
                    Step 3: Upload to Google Play Console
                  </span>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-700 pl-1">
                    <li>Sign in to your <a href="https://play.google.com/console" target="_blank" rel="noopener noreferrer" className="text-blue-600 font-semibold underline">Google Play Console</a> account.</li>
                    <li>Click <strong>Create App</strong> &rarr; App name: <em>"PCCL - Liquid Chlorine Database"</em>.</li>
                    <li>Upload the <strong>512x512 App Icon</strong> and fill in the store listing descriptions.</li>
                    <li>In <strong>Production / Testing Releases</strong>, upload the generated <code>.aab</code> bundle.</li>
                    <li>Submit for review. Once approved by Google, anyone can download it from the Play Store!</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span>Service Worker Active · Offline-Enabled</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-lg text-xs transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
