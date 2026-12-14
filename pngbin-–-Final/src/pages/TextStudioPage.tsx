import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.tsx';
import { TextFoilStudio } from '../components/TextFoilStudio.tsx';

export const TextStudioPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const templateParam = searchParams.get('template') || undefined;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://pngbin.com';
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: '30-Second Text & Gold-Foil PNG Studio – PNGbin',
      applicationCategory: 'DesignApplication',
      operatingSystem: 'All',
      url: `${origin}/text-studio`,
      description:
        'Create Hindi, English, and Arabic transparent PNGs and CorelDRAW-ready outlined vector SVGs with 24K Gold Foil, Rose Gold, 3D Bevel, Neon Glow, and Islamic frames.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
        { '@type': 'ListItem', position: 2, name: 'Text & Gold-Foil Studio', item: `${origin}/text-studio` },
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <SeoHead
        title="Text & Gold-Foil PNG Studio (Hindi, Arabic & English) | PNGbin"
        description="Type Hindi, English, or Arabic text and export 24K Gold Foil, Rose Gold, 3D Bevel, Neon, and Islamic Arch transparent PNGs plus CorelDRAW-ready vector SVGs in seconds."
        canonicalPath="/text-studio"
        keywords="gold foil text png maker, hindi 3d text png generator, islamic arabic calligraphy png, coreldraw vector text svg, pngbin text studio"
        jsonLd={jsonLd}
      />

      {/* Dedicated Studio Header */}
      <div className="mb-4 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <Link to="/" className="hover:text-blue-600">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 font-medium">Text &amp; Gold-Foil Studio</span>
          </div>

          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline whitespace-nowrap shrink-0"
          >
            Open Image Tools
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Text &amp; Gold-Foil PNG Studio
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl">
          Design Hindi, Urdu, Arabic &amp; English titles with 24K Gold Foil, Rose Gold, 3D Bevel, Neon &amp; Islamic Frames—export Transparent PNG or CorelDRAW Curves SVG in 30 seconds.
        </p>
      </div>

      <TextFoilStudio initialTemplateId={templateParam} />
    </div>
  );
};
