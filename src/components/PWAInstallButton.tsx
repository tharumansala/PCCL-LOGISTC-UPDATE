import React, { useState } from 'react';
import { Smartphone, Download, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PlayStorePublishGuideModal } from './PlayStorePublishGuideModal';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleClick = async () => {
    if (isInstallable) {
      const installed = await install();
      if (!installed) {
        setIsModalOpen(true);
      }
    } else {
      setIsModalOpen(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg transition shadow-xs group"
        title="Install Android App directly on your mobile device or view Google Play Store package"
      >
        <Smartphone className="w-3.5 h-3.5 group-hover:scale-110 transition" />
        <span className="font-bold">
          {isInstalled ? 'Mobile App Installed' : 'Install Mobile App'}
        </span>
      </button>

      <PlayStorePublishGuideModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onDirectInstall={install}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
      />
    </>
  );
};
