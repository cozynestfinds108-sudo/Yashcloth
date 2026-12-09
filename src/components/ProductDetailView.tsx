import { ArrowLeft, Check, MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_LABELS, COPY, STORE_INFO } from '../data/translations';
import type { Language, Product } from '../types/store';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  lang: Language;
  onBack: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  onSelectProduct: (product: Product) => void;
}

const COLOR_HEX_MAP: Record<string, string> = {
  'Saffron Orange': '#E65C00',
  Saffron: '#E65C00',
  'Marigold Saffron': '#F59E0B',
  'Saffron Yellow': '#F59E0B',
  'Saffron Border': '#E65C00',
  'Terracotta Saffron': '#C2410C',
  'Deep Navy': '#0B1F3A',
  'Navy Blue': '#0B1F3A',
  'Midnight Navy': '#0F172A',
  'Deep Navy Border': '#0B1F3A',
  'Sky Navy': '#1E3A8A',
  'Navy Indigo': '#1E3A8A',
  'Navy & Saffron Floral': '#0B1F3A',
  'Navy & Saffron': '#0B1F3A',
  'Indigo White': '#312E81',
  'Charcoal Indigo': '#1E293B',
  'Ivory Cream': '#F8F5EE',
  Ivory: '#F8F5EE',
  'Ivory White': '#FFFFFF',
  'Natural Ivory': '#F5F0E6',
  'Ivory Gold': '#FDE68A',
  'Cream Gold': '#FEF3C7',
  'Classic White & Navy': '#FFFFFF',
  'Ivory & Saffron': '#FAF5EB',
  'Turmeric Gold': '#D97706',
  'Forest Green': '#166534',
  Sandstone: '#D6C7B2',
  Maroon: '#7F1D1D',
};

export function ProductDetailView({
  product,
  relatedProducts,
  lang,
  onBack,
  onAddToCart,
  onSelectProduct,
}: ProductDetailViewProps) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'Standard');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0] || 'Standard');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const t = COPY[lang];
  const title = lang === 'en' ? product.name : product.nameHi;
  const description = lang === 'en' ? product.description : product.descriptionHi;
  const categoryLabel = CATEGORY_LABELS[product.category][lang];
  const inStock = product.stock > 0;

  const handleAdd = () => {
    if (!inStock) return;
    onAddToCart(product, selectedSize, selectedColor, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const whatsappInquiryUrl = `https://wa.me/${STORE_INFO.whatsappPrimary}?text=${encodeURIComponent(
    `Namaste Yash Cloth House! I would like to inquire about: ${product.name} (Size: ${selectedSize}, Colour: ${selectedColor}, Price: ₹${product.price}).`
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 pb-24 lg:pb-16">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t.backToCatalog}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-[#F4F2EE]">
            <ProductVisual imageUrl={product.imageUrl} alt={title} />
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <span className="font-semibold text-[#E65C00]">{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className={inStock ? 'text-emerald-700 font-medium' : 'text-rose-700 font-medium'}>
                {inStock
                  ? `${t.inStock} (${product.stock} ${lang === 'en' ? 'units' : 'उपलब्ध'})`
                  : t.outOfStock}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] leading-tight mb-3">
              {title}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="font-mono-num text-2xl font-bold text-[#0B1F3A]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="font-mono-num text-sm text-slate-400 line-through">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-100 pt-5">
            {description}
          </p>

          {product.fabricType && (
            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-3 flex items-center justify-between gap-4">
              <span className="font-medium text-slate-500">{t.fabricLabel}</span>
              <span className="font-semibold text-[#0B1F3A]">{product.fabricType}</span>
            </div>
          )}

          {/* Size Selection */}
          <div>
            <p className="text-xs font-semibold text-[#0B1F3A] mb-2.5">{t.selectSize}</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0B1F3A] border-[#0B1F3A] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-[#0B1F3A]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Colour Selection (Always paired with explicit label) */}
          <div>
            <p className="text-xs font-semibold text-[#0B1F3A] mb-2.5">
              {t.selectColor}: <span className="font-normal text-slate-600">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((color) => {
                const active = selectedColor === color;
                const hex = COLOR_HEX_MAP[color] || '#94A3B8';
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                      active
                        ? 'border-[#E65C00] bg-[#E65C00]/5 text-[#0B1F3A]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                      style={{ backgroundColor: hex }}
                      aria-hidden="true"
                    />
                    <span>{color}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Primary Actions */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-[#0B1F3A]">{t.quantity}</span>
              <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-slate-600 hover:text-[#0B1F3A]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono-num text-sm font-semibold px-4 text-[#0B1F3A]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-slate-600 hover:text-[#0B1F3A]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={!inStock}
                onClick={handleAdd}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg transition-colors ${
                  !inStock
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : addedFeedback
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#E65C00] hover:bg-[#CC5200] text-white'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{t.addedToBag}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>{t.addToBag}</span>
                  </>
                )}
              </button>

              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>{t.whatsappInquiry}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-16 pt-12 border-t border-slate-200">
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A] mb-6">
            {t.relatedItems}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.slice(0, 3).map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                lang={lang}
                onSelectProduct={onSelectProduct}
                onQuickAdd={(p) => onAddToCart(p, p.sizes[0] || 'Standard', p.colors[0] || 'Standard', 1)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Buy Bar */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-slate-200 px-4 py-2.5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 truncate max-w-[160px]">{title}</p>
          <p className="font-mono-num text-base font-bold text-[#0B1F3A]">
            ₹{(product.price * quantity).toLocaleString('en-IN')}
          </p>
        </div>
        <button
          type="button"
          disabled={!inStock}
          onClick={handleAdd}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#E65C00] hover:bg-[#CC5200] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          {addedFeedback ? t.addedToBag : t.addToBag}
        </button>
      </div>
    </div>
  );
}
