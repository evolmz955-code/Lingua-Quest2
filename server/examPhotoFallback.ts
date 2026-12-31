export interface ChartBarDatum {
  label: string;
  value: number;
}

export type ExamPhotoSceneCategory =
  | 'supermarket'
  | 'market'
  | 'cafe'
  | 'restaurant'
  | 'train_station'
  | 'park'
  | 'office'
  | 'family_home'
  | 'beach'
  | 'library_study'
  | 'hotel'
  | 'sports'
  | 'museum'
  | 'city_plaza';

export interface VerifiedScenePhotoEntry {
  url: string;
  description: string;
}

export const VERIFIED_SCENE_PHOTOS: Record<ExamPhotoSceneCategory, VerifiedScenePhotoEntry[]> = {
  supermarket: [
    {
      url: 'https://api.openverse.org/v1/images/d3a1fe75-488b-42f9-b331-18c24694cf58/thumb/',
      description: 'Shopper pushing cart inside a bright colorful supermarket grocery aisle',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Fruit_stalls_at_Ljubljana_Central_Market_01.JPG/960px-Fruit_stalls_at_Ljubljana_Central_Market_01.JPG',
      description: 'Colorful fresh fruit and produce market stalls with shoppers',
    },
  ],
  market: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Fruit_stalls_at_Ljubljana_Central_Market_01.JPG/960px-Fruit_stalls_at_Ljubljana_Central_Market_01.JPG',
      description: 'Fresh fruit and vegetable stalls at an open daytime market with customers',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Fruit_stalls_at_Ljubljana_Central_Market_03.JPG/960px-Fruit_stalls_at_Ljubljana_Central_Market_03.JPG',
      description: 'Shoppers buying fresh fruit and vegetables at outdoor market stalls',
    },
  ],
  cafe: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Kevin_Curtis_2014_%28Unsplash%29.jpg/960px-Kevin_Curtis_2014_%28Unsplash%29.jpg',
      description: 'Friends sitting at a warm coffee shop table talking',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Old_man_reading_newspaper_with_tea_%28Unsplash%29.jpg/960px-Old_man_reading_newspaper_with_tea_%28Unsplash%29.jpg',
      description: 'Man sitting at a sunlit café table with a cup and newspaper',
    },
  ],
  restaurant: [
    {
      url: 'https://api.openverse.org/v1/images/4550a399-a43c-478e-8aa1-7ef89df2f79b/thumb/',
      description: 'Friends and family seated together enjoying food at a warm dining table',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Kevin_Curtis_2014_%28Unsplash%29.jpg/960px-Kevin_Curtis_2014_%28Unsplash%29.jpg',
      description: 'People gathered around a café/restaurant table chatting',
    },
  ],
  train_station: [
    {
      url: 'https://api.openverse.org/v1/images/3f132e0c-07b5-41f2-906e-4d20a3aa3f3a/thumb/',
      description: 'Modern European passenger trains at a bright railway station platform',
    },
  ],
  park: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Buen_Retiro_park%2C_Madrid%2C_Spain_%28PPL1-Corrected%29_julesvernex2.jpg/960px-Buen_Retiro_park%2C_Madrid%2C_Spain_%28PPL1-Corrected%29_julesvernex2.jpg',
      description: 'People walking and relaxing along a sunny green tree-lined path in Retiro Park, Madrid',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Callejeando_por_Madrid_en_junio_de_2021_35.jpg/960px-Callejeando_por_Madrid_en_junio_de_2021_35.jpg',
      description: 'People strolling in a sunny Madrid park in June',
    },
  ],
  office: [
    {
      url: 'https://api.openverse.org/v1/images/32c985ae-c027-4754-9893-3193f93dac5d/thumb/',
      description: 'Colleagues collaborating in a modern office meeting with laptop',
    },
    {
      url: 'https://api.openverse.org/v1/images/99811326-21f2-4617-ae1b-ec6039a583a7/thumb/',
      description: 'Coworkers discussing work in a bright modern office',
    },
  ],
  family_home: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Family_eating_meal.jpg/960px-Family_eating_meal.jpg',
      description: 'Family gathered happily around a table sharing a meal at home',
    },
    {
      url: 'https://api.openverse.org/v1/images/4550a399-a43c-478e-8aa1-7ef89df2f79b/thumb/',
      description: 'Family and friends sharing dinner around a dining table',
    },
  ],
  beach: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Cala_de_Finestrat_%28Alicante%29_%28Spain%29_-_50497257953.jpg/960px-Cala_de_Finestrat_%28Alicante%29_%28Spain%29_-_50497257953.jpg',
      description: 'Sunny Spanish Mediterranean beach with people swimming and relaxing on the sand',
    },
  ],
  library_study: [
    {
      url: 'https://api.openverse.org/v1/images/883d90ce-3d19-490a-aab4-de497f8f8e64/thumb/',
      description: 'Students studying with books and laptops in a bright modern library',
    },
  ],
  hotel: [
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Hotel_Montana_Rezeption.jpg',
      description: 'Bright modern hotel lobby reception desk interior',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Konstanz_-_Rezeption_Hotel_Halm.jpg/960px-Konstanz_-_Rezeption_Hotel_Halm.jpg',
      description: 'Warm hotel reception area interior',
    },
  ],
  sports: [
    {
      url: 'https://api.openverse.org/v1/images/8bd7c8ae-a9d5-4c8a-9a4d-3c5cb7636205/thumb/',
      description: 'Runner jogging along a sunny green park pathway',
    },
  ],
  museum: [
    {
      url: 'https://api.openverse.org/v1/images/d52e8b0e-ad77-44f1-ac1c-acf4be49bc52/thumb/',
      description: 'Visitors looking at framed paintings inside an art museum gallery',
    },
  ],
  city_plaza: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/20180418_33_Madrid_-_Plaza_Mayor_%2826779489437%29.jpg/960px-20180418_33_Madrid_-_Plaza_Mayor_%2826779489437%29.jpg',
      description: 'Sunny Plaza Mayor in Madrid with pedestrians walking across the square',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Casa_de_la_Carnicer%C3%ADa%2C_Plaza_Mayor%2C_Madrid.jpg/960px-Casa_de_la_Carnicer%C3%ADa%2C_Plaza_Mayor%2C_Madrid.jpg',
      description: 'Madrid historic Plaza Mayor filled with daytime pedestrians',
    },
  ],
};

function escapeXml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function cleanLabel(raw: string): string {
  return raw
    .replace(/^[\s:;,\-–—·()«»"']+|[\s:;,\-–—·()«»"']+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 26);
}

export function extractChartDataFromText(scenePrompt: string, stimulusEs = ''): ChartBarDatum[] {
  const combined = `${stimulusEs}\n${scenePrompt}`;
  const out: ChartBarDatum[] = [];
  const seen = new Set<string>();

  const pushDatum = (rawLabel: string, rawNum: string) => {
    const label = cleanLabel(rawLabel);
    const value = Number(rawNum.replace(',', '.'));
    if (!label || !Number.isFinite(value) || value <= 0 || value > 100) return;
    const key = label.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ label, value: Math.round(value) });
  };

  // Match "label: 65%" or "label (65%)"
  const labelBeforePct = /([A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s/-]{2,28})[:\-–(]\s*(\d{1,3}(?:[.,]\d)?)\s*%/g;
  let m: RegExpExecArray | null;
  while ((m = labelBeforePct.exec(combined)) !== null && out.length < 5) {
    pushDatum(m[1], m[2]);
  }

  // Match "65% de ... opción/modelo" or "el 65% prefiere X"
  if (out.length < 2) {
    const pctBeforeLabel = /(\d{1,3}(?:[.,]\d)?)\s*%\s*(?:el|la|los|las|prefiere[n]?|elige[n]?|usa[n]?|para|en|de)?\s*([A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]{2,24})/gi;
    while ((m = pctBeforeLabel.exec(combined)) !== null && out.length < 5) {
      const candidate = m[2].split(/[.,;:\n]/)[0];
      if (!/^(de los|de las|del|los empleados|las personas|en espa)/i.test(candidate.trim())) {
        pushDatum(candidate, m[1]);
      }
    }
  }

  if (out.length >= 2) return out;

  // Domain-specific qualitative labels for bar charts without explicit numbers
  const lower = combined.toLowerCase();
  if (/teletrabaj|h[ií]brid|presencial/.test(lower)) {
    return [
      { label: 'Modelo híbrido', value: 65 },
      { label: 'Teletrabajo', value: 25 },
      { label: 'Presencial', value: 10 },
    ];
  }
  if (/transporte|bicicleta|metro|coche|autob[uú]s/.test(lower)) {
    return [
      { label: 'Transporte público', value: 52 },
      { label: 'Coche privado', value: 30 },
      { label: 'Bicicleta / A pie', value: 18 },
    ];
  }
  if (/energ[ií]a|solar|e[oó]lica|renovable/.test(lower)) {
    return [
      { label: 'Energía solar', value: 46 },
      { label: 'Energía eólica', value: 34 },
      { label: 'Otras fuentes', value: 20 },
    ];
  }
  if (/redes|m[oó]vil|internet|pantall|tecnolog/.test(lower)) {
    return [
      { label: 'Móvil', value: 58 },
      { label: 'Ordenador', value: 28 },
      { label: 'Tableta', value: 14 },
    ];
  }

  return [
    { label: 'Opción A', value: 55 },
    { label: 'Opción B', value: 30 },
    { label: 'Opción C', value: 15 },
  ];
}

export function buildFallbackChartSvg(
  scenePrompt: string,
  stimulusEs = '',
  titleEs = ''
): { imageBase64: string; mimeType: 'image/svg+xml' } {
  const data = extractChartDataFromText(scenePrompt, stimulusEs).slice(0, 5);
  const maxVal = Math.max(100, ...data.map((d) => d.value));
  const heading = (titleEs || 'Gráfico de referencia')
    .replace(/^Tarea\s*\d+\s*[:\-–]\s*/i, '')
    .trim()
    .slice(0, 56);

  const colors = ['#6D28D9', '#2563EB', '#D97706', '#059669', '#DB2777'];
  const chartLeft = 88;
  const chartRight = 900;
  const chartTop = 104;
  const chartBottom = 420;
  const chartWidth = chartRight - chartLeft;
  const chartHeight = chartBottom - chartTop;
  const slotWidth = chartWidth / data.length;
  const barWidth = Math.min(110, slotWidth * 0.56);

  const gridLines = [0, 25, 50, 75, 100]
    .map((tick) => {
      const y = chartBottom - (tick / maxVal) * chartHeight;
      return `<line x1="${chartLeft}" y1="${y.toFixed(1)}" x2="${chartRight}" y2="${y.toFixed(1)}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="${tick === 0 ? '' : '4 4'}"/>` +
        `<text x="${chartLeft - 14}" y="${(y + 5).toFixed(1)}" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="14" fill="#64748B">${tick}%</text>`;
    })
    .join('');

  const bars = data
    .map((item, idx) => {
      const x = chartLeft + slotWidth * idx + (slotWidth - barWidth) / 2;
      const h = Math.max(12, (item.value / maxVal) * chartHeight);
      const y = chartBottom - h;
      const color = colors[idx % colors.length];
      const cx = x + barWidth / 2;
      return [
        `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${h.toFixed(1)}" rx="10" fill="${color}" opacity="0.92"/>`,
        `<text x="${cx.toFixed(1)}" y="${(y - 12).toFixed(1)}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="19" font-weight="700" fill="#1E1B4B">${item.value}%</text>`,
        `<text x="${cx.toFixed(1)}" y="${chartBottom + 34}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="600" fill="#334155">${escapeXml(item.label)}</text>`,
      ].join('');
    })
    .join('');

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540" role="img" aria-label="${escapeXml(heading)}">` +
    `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F8FAFC"/><stop offset="100%" stop-color="#EEF2FF"/></linearGradient></defs>` +
    `<rect width="960" height="540" fill="url(#bg)"/>` +
    `<rect x="28" y="24" width="904" height="492" rx="22" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>` +
    `<text x="480" y="68" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" fill="#312E81">${escapeXml(heading)}</text>` +
    gridLines +
    bars +
    `<line x1="${chartLeft}" y1="${chartBottom}" x2="${chartRight}" y2="${chartBottom}" stroke="#94A3B8" stroke-width="2"/>` +
    `<text x="480" y="492" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" fill="#64748B">Gráfico ilustrativo de apoyo para la tarea escrita</text>` +
    `</svg>`;

  return {
    imageBase64: Buffer.from(svg, 'utf8').toString('base64'),
    mimeType: 'image/svg+xml',
  };
}

function wrapLines(text: string, maxChars = 58, maxLines = 6): string[] {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current.trim()) lines.push(current.trim());
      current = w;
      if (lines.length >= maxLines) break;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current.trim() && lines.length < maxLines) lines.push(current.trim());
  return lines;
}

export function buildFallbackPosterSvg(
  scenePrompt: string,
  stimulusEs = '',
  titleEs = ''
): { imageBase64: string; mimeType: 'image/svg+xml' } {
  const heading = (titleEs || 'Aviso informativo')
    .replace(/^Tarea\s*\d+\s*[:\-–]\s*/i, '')
    .trim()
    .slice(0, 52);
  const bodySource = (stimulusEs || scenePrompt || '').replace(/\s+/g, ' ').trim();
  const lines = wrapLines(bodySource, 56, 6);

  const textEls = lines
    .map((line, i) => {
      const y = 212 + i * 38;
      return `<text x="96" y="${y}" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="500" fill="#1E293B">${escapeXml(line)}</text>`;
    })
    .join('');

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540" role="img" aria-label="${escapeXml(heading)}">` +
    `<defs><linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDF4FF"/><stop offset="100%" stop-color="#FEF3C7"/></linearGradient></defs>` +
    `<rect width="960" height="540" fill="url(#pbg)"/>` +
    `<rect x="44" y="34" width="872" height="472" rx="24" fill="#FFFFFF" stroke="#D8B4FE" stroke-width="2"/>` +
    `<rect x="44" y="34" width="872" height="106" rx="24" fill="#6D28D9"/>` +
    `<rect x="44" y="108" width="872" height="32" fill="#6D28D9"/>` +
    `<text x="96" y="76" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" letter-spacing="2" fill="#FDE68A">INFORMACIÓN DE LA TAREA</text>` +
    `<text x="96" y="114" font-family="system-ui, -apple-system, sans-serif" font-size="26" font-weight="800" fill="#FFFFFF">${escapeXml(heading)}</text>` +
    textEls +
    `<text x="96" y="474" font-family="system-ui, -apple-system, sans-serif" font-size="14" fill="#64748B">Cartel / aviso de referencia para la expresión escrita</text>` +
    `</svg>`;

  return {
    imageBase64: Buffer.from(svg, 'utf8').toString('base64'),
    mimeType: 'image/svg+xml',
  };
}

export function inferSceneCategory(sceneBasis: string): ExamPhotoSceneCategory {
  const lower = String(sceneBasis || '').toLowerCase();
  if (/supermercad|carrito|pasillo|compra[sr]/.test(lower)) return 'supermarket';
  if (/mercado|fruta|verdura|puesto/.test(lower)) return 'market';
  if (/cafeter[ií]a|terraza|caf[eé]|desayun|meriend|camarer/.test(lower)) return 'cafe';
  if (/familia|casa|cocina|sal[oó]n|apartamento|piso|hogar/.test(lower) && !/restaurante|bar|men[uú]/.test(lower)) return 'family_home';
  if (/restaurante|cena|almuerzo|comida|tapa|camarer/.test(lower)) return 'restaurant';
  if (/estaci[oó]n|tren|and[eé]n|aeropuerto|metro|autob[uú]s|viaj|maleta/.test(lower)) return 'train_station';
  if (/parque|jard[ií]n|paseo|banco|perro|retiro|árbol|arbol/.test(lower)) return 'park';
  if (/oficina|reuni[oó]n|trabajo|ordenador|port[aá]til|empresa|teletrabaj/.test(lower)) return 'office';
  if (/playa|mar|verano|vacaciones|piscina|costa/.test(lower)) return 'beach';
  if (/biblioteca|escuela|clase|universidad|estudi|colegio|libro|examen/.test(lower)) return 'library_study';
  if (/hotel|recepci[oó]n|turist|alojamiento/.test(lower)) return 'hotel';
  if (/deporte|correr|f[uú]tbol|gimnasio|bicicleta|nataci[oó]n|tenis/.test(lower)) return 'sports';
  if (/museo|exposici[oó]n|galer[ií]a|cuadro/.test(lower)) return 'museum';
  return 'city_plaza';
}

export function buildFallbackSceneQueryFromSpanish(sceneBasis: string): string {
  const cat = inferSceneCategory(sceneBasis);
  const queryMap: Record<ExamPhotoSceneCategory, string> = {
    supermarket: 'supermarket grocery aisle',
    market: 'fruit vegetable market',
    cafe: 'coffee shop friends',
    restaurant: 'people dining restaurant',
    train_station: 'train station platform',
    park: 'Retiro park Madrid',
    office: 'office meeting laptop',
    family_home: 'family eating meal',
    beach: 'beach spain summer',
    library_study: 'students library books',
    hotel: 'hotel lobby reception',
    sports: 'jogging park outdoor',
    museum: 'art museum visitors',
    city_plaza: 'Plaza Mayor Madrid',
  };
  return queryMap[cat];
}

const CJK_OR_NON_LATIN_REGEX = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af\u0400-\u04ff\u0600-\u06ff\u0e00-\u0e7f]/;
const BAD_DOC_CANDIDATE_REGEX =
  /\b(china|chinese|taiwan|taipei|hong kong|beijing|shanghai|japan|japanese|tokyo|osaka|kyoto|korea|korean|seoul|chinatown|kanji|hanzi|hanja|vietnam|hanoi|bangkok|logo|icon|map|diagram|flag|coat of arms|emblem|chart|graph|svg|pdf|stamp|coin|badge|symbol|vector|screenshot|signature|manuscript|book cover|poster|plaque|engraving|drawing|painting|illustration|caricature|comic|sculpture|statue|monument|bust|cemetery|grave|storefront|shopfront|signboard|signage|billboard|road sign|street sign|traffic sign|receipt|menu|nara|library of congress|lccn|bundesarchiv|postcard|vintage|war|soldier|president|cabinet room|18\d\d|19[0-7]\d)\b/i;

export function isCleanDocumentaryCandidateMeta(candidate: {
  title?: string;
  description?: string;
  categories?: string;
  mime?: string;
  width?: number;
  height?: number;
  license?: string;
}): boolean {
  const title = String(candidate.title || '');
  const desc = String(candidate.description || '');
  const cats = String(candidate.categories || '');
  const mime = String(candidate.mime || 'image/jpeg').toLowerCase();
  const width = Number(candidate.width) || 0;
  const height = Number(candidate.height) || 0;
  const lic = String(candidate.license || '')
    .replace(/<[^>]*>/g, ' ')
    .toLowerCase()
    .replace(/\s+/g, '');

  if (!/^image\/(jpeg|jpg|png|webp)$/.test(mime)) return false;
  if (width < 560 || height < 320) return false;
  if (lic && !/^(cc0|publicdomain|pd|cc-?by|cc-?by-?sa)/.test(lic)) return false;

  const combined = `${title} ${desc} ${cats}`;
  if (CJK_OR_NON_LATIN_REGEX.test(combined)) return false;
  if (BAD_DOC_CANDIDATE_REGEX.test(combined)) return false;
  return true;
}
