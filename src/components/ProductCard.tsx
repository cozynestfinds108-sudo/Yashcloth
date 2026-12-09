import { Check, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_LABELS, COPY } from '../data/translations';
import type { Language, Product } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  lang: Language;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  lang,
  onSelectProduct,
  onQuickAdd,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const t = COPY[lang];
  const title = lang === 'en' ? product.name : product.nameHi;
  const desc = lang === 'en' ? product.description : product.descriptionHi;
  const catLabel = CATEGORY_LABELS[product.category][lang];
  const inStock = product.stock > 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!inStock) return;
    onQuickAdd(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className="card-3d-stage group bg-white border border-slate-200/90 rounded-xl overflow-hidden flex flex-col card-3d-tilt hover:shadow-md cursor-pointer"
      onClick={() => onSelectProduct(product)}
    >
      {/* 4:3 Image Stage */}
      <div className="relative aspect-[4/3] bg-[#F4F2EE] overflow-hidden border-b border-slate-100">
        <ProductVisual
          imageUrl={product.imageUrl}
          alt={title}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
            <span className="font-medium text-[#0B1F3A]">{catLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={inStock ? 'text-emerald-700' : 'text-rose-700'}>
              {inStock ? t.inStock : t.outOfStock}
            </span>
          </div>

          <h3 className="text-base font-semibold text-[#0B1F3A] leading-snug line-clamp-2 mb-1.5 group-hover:text-[#E65C00] transition-colors">
            {title}
          </h3>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">
            {desc}
          </p>

          <p className="text-xs text-slate-500 truncate">
            {product.sizes.slice(0, 4).join(', ')}
            {product.sizes.length > 4 ? ` +${product.sizes.length - 4}` : ''}
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            {product.colors.length} {lang === 'en' ? 'colours' : 'रंग'}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-num text-base font-bold text-[#0B1F3A]">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="font-mono-num text-xs text-slate-400 line-through">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              !inStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : justAdded
                ? 'bg-emerald-700 text-white'
                : 'bg-[#0B1F3A] text-white hover:bg-[#E65C00]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.addedToBag}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.addToBag}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
