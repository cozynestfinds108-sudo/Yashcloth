import { ArrowUpDown, Search, X } from 'lucide-react';
import { CATEGORY_LABELS, COPY, PRICE_TIER_LABELS } from '../data/translations';
import type {
  Category,
  Language,
  PriceTier,
  Product,
  SortOption,
} from '../types/store';
import { ProductCard } from './ProductCard';

const CATEGORIES: Array<Category | 'All'> = [
  'All',
  'Women',
  'Men',
  'Kids',
  'Cotton Fabric',
  'Accessories',
  'Home Textile',
];

const PRICE_TIERS: PriceTier[] = [
  'all',
  'under-199',
  'under-350',
  'under-550',
  '750-2500',
];

interface CatalogSectionProps {
  lang: Language;
  products: Product[];
  searchQuery: string;
  selectedCategory: Category | 'All';
  selectedPriceTier: PriceTier;
  sortBy: SortOption;
  onSearchChange: (q: string) => void;
  onCategoryChange: (c: Category | 'All') => void;
  onPriceTierChange: (p: PriceTier) => void;
  onSortChange: (s: SortOption) => void;
  onResetFilters: () => void;
  onSelectProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
}

export function CatalogSection({
  lang,
  products,
  searchQuery,
  selectedCategory,
  selectedPriceTier,
  sortBy,
  onSearchChange,
  onCategoryChange,
  onPriceTierChange,
  onSortChange,
  onResetFilters,
  onSelectProduct,
  onQuickAdd,
}: CatalogSectionProps) {
  const t = COPY[lang];

  return (
    <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Search & Sort Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-xl">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#0B1F3A] focus:ring-2 focus:ring-[#E65C00]/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <label
            htmlFor="catalog-sort"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap"
          >
            <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.sortLabel}</span>
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-[#0B1F3A] font-medium focus:outline-none focus:border-[#0B1F3A]"
          >
            <option value="featured">{t.sortFeatured}</option>
            <option value="price-asc">{t.sortPriceAsc}</option>
            <option value="price-desc">{t.sortPriceDesc}</option>
            <option value="newest">{t.sortNewest}</option>
          </select>
        </div>
      </div>

      {/* Category Segmented Controls */}
      <div className="mb-4 overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0B1F3A] text-white shadow-sm'
                    : 'text-slate-700 hover:text-[#0B1F3A] hover:bg-white/60'
                }`}
              >
                {CATEGORY_LABELS[category][lang]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Collections Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1 whitespace-nowrap">
            {t.priceRangeTitle}:
          </span>
          {PRICE_TIERS.map((tier) => {
            const active = selectedPriceTier === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => onPriceTierChange(tier)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#E65C00] border-[#E65C00] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#0B1F3A]'
                }`}
              >
                {PRICE_TIER_LABELS[tier][lang]}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 font-mono-num whitespace-nowrap">
          {t.showingProducts} <strong className="text-[#0B1F3A]">{products.length}</strong>
        </p>
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h3 className="text-lg font-semibold text-[#0B1F3A] mb-2">{t.noProductsTitle}</h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">{t.noProductsBody}</p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#142D4C] rounded-lg transition-colors"
          >
            {t.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
              onSelectProduct={onSelectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      )}

      {/* Honest Craftsmanship Section (3rd section before Footer) */}
      <div className="mt-16 pt-12 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-[#E65C00] mb-2">
            {lang === 'en' ? 'Kashipur Heritage · Pure Cotton Promise' : 'काशीपुर की विरासत · शुद्ध कॉटन का वादा'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] mb-3">
            {t.craftTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            {t.craftBody}
          </p>
        </div>
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="font-mono-num text-2xl font-bold text-[#0B1F3A] mb-1">₹149+</p>
            <p className="text-xs text-slate-600">
              {lang === 'en' ? 'Everyday Cotton Essentials' : 'दैनिक शुद्ध सूती वस्त्र'}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="font-mono-num text-2xl font-bold text-[#E65C00] mb-1">6</p>
            <p className="text-xs text-slate-600">
              {lang === 'en' ? 'Curated Apparel & Textile Departments' : 'परिधान और टेक्सटाइल श्रेणियां'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
