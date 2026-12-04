import React, { useState } from 'react';

interface LogisticsBackgroundProps {
  className?: string;
  overlayOpacity?: string;
  children?: React.ReactNode;
}

export const LogisticsBackground: React.FC<LogisticsBackgroundProps> = ({
  className = '',
  overlayOpacity = 'bg-slate-950/40',
  children,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative w-full flex-1 min-h-[calc(100vh-76px)] flex flex-col justify-center items-center overflow-hidden bg-slate-950 ${className}`}
      style={{
        backgroundImage: !imgError ? `url("/Global Logistics at Sunset.png")` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Background Graphic Fallback Layer if image file fails or is loading */}
      {imgError && (
        <div className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden z-0">
          <svg
            viewBox="0 0 1920 1080"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full object-cover"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="sunsetSky" x1="0%" y1="70%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ea580c" />
                <stop offset="18%" stopColor="#f59e0b" />
                <stop offset="35%" stopColor="#fbbf24" />
                <stop offset="55%" stopColor="#fdba74" />
                <stop offset="72%" stopColor="#60a5fa" />
                <stop offset="88%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>

              <radialGradient id="sunDisc" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="25%" stopColor="#fffbeb" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#fde047" stopOpacity="0.85" />
                <stop offset="75%" stopColor="#f59e0b" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
              </radialGradient>

              <linearGradient id="harborSea" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0d9488" />
                <stop offset="35%" stopColor="#0891b2" />
                <stop offset="70%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>

              <linearGradient id="terminalYard" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#292524" />
                <stop offset="35%" stopColor="#44403c" />
                <stop offset="65%" stopColor="#78716c" />
                <stop offset="100%" stopColor="#1c1917" />
              </linearGradient>

              <linearGradient id="carrierHull" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="55%" stopColor="#0f172a" />
                <stop offset="85%" stopColor="#b91c1c" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </linearGradient>

              <pattern id="hazardQuay" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="20" height="40" fill="#eab308" />
                <rect x="20" width="20" height="40" fill="#18181b" />
              </pattern>

              <radialGradient id="networkHubGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="1920" height="1080" fill="url(#sunsetSky)" />
            <circle cx="280" cy="520" r="320" fill="url(#sunDisc)" />
            <circle cx="280" cy="520" r="160" fill="url(#sunDisc)" />
            <circle cx="280" cy="520" r="65" fill="#ffffff" />
            <rect x="0" y="490" width="1050" height="70" fill="#fed7aa" opacity="0.45" />

            <path d="M 0,420 Q 180,390 380,410 T 800,430 T 1200,400 T 1600,410 L 1920,420 L 1920,530 L 0,530 Z" fill="#fb923c" opacity="0.35" />
            <path d="M 0,340 Q 240,310 520,330 T 1100,320 T 1700,330 L 1920,340 L 1920,440 L 0,440 Z" fill="#fdba74" opacity="0.25" />

            {/* Global Connectivity Network */}
            <g opacity="0.22" fill="#e0f2fe">
              <path d="M 1100,80 Q 1160,70 1220,110 T 1300,160 T 1240,210 T 1150,180 Z" />
              <path d="M 1340,60 Q 1420,50 1490,90 T 1560,150 T 1480,180 T 1360,130 Z" />
              <path d="M 1520,110 Q 1660,90 1780,140 T 1880,240 T 1760,280 T 1620,220 Z" />
            </g>
            <g fill="none" stroke="#67e8f9" strokeWidth="2" strokeDasharray="8 6" opacity="0.75">
              <path d="M 680,260 Q 950,90 1320,140" />
              <path d="M 720,240 Q 1120,40 1620,110" />
              <path d="M 1320,140 Q 1500,80 1750,180" />
              <path d="M 1120,420 Q 1380,280 1680,320" />
              <path d="M 780,480 Q 1040,360 1420,380" stroke="#fde047" strokeWidth="1.8" />
            </g>
            <g>
              <circle cx="1320" cy="140" r="14" fill="url(#networkHubGlow)" />
              <circle cx="1320" cy="140" r="4.5" fill="#ffffff" />
              <circle cx="1620" cy="110" r="16" fill="url(#networkHubGlow)" />
              <circle cx="1620" cy="110" r="5" fill="#ffffff" />
              <circle cx="1750" cy="180" r="14" fill="url(#networkHubGlow)" />
              <circle cx="1750" cy="180" r="4" fill="#ffffff" />
            </g>

            {/* Ascending Jet Aircraft */}
            <g transform="translate(680, 240) rotate(-16)">
              <line x1="-380" y1="0" x2="-25" y2="0" stroke="#fef08a" strokeWidth="5" opacity="0.45" strokeLinecap="round" />
              <line x1="-280" y1="0" x2="-20" y2="0" stroke="#ffffff" strokeWidth="2.5" opacity="0.75" strokeLinecap="round" />
              <ellipse cx="60" cy="0" rx="95" ry="15" fill="#f8fafc" />
              <path d="M 140,0 L 155,-1 L 140,4 Z" fill="#94a3b8" />
              <path d="M -15,0 L 130,0 L 125,4 L -15,4 Z" fill="#1d4ed8" />
              <polygon points="120,-4 135,-3 133,0 118,0" fill="#0f172a" />
              <polygon points="40,2 10,65 -15,62 30,0" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
              <polygon points="10,65 14,75 8,76 7,65" fill="#2563eb" />
              <ellipse cx="25" cy="28" rx="20" ry="7" fill="#64748b" />
              <polygon points="5,28 -30,25 -30,31" fill="#fde047" opacity="0.6" />
              <polygon points="65,-4 100,-48 115,-46 80,-2" fill="#94a3b8" />
              <polygon points="-20,-2 -15,-45 8,-45 0,-2" fill="#1e40af" stroke="#1d4ed8" strokeWidth="1" />
            </g>

            {/* Harbor Sea & Golden Reflection */}
            <rect x="0" y="530" width="1920" height="150" fill="url(#harborSea)" />
            <g opacity="0.6">
              <ellipse cx="280" cy="545" rx="220" ry="8" fill="#fef08a" />
              <ellipse cx="280" cy="560" rx="280" ry="9" fill="#fde047" />
              <ellipse cx="280" cy="580" rx="340" ry="11" fill="#f59e0b" />
              <ellipse cx="280" cy="605" rx="390" ry="12" fill="#ea580c" />
              <ellipse cx="280" cy="635" rx="440" ry="14" fill="#c2410c" />
            </g>

            {/* Container Vessel */}
            <g transform="translate(680, 430)">
              <path d="M 0,110 L 40,110 L 60,85 L 560,85 L 580,110 L 590,145 Q 300,165 0,145 Z" fill="url(#carrierHull)" />
              <rect x="420" y="-35" width="95" height="120" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" rx="2" />
              <rect x="405" y="-30" width="125" height="20" fill="#334155" rx="2" />
              <g fill="#67e8f9">
                <rect x="415" y="-27" width="10" height="10" />
                <rect x="430" y="-27" width="12" height="10" />
                <rect x="447" y="-27" width="12" height="10" />
                <rect x="464" y="-27" width="12" height="10" />
                <rect x="481" y="-27" width="12" height="10" />
                <rect x="498" y="-27" width="12" height="10" />
                <rect x="515" y="-27" width="10" height="10" />
              </g>
              <line x1="470" y1="-35" x2="470" y2="-65" stroke="#e2e8f0" strokeWidth="3" />
              <rect x="525" y="-20" width="28" height="50" fill="#1e40af" rx="2" />
              <rect x="525" y="-20" width="28" height="15" fill="#dc2626" />
              {/* Stacked Containers */}
              <rect x="40" y="55" width="70" height="30" fill="#1d4ed8" rx="1" />
              <rect x="115" y="55" width="70" height="30" fill="#dc2626" rx="1" />
              <rect x="190" y="55" width="70" height="30" fill="#059669" rx="1" />
              <rect x="265" y="55" width="70" height="30" fill="#d97706" rx="1" />
              <rect x="340" y="55" width="70" height="30" fill="#475569" rx="1" />
              <rect x="40" y="24" width="70" height="30" fill="#ea580c" rx="1" />
              <rect x="115" y="24" width="70" height="30" fill="#0284c7" rx="1" />
              <rect x="190" y="24" width="70" height="30" fill="#16a34a" rx="1" />
              <rect x="265" y="24" width="70" height="30" fill="#dc2626" rx="1" />
              <rect x="340" y="24" width="70" height="30" fill="#eab308" rx="1" />
              <rect x="115" y="-7" width="70" height="30" fill="#2563eb" rx="1" />
              <rect x="190" y="-7" width="70" height="30" fill="#d97706" rx="1" />
              <rect x="265" y="-7" width="70" height="30" fill="#059669" rx="1" />
            </g>

            {/* STS Port Cranes */}
            <g transform="translate(920, 220)">
              <polygon points="0,320 20,320 45,50 30,50" fill="#1d4ed8" />
              <polygon points="120,320 100,320 75,50 90,50" fill="#1d4ed8" />
              <polygon points="180,320 160,320 135,50 150,50" fill="#1e40af" />
              <line x1="10" y1="280" x2="110" y2="200" stroke="#3b82f6" strokeWidth="4" />
              <line x1="110" y1="280" x2="10" y2="200" stroke="#3b82f6" strokeWidth="4" />
              <rect x="-180" y="40" width="480" height="18" fill="#1e40af" />
              <rect x="-30" y="65" width="30" height="24" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
              <rect x="-26" y="70" width="18" height="12" fill="#38bdf8" />
              <line x1="-15" y1="89" x2="-25" y2="150" stroke="#0f172a" strokeWidth="1.8" />
              <line x1="-15" y1="89" x2="-5" y2="150" stroke="#0f172a" strokeWidth="1.8" />
              <rect x="-35" y="150" width="40" height="8" fill="#eab308" />
              <rect x="-33" y="158" width="36" height="22" fill="#d97706" />
              <polygon points="50,40 60,-35 70,-35 80,40" fill="#1d4ed8" />
            </g>

            {/* Ground Plane */}
            <polygon points="0,670 1920,600 1920,1080 0,1080" fill="url(#terminalYard)" />
            <polygon points="0,670 950,630 1450,1080 0,1080" fill="#f59e0b" opacity="0.14" />

            {/* Warehouse */}
            <g transform="translate(1480, 520)">
              <polygon points="0,80 180,50 440,65 440,240 0,240" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
              <polygon points="0,80 180,50 440,65 440,82 180,68 0,98" fill="#1d4ed8" />
              <rect x="30" y="150" width="55" height="75" fill="#334155" rx="3" />
              <rect x="105" y="145" width="55" height="80" fill="#1e293b" rx="3" />
              <rect x="180" y="140" width="55" height="85" fill="#0f172a" rx="3" />
            </g>

            {/* Semi-Trailer Hauler Truck */}
            <g transform="translate(1080, 710)">
              <polygon points="20,105 -180,95 -240,165 20,135" fill="#fef08a" opacity="0.4" />
              <path d="M 0,55 L 35,55 L 45,90 L 45,130 L -50,130 L -50,55 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <polygon points="5,60 30,60 38,88 5,88" fill="#1e293b" />
              <rect x="38" y="105" width="8" height="14" fill="#ffffff" rx="2" />
              <rect x="-380" y="120" width="330" height="14" fill="#0f172a" />
              <rect x="-375" y="32" width="320" height="92" fill="#1d4ed8" stroke="#1e40af" strokeWidth="2" rx="3" />
              <circle cx="20" cy="138" r="18" fill="#0f172a" stroke="#334155" strokeWidth="3" />
              <circle cx="-35" cy="138" r="18" fill="#0f172a" stroke="#334155" strokeWidth="3" />
              <circle cx="-300" cy="138" r="18" fill="#0f172a" stroke="#334155" strokeWidth="3" />
              <circle cx="-345" cy="138" r="18" fill="#0f172a" stroke="#334155" strokeWidth="3" />
            </g>

            {/* Dockside Hazard Edge & Bollards */}
            <g transform="translate(0, 830)">
              <polygon points="0,0 650,-40 650,150 0,190" fill="#292524" />
              <polygon points="0,-12 650,-52 650,-2 0,38" fill="url(#hazardQuay)" stroke="#09090b" strokeWidth="2" />
              <g transform="translate(180, -26)">
                <rect x="-14" y="0" width="28" height="34" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                <ellipse cx="0" cy="0" rx="18" ry="6" fill="#1e293b" />
              </g>
              <g transform="translate(460, -42)">
                <rect x="-14" y="0" width="28" height="34" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                <ellipse cx="0" cy="0" rx="18" ry="6" fill="#1e293b" />
              </g>
            </g>
          </svg>
        </div>
      )}

      {/* Hidden preloader to detect any image loading anomaly */}
      <img
        src="/Global Logistics at Sunset.png"
        alt=""
        className="hidden"
        onError={() => setImgError(true)}
      />

      {/* Subtle dark transparent overlay to improve the visibility of the five navigation cards */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 z-0 ${overlayOpacity} bg-gradient-to-b from-slate-950/35 via-slate-950/45 to-slate-950/65`}
        aria-hidden="true"
      />

      {/* Five Navigation Cards Content: Centered over the background picture */}
      <div className="relative z-10 w-full flex flex-col justify-center items-center my-auto">
        {children}
      </div>
    </div>
  );
};
