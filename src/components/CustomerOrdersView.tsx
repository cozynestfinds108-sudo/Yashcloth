import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { MessageCircle, Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { COPY, ORDER_STATUS_LABELS, STORE_INFO } from '../data/translations';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { Language, Order } from '../types/store';
import type { LocalOrderReceipt } from './CartDrawer';

interface CustomerOrdersViewProps {
  lang: Language;
  user: User | null;
  authReady: boolean;
  localReceipts: LocalOrderReceipt[];
  onSignIn: () => void;
  onBackToShop: () => void;
}

export function CustomerOrdersView({
  lang,
  user,
  authReady,
  localReceipts,
  onSignIn,
  onBackToShop,
}: CustomerOrdersViewProps) {
  const t = COPY[lang];
  const [cloudOrders, setCloudOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setCloudOrders([]);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'orders'),
      where('customerUid', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Order[] = snapshot.docs.map((d) => d.data() as Order);
        setCloudOrders(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );

    return unsubscribe;
  }, [authReady, user]);

  const handleCancelOrder = async (order: Order) => {
    if (order.status !== 'Pending') return;
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 min-h-[65vh]">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
            {t.myOrdersTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {user
              ? `${lang === 'en' ? 'Signed in as' : 'लॉगिन:'} ${user.email}`
              : t.signInPrompt}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {!user && (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#142D4C] rounded-lg"
            >
              {t.signInGoogle}
            </button>
          )}
          <button
            type="button"
            onClick={onBackToShop}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            {t.browseCollection}
          </button>
        </div>
      </div>

      {/* Cloud Orders */}
      {user && (
        <div className="space-y-4 mb-12">
          {loading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              {lang === 'en' ? 'Loading your orders...' : 'आपके ऑर्डर लोड हो रहे हैं...'}
            </div>
          ) : cloudOrders.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <Package className="w-8 h-8 text-slate-300 mx-auto mb-3" aria-hidden="true" />
              <p className="text-sm text-slate-600">{t.noOrdersYet}</p>
            </div>
          ) : (
            cloudOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-num font-bold text-[#0B1F3A]">
                      {order.orderNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#E65C00]">
                      {ORDER_STATUS_LABELS[order.status]?.[lang] || order.status}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{order.paymentMethod}</span>
                  </div>
                  <p className="text-sm font-medium text-[#0B1F3A]">{order.itemsSummary}</p>
                  <p className="text-xs text-slate-500">
                    {order.address}, {order.pincode} · {order.phone}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-mono-num text-lg font-bold text-[#0B1F3A]">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </span>
                  {order.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order)}
                      className="px-3 py-1.5 text-xs font-semibold text-rose-700 border border-rose-200 hover:bg-rose-50 rounded-lg"
                    >
                      {t.cancelOrder}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Local WhatsApp Order Receipts (useful for guest orders too) */}
      {localReceipts.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            {lang === 'en' ? 'Recent WhatsApp Order Receipts (This Device)' : 'हाल के व्हाट्सएप ऑर्डर (इस डिवाइस पर)'}
          </h2>
          {localReceipts.map((rec) => (
            <div
              key={rec.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-num font-bold text-[#0B1F3A]">
                    {rec.orderNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{new Date(rec.createdAtIso).toLocaleDateString()}</span>
                </div>
                <p className="text-sm font-medium text-[#0B1F3A]">{rec.itemsSummary}</p>
                <p className="text-xs text-slate-500">
                  {rec.customerName} · {rec.phone} · {rec.pincode}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-num text-base font-bold text-[#0B1F3A]">
                  ₹{rec.totalAmount.toLocaleString('en-IN')}
                </span>
                <a
                  href={`https://wa.me/${STORE_INFO.whatsappPrimary}?text=${encodeURIComponent(
                    rec.whatsappText
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
