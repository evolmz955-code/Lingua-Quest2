import React from 'react';

export function renderA1A2PictureScene(sceneKey: string): React.ReactNode | null {
  switch (sceneKey) {
    case 'paraguas':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="sky-rain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e3a5f" />
              <stop offset="65%" stopColor="#47769e" />
              <stop offset="100%" stopColor="#7ba4c4" />
            </linearGradient>
            <linearGradient id="canopy-umb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          {/* Rainy sky & street */}
          <rect width="640" height="360" fill="url(#sky-rain)" />
          <rect y="255" width="640" height="105" fill="#334155" />
          <rect y="255" width="640" height="8" fill="#475569" />
          {/* Distant European street buildings */}
          <rect x="20" y="135" width="90" height="120" fill="#26384e" />
          <rect x="120" y="155" width="75" height="100" fill="#2d415a" />
          <rect x="465" y="140" width="95" height="115" fill="#26384e" />
          <rect x="570" y="160" width="60" height="95" fill="#1f2f43" />
          {/* Lit windows */}
          <g fill="#fde68a" opacity="0.7">
            <rect x="38" y="158" width="16" height="22" rx="2" />
            <rect x="72" y="158" width="16" height="22" rx="2" />
            <rect x="38" y="196" width="16" height="22" rx="2" />
            <rect x="488" y="162" width="18" height="24" rx="2" />
            <rect x="520" y="162" width="18" height="24" rx="2" />
          </g>
          {/* Storm clouds */}
          <g fill="#cbd5e1" opacity="0.35">
            <ellipse cx="140" cy="48" rx="85" ry="30" />
            <ellipse cx="210" cy="42" rx="65" ry="26" />
            <ellipse cx="470" cy="52" rx="95" ry="32" />
            <ellipse cx="535" cy="45" rx="60" ry="24" />
          </g>
          {/* Puddles on ground */}
          <ellipse cx="145" cy="306" rx="70" ry="12" fill="#93c5fd" opacity="0.45" />
          <ellipse cx="145" cy="306" rx="45" ry="7" fill="none" stroke="#e0f2fe" strokeWidth="2" opacity="0.7" />
          <ellipse cx="490" cy="312" rx="85" ry="14" fill="#93c5fd" opacity="0.4" />
          <ellipse cx="320" cy="322" rx="58" ry="10" fill="#1e293b" opacity="0.45" />
          {/* Rain streaks */}
          <g stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
            <line x1="70" y1="35" x2="55" y2="75" />
            <line x1="145" y1="70" x2="130" y2="110" />
            <line x1="210" y1="25" x2="195" y2="65" />
            <line x1="395" y1="20" x2="380" y2="60" />
            <line x1="470" y1="65" x2="455" y2="105" />
            <line x1="560" y1="40" x2="545" y2="80" />
            <line x1="95" y1="195" x2="80" y2="235" />
            <line x1="525" y1="185" x2="510" y2="225" />
            <line x1="185" y1="210" x2="170" y2="250" />
          </g>
          {/* Umbrella shaft & J-handle */}
          <line x1="320" y1="74" x2="320" y2="275" stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round" />
          <path d="M320,275 C320,304 358,304 358,278" fill="none" stroke="#92400e" strokeWidth="11" strokeLinecap="round" />
          {/* Umbrella canopy with colorful ribs */}
          <path
            d="M175,182 C180,82 460,82 465,182 Q420,164 374,182 Q320,162 266,182 Q220,164 175,182 Z"
            fill="url(#canopy-umb)"
            stroke="#fef3c7"
            strokeWidth="3.5"
          />
          {/* Red & cream accent panels */}
          <path d="M320,90 C272,102 252,142 266,182 Q320,162 374,182 C388,142 368,102 320,90 Z" fill="#ef4444" stroke="#fef3c7" strokeWidth="2.5" />
          <path d="M320,90 C300,115 298,150 320,170 C342,150 340,115 320,90 Z" fill="#fffbeb" opacity="0.9" />
          {/* Ferrule tip */}
          <path d="M316,90 L320,66 L324,90 Z" fill="#f8fafc" />
          {/* Water droplets bouncing off canopy */}
          <circle cx="245" cy="96" r="3.5" fill="#e0f2fe" />
          <circle cx="385" cy="92" r="3.5" fill="#e0f2fe" />
          <circle cx="430" cy="118" r="3" fill="#e0f2fe" />
        </svg>
      );

    case 'llave':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="wood-door" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7c4a27" />
              <stop offset="100%" stopColor="#4a2810" />
            </linearGradient>
            <linearGradient id="brass-key" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          {/* Warm wooden door background */}
          <rect width="640" height="360" fill="url(#wood-door)" />
          {/* Wood panels */}
          <rect x="34" y="28" width="220" height="304" rx="10" fill="#63381b" stroke="#3c1f0c" strokeWidth="4" />
          <rect x="284" y="28" width="322" height="304" rx="10" fill="#5b3217" stroke="#3c1f0c" strokeWidth="4" />
          {/* Brass keyhole escutcheon plate on right side */}
          <rect x="468" y="88" width="84" height="176" rx="22" fill="#d97706" stroke="#fde68a" strokeWidth="3.5" />
          <circle cx="510" cy="114" r="5" fill="#78350f" />
          <circle cx="510" cy="240" r="5" fill="#78350f" />
          <circle cx="510" cy="166" r="16" fill="#1e1b18" />
          <path d="M503,174 L517,174 L521,212 L499,212 Z" fill="#1e1b18" />
          {/* Soft shadow behind giant brass key */}
          <g transform="translate(8, 12)" opacity="0.35">
            <circle cx="170" cy="180" r="58" fill="#000" />
            <rect x="220" y="164" width="215" height="32" rx="10" fill="#000" />
          </g>
          {/* Keyring & leather tag */}
          <circle cx="102" cy="180" r="24" fill="none" stroke="#e2e8f0" strokeWidth="6" />
          <path d="M62,195 L98,178 L112,212 L75,260 C66,270 52,262 56,248 Z" fill="#991b1b" stroke="#fca5a5" strokeWidth="2.5" />
          {/* Detailed Ornate Brass Key */}
          <circle cx="170" cy="180" r="56" fill="url(#brass-key)" stroke="#78350f" strokeWidth="4" />
          <circle cx="170" cy="180" r="26" fill="#63381b" stroke="#fef08a" strokeWidth="3" />
          <circle cx="170" cy="142" r="7" fill="#fef9c3" />
          <circle cx="170" cy="218" r="7" fill="#fef9c3" />
          {/* Key shaft */}
          <rect x="220" y="165" width="210" height="30" rx="8" fill="url(#brass-key)" stroke="#78350f" strokeWidth="3.5" />
          <line x1="234" y1="175" x2="416" y2="175" stroke="#fef9c3" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          {/* Key teeth (bitting) */}
          <rect x="334" y="193" width="20" height="36" rx="4" fill="url(#brass-key)" stroke="#78350f" strokeWidth="3" />
          <rect x="364" y="193" width="18" height="26" rx="4" fill="url(#brass-key)" stroke="#78350f" strokeWidth="3" />
          <rect x="392" y="193" width="24" height="44" rx="4" fill="url(#brass-key)" stroke="#78350f" strokeWidth="3" />
          {/* Gleam sparkles */}
          <path d="M135,120 L140,132 L152,137 L140,142 L135,154 L130,142 L118,137 L130,132 Z" fill="#fef9c3" />
        </svg>
      );

    case 'reloj':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="wall-warm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
            <linearGradient id="clock-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="55%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#wall-warm)" />
          {/* Subtle wallpaper stripes */}
          {[0, 64, 128, 192, 256, 320, 384, 448, 512, 576].map((x) => (
            <rect key={x} x={x} y="0" width="28" height="360" fill="#f59e0b" opacity="0.06" />
          ))}
          {/* Wooden shelf beneath */}
          <rect y="314" width="640" height="46" fill="#78350f" />
          <rect y="314" width="640" height="7" fill="#b45309" />
          {/* Clock shadow */}
          <circle cx="332" cy="172" r="126" fill="#78350f" opacity="0.18" />
          {/* Outer brass bezel */}
          <circle cx="320" cy="164" r="126" fill="url(#clock-gold)" stroke="#78350f" strokeWidth="4" />
          <circle cx="320" cy="164" r="108" fill="#fffbeb" stroke="#d97706" strokeWidth="4" />
          {/* Tick marks */}
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i * 30 * Math.PI) / 180;
            const x1 = 320 + Math.sin(ang) * 90;
            const y1 = 164 - Math.cos(ang) * 90;
            const x2 = 320 + Math.sin(ang) * 100;
            const y2 = 164 - Math.cos(ang) * 100;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i % 3 === 0 ? '#1e293b' : '#94a3b8'}
                strokeWidth={i % 3 === 0 ? 4.5 : 2.5}
                strokeLinecap="round"
              />
            );
          })}
          <text x="320" y="92" textAnchor="middle" fill="#1e293b" fontSize="22" fontWeight="bold">12</text>
          <text x="398" y="172" textAnchor="middle" fill="#1e293b" fontSize="22" fontWeight="bold">3</text>
          <text x="320" y="250" textAnchor="middle" fill="#1e293b" fontSize="22" fontWeight="bold">6</text>
          <text x="242" y="172" textAnchor="middle" fill="#1e293b" fontSize="22" fontWeight="bold">9</text>
          {/* Hands */}
          <line x1="320" y1="164" x2="275" y2="112" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" />
          <line x1="320" y1="164" x2="386" y2="128" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <line x1="306" y1="184" x2="365" y2="95" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
          <circle cx="320" cy="164" r="9" fill="#d97706" stroke="#1e293b" strokeWidth="3" />
          {/* Little potted plant on shelf */}
          <polygon points="88,284 128,284 122,314 94,314" fill="#c2410c" />
          <ellipse cx="108" cy="268" rx="22" ry="18" fill="#16a34a" />
          <ellipse cx="94" cy="276" rx="14" ry="12" fill="#22c55e" />
          <ellipse cx="122" cy="276" rx="14" ry="12" fill="#15803d" />
        </svg>
      );

    case 'espejo':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="wall-mint" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d1fae5" />
              <stop offset="100%" stopColor="#a7f3d0" />
            </linearGradient>
            <linearGradient id="glass-mirror" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="50%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#7dd3fc" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#wall-mint)" />
          {/* Wooden vanity console table at bottom */}
          <rect x="130" y="294" width="380" height="66" rx="6" fill="#78350f" />
          <rect x="122" y="286" width="396" height="14" rx="4" fill="#b45309" />
          {/* Framed ornate oval mirror */}
          <ellipse cx="328" cy="160" rx="108" ry="132" fill="#064e3b" opacity="0.16" />
          <ellipse cx="320" cy="154" rx="106" ry="130" fill="#d97706" stroke="#78350f" strokeWidth="5" />
          <ellipse cx="320" cy="154" rx="92" ry="116" fill="#fbbf24" />
          <ellipse cx="320" cy="154" rx="84" ry="108" fill="url(#glass-mirror)" stroke="#fffbeb" strokeWidth="3" />
          {/* Reflected sunlit window & sparkle inside mirror */}
          <rect x="268" y="88" width="54" height="64" rx="6" fill="#ffffff" opacity="0.45" />
          <line x1="295" y1="88" x2="295" y2="152" stroke="#bae6fd" strokeWidth="3" />
          <line x1="268" y1="120" x2="322" y2="120" stroke="#bae6fd" strokeWidth="3" />
          <line x1="264" y1="175" x2="368" y2="78" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" opacity="0.45" />
          <line x1="286" y1="205" x2="375" y2="124" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" opacity="0.35" />
          {/* Brush and perfume bottle on console table */}
          <rect x="165" y="254" width="28" height="32" rx="6" fill="#ec4899" stroke="#fbcfe8" strokeWidth="2" />
          <rect x="173" y="242" width="12" height="12" rx="2" fill="#fbbf24" />
          <ellipse cx="462" cy="276" rx="24" ry="9" fill="#92400e" />
        </svg>
      );

    case 'bicicleta':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="park-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>
          <rect width="640" height="235" fill="url(#park-sky)" />
          <circle cx="535" cy="68" r="34" fill="#fde047" />
          {/* Park hills & trees */}
          <path d="M0,220 Q160,165 340,210 Q500,170 640,205 L640,245 L0,245 Z" fill="#4ade80" />
          <circle cx="95" cy="155" r="45" fill="#16a34a" />
          <rect x="88" y="185" width="14" height="45" fill="#78350f" />
          <circle cx="545" cy="165" r="40" fill="#15803d" />
          <rect x="539" y="190" width="12" height="40" fill="#78350f" />
          {/* Paved path */}
          <rect y="235" width="640" height="125" fill="#e2e8f0" />
          <rect y="235" width="640" height="12" fill="#94a3b8" />
          {/* Bike ground shadow */}
          <ellipse cx="320" cy="306" rx="185" ry="14" fill="#64748b" opacity="0.35" />
          {/* Back & Front Tires */}
          {[190, 450].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="240" r="62" fill="none" stroke="#1e293b" strokeWidth="14" />
              <circle cx={cx} cy="240" r="52" fill="none" stroke="#cbd5e1" strokeWidth="4" />
              {[0, 30, 60, 90, 120, 150].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1={cx - Math.cos(rad) * 50}
                    y1={240 - Math.sin(rad) * 50}
                    x2={cx + Math.cos(rad) * 50}
                    y2={240 + Math.sin(rad) * 50}
                    stroke="#94a3b8"
                    strokeWidth="2"
                  />
                );
              })}
              <circle cx={cx} cy="240" r="9" fill="#475569" />
            </g>
          ))}
          {/* Frame */}
          <polyline
            points="190,240 305,240 390,148 258,148 190,240"
            fill="none"
            stroke="#dc2626"
            strokeWidth="11"
            strokeLinejoin="round"
          />
          {/* Seat post & saddle */}
          <line x1="305" y1="240" x2="246" y2="112" stroke="#dc2626" strokeWidth="10" strokeLinecap="round" />
          <path d="M216,112 Q248,104 274,114 Q264,126 226,122 Z" fill="#1e293b" />
          {/* Fork & handlebars + basket */}
          <polyline points="450,240 390,148 398,108 370,104" fill="none" stroke="#475569" strokeWidth="10" strokeLinecap="round" />
          <rect x="404" y="114" width="44" height="36" rx="6" fill="#d97706" stroke="#78350f" strokeWidth="3" />
          {/* Crank & pedal */}
          <circle cx="305" cy="240" r="18" fill="#475569" stroke="#cbd5e1" strokeWidth="3" />
          <line x1="305" y1="240" x2="322" y2="262" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
          <rect x="312" y="258" width="22" height="8" rx="3" fill="#0f172a" />
        </svg>
      );

    case 'manzana':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="orchard-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#fef9c3" />
            </linearGradient>
            <radialGradient id="apple-red" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="55%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
          </defs>
          <rect width="640" height="245" fill="url(#orchard-sky)" />
          {/* Sunlit wooden picnic table */}
          <rect y="235" width="640" height="125" fill="#b45309" />
          <line x1="0" y1="265" x2="640" y2="265" stroke="#92400e" strokeWidth="3" />
          <line x1="0" y1="310" x2="640" y2="310" stroke="#92400e" strokeWidth="3" />
          {/* Blurred green orchard foliage behind */}
          <ellipse cx="110" cy="140" rx="140" ry="95" fill="#22c55e" opacity="0.55" />
          <ellipse cx="530" cy="135" rx="150" ry="100" fill="#16a34a" opacity="0.5" />
          {/* Ground shadows */}
          <ellipse cx="295" cy="288" rx="95" ry="16" fill="#451a03" opacity="0.35" />
          <ellipse cx="448" cy="286" rx="58" ry="12" fill="#451a03" opacity="0.3" />
          {/* Whole glossy red apple */}
          <path
            d="M295,120 C240,95 190,145 202,214 C215,278 265,294 295,278 C325,294 375,278 388,214 C400,145 350,95 295,120 Z"
            fill="url(#apple-red)"
            stroke="#7f1d1d"
            strokeWidth="3"
          />
          {/* Glossy highlight */}
          <ellipse cx="248" cy="162" rx="14" ry="28" fill="#fecaca" opacity="0.55" transform="rotate(-18 248 162)" />
          {/* Stem & veined leaf */}
          <path d="M295,120 Q296,82 316,66" fill="none" stroke="#78350f" strokeWidth="9" strokeLinecap="round" />
          <path d="M300,96 Q356,64 366,104 Q332,120 300,96 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2.5" />
          <path d="M304,97 Q334,92 356,99" fill="none" stroke="#dcfce7" strokeWidth="2" />
          {/* Cut apple half beside it */}
          <path d="M402,225 C402,168 494,168 494,225 C494,274 468,288 448,282 C428,288 402,274 402,225 Z" fill="#dc2626" />
          <path d="M408,225 C408,175 488,175 488,225 C488,268 465,280 448,275 C431,280 408,268 408,225 Z" fill="#fef9c3" />
          <ellipse cx="440" cy="232" rx="4" ry="7" fill="#451a03" transform="rotate(-15 440 232)" />
          <ellipse cx="456" cy="232" rx="4" ry="7" fill="#451a03" transform="rotate(15 456 232)" />
        </svg>
      );

    case 'sombrero':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="beach-sun" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="62%" stopColor="#7dd3fc" />
              <stop offset="63%" stopColor="#0284c7" />
              <stop offset="76%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#beach-sun)" />
          <circle cx="520" cy="64" r="36" fill="#fef08a" />
          {/* Wooden beach bench */}
          <rect x="70" y="254" width="500" height="24" rx="6" fill="#92400e" stroke="#451a03" strokeWidth="3" />
          <rect x="115" y="278" width="22" height="58" fill="#78350f" />
          <rect x="503" y="278" width="22" height="58" fill="#78350f" />
          {/* Hat shadow */}
          <ellipse cx="320" cy="252" rx="165" ry="26" fill="#451a03" opacity="0.35" />
          {/* Wide straw sun hat */}
          <ellipse cx="320" cy="222" rx="175" ry="44" fill="#fde68a" stroke="#b45309" strokeWidth="4" />
          <ellipse cx="320" cy="218" rx="152" ry="34" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="8 6" />
          <path d="M214,210 L236,105 Q320,82 404,105 L426,210 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="4" />
          {/* Crown crease & colorful Spanish ribbon */}
          <ellipse cx="320" cy="108" rx="64" ry="14" fill="#d97706" opacity="0.65" />
          <path d="M218,186 Q320,206 422,186 L426,210 Q320,232 214,210 Z" fill="#be123c" />
          <circle cx="406" cy="200" r="10" fill="#fbbf24" />
          {/* Sunglasses next to the hat */}
          <g transform="translate(430, 232)">
            <rect x="0" y="0" width="32" height="20" rx="8" fill="#1e293b" stroke="#fff" strokeWidth="2" />
            <rect x="42" y="0" width="32" height="20" rx="8" fill="#1e293b" stroke="#fff" strokeWidth="2" />
            <line x1="32" y1="8" x2="42" y2="8" stroke="#1e293b" strokeWidth="4" />
          </g>
        </svg>
      );

    case 'maleta':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="terminal-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dbeafe" />
              <stop offset="68%" stopColor="#eff6ff" />
              <stop offset="69%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#terminal-bg)" />
          {/* Airport glass windows & airplane silhouette */}
          <rect x="30" y="24" width="580" height="175" rx="8" fill="#bae6fd" stroke="#94a3b8" strokeWidth="6" />
          <line x1="220" y1="24" x2="220" y2="199" stroke="#94a3b8" strokeWidth="5" />
          <line x1="420" y1="24" x2="420" y2="199" stroke="#94a3b8" strokeWidth="5" />
          <path d="M460,115 L525,95 L538,100 L500,118 L525,134 L512,138 L478,124 L455,130 Z" fill="#ffffff" opacity="0.9" />
          {/* Suitcase shadow */}
          <ellipse cx="320" cy="332" rx="110" ry="12" fill="#334155" opacity="0.35" />
          {/* Telescopic handle */}
          <path d="M276,125 L276,58 Q276,46 288,46 L352,46 Q364,46 364,58 L364,125" fill="none" stroke="#334155" strokeWidth="10" />
          <rect x="284" y="38" width="72" height="16" rx="8" fill="#0f172a" />
          {/* Wheels */}
          <circle cx="255" cy="322" r="14" fill="#0f172a" stroke="#64748b" strokeWidth="3" />
          <circle cx="385" cy="322" r="14" fill="#0f172a" stroke="#64748b" strokeWidth="3" />
          {/* Suitcase main body */}
          <rect x="225" y="122" width="190" height="194" rx="26" fill="#0284c7" stroke="#0369a1" strokeWidth="4" />
          {/* Ridges */}
          <line x1="265" y1="142" x2="265" y2="296" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
          <line x1="320" y1="142" x2="320" y2="296" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
          <line x1="375" y1="142" x2="375" y2="296" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
          {/* Travel stickers & boarding tag */}
          <rect x="244" y="164" width="54" height="32" rx="6" fill="#f59e0b" stroke="#fff" strokeWidth="2.5" transform="rotate(-8 271 180)" />
          <text x="271" y="185" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold" transform="rotate(-8 271 180)">MAD</text>
          <circle cx="364" cy="242" r="22" fill="#ef4444" stroke="#fff" strokeWidth="2.5" />
          <rect x="195" y="180" width="32" height="58" rx="8" fill="#1e293b" />
        </svg>
      );

    case 'barco':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="sea-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
            <linearGradient id="sea-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#0c4a6e" />
            </linearGradient>
          </defs>
          <rect width="640" height="235" fill="url(#sea-sky)" />
          <circle cx="115" cy="74" r="34" fill="#fde047" />
          <ellipse cx="475" cy="72" rx="65" ry="20" fill="#ffffff" opacity="0.85" />
          {/* Seagulls */}
          <path d="M190,82 Q200,72 210,82 Q220,72 230,82" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
          <path d="M245,62 Q253,54 260,62 Q268,54 275,62" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          {/* Ocean */}
          <rect y="230" width="640" height="130" fill="url(#sea-water)" />
          {/* Mast & Sails */}
          <line x1="320" y1="40" x2="320" y2="232" stroke="#78350f" strokeWidth="9" />
          <polygon points="325,48 455,204 325,204" fill="#ffffff" stroke="#e2e8f0" strokeWidth="3" />
          <polygon points="315,68 205,204 315,204" fill="#fef3c7" stroke="#fde68a" strokeWidth="3" />
          {/* Red pennant flag at top */}
          <polygon points="320,40 356,48 320,56" fill="#ef4444" />
          {/* Ship wooden hull & cabin */}
          <rect x="260" y="206" width="115" height="24" rx="5" fill="#fffbeb" stroke="#d97706" strokeWidth="2.5" />
          <circle cx="285" cy="218" r="5" fill="#0284c7" />
          <circle cx="315" cy="218" r="5" fill="#0284c7" />
          <circle cx="345" cy="218" r="5" fill="#0284c7" />
          <polygon points="165,226 485,226 445,274 205,274" fill="#b45309" stroke="#fef3c7" strokeWidth="3" />
          <polygon points="182,250 468,250 456,264 194,264" fill="#dc2626" />
          {/* Ocean waves foreground */}
          <path d="M0,275 Q80,260 160,275 Q240,290 320,275 Q400,260 480,275 Q560,290 640,275" fill="none" stroke="#7dd3fc" strokeWidth="6" strokeLinecap="round" />
          <path d="M40,315 Q140,300 240,315 Q340,330 440,315 Q540,300 620,315" fill="none" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'vela':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="candle-glow" cx="50%" cy="35%" r="55%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
              <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="360" fill="#1e1b4b" />
          {/* Evening window with crescent moon */}
          <rect x="455" y="34" width="125" height="160" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="6" />
          <circle cx="535" cy="78" r="18" fill="#fef08a" />
          <circle cx="542" cy="74" r="15" fill="#0f172a" />
          {/* Wooden table */}
          <rect y="280" width="640" height="80" fill="#5c2d16" />
          <rect y="280" width="640" height="8" fill="#92400e" />
          {/* Warm halo */}
          <circle cx="320" cy="115" r="175" fill="url(#candle-glow)" />
          {/* Brass saucer holder */}
          <ellipse cx="320" cy="292" rx="95" ry="18" fill="#b45309" stroke="#fde047" strokeWidth="3" />
          <path d="M405,286 C432,270 432,304 404,298" fill="none" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
          {/* Wax pillar candle with drips */}
          <rect x="275" y="142" width="90" height="146" rx="12" fill="#fffbeb" stroke="#fde68a" strokeWidth="3" />
          <path d="M286,144 L286,188 C286,196 298,196 298,188 L298,148 Z" fill="#fef3c7" />
          <path d="M332,144 L332,208 C332,216 344,216 344,208 L344,146 Z" fill="#fef3c7" />
          <ellipse cx="320" cy="144" rx="45" ry="11" fill="#fde68a" />
          {/* Wick & detailed flame */}
          <line x1="320" y1="142" x2="320" y2="122" stroke="#1e293b" strokeWidth="4" />
          <path d="M320,56 C348,92 346,124 320,126 C294,124 292,92 320,56 Z" fill="#f97316" />
          <path d="M320,74 C336,96 335,120 320,122 C305,120 304,96 320,74 Z" fill="#fde047" />
          <ellipse cx="320" cy="112" rx="6" ry="10" fill="#ffffff" />
        </svg>
      );

    case 'puente':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="valley-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#e0f2fe" />
            </linearGradient>
          </defs>
          <rect width="640" height="255" fill="url(#valley-sky)" />
          {/* Hills */}
          <path d="M0,220 Q180,150 350,210 Q510,160 640,215 L640,260 L0,260 Z" fill="#22c55e" />
          {/* River */}
          <rect y="235" width="640" height="125" fill="#0284c7" />
          <path d="M20,295 Q160,280 300,295 Q440,310 610,295" fill="none" stroke="#7dd3fc" strokeWidth="5" strokeLinecap="round" />
          {/* Stone Arch Bridge */}
          <path
            d="M40,152 L600,152 L600,256 L510,256 C510,192 420,192 420,256 L365,256 C365,184 275,184 275,256 L220,256 C220,192 130,192 130,256 L40,256 Z"
            fill="#d6c5a3"
            stroke="#78716c"
            strokeWidth="4"
          />
          {/* Bridge road deck & stone parapet */}
          <rect x="24" y="136" width="592" height="22" rx="4" fill="#a8a29e" stroke="#57534e" strokeWidth="3" />
          <rect x="24" y="120" width="592" height="16" fill="#e7e5e4" stroke="#78716c" strokeWidth="2.5" />
          {/* Lamp posts along bridge */}
          {[140, 320, 500].map((x) => (
            <g key={x}>
              <line x1={x} y1="120" x2={x} y2="82" stroke="#334155" strokeWidth="4" />
              <circle cx={x} cy="78" r="7" fill="#fde047" stroke="#334155" strokeWidth="2" />
            </g>
          ))}
          {/* Trees on banks */}
          <circle cx="52" cy="182" r="28" fill="#15803d" />
          <circle cx="590" cy="185" r="28" fill="#15803d" />
        </svg>
      );

    case 'escalera':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="285" fill="#bae6fd" />
          <rect y="280" width="640" height="80" fill="#4ade80" />
          {/* Cozy yellow house wall & roof */}
          <rect x="340" y="96" width="260" height="190" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
          <polygon points="320,98 470,32 620,98" fill="#dc2626" stroke="#991b1b" strokeWidth="3" />
          <rect x="425" y="135" width="90" height="72" rx="6" fill="#38bdf8" stroke="#78350f" strokeWidth="5" />
          <line x1="470" y1="135" x2="470" y2="207" stroke="#78350f" strokeWidth="4" />
          <line x1="425" y1="171" x2="515" y2="171" stroke="#78350f" strokeWidth="4" />
          {/* Garden bushes */}
          <circle cx="105" cy="268" r="38" fill="#16a34a" />
          <circle cx="150" cy="274" r="28" fill="#22c55e" />
          {/* Shadow of ladder */}
          <line x1="255" y1="300" x2="368" y2="288" stroke="#15803d" strokeWidth="14" opacity="0.35" strokeLinecap="round" />
          {/* Tall Wooden Ladder leaning against wall */}
          <line x1="230" y1="304" x2="310" y2="54" stroke="#92400e" strokeWidth="16" strokeLinecap="round" />
          <line x1="330" y1="304" x2="410" y2="54" stroke="#92400e" strokeWidth="16" strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const y = 272 - i * 38;
            const shift = i * 12.5;
            return (
              <line
                key={i}
                x1={236 + shift}
                y1={y}
                x2={336 + shift}
                y2={y}
                stroke="#d97706"
                strokeWidth="12"
                strokeLinecap="round"
              />
            );
          })}
          {/* Paint bucket hanging on side */}
          <rect x="372" y="146" width="32" height="34" rx="4" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5" />
          <rect x="372" y="146" width="32" height="8" fill="#3b82f6" />
        </svg>
      );

    case 'brujula':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="360" fill="#78350f" />
          {/* Unrolled vintage explorer map */}
          <rect x="65" y="40" width="510" height="280" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="4" />
          <path d="M95,120 Q175,85 245,145 Q315,215 415,140 Q475,90 545,125" fill="none" stroke="#92400e" strokeWidth="3.5" strokeDasharray="10 8" />
          <path d="M105,245 Q185,200 220,275" fill="none" stroke="#38bdf8" strokeWidth="8" opacity="0.5" />
          {/* Brass compass shadow */}
          <circle cx="332" cy="188" r="118" fill="#78350f" opacity="0.28" />
          {/* Ornate brass pocket compass */}
          <circle cx="320" cy="54" r="16" fill="none" stroke="#d97706" strokeWidth="7" />
          <circle cx="320" cy="182" r="116" fill="#f59e0b" stroke="#78350f" strokeWidth="5" />
          <circle cx="320" cy="182" r="98" fill="#fffbeb" stroke="#b45309" strokeWidth="3" />
          {/* Cardinal Directions */}
          <text x="320" y="114" textAnchor="middle" fill="#dc2626" fontSize="26" fontWeight="bold">N</text>
          <text x="320" y="268" textAnchor="middle" fill="#334155" fontSize="22" fontWeight="bold">S</text>
          <text x="396" y="190" textAnchor="middle" fill="#334155" fontSize="22" fontWeight="bold">E</text>
          <text x="244" y="190" textAnchor="middle" fill="#334155" fontSize="22" fontWeight="bold">O</text>
          {/* Compass Rose Needle */}
          <polygon points="320,118 338,182 320,182" fill="#dc2626" />
          <polygon points="320,118 302,182 320,182" fill="#ef4444" />
          <polygon points="320,246 338,182 320,182" fill="#1e293b" />
          <polygon points="320,246 302,182 320,182" fill="#475569" />
          <circle cx="320" cy="182" r="12" fill="#fbbf24" stroke="#78350f" strokeWidth="3" />
          {/* Glass reflection */}
          <path d="M248,128 Q290,94 358,108" fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" opacity="0.55" />
        </svg>
      );

    case 'faro':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="dusk-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="65%" stopColor="#4338ca" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
          <rect width="640" height="265" fill="url(#dusk-sky)" />
          <circle cx="110" cy="70" r="3" fill="#fff" />
          <circle cx="185" cy="44" r="2.5" fill="#fff" />
          <circle cx="515" cy="52" r="3" fill="#fff" />
          {/* Crashing coastal waves */}
          <rect y="260" width="640" height="100" fill="#0369a1" />
          <path d="M0,285 Q110,270 220,285 Q330,300 440,285 Q550,270 640,285" fill="none" stroke="#bae6fd" strokeWidth="5" />
          {/* Rocky headland */}
          <polygon points="160,320 265,235 415,235 480,320" fill="#475569" stroke="#1e293b" strokeWidth="3" />
          {/* Sweeping golden lighthouse beams */}
          <polygon points="342,102 640,42 640,148" fill="#fef08a" opacity="0.45" />
          <polygon points="298,102 0,48 0,145" fill="#fef08a" opacity="0.45" />
          {/* Lighthouse tower */}
          <polygon points="278,242 362,242 346,116 294,116" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
          <polygon points="284,204 356,204 351,168 289,168" fill="#dc2626" />
          <polygon points="292,140 348,140 346,116 294,116" fill="#dc2626" />
          {/* Lantern room */}
          <rect x="288" y="108" width="64" height="10" rx="3" fill="#1e293b" />
          <rect x="298" y="76" width="44" height="32" fill="#fef08a" stroke="#1e293b" strokeWidth="3" />
          <polygon points="290,76 350,76 320,46" fill="#dc2626" stroke="#1e293b" strokeWidth="2.5" />
          {/* Door */}
          <path d="M310,242 L310,218 Q320,210 330,218 L330,242 Z" fill="#78350f" />
        </svg>
      );

    case 'linterna':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          {/* Starry forest night */}
          <rect width="640" height="360" fill="#0f172a" />
          <circle cx="85" cy="48" r="2.5" fill="#fef08a" />
          <circle cx="195" cy="34" r="2" fill="#fff" />
          <circle cx="520" cy="44" r="3" fill="#fef08a" />
          <circle cx="575" cy="86" r="2" fill="#fff" />
          {/* Pine trees on dark hills */}
          <polygon points="75,270 115,155 155,270" fill="#14532d" />
          <polygon points="480,260 520,145 560,260" fill="#14532d" />
          <rect y="265" width="640" height="95" fill="#1e293b" />
          {/* Bright Golden Beam cone */}
          <polygon points="300,152 640,42 640,295 300,204" fill="#fef08a" opacity="0.48" />
          <polygon points="300,162 610,82 610,265 300,196" fill="#fde047" opacity="0.35" />
          {/* Illuminated campsite tent inside the beam! */}
          <polygon points="445,256 508,162 572,256" fill="#f97316" stroke="#fed7aa" strokeWidth="3" />
          <polygon points="490,256 508,200 526,256" fill="#7c2d12" />
          {/* Rugged Flashlight Body */}
          <rect x="78" y="154" width="182" height="52" rx="14" fill="#eab308" stroke="#fef08a" strokeWidth="3" />
          <rect x="115" y="154" width="76" height="52" fill="#334155" />
          <rect x="142" y="142" width="32" height="14" rx="5" fill="#dc2626" />
          <polygon points="260,152 308,134 308,224 260,206" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="3" />
          <ellipse cx="308" cy="179" rx="10" ry="44" fill="#fef9c3" />
        </svg>
      );

    case 'buzon':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          {/* Spanish sunny street background */}
          <rect width="640" height="260" fill="#bae6fd" />
          <rect x="0" y="65" width="215" height="195" fill="#fde68a" />
          <rect x="445" y="48" width="195" height="212" fill="#fed7aa" />
          <rect x="45" y="102" width="54" height="74" rx="24" fill="#78350f" />
          <rect y="260" width="640" height="100" fill="#cbd5e1" />
          <rect y="260" width="640" height="10" fill="#94a3b8" />
          {/* Shadow */}
          <ellipse cx="320" cy="322" rx="68" ry="12" fill="#475569" opacity="0.35" />
          {/* Iconic Spanish Yellow Correos Pillar Mailbox */}
          <rect x="292" y="242" width="56" height="80" fill="#475569" stroke="#1e293b" strokeWidth="3" />
          <rect x="252" y="84" width="136" height="165" rx="34" fill="#facc15" stroke="#a16207" strokeWidth="4.5" />
          {/* Mailbox lid & letter slot */}
          <path d="M252,120 Q320,104 388,120" fill="none" stroke="#ca8a04" strokeWidth="4" />
          <rect x="274" y="138" width="92" height="16" rx="6" fill="#1e293b" />
          {/* Envelope sticking out of slot! */}
          <polygon points="288,144 352,144 352,110 288,110" fill="#ffffff" stroke="#94a3b8" strokeWidth="2.5" />
          <polyline points="288,110 320,130 352,110" fill="none" stroke="#ef4444" strokeWidth="2.5" />
          {/* Blue info plaque & crown/horn emblem */}
          <rect x="278" y="176" width="84" height="48" rx="6" fill="#1d4ed8" stroke="#fef08a" strokeWidth="2.5" />
          <circle cx="320" cy="200" r="14" fill="none" stroke="#facc15" strokeWidth="3.5" />
          <path d="M300,200 L340,200" stroke="#facc15" strokeWidth="3" />
        </svg>
      );

    case 'termometro':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="360" fill="#ecfeff" />
          {/* Medical / weather split backdrop cues: Sun & Ice */}
          <circle cx="115" cy="95" r="46" fill="#fde047" opacity="0.85" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
            const rad = (d * Math.PI) / 180;
            return (
              <line
                key={d}
                x1={115 + Math.cos(rad) * 54}
                y1={95 + Math.sin(rad) * 54}
                x2={115 + Math.cos(rad) * 68}
                y2={95 + Math.sin(rad) * 68}
                stroke="#f59e0b"
                strokeWidth="5"
                strokeLinecap="round"
              />
            );
          })}
          {/* Cool snowflake on right */}
          <g transform="translate(525, 95)" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round">
            <line x1="-38" y1="0" x2="38" y2="0" />
            <line x1="0" y1="-38" x2="0" y2="38" />
            <line x1="-27" y1="-27" x2="27" y2="27" />
            <line x1="-27" y1="27" x2="27" y2="-27" />
          </g>
          {/* Thermometer backboard */}
          <rect x="260" y="28" width="120" height="304" rx="60" fill="#ffffff" stroke="#94a3b8" strokeWidth="5" />
          {/* Scale markings */}
          {[74, 102, 130, 158, 186, 214].map((y, idx) => (
            <g key={y}>
              <line x1="340" y1={y} x2="362" y2={y} stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
              <text x="292" y={y + 5} textAnchor="end" fill="#475569" fontSize="14" fontWeight="bold">
                {40 - idx * 5}°
              </text>
            </g>
          ))}
          {/* Glass tube & Red mercury */}
          <rect x="304" y="48" width="32" height="218" rx="16" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="3" />
          <circle cx="320" cy="276" r="34" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
          <rect x="311" y="98" width="18" height="172" rx="9" fill="#ef4444" />
          <circle cx="308" cy="264" r="7" fill="#fca5a5" opacity="0.8" />
        </svg>
      );

    case 'bufanda':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          {/* Snowy winter backdrop */}
          <rect width="640" height="360" fill="#1e3a8a" />
          <circle cx="110" cy="68" r="5" fill="#fff" opacity="0.8" />
          <circle cx="205" cy="112" r="4" fill="#fff" opacity="0.7" />
          <circle cx="495" cy="74" r="6" fill="#fff" opacity="0.85" />
          <circle cx="560" cy="138" r="4" fill="#fff" opacity="0.7" />
          <circle cx="150" cy="240" r="5" fill="#fff" opacity="0.7" />
          <circle cx="520" cy="265" r="5" fill="#fff" opacity="0.7" />
          <path d="M0,295 Q160,275 320,295 Q480,315 640,295 L640,360 L0,360 Z" fill="#e0f2fe" />
          {/* Wooden coat rack peg */}
          <rect x="275" y="42" width="90" height="24" rx="12" fill="#92400e" />
          {/* Soft Knitted Winter Scarf */}
          <rect x="218" y="66" width="204" height="58" rx="26" fill="#e11d48" stroke="#ffe4e6" strokeWidth="4" />
          <rect x="242" y="106" width="64" height="170" rx="14" fill="#be123c" stroke="#ffe4e6" strokeWidth="3.5" />
          <rect x="334" y="106" width="64" height="145" rx="14" fill="#f43f5e" stroke="#ffe4e6" strokeWidth="3.5" />
          {/* Plaid & golden stripes */}
          <rect x="242" y="164" width="64" height="16" fill="#fde047" />
          <rect x="242" y="218" width="64" height="16" fill="#fde047" />
          <rect x="334" y="156" width="64" height="16" fill="#fde047" />
          <rect x="334" y="202" width="64" height="16" fill="#fde047" />
          {/* Fringes / tassels */}
          {[250, 265, 280, 295].map((x) => (
            <line key={x} x1={x} y1="276" x2={x} y2="300" stroke="#ffe4e6" strokeWidth="5" strokeLinecap="round" />
          ))}
          {[342, 357, 372, 387].map((x) => (
            <line key={x} x1={x} y1="251" x2={x} y2="275" stroke="#ffe4e6" strokeWidth="5" strokeLinecap="round" />
          ))}
        </svg>
      );

    case 'tenedor':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          {/* Restaurant wooden table + checkered tablecloth */}
          <rect width="640" height="360" fill="#7c2d12" />
          <rect x="45" y="28" width="550" height="304" rx="16" fill="#fffbeb" stroke="#ef4444" strokeWidth="8" />
          {/* Ceramic dinner plate on the left */}
          <circle cx="215" cy="180" r="106" fill="#ffffff" stroke="#cbd5e1" strokeWidth="5" />
          <circle cx="215" cy="180" r="76" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="3" />
          {/* Folded red napkin */}
          <rect x="365" y="88" width="170" height="184" rx="10" fill="#dc2626" opacity="0.16" />
          {/* Gleaming Silver 4-tine Fork center-right */}
          <g transform="translate(8, 8)" opacity="0.22">
            <rect x="415" y="160" width="24" height="135" rx="12" fill="#000" />
            <rect x="386" y="128" width="82" height="44" rx="18" fill="#000" />
          </g>
          <rect x="415" y="162" width="24" height="134" rx="12" fill="#94a3b8" stroke="#475569" strokeWidth="3" />
          <path d="M386,120 L386,154 Q386,174 427,174 Q468,174 468,154 L468,120 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
          {[388, 409, 430, 451].map((x) => (
            <rect key={x} x={x} y="56" width="13" height="72" rx="6.5" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5" />
          ))}
          <line x1="423" y1="180" x2="423" y2="282" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'auriculares':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="studio-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3b0764" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#studio-bg)" />
          {/* Musical notes & soundwave bars */}
          <g fill="#f472b6" opacity="0.35">
            <rect x="75" y="150" width="14" height="65" rx="7" />
            <rect x="102" y="120" width="14" height="95" rx="7" />
            <rect x="129" y="165" width="14" height="50" rx="7" />
            <rect x="498" y="140" width="14" height="75" rx="7" />
            <rect x="525" y="110" width="14" height="105" rx="7" />
            <rect x="552" y="158" width="14" height="57" rx="7" />
          </g>
          {/* Desk surface */}
          <rect y="294" width="640" height="66" fill="#312e81" />
          {/* Padded Headband */}
          <path d="M210,190 C210,64 430,64 430,190" fill="none" stroke="#e2e8f0" strokeWidth="22" strokeLinecap="round" />
          <path d="M234,132 C265,68 375,68 406,132" fill="none" stroke="#f59e0b" strokeWidth="26" strokeLinecap="round" />
          {/* Left & Right Earcups with plush cushions */}
          <rect x="180" y="168" width="44" height="98" rx="20" fill="#f59e0b" stroke="#fffbeb" strokeWidth="3" />
          <rect x="214" y="176" width="22" height="82" rx="11" fill="#1e293b" />
          <rect x="416" y="168" width="44" height="98" rx="20" fill="#f59e0b" stroke="#fffbeb" strokeWidth="3" />
          <rect x="404" y="176" width="22" height="82" rx="11" fill="#1e293b" />
          {/* Coiled cord */}
          <path d="M196,266 Q180,315 245,320" fill="none" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'candado':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          {/* Wooden locker/chest texture */}
          <rect width="640" height="360" fill="#78350f" />
          <rect x="40" y="40" width="560" height="280" rx="16" fill="#92400e" stroke="#451a03" strokeWidth="6" />
          {/* Steel door hasp & chain links */}
          <rect x="90" y="150" width="460" height="26" rx="8" fill="#64748b" stroke="#334155" strokeWidth="3" />
          {/* Padlock shadow */}
          <rect x="234" y="162" width="186" height="148" rx="22" fill="#000" opacity="0.28" />
          {/* Thick steel U-Shackle */}
          <path d="M262,158 L262,102 C262,48 378,48 378,102 L378,158" fill="none" stroke="#e2e8f0" strokeWidth="24" strokeLinecap="round" />
          <path d="M262,158 L262,102 C262,56 378,56 378,102 L378,158" fill="none" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
          {/* Heavy Brass Padlock Body */}
          <rect x="228" y="150" width="184" height="146" rx="22" fill="#f59e0b" stroke="#78350f" strokeWidth="4.5" />
          <rect x="242" y="164" width="156" height="118" rx="14" fill="#fbbf24" />
          {/* Keyhole */}
          <circle cx="320" cy="210" r="18" fill="#1e293b" />
          <path d="M311,218 L329,218 L334,256 L306,256 Z" fill="#1e293b" />
          {/* Highlight */}
          <line x1="254" y1="176" x2="254" y2="266" stroke="#fef9c3" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'lupa':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <rect width="640" height="360" fill="#fef3c7" />
          {/* Mystery map / newspaper clues underneath */}
          <rect x="65" y="34" width="510" height="292" rx="10" fill="#fffbeb" stroke="#d6d3d1" strokeWidth="4" />
          <line x1="95" y1="84" x2="265" y2="84" stroke="#94a3b8" strokeWidth="6" />
          <line x1="95" y1="112" x2="235" y2="112" stroke="#cbd5e1" strokeWidth="5" />
          <line x1="95" y1="140" x2="250" y2="140" stroke="#cbd5e1" strokeWidth="5" />
          <line x1="95" y1="242" x2="280" y2="242" stroke="#cbd5e1" strokeWidth="5" />
          {/* Handle shadow */}
          <line x1="398" y1="224" x2="508" y2="324" stroke="#78350f" strokeWidth="28" strokeLinecap="round" opacity="0.2" />
          {/* Wooden / Brass Handle */}
          <line x1="388" y1="214" x2="495" y2="314" stroke="#92400e" strokeWidth="26" strokeLinecap="round" />
          <line x1="378" y1="205" x2="404" y2="229" stroke="#f59e0b" strokeWidth="22" strokeLinecap="round" />
          {/* Magnifying glass lens with zoomed clue text inside */}
          <circle cx="315" cy="154" r="98" fill="#bae6fd" stroke="#f59e0b" strokeWidth="14" />
          <circle cx="315" cy="154" r="88" fill="#e0f2fe" />
          <text x="315" y="164" textAnchor="middle" fill="#1e293b" fontSize="34" fontWeight="bold" fontFamily="serif">PISTA</text>
          {/* Footprint inside lens */}
          <ellipse cx="315" cy="196" rx="18" ry="11" fill="#64748b" opacity="0.45" />
          {/* Lens gleam */}
          <path d="M254,108 Q286,74 342,84" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'arcoiris':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="after-rain-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>
          <rect width="640" height="275" fill="url(#after-rain-sky)" />
          <circle cx="545" cy="64" r="34" fill="#fde047" />
          {/* Vivid 7-stripe Rainbow Arch */}
          <path d="M85,280 C85,54 555,54 555,280" fill="none" stroke="#ef4444" strokeWidth="16" />
          <path d="M101,280 C101,72 539,72 539,280" fill="none" stroke="#f97316" strokeWidth="16" />
          <path d="M117,280 C117,90 523,90 523,280" fill="none" stroke="#facc15" strokeWidth="16" />
          <path d="M133,280 C133,108 507,108 507,280" fill="none" stroke="#22c55e" strokeWidth="16" />
          <path d="M149,280 C149,126 491,126 491,280" fill="none" stroke="#38bdf8" strokeWidth="16" />
          <path d="M165,280 C165,144 475,144 475,280" fill="none" stroke="#6366f1" strokeWidth="16" />
          {/* Lush green rolling hills */}
          <path d="M0,268 Q180,220 340,264 Q500,225 640,264 L640,360 L0,360 Z" fill="#22c55e" />
          {/* Fluffy white clouds at rainbow ends */}
          <g fill="#ffffff">
            <circle cx="90" cy="258" r="28" />
            <circle cx="122" cy="252" r="34" />
            <circle cx="154" cy="260" r="26" />
            <circle cx="486" cy="260" r="26" />
            <circle cx="518" cy="252" r="34" />
            <circle cx="550" cy="258" r="28" />
          </g>
        </svg>
      );

    case 'mochila':
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full" aria-hidden="true">
          {/* Study/Trail wall */}
          <rect width="640" height="285" fill="#e0f2fe" />
          <rect y="280" width="640" height="80" fill="#78350f" />
          <rect y="280" width="640" height="8" fill="#b45309" />
          {/* Shadow */}
          <ellipse cx="320" cy="304" rx="115" ry="14" fill="#451a03" opacity="0.35" />
          {/* Side water bottle sticking out */}
          <rect x="415" y="182" width="32" height="72" rx="8" fill="#38bdf8" stroke="#0284c7" strokeWidth="3" />
          <rect x="423" y="168" width="16" height="14" rx="3" fill="#0f172a" />
          {/* Top grab loop & shoulder straps */}
          <path d="M278,74 C278,38 362,38 362,74" fill="none" stroke="#1e3a8a" strokeWidth="14" strokeLinecap="round" />
          {/* Backpack main body */}
          <rect x="216" y="72" width="208" height="222" rx="46" fill="#2563eb" stroke="#1e3a8a" strokeWidth="4.5" />
          {/* Top zipper flap */}
          <path d="M222,126 Q320,148 418,126" fill="none" stroke="#fbbf24" strokeWidth="5" />
          {/* Front zippered pocket */}
          <rect x="246" y="168" width="148" height="96" rx="22" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="3.5" />
          <line x1="264" y1="194" x2="376" y2="194" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
          <rect x="314" y="194" width="12" height="18" rx="4" fill="#f59e0b" />
          {/* Leather adventure patch */}
          <polygon points="320,94 334,116 306,116" fill="#d97706" stroke="#fef3c7" strokeWidth="2" />
        </svg>
      );

    default:
      return null;
  }
}
