import type { User } from 'firebase/auth';
import { ArrowRight, Globe, LogOut, MapPin, UserCheck } from 'lucide-react';
import { COPY, STORE_INFO } from '../data/translations';
import type { Language } from '../types/store';

interface HeroBannerProps {
  lang: Language;
  user: User | null;
  onToggleLang: (lang: Language) => void;
  onShopNow: () => void;
  onBudgetFilter: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function HeroBanner({
  lang,
  user,
  onToggleLang,
  onShopNow,
  onBudgetFilter,
  onSignIn,
  onSignOut,
}: HeroBannerProps) {
  const t = COPY[lang];

  return (
    <section id="top" className="bg-white border-b border-slate-200">
      {/* Sub-header Utility Strip: Language Toggle & Account */}
      <div className="bg-[#0B1F3A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-200">
            <MapPin className="w-3.5 h-3.5 text-[#FF8A3D] shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[260px] sm:max-w-none">
              {lang === 'en' ? STORE_INFO.addressEn : STORE_INFO.addressHi}
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {/* Hindi / English Language Toggle */}
            <div
              role="group"
              aria-label="Language toggle"
              className="inline-flex items-center bg-[#142D4C] rounded-md p-0.5 border border-white/15"
            >
              <Globe className="w-3.5 h-3.5 text-slate-300 mx-1.5" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'en'
                    ? 'bg-[#E65C00] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('hi')}
                className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'hi'
                    ? 'bg-[#E65C00] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-200">
                  <UserCheck className="w-3.5 h-3.5 text-[#FF8A3D]" aria-hidden="true" />
                  <span className="max-w-[140px] truncate">{user.displayName || user.email}</span>
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.signOut}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="text-slate-200 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.signInGoogle}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Editorial Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center py-2">
            <p className="text-xs font-semibold tracking-wide text-[#E65C00] mb-3">
              {t.heroKicker}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold text-[#0B1F3A] leading-[1.12] mb-4">
              {t.heroTitle}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed mb-7 max-w-xl">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#E65C00] hover:bg-[#CC5200] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <span>{t.heroCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onBudgetFilter}
                className="inline-flex items-center px-5 py-3 text-sm font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {t.heroSecondary}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 card-3d-stage">
            <div className="relative h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[430px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 card-3d-tilt">
              <img
                src="/src/assets/images/hero_yash_fashion_banner_1796787239050.jpg"
                alt="Yash Cloth House Indian Fashion Editorial Collection"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B1F3A]/85 via-[#0B1F3A]/35 to-transparent flex items-end p-6">
                <div className="flex flex-wrap items-center justify-between w-full gap-2 text-white">
                  <div>
                    <p className="text-xs text-slate-200">{t.storeLocationLabel}</p>
                    <p className="text-sm font-semibold">
                      {lang === 'en' ? STORE_INFO.nameEn : STORE_INFO.nameHi} · Kashipur
                    </p>
                  </div>
                  <p className="font-mono-num text-xs text-[#FF8A3D] font-medium">
                    ₹149 – ₹2,500
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
