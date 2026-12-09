import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { COPY, STORE_INFO } from '../data/translations';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { CartItem, Language, PaymentMethod } from '../types/store';
import { ProductVisual } from './ProductVisual';

export interface LocalOrderReceipt {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  itemsSummary: string;
  whatsappText: string;
  createdAtIso: string;
  syncedToCloud: boolean;
}

interface CartDrawerProps {
  isOpen: boolean;
  lang: Language;
  user: User | null;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, qty: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onSignIn: () => void;
  onOrderRecordedLocal: (receipt: LocalOrderReceipt) => void;
}

const PHONE_REGEX = /^[6-9][0-9]{9}$/;
const PINCODE_REGEX = /^[1-9][0-9]{5}$/;

export function CartDrawer({
  isOpen,
  lang,
  user,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onSignIn,
  onOrderRecordedLocal,
}: CartDrawerProps) {
  const t = COPY[lang];
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('WhatsApp COD');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [completedReceipt, setCompletedReceipt] = useState<LocalOrderReceipt | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
  }, [user, customerName]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    const cleanName = customerName.trim();
    const cleanPhone = phone.replace(/\D/g, '');
    const cleanAddr = address.trim();
    const cleanPin = pincode.replace(/\D/g, '');

    if (cleanName.length < 2 || cleanName.length > 100) {
      errs.customerName =
        lang === 'en' ? 'Enter a valid full name (2–100 chars).' : 'कृपया सही पूरा नाम दर्ज करें।';
    }
    if (!PHONE_REGEX.test(cleanPhone)) {
      errs.phone =
        lang === 'en'
          ? 'Enter a valid 10-digit Indian mobile number.'
          : 'कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।';
    }
    if (cleanAddr.length < 5 || cleanAddr.length > 300) {
      errs.address =
        lang === 'en'
          ? 'Enter complete house/street address (min 5 chars).'
          : 'कृपया पूरा पता दर्ज करें (कम से कम 5 अक्षर)।';
    }
    if (!PINCODE_REGEX.test(cleanPin)) {
      errs.pincode =
        lang === 'en' ? 'Enter a valid 6-digit Indian pincode.' : 'कृपया 6 अंकों का सही पिनकोड दर्ज करें।';
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (items.length === 0 || !validate()) return;

    setSubmitting(true);
    const cleanName = customerName.trim().slice(0, 100);
    const cleanPhone = phone.replace(/\D/g, '').slice(0, 10);
    const cleanAddr = address.trim().slice(0, 300);
    const cleanPin = pincode.replace(/\D/g, '').slice(0, 6);

    const orderNum = `YCH-${Date.now().toString().slice(-6)}`;
    const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const itemLines = items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.size}, ${item.color}) x ${item.quantity} = ₹${(
          item.price * item.quantity
        ).toLocaleString('en-IN')}`
    );
    const itemsSummary = items
      .map((i) => `${i.quantity}x ${i.name} (${i.size})`)
      .join(', ')
      .slice(0, 490);

    const whatsappMessage = [
      `*New Order — ${STORE_INFO.nameEn}*`,
      `Order ID: ${orderNum}`,
      `----------------`,
      ...itemLines,
      `----------------`,
      `*Total Amount: ₹${subtotal.toLocaleString('en-IN')}*`,
      `Mode: ${paymentMethod}`,
      ``,
      `*Customer Details:*`,
      `Name: ${cleanName}`,
      `Phone: ${cleanPhone}`,
      `Address: ${cleanAddr}`,
      `Pincode: ${cleanPin}`,
    ].join('\n');

    let syncedToCloud = false;

    try {
      if (user && user.emailVerified) {
        const batch = writeBatch(db);
        const orderRef = doc(db, 'orders', orderId);
        batch.set(orderRef, {
          id: orderId,
          orderNumber: orderNum,
          customerUid: user.uid,
          customerName: cleanName,
          customerEmail: (user.email || '').slice(0, 150),
          phone: cleanPhone,
          address: cleanAddr,
          pincode: cleanPin,
          status: 'Pending',
          paymentMethod,
          totalAmount: subtotal,
          itemCount: totalCount,
          itemsSummary,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        items.forEach((item, index) => {
          const itemId = `itm_${index + 1}_${Date.now().toString(36)}`;
          const itemRef = doc(collection(db, 'orders', orderId, 'items'), itemId);
          batch.set(itemRef, {
            id: itemId,
            orderId,
            productId: item.productId,
            productName: item.name.slice(0, 120),
            size: item.size.slice(0, 24),
            color: item.color.slice(0, 40),
            quantity: item.quantity,
            unitPrice: item.price,
            lineTotal: item.price * item.quantity,
          });
        });

        const customerRef = doc(db, 'customers', user.uid);
        const existingCustomer = await getDoc(customerRef);
        if (existingCustomer.exists()) {
          const prev = existingCustomer.data();
          batch.update(customerRef, {
            name: cleanName,
            email: (user.email || '').slice(0, 150),
            phone: cleanPhone,
            address: cleanAddr,
            pincode: cleanPin,
            totalOrders: Number(prev.totalOrders || 0) + 1,
            totalSpent: Number(prev.totalSpent || 0) + subtotal,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(customerRef, {
            uid: user.uid,
            name: cleanName,
            email: (user.email || '').slice(0, 150),
            phone: cleanPhone,
            address: cleanAddr,
            pincode: cleanPin,
            totalOrders: 1,
            totalSpent: subtotal,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        try {
          await batch.commit();
          syncedToCloud = true;
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
        }
      }

      const receipt: LocalOrderReceipt = {
        id: orderId,
        orderNumber: orderNum,
        customerName: cleanName,
        phone: cleanPhone,
        address: cleanAddr,
        pincode: cleanPin,
        paymentMethod,
        totalAmount: subtotal,
        itemsSummary,
        whatsappText: whatsappMessage,
        createdAtIso: new Date().toISOString(),
        syncedToCloud,
      };

      onOrderRecordedLocal(receipt);
      setCompletedReceipt(receipt);
      onClearCart();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : lang === 'en'
          ? 'Could not complete checkout. Please try again.'
          : 'ऑर्डर पूरा नहीं हो सका। कृपया पुनः प्रयास करें।'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!completedReceipt) return;
    try {
      await navigator.clipboard.writeText(completedReceipt.whatsappText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard denied
    }
  };

  const whatsappUrl = completedReceipt
    ? `https://wa.me/${STORE_INFO.whatsappPrimary}?text=${encodeURIComponent(
        completedReceipt.whatsappText
      )}`
    : '#';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0B1F3A]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        aria-label={t.cartTitle}
        className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-slate-200"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E65C00]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              {t.cartTitle}
            </h2>
            <span className="font-mono-num text-xs text-slate-500">({totalCount})</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setCompletedReceipt(null);
              onClose();
            }}
            aria-label="Close bag"
            className="p-2 rounded-lg text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {completedReceipt ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="w-11 h-11 rounded-full bg-emerald-700 text-white flex items-center justify-center">
                <Check className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono-num text-xs font-semibold text-[#E65C00] mb-1">
                  {completedReceipt.orderNumber}
                </p>
                <h3 className="font-display text-xl font-bold text-[#0B1F3A] mb-2">
                  {t.orderCreatedTitle}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t.orderCreatedBody}
                </p>
              </div>

              <pre className="text-xs font-mono-num bg-white border border-slate-200 rounded-lg p-3.5 whitespace-pre-wrap text-slate-700 leading-relaxed">
                {completedReceipt.whatsappText}
              </pre>

              <div className="space-y-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{t.openWhatsappBtn}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>{copied ? t.copied : t.copyOrderBtn}</span>
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                {t.emptyCartTitle}
              </h3>
              <p className="text-sm text-slate-600 max-w-xs mx-auto leading-relaxed">
                {t.emptyCartBody}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#142D4C] rounded-lg transition-colors"
              >
                {t.browseCollection}
              </button>
            </div>
          ) : (
            <>
              {/* Bag Items */}
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 pb-4 border-b border-slate-100"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F4F2EE] border border-slate-200 shrink-0">
                      <ProductVisual
                        imageUrl={item.imageUrl}
                        alt={lang === 'en' ? item.name : item.nameHi}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-semibold text-[#0B1F3A] truncate">
                          {lang === 'en' ? item.name : item.nameHi}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label="Remove item"
                          className="text-slate-400 hover:text-rose-600 p-1 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.size} · {item.color}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-slate-200 rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                            aria-label="Decrease item quantity"
                            className="p-1.5 text-slate-600 hover:text-[#0B1F3A]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono-num text-xs font-semibold px-2.5 text-[#0B1F3A]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(
                                item.key,
                                Math.min(Math.max(1, item.maxStock), item.quantity + 1)
                              )
                            }
                            aria-label="Increase item quantity"
                            className="p-1.5 text-slate-600 hover:text-[#0B1F3A]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-mono-num text-sm font-bold text-[#0B1F3A]">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Subtotal Summary */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-600">{t.subtotal}</span>
                  <span className="font-mono-num text-lg font-bold text-[#0B1F3A]">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{t.deliveryNote}</p>
              </div>

              {/* Optional Cloud Order Sync Sign-In Notice */}
              {!user && (
                <div className="border border-slate-200 rounded-lg p-3.5 flex items-center justify-between gap-3 bg-white">
                  <p className="text-xs text-slate-600 leading-snug">{t.signInPrompt}</p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#142D4C] rounded-md whitespace-nowrap shrink-0"
                  >
                    {t.signInGoogle}
                  </button>
                </div>
              )}

              {/* Checkout Form */}
              <form onSubmit={handleCheckoutSubmit} className="space-y-4 pt-2">
                <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                  {t.checkoutTitle}
                </h3>

                {submitError && (
                  <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                    {submitError}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.fullName}
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rajesh Verma"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {formErrors.customerName && (
                    <p className="text-xs text-rose-600 mt-1">{formErrors.customerName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9897676469"
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {formErrors.phone && (
                    <p className="text-xs text-rose-600 mt-1">{formErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.addressLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Vaishali Colony, Sugar Factory Road, Kashipur"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {formErrors.address && (
                    <p className="text-xs text-rose-600 mt-1">{formErrors.address}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {t.pincodeLabel}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      placeholder="244713"
                      className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    />
                    {formErrors.pincode && (
                      <p className="text-xs text-rose-600 mt-1">{formErrors.pincode}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {t.paymentMethodLabel}
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                      className="w-full px-3 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
                    >
                      <option value="WhatsApp COD">{t.codOption}</option>
                      <option value="Store Pickup">{t.pickupOption}</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#E65C00] hover:bg-[#CC5200] disabled:opacity-60 rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{submitting ? '...' : t.placeOrderBtn}</span>
                </button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
