import React from 'react';

export function renderB1B2PictureScene(sceneKey: string): React.ReactNode | null {
  switch (sceneKey) {
    case 'microscopio':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="285" fill="#ecfeff" />
          <rect y="280" width="640" height="80" fill="#cbd5e1" />
          <rect y="280" width="640" height="8" fill="#94a3b8" />
          {/* Lab test tube rack on left */}
          <rect x="75" y="195" width="108" height="85" rx="6" fill="none" stroke="#92400e" strokeWidth="6" />
          <rect x="94" y="146" width="18" height="114" rx="9" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
          <rect x="124" y="156" width="18" height="104" rx="9" fill="#4ade80" stroke="#16a34a" strokeWidth="2.5" />
          <rect x="154" y="140" width="18" height="120" rx="9" fill="#f472b6" stroke="#db2777" strokeWidth="2.5" />
          {/* Petri dish on right */}
          <ellipse cx="515" cy="274" rx="46" ry="12" fill="#e0f2fe" stroke="#64748b" strokeWidth="3" />
          {/* Microscope base & arm */}
          <ellipse cx="330" cy="288" rx="105" ry="14" fill="#64748b" opacity="0.3" />
          <rect x="248" y="256" width="164" height="26" rx="10" fill="#1e293b" stroke="#475569" strokeWidth="3" />
          <path d="M368,258 C425,212 424,116 360,92" fill="none" stroke="#475569" strokeWidth="24" strokeLinecap="round" />
          {/* Eyepiece & Optical body tube */}
          <g transform="rotate(-18 320 112)">
            <rect x="298" y="34" width="44" height="122" rx="8" fill="#e2e8f0" stroke="#334155" strokeWidth="4" />
            <rect x="304" y="20" width="32" height="20" rx="4" fill="#0f172a" />
            <rect x="294" y="148" width="52" height="24" rx="5" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
          </g>
          {/* Specimen stage & glass slide */}
          <rect x="255" y="198" width="110" height="14" rx="4" fill="#0f172a" />
          <rect x="275" y="192" width="56" height="6" fill="#7dd3fc" />
          {/* Illumination mirror */}
          <circle cx="315" cy="234" r="16" fill="#bae6fd" stroke="#f59e0b" strokeWidth="4" />
        </svg>
      );

    case 'telescopio':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="night-observatory" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#312e81" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#night-observatory)" />
          {/* Stars & Ringed Saturn in top right */}
          <circle cx="80" cy="52" r="2.5" fill="#fff" />
          <circle cx="170" cy="95" r="2" fill="#fff" />
          <circle cx="285" cy="40" r="3" fill="#fef08a" />
          <circle cx="520" cy="76" r="28" fill="#fbbf24" />
          <ellipse cx="520" cy="76" rx="52" ry="12" fill="none" stroke="#fde68a" strokeWidth="5" transform="rotate(-18 520 76)" />
          {/* Rooftop balcony wall */}
          <rect y="294" width="640" height="66" fill="#1e293b" />
          {/* Tripod */}
          <line x1="315" y1="184" x2="215" y2="335" stroke="#94a3b8" strokeWidth="10" strokeLinecap="round" />
          <line x1="315" y1="184" x2="415" y2="335" stroke="#94a3b8" strokeWidth="10" strokeLinecap="round" />
          <line x1="315" y1="184" x2="315" y2="342" stroke="#64748b" strokeWidth="9" strokeLinecap="round" />
          {/* Brass & White Refractor Telescope Tube */}
          <g transform="rotate(-24 315 162)">
            <rect x="195" y="138" width="245" height="44" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
            <rect x="415" y="130" width="38" height="60" rx="6" fill="#f59e0b" stroke="#b45309" strokeWidth="3" />
            <rect x="165" y="148" width="32" height="24" rx="4" fill="#0f172a" />
            <rect x="275" y="114" width="76" height="16" rx="4" fill="#cbd5e1" />
          </g>
          <circle cx="315" cy="182" r="14" fill="#f59e0b" stroke="#0f172a" strokeWidth="3" />
        </svg>
      );

    case 'sarten':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          {/* Warm Spanish kitchen tiled wall & stove */}
          <rect width="640" height="270" fill="#fef3c7" />
          <rect y="270" width="640" height="90" fill="#334155" />
          {/* Gas burner blue flames */}
          <rect x="180" y="255" width="160" height="18" rx="4" fill="#1e293b" />
          {[205, 235, 265, 295, 320].map((x) => (
            <path key={x} d={`M${x - 8},256 Q${x},234 ${x + 8},256 Z`} fill="#38bdf8" />
          ))}
          {/* Heavy Frying Pan */}
          <ellipse cx="265" cy="202" rx="145" ry="54" fill="#1e293b" stroke="#94a3b8" strokeWidth="6" />
          <ellipse cx="265" cy="196" rx="122" ry="42" fill="#0f172a" />
          {/* Wooden Pan Handle */}
          <path d="M402,196 L565,156 C578,153 584,174 570,178 L406,214 Z" fill="#92400e" stroke="#451a03" strokeWidth="3" />
          {/* Fried egg sizzling inside pan */}
          <path d="M210,196 C205,174 248,168 272,178 C300,170 326,190 315,212 C298,228 228,226 210,196 Z" fill="#ffffff" />
          <circle cx="264" cy="196" r="22" fill="#facc15" stroke="#f59e0b" strokeWidth="3" />
          {/* Steam wisps */}
          <path d="M235,134 Q220,104 242,76" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
          <path d="M295,128 Q312,96 290,68" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
        </svg>
      );

    case 'semaforo':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="265" fill="#bae6fd" />
          {/* City street & crosswalk */}
          <rect x="35" y="95" width="110" height="170" fill="#cbd5e1" />
          <rect x="495" y="80" width="110" height="185" fill="#cbd5e1" />
          <rect y="265" width="640" height="95" fill="#475569" />
          {[140, 225, 310, 395, 480].map((x) => (
            <rect key={x} x={x} y="290" width="52" height="26" fill="#f8fafc" />
          ))}
          {/* Pole */}
          <rect x="308" y="246" width="24" height="72" fill="#334155" />
          {/* Traffic Light Housing */}
          <rect x="262" y="26" width="116" height="232" rx="28" fill="#1e293b" stroke="#94a3b8" strokeWidth="5" />
          {/* Red, Amber, Green glowing lenses */}
          <circle cx="320" cy="76" r="28" fill="#ef4444" stroke="#7f1d1d" strokeWidth="4" />
          <circle cx="320" cy="142" r="28" fill="#facc15" stroke="#854d0e" strokeWidth="4" />
          <circle cx="320" cy="208" r="28" fill="#22c55e" stroke="#14532d" strokeWidth="4" />
          <circle cx="312" cy="68" r="7" fill="#fecaca" opacity="0.7" />
          <circle cx="312" cy="134" r="7" fill="#fef08a" opacity="0.7" />
          <circle cx="312" cy="200" r="7" fill="#bbf7d0" opacity="0.7" />
        </svg>
      );

    case 'volcan':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="volcano-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#volcano-sky)" />
          {/* Smoke plume & glowing magma sparks */}
          <g fill="#475569" opacity="0.78">
            <circle cx="320" cy="84" r="32" />
            <circle cx="290" cy="54" r="38" />
            <circle cx="348" cy="48" r="34" />
            <circle cx="318" cy="24" r="30" />
          </g>
          <circle cx="285" cy="96" r="5" fill="#fde047" />
          <circle cx="352" cy="88" r="6" fill="#f97316" />
          <circle cx="318" cy="66" r="4" fill="#fde047" />
          {/* Ocean & Tropical green island */}
          <rect y="290" width="640" height="70" fill="#0369a1" />
          {/* Volcanic mountain cone */}
          <polygon points="85,316 266,122 374,122 555,316" fill="#451a03" stroke="#7c2d12" strokeWidth="4" />
          {/* Glowing lava rivers flowing down */}
          <path d="M266,122 Q320,148 374,122 L352,205 L328,168 L314,242 L290,175 Z" fill="#ef4444" />
          <path d="M286,130 Q320,146 354,130 L338,180 L318,158 L308,215 Z" fill="#facc15" />
          <ellipse cx="320" cy="122" rx="54" ry="12" fill="#f97316" />
          {/* Green foothills */}
          <path d="M60,316 Q160,266 245,316 Z" fill="#15803d" />
          <path d="M395,316 Q490,266 580,316 Z" fill="#15803d" />
        </svg>
      );

    case 'tortuga':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="190" fill="#7dd3fc" />
          <rect y="185" width="640" height="90" fill="#0284c7" />
          <path d="M0,268 Q160,250 320,268 Q480,286 640,268 L640,360 L0,360 Z" fill="#fde68a" />
          {/* Turtle shadow on sand */}
          <ellipse cx="320" cy="296" rx="135" ry="18" fill="#d97706" opacity="0.3" />
          {/* Legs / Flippers */}
          <ellipse cx="222" cy="274" rx="26" ry="18" fill="#16a34a" stroke="#14532d" strokeWidth="3" />
          <ellipse cx="395" cy="274" rx="26" ry="18" fill="#16a34a" stroke="#14532d" strokeWidth="3" />
          {/* Turtle Head & Tail */}
          <polygon points="150,248 185,232 185,256" fill="#4ade80" />
          <path d="M405,222 C448,196 492,204 494,234 C495,258 462,268 415,256 Z" fill="#4ade80" stroke="#15803d" strokeWidth="3" />
          <circle cx="468" cy="222" r="6" fill="#0f172a" />
          <circle cx="470" cy="220" r="2" fill="#fff" />
          {/* Patterned Domed Shell */}
          <path d="M175,252 C175,112 425,112 425,252 Z" fill="#15803d" stroke="#14532d" strokeWidth="4" />
          <polygon points="245,168 300,136 355,168 340,224 260,224" fill="#22c55e" stroke="#dcfce7" strokeWidth="3" />
          <line x1="205" y1="224" x2="260" y2="224" stroke="#dcfce7" strokeWidth="3" />
          <line x1="340" y1="224" x2="395" y2="224" stroke="#dcfce7" strokeWidth="3" />
          <rect x="168" y="242" width="264" height="16" rx="8" fill="#facc15" stroke="#854d0e" strokeWidth="2.5" />
        </svg>
      );

    case 'buho':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="360" fill="#1e1b4b" />
          {/* Full moon & night stars */}
          <circle cx="510" cy="84" r="46" fill="#fef08a" />
          <circle cx="115" cy="56" r="3" fill="#fff" />
          <circle cx="195" cy="96" r="2.5" fill="#fff" />
          <circle cx="410" cy="48" r="3" fill="#fff" />
          {/* Oak branch & leaves */}
          <path d="M0,295 Q240,264 640,292" fill="none" stroke="#78350f" strokeWidth="28" />
          <ellipse cx="115" cy="242" rx="34" ry="18" fill="#166534" transform="rotate(-20 115 242)" />
          <ellipse cx="520" cy="252" rx="32" ry="16" fill="#166534" transform="rotate(20 520 252)" />
          {/* Owl Body & Ear Tufts */}
          <polygon points="246,72 282,102 252,118" fill="#92400e" />
          <polygon points="394,72 358,102 388,118" fill="#92400e" />
          <ellipse cx="320" cy="186" rx="82" ry="104" fill="#92400e" stroke="#451a03" strokeWidth="4" />
          {/* Wings */}
          <ellipse cx="242" cy="202" rx="28" ry="64" fill="#78350f" transform="rotate(10 242 202)" />
          <ellipse cx="398" cy="202" rx="28" ry="64" fill="#78350f" transform="rotate(-10 398 202)" />
          {/* Cream speckled chest */}
          <ellipse cx="320" cy="214" rx="52" ry="64" fill="#fef3c7" />
          <path d="M298,195 Q306,204 314,195 M326,195 Q334,204 342,195 M305,222 Q320,234 335,222" fill="none" stroke="#b45309" strokeWidth="3.5" strokeLinecap="round" />
          {/* Expressive Big Eyes & Beak */}
          <circle cx="288" cy="136" r="30" fill="#fde047" stroke="#451a03" strokeWidth="4" />
          <circle cx="352" cy="136" r="30" fill="#fde047" stroke="#451a03" strokeWidth="4" />
          <circle cx="288" cy="136" r="14" fill="#0f172a" />
          <circle cx="352" cy="136" r="14" fill="#0f172a" />
          <circle cx="294" cy="130" r="4.5" fill="#fff" />
          <circle cx="358" cy="130" r="4.5" fill="#fff" />
          <polygon points="308,148 332,148 320,174" fill="#f97316" />
          {/* Talons gripping branch */}
          <path d="M286,274 L286,292 M296,274 L296,292 M344,274 L344,292 M354,274 L354,292" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'trofeo':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="gold-cup" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="#312e81" />
          {/* Stadium spotlights & confetti */}
          <polygon points="320,180 120,0 240,0" fill="#fef08a" opacity="0.16" />
          <polygon points="320,180 400,0 520,0" fill="#fef08a" opacity="0.16" />
          <circle cx="150" cy="84" r="6" fill="#f43f5e" />
          <circle cx="495" cy="96" r="7" fill="#38bdf8" />
          <rect x="190" y="54" width="12" height="12" fill="#4ade80" transform="rotate(25 190 54)" />
          <rect x="445" y="64" width="12" height="12" fill="#fde047" transform="rotate(-20 445 64)" />
          {/* Podium */}
          <rect y="294" width="640" height="66" fill="#1e1b4b" />
          {/* Cup Handles */}
          <path d="M236,88 C178,88 178,166 248,166" fill="none" stroke="#fbbf24" strokeWidth="14" />
          <path d="M404,88 C462,88 462,166 392,166" fill="none" stroke="#fbbf24" strokeWidth="14" />
          {/* Gold Cup Bowl */}
          <path d="M226,64 L414,64 L390,174 C380,214 260,214 250,174 Z" fill="url(#gold-cup)" stroke="#78350f" strokeWidth="4" />
          {/* Star emblem on cup */}
          <polygon points="320,96 330,118 354,120 336,136 342,160 320,148 298,160 304,136 286,120 310,118" fill="#fef9c3" />
          {/* Stem & Marble Pedestal */}
          <rect x="302" y="202" width="36" height="46" fill="#d97706" />
          <rect x="242" y="246" width="156" height="48" rx="6" fill="#78350f" stroke="#fbbf24" strokeWidth="3" />
          <rect x="275" y="258" width="90" height="22" rx="3" fill="#fef08a" />
        </svg>
      );

    case 'martillo':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="245" fill="#fef3c7" />
          {/* Wooden workbench */}
          <rect y="240" width="640" height="120" fill="#b45309" />
          <rect x="75" y="218" width="490" height="44" rx="4" fill="#d97706" stroke="#78350f" strokeWidth="4" />
          {/* Half-driven nails in wood plank */}
          <line x1="170" y1="184" x2="170" y2="218" stroke="#64748b" strokeWidth="7" />
          <rect x="158" y="180" width="24" height="6" rx="2" fill="#475569" />
          <line x1="465" y1="192" x2="465" y2="218" stroke="#64748b" strokeWidth="7" />
          <rect x="453" y="188" width="24" height="6" rx="2" fill="#475569" />
          {/* Detailed Claw Hammer tilted diagonally */}
          <g transform="rotate(-28 320 155)">
            {/* Wooden & Rubber Grip Handle */}
            <rect x="304" y="114" width="32" height="186" rx="14" fill="#d97706" stroke="#78350f" strokeWidth="4" />
            <rect x="304" y="220" width="32" height="80" rx="12" fill="#1e293b" />
            {/* Steel Hammer Head + Claw */}
            <path
              d="M236,74 L356,74 C382,74 404,90 412,108 L368,108 C360,98 345,98 336,118 L302,118 L296,108 L236,108 Z"
              fill="#cbd5e1"
              stroke="#334155"
              strokeWidth="4"
            />
            <rect x="224" y="68" width="22" height="46" rx="4" fill="#94a3b8" stroke="#334155" strokeWidth="3" />
          </g>
        </svg>
      );

    case 'bombilla':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="bulb-aura" cx="50%" cy="42%" r="48%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="360" fill="#1e1b4b" />
          <circle cx="320" cy="148" r="185" fill="url(#bulb-aura)" />
          {/* Light rays */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={320 + Math.cos(rad) * 102}
                y1={142 + Math.sin(rad) * 102}
                x2={320 + Math.cos(rad) * 134}
                y2={142 + Math.sin(rad) * 134}
                stroke="#fde047"
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0.85"
              />
            );
          })}
          {/* Glass Bulb */}
          <path
            d="M250,142 C250,82 390,82 390,142 C390,184 358,204 354,238 L286,238 C282,204 250,184 250,142 Z"
            fill="#fef08a"
            stroke="#fffbeb"
            strokeWidth="4"
          />
          {/* Glowing Filament inside */}
          <polyline points="298,236 298,160 310,142 320,160 330,142 342,160 342,236" fill="none" stroke="#ea580c" strokeWidth="5" strokeLinejoin="round" />
          {/* Brass Edison Screw Base */}
          <rect x="282" y="238" width="76" height="50" rx="10" fill="#94a3b8" stroke="#475569" strokeWidth="3.5" />
          <line x1="282" y1="254" x2="358" y2="254" stroke="#475569" strokeWidth="4" />
          <line x1="282" y1="270" x2="358" y2="270" stroke="#475569" strokeWidth="4" />
          <path d="M300,288 L340,288 L330,304 L310,304 Z" fill="#1e293b" />
        </svg>
      );

    case 'billete':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="360" fill="#e0e7ff" />
          {/* Train platform background line */}
          <rect y="280" width="640" height="80" fill="#cbd5e1" />
          {/* Shadow */}
          <rect x="98" y="88" width="460" height="202" rx="18" fill="#312e81" opacity="0.2" />
          {/* Spanish AVE High-Speed Train Ticket / Boarding Pass */}
          <rect x="88" y="76" width="464" height="202" rx="18" fill="#ffffff" stroke="#4f46e5" strokeWidth="4" />
          <rect x="88" y="76" width="464" height="44" rx="12" fill="#4f46e5" />
          <text x="115" y="105" fill="#ffffff" fontSize="18" fontWeight="bold">AVE · MADRID → BARCELONA</text>
          {/* Perforated tear line */}
          <line x1="415" y1="120" x2="415" y2="278" stroke="#94a3b8" strokeWidth="4" strokeDasharray="8 8" />
          {/* Ticket Details */}
          <text x="118" y="162" fill="#64748b" fontSize="14" fontWeight="bold">COCHE 04 · PLAZA 12A</text>
          <rect x="118" y="180" width="160" height="14" rx="4" fill="#cbd5e1" />
          <rect x="118" y="206" width="115" height="12" rx="4" fill="#e2e8f0" />
          {/* Train icon on ticket */}
          <rect x="315" y="158" width="76" height="46" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="3" />
          <rect x="328" y="168" width="50" height="18" rx="3" fill="#38bdf8" />
          {/* Barcode on stub */}
          {[436, 446, 458, 466, 478, 488, 500, 512, 520].map((x, idx) => (
            <rect key={x} x={x} y="152" width={idx % 2 === 0 ? 6 : 3} height="92" fill="#1e293b" />
          ))}
        </svg>
      );

    case 'teclado':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="360" fill="#f1f5f9" />
          {/* Desk mat & monitor edge */}
          <rect x="150" y="14" width="340" height="42" rx="8" fill="#1e293b" />
          <line x1="320" y1="56" x2="320" y2="108" stroke="#475569" strokeWidth="6" />
          <rect x="45" y="92" width="550" height="236" rx="22" fill="#cbd5e1" />
          {/* Keyboard chassis */}
          <rect x="75" y="106" width="490" height="196" rx="16" fill="#334155" stroke="#1e293b" strokeWidth="4" />
          {/* Keys Rows */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => (
            <rect key={`r1-${c}`} x={94 + c * 46} y="124" width="38" height="34" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
          ))}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
            <rect
              key={`r2-${c}`}
              x={110 + c * 46}
              y="168"
              width="38"
              height="34"
              rx="6"
              fill={c === 8 ? '#f59e0b' : '#f8fafc'}
              stroke={c === 8 ? '#b45309' : '#94a3b8'}
              strokeWidth="2"
            />
          ))}
          {/* Highlighted Ñ key! */}
          <text x="497" y="191" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="bold">Ñ</text>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((c) => (
            <rect key={`r3-${c}`} x={132 + c * 46} y="212" width="38" height="34" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
          ))}
          {/* Spacebar */}
          <rect x="190" y="256" width="260" height="30" rx="7" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
        </svg>
      );

    case 'reloj_arena':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="285" fill="#fef3c7" />
          <rect y="280" width="640" height="80" fill="#78350f" />
          {/* Stack of antique books beside it */}
          <rect x="75" y="236" width="130" height="44" rx="5" fill="#991b1b" stroke="#450a0a" strokeWidth="3" />
          <rect x="85" y="196" width="115" height="40" rx="5" fill="#1e3a8a" stroke="#172554" strokeWidth="3" />
          {/* Hourglass wooden top/bottom & pillars */}
          <rect x="236" y="42" width="168" height="20" rx="8" fill="#78350f" stroke="#d97706" strokeWidth="3" />
          <rect x="236" y="274" width="168" height="20" rx="8" fill="#78350f" stroke="#d97706" strokeWidth="3" />
          <line x1="252" y1="62" x2="252" y2="274" stroke="#b45309" strokeWidth="8" />
          <line x1="388" y1="62" x2="388" y2="274" stroke="#b45309" strokeWidth="8" />
          {/* Glass Bulbs */}
          <path
            d="M266,62 L374,62 C374,126 330,152 326,168 C330,184 374,210 374,274 L266,274 C266,210 310,184 314,168 C310,152 266,126 266,62 Z"
            fill="#e0f2fe"
            fillOpacity="0.65"
            stroke="#94a3b8"
            strokeWidth="4"
          />
          {/* Top Sand, Falling Stream & Bottom Mound */}
          <polygon points="282,92 358,92 320,150" fill="#f59e0b" />
          <line x1="320" y1="150" x2="320" y2="245" stroke="#fbbf24" strokeWidth="4" />
          <path d="M272,272 Q320,210 368,272 Z" fill="#f59e0b" />
        </svg>
      );

    case 'colmena':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="285" fill="#bae6fd" />
          <rect y="275" width="640" height="85" fill="#22c55e" />
          {/* Tree branch at top */}
          <path d="M40,68 Q240,94 460,52" fill="none" stroke="#78350f" strokeWidth="26" strokeLinecap="round" />
          <ellipse cx="145" cy="54" rx="46" ry="24" fill="#16a34a" />
          <ellipse cx="445" cy="48" rx="42" ry="22" fill="#16a34a" />
          {/* Golden Hive Tiers */}
          <ellipse cx="320" cy="112" rx="76" ry="30" fill="#fde047" stroke="#b45309" strokeWidth="4" />
          <ellipse cx="320" cy="148" rx="92" ry="32" fill="#facc15" stroke="#b45309" strokeWidth="4" />
          <ellipse cx="320" cy="186" rx="88" ry="30" fill="#f59e0b" stroke="#b45309" strokeWidth="4" />
          <ellipse cx="320" cy="222" rx="68" ry="26" fill="#d97706" stroke="#b45309" strokeWidth="4" />
          {/* Entrance hole & dripping honey */}
          <circle cx="320" cy="192" r="18" fill="#451a03" />
          <path d="M276,204 C276,232 288,232 288,204 Z" fill="#fef08a" />
          {/* Cute striped honeybees */}
          {[
            { x: 455, y: 145 },
            { x: 185, y: 168 },
            { x: 435, y: 215 },
          ].map((b, i) => (
            <g key={i} transform={`translate(${b.x}, ${b.y})`}>
              <ellipse cx="0" cy="-10" rx="8" ry="11" fill="#e0f2fe" opacity="0.85" />
              <ellipse cx="0" cy="0" rx="15" ry="10" fill="#facc15" stroke="#1e293b" strokeWidth="2.5" />
              <line x1="-4" y1="-9" x2="-4" y2="9" stroke="#1e293b" strokeWidth="3.5" />
              <line x1="4" y1="-9" x2="4" y2="9" stroke="#1e293b" strokeWidth="3.5" />
            </g>
          ))}
        </svg>
      );

    case 'invernadero':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="270" fill="#bae6fd" />
          <circle cx="540" cy="64" r="32" fill="#fde047" />
          <rect y="268" width="640" height="92" fill="#4ade80" />
          {/* Glass & White Iron Greenhouse */}
          <path d="M125,290 L125,142 Q320,38 515,142 L515,290 Z" fill="#dcfce7" fillOpacity="0.65" stroke="#ffffff" strokeWidth="7" />
          <line x1="210" y1="98" x2="210" y2="290" stroke="#ffffff" strokeWidth="4" />
          <line x1="430" y1="98" x2="430" y2="290" stroke="#ffffff" strokeWidth="4" />
          <line x1="125" y1="168" x2="515" y2="168" stroke="#ffffff" strokeWidth="4" />
          {/* Lush plants, ferns & tomatoes inside */}
          <circle cx="195" cy="242" r="34" fill="#16a34a" />
          <circle cx="280" cy="218" r="44" fill="#15803d" />
          <circle cx="385" cy="236" r="38" fill="#22c55e" />
          <circle cx="465" cy="248" r="28" fill="#16a34a" />
          {/* Flower pots & red tomatoes */}
          <circle cx="272" cy="212" r="6" fill="#ef4444" />
          <circle cx="294" cy="226" r="6" fill="#ef4444" />
          <rect x="302" y="196" width="36" height="94" fill="#78350f" opacity="0.25" stroke="#ffffff" strokeWidth="3" />
        </svg>
      );

    case 'tranvia':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="270" fill="#bae6fd" />
          {/* Historic Spanish buildings behind */}
          <rect x="20" y="95" width="140" height="175" fill="#fde68a" />
          <rect x="480" y="85" width="140" height="185" fill="#fed7aa" />
          {/* Street & Tracks */}
          <rect y="270" width="640" height="90" fill="#64748b" />
          <line x1="0" y1="296" x2="640" y2="296" stroke="#cbd5e1" strokeWidth="5" />
          <line x1="0" y1="312" x2="640" y2="312" stroke="#cbd5e1" strokeWidth="5" />
          {/* Overhead catenary wire & pantograph */}
          <line x1="0" y1="42" x2="640" y2="42" stroke="#334155" strokeWidth="4" />
          <polyline points="295,94 335,66 295,42" fill="none" stroke="#1e293b" strokeWidth="5" />
          {/* Classic Red & Cream City Tram */}
          <rect x="130" y="94" width="380" height="182" rx="28" fill="#dc2626" stroke="#7f1d1d" strokeWidth="4" />
          <rect x="130" y="120" width="380" height="96" fill="#fef3c7" />
          {[160, 245, 330, 415].map((x) => (
            <rect key={x} x={x} y="132" width="66" height="68" rx="8" fill="#38bdf8" stroke="#475569" strokeWidth="3" />
          ))}
          <circle cx="164" cy="248" r="10" fill="#fde047" />
          <circle cx="476" cy="248" r="10" fill="#fde047" />
          <circle cx="215" cy="284" r="18" fill="#1e293b" />
          <circle cx="425" cy="284" r="18" fill="#1e293b" />
        </svg>
      );

    case 'lienzo':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="290" fill="#fef3c7" />
          <rect y="285" width="640" height="75" fill="#d97706" />
          {/* Wooden A-Frame Easel */}
          <line x1="320" y1="30" x2="210" y2="335" stroke="#78350f" strokeWidth="14" strokeLinecap="round" />
          <line x1="320" y1="30" x2="430" y2="335" stroke="#78350f" strokeWidth="14" strokeLinecap="round" />
          <line x1="205" y1="252" x2="435" y2="252" stroke="#92400e" strokeWidth="16" strokeLinecap="round" />
          {/* Stretched Painting Canvas */}
          <rect x="216" y="72" width="208" height="172" rx="4" fill="#ffffff" stroke="#b45309" strokeWidth="6" />
          {/* Painted landscape inside canvas */}
          <rect x="224" y="80" width="192" height="156" fill="#7dd3fc" />
          <circle cx="272" cy="122" r="22" fill="#facc15" />
          <polygon points="224,236 296,144 358,200 416,136 416,236" fill="#16a34a" />
          {/* Artist Palette with paint blobs on left */}
          <ellipse cx="122" cy="264" rx="56" ry="38" fill="#fde68a" stroke="#92400e" strokeWidth="3" />
          <circle cx="96" cy="252" r="9" fill="#ef4444" />
          <circle cx="122" cy="242" r="9" fill="#3b82f6" />
          <circle cx="148" cy="252" r="9" fill="#eab308" />
          <circle cx="136" cy="274" r="9" fill="#22c55e" />
        </svg>
      );

    case 'partitura':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="360" fill="#3b0764" />
          {/* Music Stand & Sheet Music */}
          <rect x="308" y="280" width="24" height="80" fill="#1e293b" />
          <rect x="140" y="34" width="360" height="266" rx="12" fill="#fffbeb" stroke="#f59e0b" strokeWidth="6" />
          {/* 5-Line Musical Staves (top & bottom) */}
          {[82, 98, 114, 130, 146].map((y) => (
            <line key={`s1-${y}`} x1="172" y1={y} x2="468" y2={y} stroke="#64748b" strokeWidth="2.5" />
          ))}
          {[196, 212, 228, 244, 260].map((y) => (
            <line key={`s2-${y}`} x1="172" y1={y} x2="468" y2={y} stroke="#64748b" strokeWidth="2.5" />
          ))}
          {/* Musical Notes */}
          <circle cx="242" cy="130" r="11" fill="#4c1d95" />
          <line x1="252" y1="130" x2="252" y2="70" stroke="#4c1d95" strokeWidth="5" />
          <circle cx="310" cy="114" r="11" fill="#4c1d95" />
          <line x1="320" y1="114" x2="320" y2="62" stroke="#4c1d95" strokeWidth="5" />
          <line x1="252" y1="70" x2="320" y2="62" stroke="#4c1d95" strokeWidth="9" />
          <circle cx="388" cy="122" r="11" fill="#4c1d95" />
          <line x1="398" y1="122" x2="398" y2="70" stroke="#4c1d95" strokeWidth="5" />
          {/* Lower staff notes */}
          <circle cx="268" cy="244" r="11" fill="#4c1d95" />
          <line x1="278" y1="244" x2="278" y2="188" stroke="#4c1d95" strokeWidth="5" />
          <circle cx="360" cy="228" r="11" fill="#4c1d95" />
          <line x1="370" y1="228" x2="370" y2="178" stroke="#4c1d95" strokeWidth="5" />
          <line x1="278" y1="188" x2="370" y2="178" stroke="#4c1d95" strokeWidth="9" />
        </svg>
      );

    case 'acueducto':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="275" fill="#38bdf8" />
          <circle cx="95" cy="65" r="32" fill="#fef08a" />
          <rect y="270" width="640" height="90" fill="#d6c5a3" />
          {/* Iconic Two-Tier Roman Stone Aqueduct of Segovia */}
          <rect x="20" y="76" width="600" height="24" fill="#e7d7b8" stroke="#78716c" strokeWidth="3" />
          {[56, 152, 248, 344, 440, 536].map((x) => (
            <g key={x}>
              {/* Upper Tier */}
              <rect x={x} y="100" width="32" height="72" fill="#d6c5a3" stroke="#78716c" strokeWidth="2.5" />
              {x < 520 && (
                <path d={`M${x + 32},138 Q${x + 64},96 ${x + 96},138`} fill="none" stroke="#d6c5a3" strokeWidth="14" />
              )}
              {/* Lower Tier */}
              <rect x={x - 4} y="172" width="40" height="114" fill="#cbb791" stroke="#78716c" strokeWidth="2.5" />
              {x < 520 && (
                <path d={`M${x + 36},218 Q${x + 64},166 ${x + 92},218`} fill="none" stroke="#cbb791" strokeWidth="16" />
              )}
            </g>
          ))}
          <rect x="20" y="166" width="600" height="14" fill="#b8a27a" stroke="#78716c" strokeWidth="2" />
        </svg>
      );

    case 'rascacielos':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="city-dusk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#db2777" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#city-dusk)" />
          {/* Shorter skyline buildings */}
          <rect x="45" y="210" width="95" height="150" fill="#1e293b" />
          <rect x="150" y="175" width="85" height="185" fill="#334155" />
          <rect x="415" y="190" width="95" height="170" fill="#334155" />
          <rect x="520" y="220" width="85" height="140" fill="#1e293b" />
          {/* Towering Center Skyscraper with Spire */}
          <line x1="320" y1="10" x2="320" y2="54" stroke="#fde047" strokeWidth="6" />
          <circle cx="320" cy="10" r="5" fill="#ef4444" />
          <rect x="252" y="54" width="136" height="306" rx="4" fill="#0284c7" stroke="#bae6fd" strokeWidth="3.5" />
          {/* Curtain Wall Window Grid */}
          {[76, 110, 144, 178, 212, 246, 280, 314].map((y) => (
            <g key={y}>
              <rect x="268" y={y} width="26" height="18" rx="2" fill="#fef08a" opacity="0.88" />
              <rect x="306" y={y} width="26" height="18" rx="2" fill="#bae6fd" opacity="0.65" />
              <rect x="344" y={y} width="26" height="18" rx="2" fill="#fef08a" opacity="0.88" />
            </g>
          ))}
        </svg>
      );

    case 'ancla':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="underwater-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#0c4a6e" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#underwater-sea)" />
          {/* Seabed sand & bubbles */}
          <path d="M0,305 Q180,285 360,308 Q500,322 640,300 L640,360 L0,360 Z" fill="#fde68a" opacity="0.85" />
          <circle cx="190" cy="145" r="8" fill="#bae6fd" opacity="0.55" />
          <circle cx="465" cy="120" r="10" fill="#bae6fd" opacity="0.55" />
          <circle cx="485" cy="88" r="6" fill="#bae6fd" opacity="0.55" />
          {/* Chain going up */}
          {[16, 36, 56].map((y) => (
            <ellipse key={y} cx="320" cy={y} rx="9" ry="12" fill="none" stroke="#94a3b8" strokeWidth="6" />
          ))}
          {/* Heavy Marine Steel Anchor */}
          <circle cx="320" cy="82" r="22" fill="none" stroke="#e2e8f0" strokeWidth="11" />
          <line x1="320" y1="104" x2="320" y2="278" stroke="#e2e8f0" strokeWidth="20" strokeLinecap="round" />
          <line x1="252" y1="142" x2="388" y2="142" stroke="#cbd5e1" strokeWidth="16" strokeLinecap="round" />
          <path d="M210,204 C210,304 430,304 430,204" fill="none" stroke="#e2e8f0" strokeWidth="20" strokeLinecap="round" />
          {/* Fluke arrow tips */}
          <polygon points="190,214 212,172 234,214" fill="#cbd5e1" />
          <polygon points="406,214 428,172 450,214" fill="#cbd5e1" />
        </svg>
      );

    case 'veleta':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="360" fill="#38bdf8" />
          {/* Wind swirls & fluffy clouds */}
          <path d="M60,104 Q155,84 225,112" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          <path d="M415,124 Q505,104 585,128" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          {/* Spanish Terracotta Roof Tiles at bottom */}
          <polygon points="90,360 320,256 550,360" fill="#c2410c" stroke="#7c2d12" strokeWidth="4" />
          {/* Weathervane mast & N/S/E/W arms */}
          <line x1="320" y1="78" x2="320" y2="262" stroke="#1e293b" strokeWidth="10" />
          <line x1="236" y1="196" x2="404" y2="196" stroke="#1e293b" strokeWidth="7" />
          <text x="218" y="202" textAnchor="middle" fill="#1e293b" fontSize="20" fontWeight="bold">O</text>
          <text x="422" y="202" textAnchor="middle" fill="#1e293b" fontSize="20" fontWeight="bold">E</text>
          {/* Brass Rooster Wind Arrow */}
          <line x1="210" y1="138" x2="430" y2="138" stroke="#f59e0b" strokeWidth="10" strokeLinecap="round" />
          <polygon points="436,138 402,118 402,158" fill="#fbbf24" stroke="#92400e" strokeWidth="2.5" />
          <polygon points="205,138 232,118 242,138 232,158" fill="#d97706" />
          {/* Rooster silhouette on arrow */}
          <path d="M298,136 C298,104 334,100 342,124 L354,116 L346,136 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
        </svg>
      );

    case 'yunque':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="forge-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#29150b" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
            <linearGradient id="anvil-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="45%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
          </defs>
          {/* Blacksmith Workshop */}
          <rect width="640" height="360" fill="url(#forge-bg)" />
          {/* Brick Forge Hearth glowing on the left */}
          <rect x="28" y="108" width="165" height="190" rx="12" fill="#7c2d12" stroke="#451a03" strokeWidth="4" />
          <path d="M55,220 C55,148 165,148 165,220 Z" fill="#ea580c" />
          <path d="M76,220 C76,174 144,174 144,220 Z" fill="#fde047" />
          {/* Stone shop floor */}
          <rect y="294" width="640" height="66" fill="#292524" />
          {/* Heavy Oak Stump Pedestal */}
          <rect x="268" y="232" width="164" height="82" rx="8" fill="#78350f" stroke="#451a03" strokeWidth="4" />
          <line x1="305" y1="234" x2="305" y2="312" stroke="#451a03" strokeWidth="3" />
          <line x1="350" y1="234" x2="350" y2="312" stroke="#451a03" strokeWidth="3" />
          <line x1="395" y1="234" x2="395" y2="312" stroke="#451a03" strokeWidth="3" />
          {/* Detailed 3D Shaded Cast-Iron Anvil */}
          <path
            d="M174,158 L434,158 C472,158 486,184 432,196 L396,204 L416,246 L278,246 L298,204 L245,186 Z"
            fill="url(#anvil-steel)"
            stroke="#cbd5e1"
            strokeWidth="3.5"
          />
          <rect x="272" y="148" width="150" height="12" rx="3" fill="#cbd5e1" />
          {/* Glowing Hot Iron Horseshoe on Anvil + Hammer + Flying Sparks */}
          <path d="M312,148 C312,130 356,130 356,148" fill="none" stroke="#f97316" strokeWidth="10" strokeLinecap="round" />
          <g transform="rotate(-24 440 105)">
            <rect x="442" y="88" width="110" height="16" rx="6" fill="#b45309" />
            <rect x="412" y="66" width="42" height="58" rx="6" fill="#cbd5e1" stroke="#334155" strokeWidth="3" />
          </g>
          {/* Bright flying sparks */}
          <circle cx="295" cy="116" r="4" fill="#fde047" />
          <circle cx="332" cy="96" r="3.5" fill="#fb923c" />
          <circle cx="372" cy="112" r="4.5" fill="#fde047" />
          <circle cx="265" cy="126" r="3" fill="#fb923c" />
        </svg>
      );

    case 'caleidoscopio':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="360" fill="#1e1b4b" />
          {/* Ornate Brass Kaleidoscope Tube on left */}
          <g transform="rotate(-22 140 220)">
            <rect x="45" y="196" width="186" height="50" rx="8" fill="#f59e0b" stroke="#fde68a" strokeWidth="3.5" />
            <rect x="85" y="196" width="106" height="50" fill="#7c3aed" />
          </g>
          {/* Large Symmetrical Stained-Glass Optical Mandala Viewport */}
          <circle cx="390" cy="180" r="126" fill="#0f172a" stroke="#fbbf24" strokeWidth="12" />
          <polygon points="390,68 488,236 292,236" fill="#f43f5e" opacity="0.82" />
          <polygon points="390,292 488,124 292,124" fill="#38bdf8" opacity="0.8" />
          <polygon points="278,180 446,82 446,278" fill="#a855f7" opacity="0.55" />
          <polygon points="502,180 334,82 334,278" fill="#4ade80" opacity="0.55" />
          <circle cx="390" cy="180" r="36" fill="#fde047" stroke="#ffffff" strokeWidth="4" />
          <circle cx="390" cy="180" r="14" fill="#ef4444" />
        </svg>
      );

    default:
      return null;
  }
}
