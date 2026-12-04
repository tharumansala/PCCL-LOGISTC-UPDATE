import React from 'react';

interface AttachedSunsetLogisticsArtworkProps {
  className?: string;
}

export const AttachedSunsetLogisticsArtwork: React.FC<AttachedSunsetLogisticsArtworkProps> = ({
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full object-cover select-none pointer-events-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        {/* Sky Gradient: Sunset golden horizon on left fading to vivid blue on top/right */}
        <linearGradient id="artSky" x1="0%" y1="70%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ea580c" />
          <stop offset="15%" stopColor="#f59e0b" />
          <stop offset="30%" stopColor="#fbbf24" />
          <stop offset="50%" stopColor="#fed7aa" />
          <stop offset="70%" stopColor="#60a5fa" />
          <stop offset="90%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>

        {/* Radiant Sun Glow */}
        <radialGradient id="artSun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="25%" stopColor="#fffbeb" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#fde047" stopOpacity="0.8" />
          <stop offset="75%" stopColor="#f59e0b" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
        </radialGradient>

        {/* Turquoise Coastal Harbor Water */}
        <linearGradient id="artHarborWater" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0d9488" />
          <stop offset="35%" stopColor="#0891b2" />
          <stop offset="70%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>

        {/* Wet Reflective Asphalt Road */}
        <linearGradient id="artWetRoad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#292524" />
          <stop offset="30%" stopColor="#44403c" />
          <stop offset="55%" stopColor="#78716c" />
          <stop offset="75%" stopColor="#44403c" />
          <stop offset="100%" stopColor="#1c1917" />
        </linearGradient>

        <radialGradient id="artRoadGlow" cx="45%" cy="30%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.55" />
          <stop offset="35%" stopColor="#f59e0b" stopOpacity="0.3" />
          <stop offset="70%" stopColor="#ea580c" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#78716c" stopOpacity="0" />
        </radialGradient>

        {/* Ship Navy Hull */}
        <linearGradient id="artShipHull" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="40%" stopColor="#0f172a" />
          <stop offset="85%" stopColor="#090d16" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>

        {/* Yellow-Black Hazard Stripes */}
        <pattern id="artHazardStripes" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="20" height="40" fill="#eab308" />
          <rect x="20" width="20" height="40" fill="#18181b" />
        </pattern>

        {/* Truck Headlight Beam */}
        <radialGradient id="artHeadlightBeam" cx="10%" cy="50%" r="90%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="30%" stopColor="#fef08a" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#f59e0b" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>

        {/* Global Network Node Glow */}
        <radialGradient id="artNetworkHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="40%" stopColor="#67e8f9" stopOpacity="0.8" />
          <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 1. Sky */}
      <rect width="1920" height="1080" fill="url(#artSky)" />

      {/* 2. Clouds */}
      <g opacity="0.85">
        <path
          d="M 520 80 Q 640 40 760 70 Q 880 30 1020 65 Q 1150 40 1280 80 Q 1380 120 1320 160 Q 1150 180 850 170 Q 600 175 520 80 Z"
          fill="#ffffff"
          opacity="0.85"
        />
        <path
          d="M 720 120 Q 840 85 960 110 Q 1060 90 1180 125 Q 1240 155 1160 175 Q 980 185 820 180 Q 720 165 720 120 Z"
          fill="#f1f5f9"
          opacity="0.9"
        />
        <path
          d="M 140 280 Q 260 220 380 250 Q 480 230 600 270 Q 560 330 420 340 Q 240 350 140 280 Z"
          fill="#fed7aa"
          opacity="0.65"
        />
      </g>

      <g opacity="0.95">
        <path
          d="M -50 420 Q 120 370 280 400 Q 400 375 540 410 Q 480 480 300 485 Q 100 490 -50 420 Z"
          fill="#fb923c"
          opacity="0.75"
        />
        <path
          d="M 0 500 Q 180 460 360 485 Q 460 470 580 505 Q 480 550 320 550 Q 140 550 0 500 Z"
          fill="#f59e0b"
          opacity="0.8"
        />
        <path
          d="M -20 560 Q 160 535 340 550 Q 440 540 520 565 Q 420 600 260 600 Q 80 600 -20 560 Z"
          fill="#fef08a"
          opacity="0.75"
        />
      </g>

      {/* 3. Luminous Digital World Map in Upper Right */}
      <g opacity="0.95">
        <g fill="#e0f2fe" opacity="0.32" transform="translate(1080, 40) scale(0.68)">
          <path d="M 50 120 Q 90 90 140 100 Q 200 80 260 120 Q 240 180 180 200 Q 150 250 120 280 Q 80 240 60 180 Z" />
          <path d="M 160 300 Q 220 320 240 380 Q 220 460 180 520 Q 150 460 140 380 Z" />
          <path d="M 380 100 Q 440 80 500 100 Q 520 140 460 160 Q 420 180 380 150 Z" />
          <path d="M 400 200 Q 480 200 520 260 Q 540 340 480 420 Q 440 460 420 380 Q 380 300 400 200 Z" />
          <path d="M 520 80 Q 640 60 780 90 Q 840 150 820 220 Q 760 260 680 240 Q 600 260 540 200 Z" />
          <path d="M 740 380 Q 820 370 860 420 Q 840 470 780 480 Q 730 440 740 380 Z" />
        </g>

        <path d="M 1260 180 Q 1460 80 1680 140" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.8" />
        <path d="M 1320 230 Q 1540 140 1780 190" fill="none" stroke="#e0f2fe" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.85" />
        <path d="M 1480 140 Q 1640 220 1840 260" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.75" />
        <path d="M 1200 280 Q 1420 210 1620 250" fill="none" stroke="#bae6fd" strokeWidth="1.6" opacity="0.7" />

        <g transform="translate(1260, 180)"><circle cx="0" cy="0" r="18" fill="url(#artNetworkHalo)" /><circle cx="0" cy="0" r="4.5" fill="#ffffff" /></g>
        <g transform="translate(1480, 140)"><circle cx="0" cy="0" r="22" fill="url(#artNetworkHalo)" /><circle cx="0" cy="0" r="5.5" fill="#ffffff" /></g>
        <g transform="translate(1680, 140)"><circle cx="0" cy="0" r="16" fill="url(#artNetworkHalo)" /><circle cx="0" cy="0" r="4" fill="#ffffff" /></g>
        <g transform="translate(1540, 220)"><circle cx="0" cy="0" r="20" fill="url(#artNetworkHalo)" /><circle cx="0" cy="0" r="5" fill="#ffffff" /></g>
        <g transform="translate(1780, 190)"><circle cx="0" cy="0" r="15" fill="url(#artNetworkHalo)" /><circle cx="0" cy="0" r="3.5" fill="#ffffff" /></g>
      </g>

      {/* 4. Commercial Cargo Jet Climbing into the Sunset */}
      <g transform="translate(560, 240) scale(1.1) rotate(-16)">
        <path
          d="M -130 5 Q -60 -8 50 -10 Q 140 -8 180 0 Q 195 5 180 10 Q 130 18 -60 16 Q -110 14 -130 5 Z"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeWidth="0.8"
        />
        <path d="M 155 0 L 175 4 L 168 7 L 150 4 Z" fill="#0f172a" />
        <line x1="-70" y1="5" x2="140" y2="2" stroke="#0284c7" strokeWidth="2.5" />
        <polygon points="10,-6 65,-90 95,-90 55,-6" fill="#cbd5e1" />
        <polygon points="25,12 85,95 115,95 70,12" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.8" />
        <rect x="45" y="38" width="34" height="12" rx="6" fill="#94a3b8" />
        <circle cx="79" cy="44" r="5" fill="#475569" />
        <rect x="35" y="-55" width="28" height="10" rx="5" fill="#94a3b8" />
        <polygon points="-115,6 -155,-55 -130,-55 -95,6" fill="#0284c7" />
        <polygon points="-115,8 -145,28 -135,28 -105,8" fill="#cbd5e1" />
      </g>

      {/* 5. Golden Sun on Horizon */}
      <g fill="#7c2d12" opacity="0.65">
        <rect x="20" y="610" width="18" height="65" />
        <rect x="42" y="625" width="22" height="50" />
        <rect x="68" y="595" width="28" height="80" />
        <rect x="100" y="620" width="16" height="55" />
        <polygon points="140,675 145,580 152,675" />
        <rect x="156" y="630" width="35" height="45" />
        <rect x="240" y="635" width="40" height="40" />
      </g>

      <g transform="translate(210, 625)">
        <circle cx="0" cy="0" r="160" fill="url(#artSun)" opacity="0.75" />
        <circle cx="0" cy="0" r="75" fill="url(#artSun)" opacity="0.9" />
        <circle cx="0" cy="0" r="32" fill="#ffffff" />
        <circle cx="0" cy="0" r="28" fill="#fef08a" />
        <line x1="-180" y1="0" x2="220" y2="0" stroke="#fef08a" strokeWidth="4" opacity="0.8" />
      </g>

      {/* 6. Turquoise Harbor Water */}
      <rect x="0" y="675" width="1050" height="405" fill="url(#artHarborWater)" />
      <g transform="translate(210, 675)">
        <ellipse cx="0" cy="10" rx="90" ry="4" fill="#fef08a" opacity="0.85" />
        <ellipse cx="0" cy="25" rx="130" ry="6" fill="#fde047" opacity="0.75" />
        <ellipse cx="0" cy="45" rx="160" ry="7" fill="#f59e0b" opacity="0.65" />
        <ellipse cx="0" cy="75" rx="190" ry="8" fill="#ea580c" opacity="0.5" />
        <ellipse cx="0" cy="120" rx="230" ry="10" fill="#f59e0b" opacity="0.4" />
        <ellipse cx="0" cy="180" rx="270" ry="12" fill="#ea580c" opacity="0.3" />
      </g>

      {/* 7. Navy Container Ship with Red Bow */}
      <g transform="translate(300, 410)">
        <path d="M 60 270 Q 30 295 40 335 Q 55 365 110 365 L 140 270 Z" fill="#dc2626" />
        <path d="M 70 270 L 520 270 L 515 288 L 65 288 Z" fill="#dc2626" />
        <path d="M 80 120 L 520 120 L 520 270 L 70 270 Q 40 210 65 150 Z" fill="url(#artShipHull)" />
        <line x1="75" y1="118" x2="520" y2="118" stroke="#ffffff" strokeWidth="1.5" />

        <g transform="translate(420, 10)">
          <rect x="0" y="30" width="85" height="80" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
          <rect x="10" y="10" width="65" height="25" fill="#ffffff" />
          <rect x="15" y="16" width="55" height="8" fill="#0284c7" />
          <line x1="42" y1="10" x2="42" y2="-18" stroke="#94a3b8" strokeWidth="2.5" />
          <circle cx="42" cy="-18" r="3.5" fill="#ef4444" />
        </g>

        {/* Colorful Stacked Containers */}
        <g transform="translate(90, -10)">
          <rect x="0" y="80" width="58" height="26" fill="#1d4ed8" stroke="#3b82f6" strokeWidth="1" rx="1" />
          <rect x="62" y="80" width="58" height="26" fill="#ea580c" stroke="#f97316" strokeWidth="1" rx="1" />
          <rect x="124" y="80" width="58" height="26" fill="#b91c1c" stroke="#ef4444" strokeWidth="1" rx="1" />
          <rect x="186" y="80" width="58" height="26" fill="#1e40af" stroke="#3b82f6" strokeWidth="1" rx="1" />
          <rect x="248" y="80" width="58" height="26" fill="#ea580c" stroke="#f97316" strokeWidth="1" rx="1" />

          <rect x="0" y="52" width="58" height="26" fill="#ea580c" stroke="#f97316" strokeWidth="1" rx="1" />
          <rect x="62" y="52" width="58" height="26" fill="#1d4ed8" stroke="#3b82f6" strokeWidth="1" rx="1" />
          <rect x="124" y="52" width="58" height="26" fill="#047857" stroke="#10b981" strokeWidth="1" rx="1" />
          <rect x="186" y="52" width="58" height="26" fill="#ea580c" stroke="#f97316" strokeWidth="1" rx="1" />
          <rect x="248" y="52" width="58" height="26" fill="#b91c1c" stroke="#ef4444" strokeWidth="1" rx="1" />

          <rect x="0" y="24" width="58" height="26" fill="#b91c1c" stroke="#ef4444" strokeWidth="1" rx="1" />
          <rect x="62" y="24" width="58" height="26" fill="#047857" stroke="#10b981" strokeWidth="1" rx="1" />
          <rect x="124" y="24" width="58" height="26" fill="#1d4ed8" stroke="#3b82f6" strokeWidth="1" rx="1" />
          <rect x="186" y="24" width="58" height="26" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" rx="1" />
          <rect x="248" y="24" width="58" height="26" fill="#ea580c" stroke="#f97316" strokeWidth="1" rx="1" />
        </g>

        <line x1="75" y1="200" x2="-140" y2="400" stroke="#f59e0b" strokeWidth="2.5" />
      </g>

      {/* 8. STS Gantry Crane */}
      <g transform="translate(680, 180)">
        <polygon points="-380,210 180,180 180,200 -380,225" fill="#1e3a8a" stroke="#2563eb" strokeWidth="1" />
        <rect x="-380" y="210" width="560" height="8" fill="#eab308" />
        <polygon points="120,0 60,180 180,180" fill="none" stroke="#1e3a8a" strokeWidth="8" />
        <line x1="120" y1="0" x2="-360" y2="210" stroke="#94a3b8" strokeWidth="3" />
        <line x1="120" y1="0" x2="160" y2="180" stroke="#94a3b8" strokeWidth="3" />

        <polygon points="40,200 20,530 45,530 65,200" fill="#172554" />
        <polygon points="175,200 155,530 180,530 200,200" fill="#172554" />
        <line x1="50" y1="320" x2="185" y2="440" stroke="#1e40af" strokeWidth="5" />
        <line x1="185" y1="320" x2="50" y2="440" stroke="#1e40af" strokeWidth="5" />

        <rect x="-140" y="222" width="35" height="22" fill="#ffffff" rx="2" />
        <line x1="-125" y1="244" x2="-125" y2="340" stroke="#94a3b8" strokeWidth="1.8" />
        <line x1="-105" y1="244" x2="-105" y2="340" stroke="#94a3b8" strokeWidth="1.8" />
        <rect x="-145" y="340" width="55" height="24" fill="#eab308" stroke="#ca8a04" strokeWidth="1.2" rx="1" />

        <g transform="translate(60, 480)">
          <rect x="0" y="25" width="48" height="26" fill="#eab308" rx="3" />
          <rect x="25" y="10" width="18" height="20" fill="#0f172a" rx="2" />
          <circle cx="12" cy="53" r="7" fill="#0f172a" />
          <circle cx="38" cy="53" r="7" fill="#0f172a" />
        </g>
      </g>

      {/* 9. Asphalt Road Surface */}
      <polygon points="0,810 1920,680 1920,1080 0,1080" fill="url(#artWetRoad)" />
      <ellipse cx="1050" cy="880" rx="650" ry="200" fill="url(#artRoadGlow)" />

      <g stroke="#ffffff" strokeWidth="4" opacity="0.75" strokeDasharray="45 35">
        <line x1="880" y1="710" x2="350" y2="1080" />
        <line x1="1280" y1="700" x2="980" y2="1080" />
        <line x1="1680" y1="690" x2="1620" y2="1080" />
      </g>

      {/* 10. White Freight Truck with Dark Blue Container */}
      <g transform="translate(1280, 520)">
        <g transform="translate(0, 45)">
          <path
            d="M 12 25 L 140 25 Q 158 25 162 42 L 165 110 Q 165 125 150 125 L 10 125 Z"
            fill="#ffffff"
            stroke="#e2e8f0"
            strokeWidth="1.5"
          />
          <path d="M 50 32 L 135 32 Q 148 32 152 44 L 155 72 L 50 72 Z" fill="#0f172a" />
          <rect x="75" y="82" width="85" height="32" rx="4" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
          <rect x="145" y="98" width="16" height="12" rx="2" fill="#ffffff" />
          <circle cx="153" cy="104" r="5" fill="#fef08a" />
          <polygon points="165,102 460,70 460,165 165,115" fill="url(#artHeadlightBeam)" />
        </g>

        {/* 40ft Dark Blue Container */}
        <g transform="translate(160, 0)">
          <rect x="0" y="0" width="340" height="165" fill="#1e3a8a" stroke="#2563eb" strokeWidth="2" rx="4" />
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={i} x1={18 + i * 18} y1={4} x2={18 + i * 18} y2={161} stroke="#172554" strokeWidth="3.5" />
          ))}
          <circle cx="10" cy="12" r="5" fill="#e2e8f0" />
          <circle cx="330" cy="12" r="5" fill="#e2e8f0" />
          <circle cx="10" cy="153" r="5" fill="#e2e8f0" />
          <circle cx="330" cy="153" r="5" fill="#e2e8f0" />
        </g>

        <rect x="5" y="165" width="495" height="12" fill="#1e293b" />
        <circle cx="85" cy="190" r="22" fill="#0f172a" stroke="#475569" strokeWidth="4" />
        <circle cx="280" cy="190" r="22" fill="#0f172a" stroke="#475569" strokeWidth="4" />
        <circle cx="335" cy="190" r="22" fill="#0f172a" stroke="#475569" strokeWidth="4" />
        <circle cx="430" cy="190" r="22" fill="#0f172a" stroke="#475569" strokeWidth="4" />
        <circle cx="480" cy="190" r="22" fill="#0f172a" stroke="#475569" strokeWidth="4" />
      </g>

      {/* 11. Yard Container Stacks */}
      <g transform="translate(1700, 360)">
        <rect x="0" y="160" width="110" height="50" fill="#b91c1c" stroke="#dc2626" strokeWidth="1.5" rx="2" />
        <rect x="115" y="160" width="110" height="50" fill="#1e40af" stroke="#2563eb" strokeWidth="1.5" rx="2" />
        <rect x="0" y="105" width="110" height="50" fill="#047857" stroke="#059669" strokeWidth="1.5" rx="2" />
        <rect x="115" y="105" width="110" height="50" fill="#ea580c" stroke="#f97316" strokeWidth="1.5" rx="2" />
      </g>

      {/* 12. Quayside Pier Edge with Black & Yellow Safety Hazard Stripes */}
      <g transform="translate(0, 810)">
        <polygon points="0,0 680,-40 680,140 0,180" fill="#292524" />
        <polygon points="0,-10 680,-50 680,2 0,42" fill="url(#artHazardStripes)" stroke="#09090b" strokeWidth="2" />
        <g transform="translate(160, -25)">
          <rect x="-14" y="0" width="28" height="35" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          <ellipse cx="0" cy="0" rx="18" ry="6" fill="#1e293b" />
        </g>
        <g transform="translate(440, -42)">
          <rect x="-14" y="0" width="28" height="35" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          <ellipse cx="0" cy="0" rx="18" ry="6" fill="#1e293b" />
        </g>
      </g>
    </svg>
  );
};
