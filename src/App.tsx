/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer, type LocalOrderReceipt } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CustomerOrdersView } from './components/CustomerOrdersView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { type ActivePage, Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { ProductDetailView } from './components/ProductDetailView';
import { DEMO_PRODUCTS } from './data/demoProducts';
import {
  auth,
  db,
  signInWithGooglePopup,
  signOutUser,
  testFirestoreConnection,
} from './lib/firebase';
import type {
  CartItem,
  Category,
  Language,
  PriceTier,
  Product,
  SortOption,
} from './types/store';

const CART_STORAGE_KEY = 'yash_cloth_house_cart_v1';
const RECEIPTS_STORAGE_KEY = 'yash_cloth_house_orders_v1';
const LANG_STORAGE_KEY = 'yash_cloth_house_lang_v1';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function StorefrontApp() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = readStoredJson<string>(LANG_STORAGE_KEY, 'en');
    return saved === 'hi' ? 'hi' : 'en';
  });

  const [activePage, setActivePage] = useState<ActivePage>('storefront');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Catalog state
  const [cloudProducts, setCloudProducts] = useState<Product[] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [selectedPriceTier, setSelectedPriceTier] = useState<PriceTier>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Persistent Cart & Receipts
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStoredJson<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [localReceipts, setLocalReceipts] = useState<LocalOrderReceipt[]>(() =>
    readStoredJson<LocalOrderReceipt[]>(RECEIPTS_STORAGE_KEY, [])
  );

  // Startup connection validation & Auth listener
  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Subscribe to public active catalog items from Firestore
  useEffect(() => {
    const q = query(
      collection(db, 'products'),
      where('isActive', '==', true),
      limit(100)
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          setCloudProducts(snapshot.docs.map((d) => d.data() as Product));
        } else {
          setCloudProducts([]);
        }
      },
      () => {
        // Fallback smoothly to local curated catalog if cloud catalog is unseeded or offline
        setCloudProducts([]);
      }
    );
    return unsub;
  }, []);

  // Persist cart, receipts & language
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(localReceipts));
    } catch {
      // Ignore storage quota errors
    }
  }, [localReceipts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, JSON.stringify(lang));
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  // Active product catalog: uses live Firestore catalog when populated, or realistic demo catalog initially
  const catalogProducts = useMemo(() => {
    if (cloudProducts && cloudProducts.length > 0) {
      return cloudProducts;
    }
    return DEMO_PRODUCTS;
  }, [cloudProducts]);

  // Filtered & sorted catalog
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = catalogProducts.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }

      if (selectedPriceTier === 'under-199' && product.price >= 200) return false;
      if (selectedPriceTier === 'under-350' && product.price >= 351) return false;
      if (selectedPriceTier === 'under-550' && product.price >= 551) return false;
      if (
        selectedPriceTier === '750-2500' &&
        (product.price < 750 || product.price > 2500)
      ) {
        return false;
      }

      if (q) {
        const haystack =
          `${product.name} ${product.nameHi} ${product.description} ${product.descriptionHi} ${product.category} ${product.fabricType || ''} ${product.colors.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'featured') {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [catalogProducts, searchQuery, selectedCategory, selectedPriceTier, sortBy]);

  const handleNavigate = (page: ActivePage, scrollTarget?: string) => {
    setActivePage(page);
    if (page !== 'product') {
      setSelectedProduct(null);
    }
    if (scrollTarget) {
      window.setTimeout(() => {
        if (scrollTarget === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(scrollTarget)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToCart = (
    product: Product,
    size: string,
    color: string,
    quantity: number
  ) => {
    const key = `${product.id}__${size}__${color}`;
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.key === key);
      if (existingIndex >= 0) {
        const updated = [...prev];
        const nextQty = Math.min(
          Math.max(1, product.stock),
          updated[existingIndex].quantity + quantity
        );
        updated[existingIndex] = { ...updated[existingIndex], quantity: nextQty };
        return updated;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          nameHi: product.nameHi,
          price: product.price,
          imageUrl: product.imageUrl,
          size,
          color,
          quantity: Math.min(Math.max(1, product.stock), quantity),
          maxStock: product.stock,
        },
      ];
    });
  };

  const handleUpdateCartQty = (key: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: qty } : item))
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setActivePage('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async () => {
    try {
      await signInWithGooglePopup();
    } catch {
      // Popup closed by user
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch {
      // Ignore
    }
  };

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFD] text-[#0B1F3A]">
      <Header
        lang={lang}
        activePage={activePage}
        cartCount={totalBagCount}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activePage === 'storefront' && (
          <>
            <HeroBanner
              lang={lang}
              user={user}
              onToggleLang={setLang}
              onShopNow={() => handleNavigate('storefront', 'catalog')}
              onBudgetFilter={() => {
                setSelectedPriceTier('under-550');
                setSelectedCategory('All');
                handleNavigate('storefront', 'catalog');
              }}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
            />
            <CatalogSection
              lang={lang}
              products={filteredProducts}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              selectedPriceTier={selectedPriceTier}
              sortBy={sortBy}
              onSearchChange={setSearchQuery}
              onCategoryChange={setSelectedCategory}
              onPriceTierChange={setSelectedPriceTier}
              onSortChange={setSortBy}
              onResetFilters={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedPriceTier('all');
                setSortBy('featured');
              }}
              onSelectProduct={handleSelectProduct}
              onQuickAdd={(p) =>
                handleAddToCart(p, p.sizes[0] || 'Standard', p.colors[0] || 'Standard', 1)
              }
            />
          </>
        )}

        {activePage === 'product' && selectedProduct && (
          <ProductDetailView
            key={selectedProduct.id}
            product={selectedProduct}
            relatedProducts={catalogProducts.filter(
              (p) => p.category === selectedProduct.category && p.id !== selectedProduct.id
            )}
            lang={lang}
            onBack={() => handleNavigate('storefront', 'catalog')}
            onAddToCart={handleAddToCart}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activePage === 'orders' && (
          <CustomerOrdersView
            lang={lang}
            user={user}
            authReady={authReady}
            localReceipts={localReceipts}
            onSignIn={handleSignIn}
            onBackToShop={() => handleNavigate('storefront', 'catalog')}
          />
        )}

        {activePage === 'admin' && (
          <AdminDashboard
            user={user}
            authReady={authReady}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onBackToStore={() => handleNavigate('storefront', 'top')}
          />
        )}
      </main>

      <Footer
        lang={lang}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setSelectedPriceTier('all');
          handleNavigate('storefront', 'catalog');
        }}
        onOpenAdmin={() => handleNavigate('admin')}
      />

      <CartDrawer
        isOpen={cartOpen}
        lang={lang}
        user={user}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onSignIn={handleSignIn}
        onOrderRecordedLocal={(receipt) =>
          setLocalReceipts((prev) => [receipt, ...prev].slice(0, 15))
        }
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
