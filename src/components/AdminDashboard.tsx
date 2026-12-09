import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  BarChart3,
  CheckCircle2,
  Database,
  Edit3,
  Lock,
  Package,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DEMO_PRODUCTS } from '../data/demoProducts';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  uploadProductImageToStorage,
} from '../lib/firebase';
import type {
  AdminRecord,
  Category,
  CustomerProfile,
  Order,
  OrderItem,
  OrderStatus,
  Product,
} from '../types/store';
import { ProductVisual } from './ProductVisual';

type AdminTab = 'overview' | 'products' | 'orders' | 'customers';

const CATEGORIES: Category[] = [
  'Women',
  'Men',
  'Kids',
  'Cotton Fabric',
  'Accessories',
  'Home Textile',
];

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const PRESET_STUDIO_IMAGES = [
  {
    label: 'Women Saffron Kurti',
    url: '/src/assets/images/product_women_saffron_kurti_1796787238597.jpg',
  },
  {
    label: 'Men Navy Kurta',
    url: '/src/assets/images/product_men_navy_kurta_1796787238085.jpg',
  },
  {
    label: 'Kids Festive Set',
    url: '/src/assets/images/product_kids_festive_set_1796787240951.jpg',
  },
  {
    label: 'Cotton Fabric Bolts',
    url: '/src/assets/images/product_cotton_fabric_bolts_1796787241352.jpg',
  },
  {
    label: 'Jaipur Bedsheet Set',
    url: '/src/assets/images/product_home_textile_bedsheet_1796787240335.jpg',
  },
];

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onBackToStore: () => void;
}

interface ProductFormState {
  id: string;
  name: string;
  nameHi: string;
  category: Category;
  price: string;
  originalPrice: string;
  stock: string;
  fabricType: string;
  sizesInput: string;
  colorsInput: string;
  description: string;
  descriptionHi: string;
  imageUrl: string;
  isActive: boolean;
  featured: boolean;
}

const EMPTY_FORM: ProductFormState = {
  id: '',
  name: '',
  nameHi: '',
  category: 'Women',
  price: '',
  originalPrice: '',
  stock: '20',
  fabricType: '100% Pure Cotton',
  sizesInput: 'S, M, L, XL',
  colorsInput: 'Saffron Orange, Deep Navy',
  description: '',
  descriptionHi: '',
  imageUrl: PRESET_STUDIO_IMAGES[0].url,
  isActive: true,
  featured: false,
};

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('svg:')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function AdminDashboard({
  user,
  authReady,
  onSignIn,
  onSignOut,
  onBackToStore,
}: AdminDashboardProps) {
  const [checkingRole, setCheckingRole] = useState(true);
  const [isAdminVerified, setIsAdminVerified] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);

  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  // Product Form Modal State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [formState, setFormState] = useState<ProductFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState('');

  // Orders State
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'All'>('All');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [orderItemsMap, setOrderItemsMap] = useState<Record<string, OrderItem[]>>({});

  // Customers & Admin Role Form
  const [customerSearch, setCustomerSearch] = useState('');
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminRoleFeedback, setAdminRoleFeedback] = useState<string | null>(null);

  // Verify admin role strictly via Firebase Auth + Firestore /admins/{uid}
  useEffect(() => {
    let cancelled = false;
    async function checkAdmin() {
      if (!authReady) return;
      if (!user || !user.emailVerified) {
        setIsAdminVerified(false);
        setCheckingRole(false);
        return;
      }

      setCheckingRole(true);
      try {
        if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) {
          if (!cancelled) {
            setIsAdminVerified(true);
            setCheckingRole(false);
          }
          return;
        }
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        if (!cancelled) {
          setIsAdminVerified(adminDoc.exists());
          setCheckingRole(false);
        }
      } catch {
        if (!cancelled) {
          setIsAdminVerified(false);
          setCheckingRole(false);
        }
      }
    }
    checkAdmin();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Subscribe to Firestore collections only after Admin role is verified
  useEffect(() => {
    if (!isAdminVerified) return;

    const unsubProducts = onSnapshot(
      query(collection(db, 'products'), orderBy('updatedAt', 'desc'), limit(100)),
      (snap) => {
        setProducts(snap.docs.map((d) => d.data() as Product));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'products')
    );

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50)),
      (snap) => {
        setOrders(snap.docs.map((d) => d.data() as Order));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const unsubCustomers = onSnapshot(
      query(collection(db, 'customers'), orderBy('updatedAt', 'desc'), limit(50)),
      (snap) => {
        setCustomers(snap.docs.map((d) => d.data() as CustomerProfile));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'customers')
    );

    const unsubAdmins = onSnapshot(
      query(collection(db, 'admins'), limit(25)),
      (snap) => {
        setAdmins(snap.docs.map((d) => d.data() as AdminRecord));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
    );

    return () => {
      unsubProducts();
      unsubOrders();
      unsubCustomers();
      unsubAdmins();
    };
  }, [isAdminVerified]);

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);
    const pendingCount = orders.filter((o) => o.status === 'Pending').length;
    const lowStockCount = products.filter((p) => p.stock <= 10).length;

    const categoryTotals: Record<string, number> = {};
    CATEGORIES.forEach((c) => {
      categoryTotals[c] = products.filter((p) => p.category === c).length;
    });

    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingCount,
      activeProducts: products.filter((p) => p.isActive).length,
      lowStockCount,
      categoryTotals,
    };
  }, [orders, products]);

  const handleSeedDemoCatalog = async () => {
    if (!user) return;
    setSeeding(true);
    setSeedMessage(null);
    try {
      const batch = writeBatch(db);
      DEMO_PRODUCTS.forEach((prod) => {
        const ref = doc(db, 'products', prod.id);
        batch.set(ref, {
          ...prod,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      batch.set(doc(db, 'storeMeta', 'catalogStatus'), {
        seeded: true,
        seededBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setSeedMessage(
        `Seeded ${DEMO_PRODUCTS.length} realistic products into Firestore catalog.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    } finally {
      setSeeding(false);
    }
  };

  const openNewProductForm = () => {
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setFormError(null);
    setUploadNotice(null);
    setShowProductForm(true);
  };

  const openEditProductForm = (product: Product) => {
    setEditingId(product.id);
    setFormState({
      id: product.id,
      name: product.name,
      nameHi: product.nameHi,
      category: product.category,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      stock: String(product.stock),
      fabricType: product.fabricType || '',
      sizesInput: product.sizes.join(', '),
      colorsInput: product.colors.join(', '),
      description: product.description,
      descriptionHi: product.descriptionHi,
      imageUrl: product.imageUrl,
      isActive: product.isActive,
      featured: product.featured,
    });
    setFormError(null);
    setUploadNotice(null);
    setShowProductForm(true);
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image must be under 5 MB.');
      return;
    }

    const targetId =
      editingId ||
      (formState.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 48) ||
        `prod_${Date.now()}`);

    setUploadingImage(true);
    setFormError(null);
    setUploadNotice(null);
    try {
      const downloadUrl = await uploadProductImageToStorage(file, targetId);
      setFormState((prev) => ({ ...prev, imageUrl: downloadUrl }));
      setUploadNotice('Image uploaded to Firebase Storage successfully.');
    } catch (err) {
      setFormError(
        err instanceof Error
          ? `Storage upload failed (${err.message}). Verify Firebase Storage is enabled in Firebase Console or paste an HTTPS/studio image path.`
          : 'Image upload failed.'
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const name = formState.name.trim();
    const nameHi = formState.nameHi.trim() || name;
    const price = Number(formState.price);
    const originalPrice = formState.originalPrice ? Number(formState.originalPrice) : undefined;
    const stock = Number(formState.stock);
    const sizes = formState.sizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);
    const colors = formState.colorsInput
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .slice(0, 12);
    const description = formState.description.trim();
    const descriptionHi = formState.descriptionHi.trim() || description;

    if (name.length < 2 || name.length > 120) {
      setFormError('Product name must be 2–120 characters.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0 || price > 500000) {
      setFormError('Price must be between ₹1 and ₹5,00,000.');
      return;
    }
    if (originalPrice !== undefined && (!Number.isFinite(originalPrice) || originalPrice < price)) {
      setFormError('MRP / Original price must be greater than or equal to selling price.');
      return;
    }
    if (!Number.isFinite(stock) || stock < 0 || stock > 100000) {
      setFormError('Stock must be 0 or higher.');
      return;
    }
    if (sizes.length === 0 || colors.length === 0) {
      setFormError('Provide at least one size and one colour.');
      return;
    }
    if (description.length < 5) {
      setFormError('Description must be at least 5 characters.');
      return;
    }
    if (!isSafeImageUrl(formState.imageUrl)) {
      setFormError('Provide a valid HTTPS image URL, studio preset, or upload an image.');
      return;
    }

    const generatedId =
      editingId ||
      `${name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40)}-${Date.now().toString(36)}`;

    setSavingProduct(true);
    try {
      const payload: Record<string, unknown> = {
        id: generatedId,
        name: name.slice(0, 120),
        nameHi: nameHi.slice(0, 140),
        category: formState.category,
        price,
        description: description.slice(0, 1000),
        descriptionHi: descriptionHi.slice(0, 1200),
        sizes,
        colors,
        stock,
        imageUrl: formState.imageUrl.trim().slice(0, 600),
        fabricType: formState.fabricType.trim().slice(0, 80),
        isActive: formState.isActive,
        featured: formState.featured,
        updatedAt: serverTimestamp(),
      };
      if (originalPrice !== undefined) {
        payload.originalPrice = originalPrice;
      }

      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), payload);
      } else {
        await setDoc(doc(db, 'products', generatedId), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      setShowProductForm(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${generatedId}`);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      setConfirmDeleteId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleToggleOrderItems = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    if (!orderItemsMap[orderId]) {
      try {
        const snap = await getDocs(collection(db, 'orders', orderId, 'items'));
        setOrderItemsMap((prev) => ({
          ...prev,
          [orderId]: snap.docs.map((d) => d.data() as OrderItem),
        }));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `orders/${orderId}/items`);
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleAddAdminRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminRoleFeedback(null);
    const cleanUid = newAdminUid.trim();
    const cleanEmail = newAdminEmail.trim();
    if (!/^[a-zA-Z0-9_-]{2,128}$/.test(cleanUid)) {
      setAdminRoleFeedback('Enter a valid Firebase User UID.');
      return;
    }
    if (!cleanEmail.includes('@')) {
      setAdminRoleFeedback('Enter a valid email address.');
      return;
    }
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        email: cleanEmail.slice(0, 150),
        grantedBy: user?.uid || 'admin',
        createdAt: serverTimestamp(),
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setAdminRoleFeedback('Admin role granted successfully.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `admins/${cleanUid}`);
    }
  };

  // --- Auth Gate Views ---
  if (!authReady || checkingRole) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-slate-600">Verifying administrator session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#0B1F3A] text-[#FF8A3D] flex items-center justify-center">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#E65C00] mb-1">
              Yash Cloth House · Role-Based Portal
            </p>
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A] mb-2">
              Admin Authentication Required
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Administrator access is verified server-side through Firebase Authentication and
              Firestore role rules. No passwords are stored in client code.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onSignIn}
              className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#142D4C] rounded-lg transition-colors"
            >
              Sign in with Google
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdminVerified) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-full bg-rose-50 text-rose-700 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A] mb-2">
              Admin Role Required
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Signed in as <strong className="text-[#0B1F3A]">{user.email}</strong> (UID:{' '}
              <span className="font-mono-num text-xs">{user.uid}</span>). This account does not
              have administrator privileges.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onSignOut}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#142D4C] rounded-lg"
            >
              Sign Out &amp; Switch Account
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Back to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter((p) =>
    `${p.name} ${p.nameHi} ${p.category}`.toLowerCase().includes(productSearch.toLowerCase())
  );

  const filteredOrders =
    orderStatusFilter === 'All'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  const filteredCustomers = customers.filter((c) =>
    `${c.name} ${c.phone} ${c.pincode} ${c.email || ''}`
      .toLowerCase()
      .includes(customerSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 min-h-[75vh]">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold mb-1">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Verified Admin · {user.email}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
            Yash Cloth House — Store Operations
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openNewProductForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#E65C00] hover:bg-[#CC5200] rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
          <button
            type="button"
            onClick={onBackToStore}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            View Storefront
          </button>
        </div>
      </div>

      {/* Admin Tab Switcher */}
      <div className="mb-8 overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              { id: 'overview', label: 'Sales & Overview', icon: BarChart3 },
              { id: 'products', label: `Products (${products.length})`, icon: ShoppingBag },
              { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
              { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0B1F3A] text-white shadow-sm'
                    : 'text-slate-700 hover:text-[#0B1F3A]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW & SALES DASHBOARD */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500 mb-1">Total Revenue</p>
              <p className="font-mono-num text-2xl font-bold text-[#0B1F3A]">
                ₹{stats.totalRevenue.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-slate-500 mt-1">Excluding cancelled orders</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500 mb-1">Total Orders</p>
              <p className="font-mono-num text-2xl font-bold text-[#0B1F3A]">
                {stats.totalOrders}
              </p>
              <p className="text-xs text-[#E65C00] font-medium mt-1">
                {stats.pendingCount} pending confirmation
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500 mb-1">Active Cloud SKUs</p>
              <p className="font-mono-num text-2xl font-bold text-[#0B1F3A]">
                {stats.activeProducts}
              </p>
              <p className="text-xs text-slate-500 mt-1">Synced in Firestore</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500 mb-1">Low Stock Alerts</p>
              <p className="font-mono-num text-2xl font-bold text-[#0B1F3A]">
                {stats.lowStockCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">Items with ≤ 10 units</p>
            </div>
          </div>

          {/* Seed Cloud Catalog Action */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1F3A]">
                <Database className="w-4 h-4 text-[#E65C00]" aria-hidden="true" />
                <span>Initialize / Reset Cloud Catalog</span>
              </div>
              <p className="text-xs text-slate-600 max-w-2xl">
                Populate Firestore with the 13 curated Yash Cloth House products across all 6
                departments so you can manage inventory, prices, and images directly in the cloud.
              </p>
              {seedMessage && (
                <p className="text-xs font-medium text-emerald-700 pt-1">{seedMessage}</p>
              )}
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDemoCatalog}
              className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#142D4C] disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0"
            >
              {seeding ? 'Syncing Catalog...' : 'Seed 13 Demo Products'}
            </button>
          </div>

          {/* Category Distribution */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A] mb-5">
              Inventory Breakdown by Category
            </h2>
            <div className="space-y-3.5">
              {CATEGORIES.map((cat) => {
                const count = stats.categoryTotals[cat] || 0;
                const maxCount = Math.max(1, ...Object.values(stats.categoryTotals));
                const pct = Math.round((count / maxCount) * 100);
                return (
                  <div key={cat} className="grid grid-cols-12 items-center gap-3 text-xs sm:text-sm">
                    <span className="col-span-4 sm:col-span-3 font-medium text-[#0B1F3A] truncate">
                      {cat}
                    </span>
                    <div className="col-span-6 sm:col-span-7 h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#E65C00] rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="col-span-2 text-right font-mono-num font-semibold text-slate-700">
                      {count} SKUs
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS MANAGER */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search cloud products..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
              />
            </div>

            {products.length === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedDemoCatalog}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg"
              >
                {seeding ? 'Seeding...' : 'Load 13 Demo Products into Firestore'}
              </button>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Sizes / Colours</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                        No Firestore products found yet. Click “Add Product” or seed the demo
                        catalog.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-10 rounded-md overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                              <ProductVisual imageUrl={product.imageUrl} alt={product.name} />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#0B1F3A] truncate max-w-[220px]">
                                {product.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate max-w-[220px]">
                                {product.isActive ? 'Visible' : 'Hidden'}
                                {product.featured ? ' · Featured' : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                          {product.category}
                        </td>
                        <td className="py-3.5 px-4 font-mono-num font-semibold text-[#0B1F3A] whitespace-nowrap">
                          ₹{product.price.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 font-mono-num whitespace-nowrap">
                          <span
                            className={
                              product.stock <= 10 ? 'text-rose-700 font-semibold' : 'text-slate-700'
                            }
                          >
                            {product.stock}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600 max-w-[200px] truncate">
                          {product.sizes.join(', ')} · {product.colors.join(', ')}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProductForm(product)}
                              className="p-1.5 text-slate-600 hover:text-[#0B1F3A] rounded border border-slate-200"
                              aria-label={`Edit ${product.name}`}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            {confirmDeleteId === product.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product.id)}
                                className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-700 rounded"
                              >
                                Confirm Delete
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                className="p-1.5 text-slate-500 hover:text-rose-700 rounded border border-slate-200"
                                aria-label={`Delete ${product.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOMER ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', ...ORDER_STATUSES] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setOrderStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border ${
                  orderStatusFilter === status
                    ? 'bg-[#0B1F3A] border-[#0B1F3A] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#0B1F3A]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              No orders found for the selected filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-num font-bold text-[#0B1F3A]">
                          {order.orderNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{order.customerName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{order.phone}</span>
                        <span aria-hidden="true">·</span>
                        <span>{order.paymentMethod}</span>
                      </div>
                      <p className="text-sm font-medium text-[#0B1F3A]">{order.itemsSummary}</p>
                      <p className="text-xs text-slate-500">
                        {order.address}, Pincode {order.pincode}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <span className="font-mono-num text-base font-bold text-[#0B1F3A]">
                        ₹{order.totalAmount.toLocaleString('en-IN')}
                      </span>

                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Update status for ${order.orderNumber}`}
                        className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white text-[#0B1F3A]"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleToggleOrderItems(order.id)}
                        className="px-3 py-1.5 text-xs font-medium text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        {expandedOrderId === order.id ? 'Hide Items' : 'Line Items'}
                      </button>
                    </div>
                  </div>

                  {expandedOrderId === order.id && (
                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-xs font-semibold text-slate-500 mb-2">
                        Verified Order Line Items
                      </p>
                      {(orderItemsMap[order.id] || []).length === 0 ? (
                        <p className="text-xs text-slate-500">Loading items...</p>
                      ) : (
                        <div className="space-y-1.5">
                          {(orderItemsMap[order.id] || []).map((itm) => (
                            <div
                              key={itm.id}
                              className="flex items-center justify-between text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded"
                            >
                              <span>
                                {itm.productName} ({itm.size}, {itm.color}) × {itm.quantity}
                              </span>
                              <span className="font-mono-num font-semibold">
                                ₹{itm.lineTotal.toLocaleString('en-IN')}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CUSTOMERS & RBAC ROLES */}
      {activeTab === 'customers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="relative max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search customers by name, phone, or pincode..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Phone</th>
                      <th className="py-3 px-4">Address</th>
                      <th className="py-3 px-4">Orders</th>
                      <th className="py-3 px-4 text-right">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                          No customer profiles recorded yet. Profiles are created automatically when
                          signed-in shoppers place orders.
                        </td>
                      </tr>
                    ) : (
                      filteredCustomers.map((cust) => (
                        <tr key={cust.uid} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#0B1F3A]">{cust.name}</p>
                            <p className="text-xs text-slate-500">{cust.email || cust.uid}</p>
                          </td>
                          <td className="py-3 px-4 font-mono-num text-xs text-slate-700">
                            {cust.phone}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600 max-w-[220px] truncate">
                            {cust.address}, {cust.pincode}
                          </td>
                          <td className="py-3 px-4 font-mono-num text-xs font-semibold text-[#0B1F3A]">
                            {cust.totalOrders}
                          </td>
                          <td className="py-3 px-4 font-mono-num text-xs font-bold text-[#0B1F3A] text-right">
                            ₹{Number(cust.totalSpent || 0).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Role-Based Admin Management */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                Admin Role Access
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Grant administrator privileges to verified team members via Firebase User UID.
              </p>
            </div>

            <form onSubmit={handleAddAdminRole} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Firebase User UID
                </label>
                <input
                  type="text"
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  placeholder="User UID"
                  className="w-full px-3 py-2 text-xs font-mono-num border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Verified Google Email
                </label>
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="staff@example.com"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              {adminRoleFeedback && (
                <p className="text-xs font-medium text-[#E65C00]">{adminRoleFeedback}</p>
              )}
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#142D4C] rounded-lg"
              >
                Grant Admin Role
              </button>
            </form>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <p className="text-xs font-semibold text-slate-500">Active Admins</p>
              <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <p className="font-medium text-[#0B1F3A]">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
                <p className="text-slate-500">Primary Owner</p>
              </div>
              {admins.map((adm) => (
                <div
                  key={adm.uid}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#0B1F3A] truncate">{adm.email}</p>
                    <p className="font-mono-num text-[11px] text-slate-500 truncate">{adm.uid}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {showProductForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/50 backdrop-blur-[2px]">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                aria-label="Close product form"
                className="p-1.5 text-slate-500 hover:text-[#0B1F3A] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-5">
              {formError && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Product Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Product Name (Hindi)
                  </label>
                  <input
                    type="text"
                    value={formState.nameHi}
                    onChange={(e) => setFormState((s) => ({ ...s, nameHi: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, category: e.target.value as Category }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formState.price}
                    onChange={(e) => setFormState((s) => ({ ...s, price: e.target.value }))}
                    className="w-full px-3 py-2 text-sm font-mono-num border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    MRP (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formState.originalPrice}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, originalPrice: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Stock *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formState.stock}
                    onChange={(e) => setFormState((s) => ({ ...s, stock: e.target.value }))}
                    className="w-full px-3 py-2 text-sm font-mono-num border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Sizes (comma-separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.sizesInput}
                    onChange={(e) => setFormState((s) => ({ ...s, sizesInput: e.target.value }))}
                    placeholder="S, M, L, XL"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Colours (comma-separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.colorsInput}
                    onChange={(e) => setFormState((s) => ({ ...s, colorsInput: e.target.value }))}
                    placeholder="Saffron Orange, Deep Navy, Ivory"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Fabric &amp; Craft Type
                </label>
                <input
                  type="text"
                  value={formState.fabricType}
                  onChange={(e) => setFormState((s) => ({ ...s, fabricType: e.target.value }))}
                  placeholder="100% Handloom Slub Cotton"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              {/* Image Upload & URL */}
              <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#0B1F3A]">
                    Product Image (Firebase Storage Upload or URL)
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#142D4C] rounded-md cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImage}
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {uploadNotice && <p className="text-xs text-emerald-700">{uploadNotice}</p>}

                <input
                  type="text"
                  value={formState.imageUrl}
                  onChange={(e) => setFormState((s) => ({ ...s, imageUrl: e.target.value }))}
                  placeholder="https://... or /src/assets/images/..."
                  className="w-full px-3 py-2 text-xs font-mono-num bg-white border border-slate-200 rounded-lg"
                />

                <div className="flex flex-wrap gap-1.5">
                  {PRESET_STUDIO_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setFormState((s) => ({ ...s, imageUrl: preset.url }))}
                      className="px-2.5 py-1 text-[11px] font-medium bg-white border border-slate-200 rounded hover:border-[#0B1F3A]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Description (English) *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formState.description}
                    onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Description (Hindi)
                  </label>
                  <textarea
                    rows={3}
                    value={formState.descriptionHi}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, descriptionHi: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0B1F3A]">
                  <input
                    type="checkbox"
                    checked={formState.isActive}
                    onChange={(e) => setFormState((s) => ({ ...s, isActive: e.target.checked }))}
                    className="rounded border-slate-300"
                  />
                  <span>Visible on Storefront</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0B1F3A]">
                  <input
                    type="checkbox"
                    checked={formState.featured}
                    onChange={(e) => setFormState((s) => ({ ...s, featured: e.target.checked }))}
                    className="rounded border-slate-300"
                  />
                  <span>Featured Product</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#E65C00] hover:bg-[#CC5200] disabled:opacity-60 rounded-lg"
                >
                  {savingProduct ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
