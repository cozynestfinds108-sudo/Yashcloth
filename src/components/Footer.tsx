import { MapPin, Phone } from 'lucide-react';
import { CATEGORY_LABELS, COPY, STORE_INFO } from '../data/translations';
import type { Category, Language } from '../types/store';

interface FooterProps {
  lang: Language;
  onSelectCategory: (cat: Category) => void;
  onOpenAdmin: () => void;
}

const FOOTER_CATEGORIES: Category[] = [
  'Women',
  'Men',
  'Kids',
  'Cotton Fabric',
  'Accessories',
  'Home Textile',
];

export function Footer({ lang, onSelectCategory, onOpenAdmin }: FooterProps) {
  const t = COPY[lang];

  return (
    <footer className="bg-[#0B1F3A] text-slate-200 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-3">
            <h3 className="font-display text-xl font-bold text-white">
              {lang === 'en' ? STORE_INFO.nameEn : STORE_INFO.nameHi}
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
              <MapPin className="w-4 h-4 text-[#FF8A3D] mt-0.5 shrink-0" aria-hidden="true" />
              <p>{lang === 'en' ? STORE_INFO.addressEn : STORE_INFO.addressHi}</p>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t.navShop}
            </p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {FOOTER_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="text-left text-slate-300 hover:text-white transition-colors"
                >
                  {CATEGORY_LABELS[cat][lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t.callUs}
            </p>
            <div className="space-y-1.5 text-sm font-mono-num">
              {STORE_INFO.phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:+91${phone}`}
                  className="flex items-center gap-2 text-slate-200 hover:text-[#FF8A3D] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FF8A3D]" aria-hidden="true" />
                  <span>+91 {phone}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {STORE_INFO.nameEn}, Kashipur, Uttarakhand.
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-slate-300 hover:text-white underline underline-offset-4 transition-colors"
          >
            {t.navAdmin}
          </button>
        </div>
      </div>
    </footer>
  );
}
