import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { COPY } from '../data/translations';
import type { Language } from '../types/store';

export type ActivePage = 'storefront' | 'product' | 'orders' | 'admin';

interface HeaderProps {
  lang: Language;
  activePage: ActivePage;
  cartCount: number;
  onNavigate: (page: ActivePage, scrollTarget?: string) => void;
  onOpenCart: () => void;
}

export function Header({
  lang,
  activePage,
  cartCount,
  onNavigate,
  onOpenCart,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = COPY[lang];

  const handleLinkClick = (page: ActivePage, target?: string) => {
    setMobileMenuOpen(false);
    onNavigate(page, target);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('storefront', 'top')}
          className="font-display text-xl font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E65C00] rounded"
        >
          Yash Cloth House
        </button>

        {/* Zone 2: 4 Clean Single-line Text Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'top')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-[#0B1F3A] border-b-2 ${
              activePage === 'storefront'
                ? 'text-[#0B1F3A] border-[#E65C00]'
                : 'border-transparent'
            }`}
          >
            {t.navHome}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'catalog')}
            className="whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-[#0B1F3A] border-b-2 border-transparent hover:border-slate-300"
          >
            {t.navShop}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('orders')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-[#0B1F3A] border-b-2 ${
              activePage === 'orders'
                ? 'text-[#0B1F3A] border-[#E65C00]'
                : 'border-transparent'
            }`}
          >
            {t.navOrders}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-[#0B1F3A] border-b-2 ${
              activePage === 'admin'
                ? 'text-[#0B1F3A] border-[#E65C00]'
                : 'border-transparent'
            }`}
          >
            {t.navAdmin}
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#142D4C] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E65C00]"
          >
            <ShoppingBag className="w-4 h-4 text-[#FF8A3D]" aria-hidden="true" />
            <span>{t.bag}</span>
            <span className="font-mono-num">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-lg border border-slate-200 text-[#0B1F3A] hover:bg-slate-50"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'top')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0B1F3A] hover:bg-slate-50"
          >
            {t.navHome}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'catalog')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0B1F3A] hover:bg-slate-50"
          >
            {t.navShop}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('orders')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0B1F3A] hover:bg-slate-50"
          >
            {t.navOrders}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0B1F3A] hover:bg-slate-50"
          >
            {t.navAdmin}
          </button>
        </div>
      )}
    </header>
  );
}
