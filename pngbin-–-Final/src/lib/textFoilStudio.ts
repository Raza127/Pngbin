export type TextFoilStyleId =
  | 'gold-foil'
  | 'rose-gold'
  | 'silver-chrome'
  | '3d-bevel'
  | 'neon-glow'
  | 'islamic-ribbon';

export type TextBadgeShape =
  | 'none'
  | 'ribbon'
  | 'arch'
  | 'badge'
  | 'stamp'
  | 'royal-frame'
  | 'flourish';

export type TextCanvasAspect = 'wide' | 'square' | 'banner';

export type TemplateCategory = 'islamic' | 'hindi' | 'business' | 'youtube';

export type FontScriptGroup = 'EN' | 'HI' | 'UR';

export interface TextStudioFont {
  id: string;
  label: string;
  family: string;
  weight: string;
  scriptTag: FontScriptGroup;
  sample: string;
}

export const TEXT_STUDIO_FONTS: TextStudioFont[] = [
  // English Fonts (8)
  { id: 'cinzel', label: 'Cinzel Royal', family: '"Cinzel", Georgia, serif', weight: '900', scriptTag: 'EN', sample: 'ROYAL' },
  { id: 'playfair', label: 'Playfair Serif', family: '"Playfair Display", Georgia, serif', weight: '900', scriptTag: 'EN', sample: 'Luxury' },
  { id: 'great-vibes', label: 'Great Vibes Script', family: '"Great Vibes", cursive', weight: '400', scriptTag: 'EN', sample: 'Wedding' },
  { id: 'bebas', label: 'Bebas Poster', family: '"Bebas Neue", sans-serif', weight: '400', scriptTag: 'EN', sample: 'POSTER' },
  { id: 'anton', label: 'Anton Impact', family: '"Anton", sans-serif', weight: '400', scriptTag: 'EN', sample: 'OFFER' },
  { id: 'bricolage', label: 'Bricolage Display', family: '"Bricolage Grotesque", sans-serif', weight: '800', scriptTag: 'EN', sample: 'Bold' },
  { id: 'jakarta', label: 'Jakarta ExtraBold', family: '"Plus Jakarta Sans", sans-serif', weight: '800', scriptTag: 'EN', sample: 'Studio' },
  { id: 'orbitron', label: 'Orbitron Gaming', family: '"Orbitron", sans-serif', weight: '900', scriptTag: 'EN', sample: 'NEON' },

  // Hindi Fonts (6)
  { id: 'rozha', label: 'Rozha One (Royal)', family: '"Rozha One", "Noto Sans Devanagari", serif', weight: '400', scriptTag: 'HI', sample: 'शुभ विवाह' },
  { id: 'yatra', label: 'Yatra One (Poster)', family: '"Yatra One", "Noto Sans Devanagari", cursive', weight: '400', scriptTag: 'HI', sample: 'उत्सव' },
  { id: 'modak', label: 'Modak (3D Chunky)', family: '"Modak", "Noto Sans Devanagari", cursive', weight: '400', scriptTag: 'HI', sample: 'धमाका' },
  { id: 'khand', label: 'Khand Bold (Flex)', family: '"Khand", "Noto Sans Devanagari", sans-serif', weight: '700', scriptTag: 'HI', sample: 'शुभारंभ' },
  { id: 'tiro-hindi', label: 'Tiro Devanagari', family: '"Tiro Devanagari Hindi", serif', weight: '400', scriptTag: 'HI', sample: 'निमंत्रण' },
  { id: 'devanagari', label: 'Noto Hindi Bold', family: '"Noto Sans Devanagari", sans-serif', weight: '800', scriptTag: 'HI', sample: 'बधाई' },

  // Urdu & Arabic Fonts (6)
  { id: 'nastaliq-urdu', label: 'Noto Nastaliq Urdu', family: '"Noto Nastaliq Urdu", "Amiri", serif', weight: '700', scriptTag: 'UR', sample: 'اردو' },
  { id: 'gulzar-urdu', label: 'Gulzar Urdu Style', family: '"Gulzar", "Amiri", serif', weight: '400', scriptTag: 'UR', sample: 'محفل' },
  { id: 'amiri', label: 'Amiri Calligraphy', family: '"Amiri", serif', weight: '700', scriptTag: 'UR', sample: 'مبارك' },
  { id: 'aref-ruqaa', label: 'Aref Ruqaa Ink', family: '"Aref Ruqaa", "Amiri", serif', weight: '700', scriptTag: 'UR', sample: 'جشن' },
  { id: 'reem-kufi', label: 'Reem Kufi Modern', family: '"Reem Kufi", "Cairo", sans-serif', weight: '700', scriptTag: 'UR', sample: 'رمضان' },
  { id: 'cairo', label: 'Cairo Black Poster', family: '"Cairo", sans-serif', weight: '900', scriptTag: 'UR', sample: 'عید' },
];

export interface TextFoilConfig {
  kicker: string;
  headline: string;
  subtitle: string;
  style: TextFoilStyleId;
  badge: TextBadgeShape;
  fontId: string;
  fontSize: number; // 65..135 (%)
  letterSpacing: number; // -2..14 px
  accentColor: string;
  depth: number; // 0..16
  outlineWidth: number; // 0..10
  tilt: number; // -8..8 degrees
  shadowEnabled: boolean;
  sparklesEnabled: boolean;
  aspect: TextCanvasAspect;
}

export interface TextFoilPreset {
  id: string;
  label: string;
  category: TemplateCategory;
  language: string;
  swatch: string;
  config: TextFoilConfig;
}

export const TEMPLATE_CATEGORY_LABELS: Array<{ id: 'all' | TemplateCategory; label: string }> = [
  { id: 'all', label: 'All Templates (22)' },
  { id: 'islamic', label: 'Islamic & Urdu/Arabic' },
  { id: 'hindi', label: 'Hindi Wedding & Festive' },
  { id: 'business', label: 'Business, Sale & Flex' },
  { id: 'youtube', label: 'YouTube, Neon & Stamps' },
];

export const ASPECT_DIMENSIONS: Record<
  TextCanvasAspect,
  { label: string; previewW: number; previewH: number; exportW: number; exportH: number }
> = {
  wide: { label: '2:1 Wide', previewW: 1200, previewH: 600, exportW: 2400, exportH: 1200 },
  square: { label: '1:1 Seal', previewW: 1000, previewH: 1000, exportW: 2000, exportH: 2000 },
  banner: { label: '3:1 Banner', previewW: 1200, previewH: 420, exportW: 2400, exportH: 840 },
};

export const TEXT_FOIL_PRESETS: TextFoilPreset[] = [
  // Islamic & Arabic/Urdu
  {
    id: 'eid-arabic',
    label: 'Eid Mubarak Gold',
    category: 'islamic',
    language: 'Arabic',
    swatch: 'linear-gradient(135deg,#FDE68A,#D97706,#065F46)',
    config: {
      kicker: 'EID AL-FITR & AL-ADHA',
      headline: 'عيد مبارك',
      subtitle: 'EID MUBARAK WISHES',
      style: 'islamic-ribbon',
      badge: 'arch',
      fontId: 'amiri',
      fontSize: 108,
      letterSpacing: 0,
      accentColor: '#065F46',
      depth: 8,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'ramadan-kareem',
    label: 'Ramadan Kareem',
    category: 'islamic',
    language: 'Arabic',
    swatch: 'linear-gradient(135deg,#FEF08A,#CA8A04,#1E293B)',
    config: {
      kicker: 'BLESSED MONTH OF MERCY',
      headline: 'رمضان كريم',
      subtitle: 'RAMADAN MUBARAK',
      style: 'gold-foil',
      badge: 'arch',
      fontId: 'amiri',
      fontSize: 108,
      letterSpacing: 0,
      accentColor: '#1E293B',
      depth: 9,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'jummah-mubarak',
    label: 'Jummah Mubarak Seal',
    category: 'islamic',
    language: 'Arabic',
    swatch: 'linear-gradient(135deg,#FDE047,#059669,#064E3B)',
    config: {
      kicker: 'BLESSED FRIDAY',
      headline: 'جمعة مبارك',
      subtitle: 'PRAYER & PEACE',
      style: 'islamic-ribbon',
      badge: 'stamp',
      fontId: 'cairo',
      fontSize: 96,
      letterSpacing: 0,
      accentColor: '#065F46',
      depth: 7,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'square',
    },
  },
  {
    id: 'bismillah-gold',
    label: 'Bismillah Calligraphy',
    category: 'islamic',
    language: 'Arabic',
    swatch: 'linear-gradient(135deg,#FFFBEB,#F59E0B,#78350F)',
    config: {
      kicker: '',
      headline: 'بسم الله الرحمن الرحيم',
      subtitle: 'IN THE NAME OF ALLAH',
      style: 'gold-foil',
      badge: 'flourish',
      fontId: 'amiri',
      fontSize: 98,
      letterSpacing: 0,
      accentColor: '#991B1B',
      depth: 7,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'walima-card',
    label: 'Dawat-e-Walima',
    category: 'islamic',
    language: 'Hindi',
    swatch: 'linear-gradient(135deg,#FFE4E6,#FB7185,#881337)',
    config: {
      kicker: 'बिस्मिल्लाहिर्रहमानिर्रहीम',
      headline: 'दावत-ए-वलीमा',
      subtitle: 'सपरिवार पधारने का स्नेह निमंत्रण',
      style: 'rose-gold',
      badge: 'royal-frame',
      fontId: 'rozha',
      fontSize: 96,
      letterSpacing: 0,
      accentColor: '#881337',
      depth: 8,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'jalsa-banner',
    label: 'Jalsa / Milad Banner',
    category: 'islamic',
    language: 'Hindi',
    swatch: 'linear-gradient(135deg,#FDE047,#059669,#022C22)',
    config: {
      kicker: 'अज़ीमुश्शान जलसा',
      headline: 'जश्न-ए-ईद मिलादुन्नबी',
      subtitle: 'खुसूसी ख़िताब व नात-ए-पाक',
      style: 'gold-foil',
      badge: 'ribbon',
      fontId: 'devanagari',
      fontSize: 92,
      letterSpacing: 0,
      accentColor: '#065F46',
      depth: 9,
      outlineWidth: 4,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: false,
      aspect: 'banner',
    },
  },
  {
    id: 'urdu-nikah',
    label: 'Nikah Mubarak (Urdu)',
    category: 'islamic',
    language: 'Urdu',
    swatch: 'linear-gradient(135deg,#FFE4E6,#FB7185,#881337)',
    config: {
      kicker: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      headline: 'نکاح مبارک',
      subtitle: 'دعوتِ ولیمہ و مسرت',
      style: 'rose-gold',
      badge: 'arch',
      fontId: 'nastaliq-urdu',
      fontSize: 96,
      letterSpacing: 0,
      accentColor: '#881337',
      depth: 7,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'urdu-mushaira',
    label: 'Mehfil-e-Mushaira (Urdu)',
    category: 'islamic',
    language: 'Urdu',
    swatch: 'linear-gradient(135deg,#FEF08A,#D97706,#1E293B)',
    config: {
      kicker: 'ادبی و ثقافتی شام',
      headline: 'محفلِ مشاعرہ',
      subtitle: 'خوش آمدید · WELCOME',
      style: 'gold-foil',
      badge: 'royal-frame',
      fontId: 'gulzar-urdu',
      fontSize: 102,
      letterSpacing: 0,
      accentColor: '#1E293B',
      depth: 8,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },

  // Hindi Wedding & Festivals
  {
    id: 'shubh-vivah',
    label: 'Shubh Vivah',
    category: 'hindi',
    language: 'Hindi',
    swatch: 'linear-gradient(135deg,#FEF08A,#CA8A04,#991B1B)',
    config: {
      kicker: '|| श्री गणेशाय नमः ||',
      headline: 'शुभ विवाह',
      subtitle: 'सप्रेम निमंत्रण एवं आशीर्वाद',
      style: 'gold-foil',
      badge: 'ribbon',
      fontId: 'rozha',
      fontSize: 108,
      letterSpacing: 0,
      accentColor: '#991B1B',
      depth: 9,
      outlineWidth: 4,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'bhavya-shubarambh',
    label: 'Bhavya Shubarambh',
    category: 'hindi',
    language: 'Hindi',
    swatch: 'linear-gradient(135deg,#FCA5A5,#DC2626,#7F1D1D)',
    config: {
      kicker: 'मंगलमय आमंत्रण',
      headline: 'भव्य शुभारंभ',
      subtitle: 'हार्दिक स्वागत एवं अभिनंदन',
      style: '3d-bevel',
      badge: 'badge',
      fontId: 'devanagari',
      fontSize: 96,
      letterSpacing: 0,
      accentColor: '#991B1B',
      depth: 10,
      outlineWidth: 4,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: false,
      aspect: 'wide',
    },
  },
  {
    id: 'shubh-deepavali',
    label: 'Shubh Deepavali',
    category: 'hindi',
    language: 'Hindi',
    swatch: 'linear-gradient(135deg,#FEF08A,#F59E0B,#9A3412)',
    config: {
      kicker: 'दीपों का पावन पर्व',
      headline: 'शुभ दीपावली',
      subtitle: 'सुख, समृद्धि एवं मंगल कामनाएं',
      style: 'gold-foil',
      badge: 'royal-frame',
      fontId: 'rozha',
      fontSize: 104,
      letterSpacing: 0,
      accentColor: '#991B1B',
      depth: 8,
      outlineWidth: 4,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'haldi-mehendi',
    label: 'Haldi & Mehendi',
    category: 'hindi',
    language: 'Hindi',
    swatch: 'linear-gradient(135deg,#FDE047,#D97706,#92400E)',
    config: {
      kicker: 'WEDDING CEREMONY',
      headline: 'शुभ हल्दी एवं मेहंदी',
      subtitle: 'संगीत, उत्सव एवं प्रीतिभोज',
      style: 'gold-foil',
      badge: 'flourish',
      fontId: 'devanagari',
      fontSize: 94,
      letterSpacing: 0,
      accentColor: '#D97706',
      depth: 8,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'navratri-jai',
    label: 'Jai Mata Di',
    category: 'hindi',
    language: 'Hindi',
    swatch: 'linear-gradient(135deg,#FDE047,#DC2626,#7F1D1D)',
    config: {
      kicker: '|| या देवी सर्वभूतेषु ||',
      headline: 'जय माता दी',
      subtitle: 'नवरात्रि की हार्दिक शुभकामनाएं',
      style: 'gold-foil',
      badge: 'arch',
      fontId: 'rozha',
      fontSize: 108,
      letterSpacing: 0,
      accentColor: '#991B1B',
      depth: 9,
      outlineWidth: 4,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'hardik-badhai',
    label: 'Hardik Badhai',
    category: 'hindi',
    language: 'Hindi',
    swatch: 'linear-gradient(135deg,#93C5FD,#2563EB,#1E3A8A)',
    config: {
      kicker: 'मंगल शुभकामनाएं',
      headline: 'हार्दिक बधाई',
      subtitle: 'शुभकामनाओं एवं स्नेह सहित',
      style: '3d-bevel',
      badge: 'ribbon',
      fontId: 'devanagari',
      fontSize: 104,
      letterSpacing: 0,
      accentColor: '#2563EB',
      depth: 10,
      outlineWidth: 4,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: false,
      aspect: 'wide',
    },
  },

  // Business, Sale & Flex
  {
    id: 'mega-sale',
    label: 'Mega Offer 3D',
    category: 'business',
    language: 'English',
    swatch: 'linear-gradient(135deg,#93C5FD,#2563EB,#1E3A8A)',
    config: {
      kicker: 'LIMITED TIME DEAL',
      headline: 'MEGA SALE',
      subtitle: 'FLAT 50% OFF TODAY',
      style: '3d-bevel',
      badge: 'ribbon',
      fontId: 'bricolage',
      fontSize: 108,
      letterSpacing: 2,
      accentColor: '#2563EB',
      depth: 12,
      outlineWidth: 5,
      tilt: -3,
      shadowEnabled: true,
      sparklesEnabled: false,
      aspect: 'wide',
    },
  },
  {
    id: 'grand-opening',
    label: 'Grand Opening',
    category: 'business',
    language: 'English',
    swatch: 'linear-gradient(135deg,#FEF08A,#CA8A04,#1E293B)',
    config: {
      kicker: 'YOU ARE INVITED',
      headline: 'GRAND OPENING',
      subtitle: 'NEW SHOWROOM LAUNCH',
      style: 'gold-foil',
      badge: 'royal-frame',
      fontId: 'cinzel',
      fontSize: 96,
      letterSpacing: 3,
      accentColor: '#1E293B',
      depth: 8,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'royal-rose-invite',
    label: 'Royal Rose Gold',
    category: 'business',
    language: 'English',
    swatch: 'linear-gradient(135deg,#FFE4E6,#FB7185,#881337)',
    config: {
      kicker: 'EXCLUSIVE CELEBRATION',
      headline: 'ROYAL INVITATION',
      subtitle: 'SAVE THE DATE · 2026',
      style: 'rose-gold',
      badge: 'flourish',
      fontId: 'cinzel',
      fontSize: 94,
      letterSpacing: 4,
      accentColor: '#881337',
      depth: 7,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'free-delivery',
    label: 'Free Delivery Badge',
    category: 'business',
    language: 'English',
    swatch: 'linear-gradient(135deg,#6EE7B7,#059669,#064E3B)',
    config: {
      kicker: 'EXPRESS SERVICE',
      headline: 'FREE\nDELIVERY',
      subtitle: 'ORDER NOW ONLINE',
      style: '3d-bevel',
      badge: 'stamp',
      fontId: 'bricolage',
      fontSize: 98,
      letterSpacing: 2,
      accentColor: '#065F46',
      depth: 9,
      outlineWidth: 4,
      tilt: -4,
      shadowEnabled: true,
      sparklesEnabled: false,
      aspect: 'square',
    },
  },

  // YouTube, Neon & Badges
  {
    id: 'neon-live',
    label: 'Neon Studio Glow',
    category: 'youtube',
    language: 'English',
    swatch: 'linear-gradient(135deg,#E0F2FE,#06B6D4,#083344)',
    config: {
      kicker: '24/7 BROADCAST',
      headline: 'ULTRA STUDIO',
      subtitle: 'LIVE STREAMING NOW',
      style: 'neon-glow',
      badge: 'none',
      fontId: 'jakarta',
      fontSize: 104,
      letterSpacing: 3,
      accentColor: '#06B6D4',
      depth: 6,
      outlineWidth: 2,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'neon-gaming',
    label: 'Magenta Neon Title',
    category: 'youtube',
    language: 'English',
    swatch: 'linear-gradient(135deg,#FCE7F3,#DB2777,#500724)',
    config: {
      kicker: 'NEW EPISODE OUT',
      headline: 'SUPER\nHIGHLIGHT',
      subtitle: 'WATCH TILL THE END',
      style: 'neon-glow',
      badge: 'none',
      fontId: 'bricolage',
      fontSize: 108,
      letterSpacing: 2,
      accentColor: '#DB2777',
      depth: 6,
      outlineWidth: 3,
      tilt: -4,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'wide',
    },
  },
  {
    id: 'royal-chrome',
    label: 'Chrome Crest Seal',
    category: 'youtube',
    language: 'English',
    swatch: 'linear-gradient(135deg,#FFFFFF,#94A3B8,#1E293B)',
    config: {
      kicker: 'EDITION 2026',
      headline: 'PREMIUM',
      subtitle: '100% VERIFIED ASSET',
      style: 'silver-chrome',
      badge: 'badge',
      fontId: 'cinzel',
      fontSize: 98,
      letterSpacing: 4,
      accentColor: '#1E293B',
      depth: 8,
      outlineWidth: 3,
      tilt: 0,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'square',
    },
  },
  {
    id: 'original-stamp',
    label: '100% Original Stamp',
    category: 'youtube',
    language: 'English',
    swatch: 'linear-gradient(135deg,#FEF08A,#D97706,#78350F)',
    config: {
      kicker: 'QUALITY ASSURED',
      headline: 'ORIGINAL',
      subtitle: 'TRUSTED BY CREATORS',
      style: 'gold-foil',
      badge: 'stamp',
      fontId: 'cinzel',
      fontSize: 92,
      letterSpacing: 4,
      accentColor: '#991B1B',
      depth: 7,
      outlineWidth: 3,
      tilt: -3,
      shadowEnabled: true,
      sparklesEnabled: true,
      aspect: 'square',
    },
  },
];

function containsArabic(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
}

function sanitizeHex(hex: string, fallback = '#2563EB'): string {
  return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : fallback;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function darkenHex(hex: string, factor: number): string {
  const safe = sanitizeHex(hex, '#1E293B').slice(1);
  const r = Math.max(0, Math.min(255, Math.round(parseInt(safe.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(safe.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(safe.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function lightenHex(hex: string, amount: number): string {
  const safe = sanitizeHex(hex, '#2563EB').slice(1);
  const r = Math.max(0, Math.min(255, Math.round(parseInt(safe.slice(0, 2), 16) + (255 - parseInt(safe.slice(0, 2), 16)) * amount)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(safe.slice(2, 4), 16) + (255 - parseInt(safe.slice(2, 4), 16)) * amount)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(safe.slice(4, 6), 16) + (255 - parseInt(safe.slice(4, 6), 16)) * amount)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function setCanvasLetterSpacing(ctx: CanvasRenderingContext2D, px: number): void {
  const c = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if (typeof c.letterSpacing === 'string') {
    c.letterSpacing = `${px}px`;
  }
}

export async function ensureStudioFontsLoaded(fontId?: string): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      if (fontId) {
        const def = getFontDef(fontId);
        await document.fonts.load(`${def.weight} 48px ${def.family}`);
      }
      await document.fonts.ready;
    } catch {
      // Proceed cleanly
    }
  }
}

function getFontDef(fontId: string): TextStudioFont {
  return TEXT_STUDIO_FONTS.find((f) => f.id === fontId) || TEXT_STUDIO_FONTS[0];
}

function createGradientForStyle(
  ctx: CanvasRenderingContext2D,
  style: TextFoilStyleId,
  accentColor: string,
  centerX: number,
  topY: number,
  bottomY: number
): CanvasGradient {
  const span = Math.max(40, bottomY - topY);
  const grad = ctx.createLinearGradient(centerX - span * 0.65, topY, centerX + span * 0.65, bottomY);

  if (style === 'gold-foil' || style === 'islamic-ribbon') {
    grad.addColorStop(0, '#FFFBEB');
    grad.addColorStop(0.18, '#FDE047');
    grad.addColorStop(0.42, '#D99B26');
    grad.addColorStop(0.5, '#784404');
    grad.addColorStop(0.64, '#FACC15');
    grad.addColorStop(0.84, '#FEF08A');
    grad.addColorStop(1, '#B45309');
    return grad;
  }
  if (style === 'rose-gold') {
    grad.addColorStop(0, '#FFF1F2');
    grad.addColorStop(0.22, '#FECDD3');
    grad.addColorStop(0.46, '#E11D48');
    grad.addColorStop(0.54, '#881337');
    grad.addColorStop(0.76, '#FDA4AF');
    grad.addColorStop(1, '#BE123C');
    return grad;
  }
  if (style === 'silver-chrome') {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.24, '#E2E8F0');
    grad.addColorStop(0.47, '#64748B');
    grad.addColorStop(0.52, '#1E293B');
    grad.addColorStop(0.72, '#CBD5E1');
    grad.addColorStop(0.9, '#FFFFFF');
    grad.addColorStop(1, '#475569');
    return grad;
  }
  if (style === 'neon-glow') {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.5, lightenHex(accentColor, 0.7));
    grad.addColorStop(1, '#FFFFFF');
    return grad;
  }
  grad.addColorStop(0, lightenHex(accentColor, 0.72));
  grad.addColorStop(0.42, accentColor);
  grad.addColorStop(0.85, darkenHex(accentColor, 0.72));
  grad.addColorStop(1, darkenHex(accentColor, 0.55));
  return grad;
}

function drawSparkleStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = size * 0.8;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const outerX = Math.cos(angle) * size;
    const outerY = Math.sin(angle) * size;
    const innerAngle = angle + Math.PI / 4;
    const innerX = Math.cos(innerAngle) * (size * 0.22);
    const innerY = Math.sin(innerAngle) * (size * 0.22);
    if (i === 0) ctx.moveTo(outerX, outerY);
    else ctx.lineTo(outerX, outerY);
    ctx.lineTo(innerX, innerY);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBadgeOrOrnament(
  ctx: CanvasRenderingContext2D,
  badge: TextBadgeShape,
  style: TextFoilStyleId,
  accentColor: string,
  w: number,
  h: number,
  subtitleY: number,
  hasSubtitle: boolean
): void {
  if (badge === 'none') return;

  const isGold = style === 'gold-foil' || style === 'islamic-ribbon';
  const isRose = style === 'rose-gold';
  const safeAccent = sanitizeHex(accentColor, '#2563EB');

  const fillPrimary =
    style === 'neon-glow'
      ? '#090D16'
      : isGold || isRose
      ? safeAccent
      : darkenHex(safeAccent, 0.44);

  const strokeMain = isGold
    ? '#FACC15'
    : isRose
    ? '#FDA4AF'
    : style === 'silver-chrome'
    ? '#CBD5E1'
    : lightenHex(safeAccent, 0.5);

  const scale = w / 1200;
  ctx.save();

  if (badge === 'ribbon') {
    const ribW = w * 0.64;
    const ribH = Math.max(46 * scale, h * (hasSubtitle ? 0.14 : 0.12));
    const rx = (w - ribW) / 2;
    const ry = hasSubtitle ? subtitleY - ribH * 0.5 : h * 0.71;
    const tailW = w * 0.062;
    const tailDrop = ribH * 0.24;

    ctx.fillStyle = darkenHex(fillPrimary, 0.52);
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = Math.max(1.5, 2 * scale);

    ctx.beginPath();
    ctx.moveTo(rx + tailW * 0.45, ry + tailDrop);
    ctx.lineTo(rx - tailW, ry + tailDrop);
    ctx.lineTo(rx - tailW * 0.52, ry + tailDrop + ribH / 2);
    ctx.lineTo(rx - tailW, ry + tailDrop + ribH);
    ctx.lineTo(rx + tailW * 0.45, ry + tailDrop + ribH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rx + ribW - tailW * 0.45, ry + tailDrop);
    ctx.lineTo(rx + ribW + tailW, ry + tailDrop);
    ctx.lineTo(rx + ribW + tailW * 0.52, ry + tailDrop + ribH / 2);
    ctx.lineTo(rx + ribW + tailW, ry + tailDrop + ribH);
    ctx.lineTo(rx + ribW - tailW * 0.45, ry + tailDrop + ribH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = darkenHex(fillPrimary, 0.28);
    ctx.beginPath();
    ctx.moveTo(rx, ry + ribH);
    ctx.lineTo(rx + tailW * 0.45, ry + ribH);
    ctx.lineTo(rx + tailW * 0.45, ry + ribH + tailDrop);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(rx + ribW, ry + ribH);
    ctx.lineTo(rx + ribW - tailW * 0.45, ry + ribH);
    ctx.lineTo(rx + ribW - tailW * 0.45, ry + ribH + tailDrop);
    ctx.closePath();
    ctx.fill();

    const bandGrad = ctx.createLinearGradient(rx, ry, rx + ribW, ry);
    bandGrad.addColorStop(0, darkenHex(fillPrimary, 0.72));
    bandGrad.addColorStop(0.5, lightenHex(fillPrimary, 0.14));
    bandGrad.addColorStop(1, darkenHex(fillPrimary, 0.72));

    ctx.shadowColor = 'rgba(15, 23, 42, 0.35)';
    ctx.shadowBlur = 14 * scale;
    ctx.shadowOffsetY = 6 * scale;
    ctx.fillStyle = bandGrad;
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = Math.max(2, 3 * scale);
    ctx.beginPath();
    ctx.roundRect(rx, ry, ribW, ribH, 10 * scale);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.stroke();
  } else if (badge === 'arch') {
    const cx = w / 2;
    const topY = h * 0.055;
    const botY = h * 0.94;
    const halfW = w * 0.43;
    const shoulderY = h * 0.31;

    const archGrad = ctx.createRadialGradient(cx, h * 0.45, w * 0.06, cx, h * 0.5, w * 0.5);
    archGrad.addColorStop(0, lightenHex(fillPrimary, 0.15));
    archGrad.addColorStop(1, darkenHex(fillPrimary, 0.45));

    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.38)';
    ctx.shadowBlur = 22 * scale;
    ctx.shadowOffsetY = 8 * scale;

    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.bezierCurveTo(cx + halfW * 0.38, topY + h * 0.08, cx + halfW, shoulderY - h * 0.12, cx + halfW, shoulderY);
    ctx.lineTo(cx + halfW, botY - h * 0.06);
    ctx.quadraticCurveTo(cx + halfW, botY, cx + halfW - 22 * scale, botY);
    ctx.lineTo(cx - halfW + 22 * scale, botY);
    ctx.quadraticCurveTo(cx - halfW, botY, cx - halfW, botY - h * 0.06);
    ctx.lineTo(cx - halfW, shoulderY);
    ctx.bezierCurveTo(cx - halfW, shoulderY - h * 0.12, cx - halfW * 0.38, topY + h * 0.08, cx, topY);
    ctx.closePath();

    ctx.fillStyle = archGrad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = Math.max(3, 4.5 * scale);
    ctx.stroke();
    ctx.restore();

    const inW = halfW - 16 * scale;
    const inTop = topY + 18 * scale;
    const inBot = botY - 14 * scale;
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = Math.max(1.2, 1.8 * scale);
    ctx.beginPath();
    ctx.moveTo(cx, inTop);
    ctx.bezierCurveTo(cx + inW * 0.38, inTop + h * 0.075, cx + inW, shoulderY - h * 0.1, cx + inW, shoulderY);
    ctx.lineTo(cx + inW, inBot - h * 0.04);
    ctx.lineTo(cx - inW, inBot - h * 0.04);
    ctx.lineTo(cx - inW, shoulderY);
    ctx.bezierCurveTo(cx - inW, shoulderY - h * 0.1, cx - inW * 0.38, inTop + h * 0.075, cx, inTop);
    ctx.closePath();
    ctx.stroke();

    const finY = topY - 4 * scale;
    const r = 14 * scale;
    ctx.fillStyle = strokeMain;
    ctx.beginPath();
    ctx.moveTo(cx, finY - r * 1.45);
    ctx.lineTo(cx + r, finY);
    ctx.lineTo(cx, finY + r * 1.45);
    ctx.lineTo(cx - r, finY);
    ctx.closePath();
    ctx.fill();
  } else if (badge === 'badge') {
    const cx = w / 2;
    const cy = h / 2;
    const bw = w * 0.84;
    const bh = h * 0.8;
    const notch = w * 0.06;
    const left = cx - bw / 2;
    const right = cx + bw / 2;
    const top = cy - bh / 2;
    const bottom = cy + bh / 2;

    const bgGrad = ctx.createRadialGradient(cx, cy, w * 0.04, cx, cy, bw * 0.58);
    bgGrad.addColorStop(0, lightenHex(fillPrimary, 0.12));
    bgGrad.addColorStop(1, darkenHex(fillPrimary, 0.38));

    ctx.shadowColor = 'rgba(15, 23, 42, 0.38)';
    ctx.shadowBlur = 22 * scale;
    ctx.shadowOffsetY = 8 * scale;
    ctx.fillStyle = bgGrad;
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = Math.max(3.5, 5 * scale);
    ctx.beginPath();
    ctx.moveTo(left + notch, top);
    ctx.lineTo(right - notch, top);
    ctx.lineTo(right, cy);
    ctx.lineTo(right - notch, bottom);
    ctx.lineTo(left + notch, bottom);
    ctx.lineTo(left, cy);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.stroke();

    const pad = 16 * scale;
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.beginPath();
    ctx.moveTo(left + notch + pad * 0.5, top + pad);
    ctx.lineTo(right - notch - pad * 0.5, top + pad);
    ctx.lineTo(right - pad * 1.15, cy);
    ctx.lineTo(right - notch - pad * 0.5, bottom - pad);
    ctx.lineTo(left + notch + pad * 0.5, bottom - pad);
    ctx.lineTo(left + pad * 1.15, cy);
    ctx.closePath();
    ctx.stroke();

    const dotR = 5 * scale;
    ctx.fillStyle = strokeMain;
    [left + pad * 2.1, right - pad * 2.1].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(dx, cy, dotR, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (badge === 'stamp') {
    // Classic Circular / Oval Foil Seal Stamp
    const cx = w / 2;
    const cy = h / 2;
    const rx = Math.min(w * 0.42, h * 0.44);
    const ry = Math.min(h * 0.42, rx);

    const stampGrad = ctx.createRadialGradient(cx, cy, rx * 0.1, cx, cy, rx);
    stampGrad.addColorStop(0, lightenHex(fillPrimary, 0.14));
    stampGrad.addColorStop(1, darkenHex(fillPrimary, 0.4));

    ctx.shadowColor = 'rgba(15, 23, 42, 0.36)';
    ctx.shadowBlur = 20 * scale;
    ctx.shadowOffsetY = 8 * scale;
    ctx.fillStyle = stampGrad;
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = Math.max(4, 5.5 * scale);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.stroke();

    // Inner dashed seal ring
    ctx.save();
    ctx.setLineDash([8 * scale, 6 * scale]);
    ctx.lineWidth = Math.max(1.8, 2.2 * scale);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 16 * scale, ry - 16 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (badge === 'royal-frame') {
    // Royal Ornamental Rectangular Frame with Notched Corners
    const padX = w * 0.07;
    const padY = h * 0.08;
    const fw = w - padX * 2;
    const fh = h - padY * 2;
    const c = Math.min(w, h) * 0.055;

    const frameGrad = ctx.createLinearGradient(0, padY, 0, padY + fh);
    frameGrad.addColorStop(0, darkenHex(fillPrimary, 0.7));
    frameGrad.addColorStop(0.5, fillPrimary);
    frameGrad.addColorStop(1, darkenHex(fillPrimary, 0.52));

    ctx.shadowColor = 'rgba(15, 23, 42, 0.38)';
    ctx.shadowBlur = 22 * scale;
    ctx.shadowOffsetY = 8 * scale;
    ctx.fillStyle = frameGrad;
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = Math.max(3.5, 5 * scale);

    ctx.beginPath();
    ctx.moveTo(padX + c, padY);
    ctx.lineTo(padX + fw - c, padY);
    ctx.lineTo(padX + fw, padY + c);
    ctx.lineTo(padX + fw, padY + fh - c);
    ctx.lineTo(padX + fw - c, padY + fh);
    ctx.lineTo(padX + c, padY + fh);
    ctx.lineTo(padX, padY + fh - c);
    ctx.lineTo(padX, padY + c);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.stroke();

    // Inner filigree inset border
    const inPad = 14 * scale;
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.strokeRect(padX + inPad, padY + inPad, fw - inPad * 2, fh - inPad * 2);
  } else if (badge === 'flourish') {
    const cx = w / 2;
    const span = w * 0.34;
    const topBarY = h * 0.14;
    const botBarY = hasSubtitle ? Math.min(h * 0.9, subtitleY + 42 * scale) : h * 0.85;

    ctx.strokeStyle = strokeMain;
    ctx.fillStyle = strokeMain;
    ctx.lineWidth = Math.max(2, 2.5 * scale);

    [topBarY, botBarY].forEach((barY) => {
      ctx.beginPath();
      ctx.moveTo(cx - span, barY);
      ctx.lineTo(cx - 22 * scale, barY);
      ctx.moveTo(cx + 22 * scale, barY);
      ctx.lineTo(cx + span, barY);
      ctx.stroke();

      const d = 10 * scale;
      ctx.beginPath();
      ctx.moveTo(cx, barY - d);
      ctx.lineTo(cx + d * 1.3, barY);
      ctx.lineTo(cx, barY + d);
      ctx.lineTo(cx - d * 1.3, barY);
      ctx.closePath();
      ctx.fill();

      [-span, span].forEach((offset) => {
        ctx.beginPath();
        ctx.arc(cx + offset, barY, 3.5 * scale, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  }

  ctx.restore();
}

export function renderTextFoilCanvas(
  config: TextFoilConfig,
  width?: number,
  height?: number
): HTMLCanvasElement {
  const aspectDims = ASPECT_DIMENSIONS[config.aspect || 'wide'];
  const w = width || aspectDims.previewW;
  const h = height || aspectDims.previewH;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const scale = w / 1200;
  const fontDef = getFontDef(config.fontId);
  const kicker = (config.kicker || '').trim();
  const hasKicker = kicker.length > 0;
  const rawHeadline = config.headline.trim() || 'PNGbin Studio';
  const lines = rawHeadline.split('\n').slice(0, 3);
  const subtitle = config.subtitle.trim();
  const hasSubtitle = subtitle.length > 0;
  const safeAccent = sanitizeHex(config.accentColor, '#2563EB');

  setCanvasLetterSpacing(ctx, (config.letterSpacing || 0) * scale);

  const maxByHeight = h * (lines.length === 1 ? 0.32 : lines.length === 2 ? 0.23 : 0.17);
  let baseFontPx = Math.min(
    maxByHeight,
    (lines.length === 1 ? 120 : lines.length === 2 ? 88 : 70) * (config.fontSize / 100) * scale
  );
  ctx.font = `${fontDef.weight} ${baseFontPx}px ${fontDef.family}`;

  const tightFrame =
    config.badge === 'badge' ||
    config.badge === 'arch' ||
    config.badge === 'stamp' ||
    config.badge === 'royal-frame';
  const maxAllowedW = w * (tightFrame ? 0.7 : 0.86);
  const widestLine = Math.max(...lines.map((line) => ctx.measureText(line).width), 1);
  if (widestLine > maxAllowedW) {
    baseFontPx = baseFontPx * (maxAllowedW / widestLine);
  }

  const lineHeight = baseFontPx * 1.18;
  const totalHeadH = lines.length * lineHeight;
  const centerY = hasSubtitle && hasKicker ? h * 0.47 : hasSubtitle ? h * 0.43 : hasKicker ? h * 0.53 : h * 0.5;
  const startY = centerY - totalHeadH / 2 + lineHeight * 0.54;
  const kickerY = Math.max(h * 0.17, centerY - totalHeadH / 2 - Math.max(24 * scale, h * 0.052));
  const subtitleY = Math.min(h * 0.785, centerY + totalHeadH / 2 + Math.max(28 * scale, h * 0.06));

  // 1. Ornament Frame (stays upright while text can tilt if desired)
  drawBadgeOrOrnament(
    ctx,
    config.badge,
    config.style,
    safeAccent,
    w,
    h,
    subtitleY,
    hasSubtitle
  );

  // Optional tilt transform around canvas center
  ctx.save();
  if (config.tilt) {
    ctx.translate(w / 2, h / 2);
    ctx.rotate((config.tilt * Math.PI) / 180);
    ctx.translate(-w / 2, -h / 2);
  }

  const isGold = config.style === 'gold-foil' || config.style === 'islamic-ribbon';
  const isRose = config.style === 'rose-gold';

  // 2. Top Kicker Line
  if (hasKicker) {
    ctx.save();
    setCanvasLetterSpacing(ctx, 2.2 * scale);
    let kickPx = Math.min(h * 0.048, 21 * scale * (config.fontSize / 100));
    ctx.font = `700 ${kickPx}px "Plus Jakarta Sans", "Noto Sans Devanagari", "Cairo", sans-serif`;
    const maxKickW = w * 0.62;
    const measuredK = ctx.measureText(kicker).width;
    if (measuredK > maxKickW) {
      kickPx = kickPx * (maxKickW / measuredK);
      ctx.font = `700 ${kickPx}px "Plus Jakarta Sans", "Noto Sans Devanagari", "Cairo", sans-serif`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = containsArabic(kicker) ? 'rtl' : 'ltr';
    ctx.fillStyle = isGold ? '#FEF08A' : isRose ? '#FECDD3' : '#F8FAFC';
    ctx.strokeStyle = isGold ? '#3B2300' : isRose ? '#4C0519' : '#0F172A';
    ctx.lineWidth = Math.max(1.8, 2.6 * scale);
    ctx.strokeText(kicker, w / 2, kickerY);
    ctx.fillText(kicker, w / 2, kickerY);
    ctx.restore();
  }

  // 3. Headline Lines
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${fontDef.weight} ${baseFontPx}px ${fontDef.family}`;

  const depthSteps = Math.round(config.depth * scale);
  const outlinePx = config.outlineWidth * scale;

  const extrudeColor =
    isGold
      ? '#4A2800'
      : isRose
      ? '#4C0519'
      : config.style === 'silver-chrome'
      ? '#0F172A'
      : config.style === 'neon-glow'
      ? darkenHex(safeAccent, 0.3)
      : darkenHex(safeAccent, 0.34);

  lines.forEach((line, idx) => {
    const y = startY + idx * lineHeight;
    const isRtl = containsArabic(line);
    ctx.direction = isRtl ? 'rtl' : 'ltr';

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    if (config.shadowEnabled) {
      if (config.style === 'neon-glow') {
        ctx.shadowColor = safeAccent;
        ctx.shadowBlur = 34 * scale;
      } else {
        ctx.shadowColor = 'rgba(15, 23, 42, 0.46)';
        ctx.shadowBlur = 18 * scale;
        ctx.shadowOffsetY = 9 * scale;
      }
    }

    if (depthSteps > 0 && config.style !== 'neon-glow') {
      ctx.fillStyle = extrudeColor;
      for (let d = depthSteps; d >= 1; d--) {
        ctx.fillText(line, w / 2 + d * 0.5, y + d * 0.9);
      }
    }

    if (config.style === 'neon-glow') {
      ctx.save();
      ctx.shadowColor = safeAccent;
      ctx.shadowBlur = 46 * scale;
      ctx.strokeStyle = safeAccent;
      ctx.lineWidth = Math.max(4, outlinePx * 2.3);
      ctx.lineJoin = 'round';
      ctx.strokeText(line, w / 2, y);
      ctx.restore();
    }

    if (outlinePx > 0) {
      ctx.strokeStyle =
        config.style === 'neon-glow'
          ? safeAccent
          : isGold
          ? '#3F2302'
          : isRose
          ? '#4C0519'
          : '#0F172A';
      ctx.lineWidth = outlinePx * 2;
      ctx.lineJoin = 'round';
      ctx.strokeText(line, w / 2, y);
    }

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    const fillGrad = createGradientForStyle(
      ctx,
      config.style,
      safeAccent,
      w / 2,
      y - baseFontPx * 0.55,
      y + baseFontPx * 0.55
    );
    ctx.fillStyle = fillGrad;
    ctx.fillText(line, w / 2, y);

    if (fontDef.scriptTag === 'EN') {
      ctx.strokeStyle = isGold
        ? 'rgba(255, 251, 235, 0.52)'
        : 'rgba(255, 255, 255, 0.44)';
      ctx.lineWidth = Math.max(1, 1.3 * scale);
      ctx.strokeText(line, w / 2, y - 0.8 * scale);
    }

    ctx.restore();
  });

  // 4. Subtitle
  if (hasSubtitle) {
    ctx.save();
    setCanvasLetterSpacing(ctx, 1.5 * scale);
    let subPx = Math.min(h * 0.068, 26 * scale * (config.fontSize / 100));
    ctx.font = `700 ${subPx}px "Plus Jakarta Sans", "Noto Sans Devanagari", "Cairo", sans-serif`;
    const maxSubW = w * 0.56;
    const measuredSub = ctx.measureText(subtitle).width;
    if (measuredSub > maxSubW) {
      subPx = subPx * (maxSubW / measuredSub);
      ctx.font = `700 ${subPx}px "Plus Jakarta Sans", "Noto Sans Devanagari", "Cairo", sans-serif`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = containsArabic(subtitle) ? 'rtl' : 'ltr';

    if (config.badge === 'ribbon') {
      ctx.fillStyle = '#FFFFFF';
    } else if (config.style === 'neon-glow') {
      ctx.shadowColor = safeAccent;
      ctx.shadowBlur = 16 * scale;
      ctx.fillStyle = '#FFFFFF';
    } else if (isGold) {
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#3B2300';
      ctx.lineWidth = Math.max(2, 3.2 * scale);
      ctx.strokeText(subtitle, w / 2, subtitleY);
    } else if (isRose) {
      ctx.fillStyle = '#FFE4E6';
      ctx.strokeStyle = '#4C0519';
      ctx.lineWidth = Math.max(2, 3.2 * scale);
      ctx.strokeText(subtitle, w / 2, subtitleY);
    } else {
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = Math.max(2, 3.2 * scale);
      ctx.strokeText(subtitle, w / 2, subtitleY);
    }
    ctx.fillText(subtitle, w / 2, subtitleY);
    ctx.restore();
  }

  // 5. Optional Foil Star Glints
  if (config.sparklesEnabled) {
    const glintColor =
      config.style === 'neon-glow'
        ? '#FFFFFF'
        : isGold
        ? '#FFFBEB'
        : isRose
        ? '#FFF1F2'
        : '#FFFFFF';
    const textHalfW = Math.min(w * 0.36, widestLine * 0.45);
    drawSparkleStar(ctx, w / 2 - textHalfW, centerY - totalHeadH * 0.45, 16 * scale, glintColor);
    drawSparkleStar(ctx, w / 2 + textHalfW, centerY + totalHeadH * 0.25, 13 * scale, glintColor);
    drawSparkleStar(ctx, w / 2 + textHalfW * 0.42, centerY - totalHeadH * 0.58, 9 * scale, glintColor);
  }

  ctx.restore();
  return canvas;
}

export function buildEditableTextFoilSvg(config: TextFoilConfig): string {
  const aspectDims = ASPECT_DIMENSIONS[config.aspect || 'wide'];
  const w = aspectDims.previewW;
  const h = aspectDims.previewH;
  const fontDef = getFontDef(config.fontId);
  const kicker = (config.kicker || '').trim();
  const hasKicker = kicker.length > 0;
  const rawHeadline = config.headline.trim() || 'PNGbin Studio';
  const lines = rawHeadline.split('\n').slice(0, 3);
  const subtitle = config.subtitle.trim();
  const hasSubtitle = subtitle.length > 0;
  const isGold = config.style === 'gold-foil' || config.style === 'islamic-ribbon';
  const isRose = config.style === 'rose-gold';
  const safeAccent = sanitizeHex(config.accentColor, '#2563EB');

  const maxByH = h * (lines.length === 1 ? 0.32 : lines.length === 2 ? 0.23 : 0.17);
  const baseSize = Math.min(
    maxByH,
    (lines.length === 1 ? 110 : lines.length === 2 ? 82 : 64) * (config.fontSize / 100)
  );
  const lineH = baseSize * 1.18;
  const totalHeadH = lines.length * lineH;
  const centerY = hasSubtitle && hasKicker ? h * 0.47 : hasSubtitle ? h * 0.43 : hasKicker ? h * 0.53 : h * 0.5;
  const startY = centerY - totalHeadH / 2 + lineH * 0.54;
  const kickerY = Math.max(h * 0.17, centerY - totalHeadH / 2 - Math.max(24, h * 0.052));
  const subtitleY = Math.min(h * 0.785, centerY + totalHeadH / 2 + Math.max(28, h * 0.06));

  const stops = isGold
    ? [
        ['0%', '#FFFBEB'],
        ['24%', '#FDE047'],
        ['48%', '#D99B26'],
        ['54%', '#784404'],
        ['78%', '#FACC15'],
        ['100%', '#FEF08A'],
      ]
    : isRose
    ? [
        ['0%', '#FFF1F2'],
        ['24%', '#FECDD3'],
        ['48%', '#E11D48'],
        ['55%', '#881337'],
        ['80%', '#FDA4AF'],
        ['100%', '#BE123C'],
      ]
    : config.style === 'silver-chrome'
    ? [
        ['0%', '#FFFFFF'],
        ['28%', '#E2E8F0'],
        ['50%', '#64748B'],
        ['56%', '#1E293B'],
        ['82%', '#CBD5E1'],
        ['100%', '#FFFFFF'],
      ]
    : config.style === 'neon-glow'
    ? [
        ['0%', '#FFFFFF'],
        ['50%', lightenHex(safeAccent, 0.65)],
        ['100%', '#FFFFFF'],
      ]
    : [
        ['0%', lightenHex(safeAccent, 0.7)],
        ['48%', safeAccent],
        ['100%', darkenHex(safeAccent, 0.62)],
      ];

  const strokeColor =
    config.style === 'neon-glow'
      ? safeAccent
      : isGold
      ? '#3F2302'
      : isRose
      ? '#4C0519'
      : '#0F172A';
  const extrudeColor = isGold
    ? '#4A2800'
    : isRose
    ? '#4C0519'
    : config.style === 'silver-chrome'
    ? '#0F172A'
    : darkenHex(safeAccent, 0.34);

  const badgeFill =
    config.style === 'neon-glow'
      ? '#090D16'
      : isGold || isRose
      ? safeAccent
      : darkenHex(safeAccent, 0.44);
  const badgeStroke = isGold
    ? '#FACC15'
    : isRose
    ? '#FDA4AF'
    : config.style === 'silver-chrome'
    ? '#CBD5E1'
    : lightenHex(safeAccent, 0.45);

  let badgeMarkup = '';
  if (config.badge === 'ribbon') {
    const ribW = w * 0.64;
    const ribH = Math.max(46, h * (hasSubtitle ? 0.14 : 0.12));
    const rx = (w - ribW) / 2;
    const ry = hasSubtitle ? subtitleY - ribH * 0.5 : h * 0.71;
    const tailW = w * 0.062;
    const tailDrop = ribH * 0.24;
    badgeMarkup = `
      <g>
        <polygon points="${rx + tailW * 0.45},${ry + tailDrop} ${rx - tailW},${ry + tailDrop} ${rx - tailW * 0.52},${ry + tailDrop + ribH / 2} ${rx - tailW},${ry + tailDrop + ribH} ${rx + tailW * 0.45},${ry + tailDrop + ribH}" fill="${darkenHex(badgeFill, 0.52)}" stroke="${badgeStroke}" stroke-width="2"/>
        <polygon points="${rx + ribW - tailW * 0.45},${ry + tailDrop} ${rx + ribW + tailW},${ry + tailDrop} ${rx + ribW + tailW * 0.52},${ry + tailDrop + ribH / 2} ${rx + ribW + tailW},${ry + tailDrop + ribH} ${rx + ribW - tailW * 0.45},${ry + tailDrop + ribH}" fill="${darkenHex(badgeFill, 0.52)}" stroke="${badgeStroke}" stroke-width="2"/>
        <rect x="${rx}" y="${ry}" width="${ribW}" height="${ribH}" rx="10" fill="${badgeFill}" stroke="${badgeStroke}" stroke-width="3"/>
      </g>
    `;
  } else if (config.badge === 'arch') {
    const cx = w / 2;
    const topY = h * 0.08;
    const botY = h * 0.91;
    const halfW = w * 0.42;
    const shoulderY = h * 0.33;
    badgeMarkup = `
      <g>
        <path d="M ${cx} ${topY} C ${cx + halfW * 0.38} ${topY + h * 0.08} ${cx + halfW} ${shoulderY - h * 0.12} ${cx + halfW} ${shoulderY} L ${cx + halfW} ${botY - h * 0.06} Q ${cx + halfW} ${botY} ${cx + halfW - 22} ${botY} L ${cx - halfW + 22} ${botY} Q ${cx - halfW} ${botY} ${cx - halfW} ${botY - h * 0.06} L ${cx - halfW} ${shoulderY} C ${cx - halfW} ${shoulderY - h * 0.12} ${cx - halfW * 0.38} ${topY + h * 0.08} ${cx} ${topY} Z" fill="${darkenHex(badgeFill, 0.65)}" stroke="${badgeStroke}" stroke-width="4.5"/>
        <polygon points="${cx},${topY - 22} ${cx + 14},${topY - 4} ${cx},${topY + 14} ${cx - 14},${topY - 4}" fill="${badgeStroke}"/>
      </g>
    `;
  } else if (config.badge === 'badge') {
    const cx = w / 2;
    const cy = h / 2;
    const bw = w * 0.84;
    const bh = h * 0.8;
    const notch = w * 0.06;
    const left = cx - bw / 2;
    const right = cx + bw / 2;
    const top = cy - bh / 2;
    const bottom = cy + bh / 2;
    badgeMarkup = `
      <g>
        <polygon points="${left + notch},${top} ${right - notch},${top} ${right},${cy} ${right - notch},${bottom} ${left + notch},${bottom} ${left},${cy}" fill="${darkenHex(badgeFill, 0.55)}" stroke="${badgeStroke}" stroke-width="5"/>
        <polygon points="${left + notch + 8},${top + 16} ${right - notch - 8},${top + 16} ${right - 18},${cy} ${right - notch - 8},${bottom - 16} ${left + notch + 8},${bottom - 16} ${left + 18},${cy}" fill="none" stroke="${badgeStroke}" stroke-width="2"/>
      </g>
    `;
  } else if (config.badge === 'stamp') {
    const cx = w / 2;
    const cy = h / 2;
    const rx = Math.min(w * 0.42, h * 0.44);
    const ry = Math.min(h * 0.42, rx);
    badgeMarkup = `
      <g>
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${darkenHex(badgeFill, 0.58)}" stroke="${badgeStroke}" stroke-width="5"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${rx - 16}" ry="${ry - 16}" fill="none" stroke="${badgeStroke}" stroke-width="2" stroke-dasharray="8 6"/>
      </g>
    `;
  } else if (config.badge === 'royal-frame') {
    const padX = w * 0.07;
    const padY = h * 0.08;
    const fw = w - padX * 2;
    const fh = h - padY * 2;
    const c = Math.min(w, h) * 0.055;
    badgeMarkup = `
      <g>
        <polygon points="${padX + c},${padY} ${padX + fw - c},${padY} ${padX + fw},${padY + c} ${padX + fw},${padY + fh - c} ${padX + fw - c},${padY + fh} ${padX + c},${padY + fh} ${padX},${padY + fh - c} ${padX},${padY + c}" fill="${darkenHex(badgeFill, 0.62)}" stroke="${badgeStroke}" stroke-width="5"/>
        <rect x="${padX + 14}" y="${padY + 14}" width="${fw - 28}" height="${fh - 28}" fill="none" stroke="${badgeStroke}" stroke-width="2"/>
      </g>
    `;
  } else if (config.badge === 'flourish') {
    const cx = w / 2;
    const span = w * 0.34;
    const topBarY = h * 0.14;
    const botBarY = hasSubtitle ? Math.min(h * 0.9, subtitleY + 42) : h * 0.85;
    badgeMarkup = `
      <g stroke="${badgeStroke}" stroke-width="2.5" fill="${badgeStroke}">
        <line x1="${cx - span}" y1="${topBarY}" x2="${cx - 22}" y2="${topBarY}"/>
        <line x1="${cx + 22}" y1="${topBarY}" x2="${cx + span}" y2="${topBarY}"/>
        <polygon points="${cx},${topBarY - 10} ${cx + 13},${topBarY} ${cx},${topBarY + 10} ${cx - 13},${topBarY}"/>
        <line x1="${cx - span}" y1="${botBarY}" x2="${cx - 22}" y2="${botBarY}"/>
        <line x1="${cx + 22}" y1="${botBarY}" x2="${cx + span}" y2="${botBarY}"/>
        <polygon points="${cx},${botBarY - 10} ${cx + 13},${botBarY} ${cx},${botBarY + 10} ${cx - 13},${botBarY}"/>
      </g>
    `;
  }

  const spacingAttr = config.letterSpacing ? ` letter-spacing="${config.letterSpacing}"` : '';
  const tiltGroupStart = config.tilt ? `<g transform="rotate(${Number(config.tilt)} ${w / 2} ${h / 2})">` : '<g>';

  const kickerMarkup = hasKicker
    ? `<text x="${w / 2}" y="${kickerY}" text-anchor="middle" dominant-baseline="central" font-family="Plus Jakarta Sans, Noto Sans Devanagari, Cairo, sans-serif" font-weight="700" font-size="${Math.min(h * 0.048, 21 * (config.fontSize / 100))}" letter-spacing="2.2" fill="${isGold ? '#FEF08A' : isRose ? '#FECDD3' : '#F8FAFC'}" stroke="#0F172A" stroke-width="2.5" paint-order="stroke"${containsArabic(kicker) ? ' direction="rtl"' : ''}>${escapeXml(kicker)}</text>`
    : '';

  const textLinesSvg = lines
    .map((line, idx) => {
      const y = startY + idx * lineH;
      const escaped = escapeXml(line);
      const dirAttr = containsArabic(line) ? ' direction="rtl"' : '';
      const depthMarkup =
        config.depth > 0 && config.style !== 'neon-glow'
          ? Array.from({ length: Math.min(14, config.depth) })
              .map((_, i) => {
                const d = Math.min(14, config.depth) - i;
                return `<text x="${w / 2 + d * 0.5}" y="${y + d * 0.9}" text-anchor="middle" dominant-baseline="central" font-family="${escapeXml(fontDef.family)}" font-weight="${fontDef.weight}" font-size="${baseSize}" fill="${extrudeColor}"${spacingAttr}${dirAttr}>${escaped}</text>`;
              })
              .join('')
          : '';
      const filterAttr = config.shadowEnabled ? ' filter="url(#textFx)"' : '';
      const strokeAttr =
        config.outlineWidth > 0
          ? ` stroke="${strokeColor}" stroke-width="${config.outlineWidth * 2}" stroke-linejoin="round" paint-order="stroke"`
          : '';

      return `
        <g${filterAttr}>
          ${depthMarkup}
          <text x="${w / 2}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${escapeXml(fontDef.family)}" font-weight="${fontDef.weight}" font-size="${baseSize}" fill="url(#foilGrad)"${strokeAttr}${spacingAttr}${dirAttr}>${escaped}</text>
        </g>
      `;
    })
    .join('\n');

  const subtitleMarkup = hasSubtitle
    ? `<text x="${w / 2}" y="${subtitleY}" text-anchor="middle" dominant-baseline="central" font-family="Plus Jakarta Sans, Noto Sans Devanagari, Cairo, sans-serif" font-weight="700" font-size="${Math.min(h * 0.068, 26 * (config.fontSize / 100))}" letter-spacing="1.5" fill="${config.badge === 'ribbon' || config.style === 'neon-glow' ? '#FFFFFF' : isRose ? '#FFE4E6' : '#FEF3C7'}"${config.badge !== 'ribbon' && config.style !== 'neon-glow' ? ' stroke="#0F172A" stroke-width="3" paint-order="stroke"' : ''}${containsArabic(subtitle) ? ' direction="rtl"' : ''}>${escapeXml(subtitle)}</text>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <linearGradient id="foilGrad" x1="15%" y1="0%" x2="85%" y2="100%">
      ${stops.map(([offset, color]) => `<stop offset="${offset}" stop-color="${color}"/>`).join('\n      ')}
    </linearGradient>
    <filter id="textFx" x="-20%" y="-20%" width="140%" height="140%">
      ${
        config.style === 'neon-glow'
          ? `<feDropShadow dx="0" dy="0" stdDeviation="12" flood-color="${safeAccent}" flood-opacity="0.95"/>`
          : `<feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#0F172A" flood-opacity="0.46"/>`
      }
    </filter>
  </defs>
  ${badgeMarkup}
  ${tiltGroupStart}
    ${kickerMarkup}
    ${textLinesSvg}
    ${subtitleMarkup}
  </g>
</svg>`;
}
