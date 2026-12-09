# Security Specification — Yash Cloth House

## 1. Data Invariants
1. **Product Integrity**: Only verified admins (`isAdmin()`) may create, update, or delete `/products/{productId}`. Public queries can only read products where `isActive == true`.
2. **Order Ownership & State Machine**: Only verified users (`request.auth.token.email_verified == true`) can create orders, and `customerUid` must strictly equal `request.auth.uid`. New orders must enter with `status == 'Pending'` and server timestamps (`request.time`). Customers may only transition their own `'Pending'` order to `'Cancelled'`. Admins can update order status across `'Pending'`, `'Confirmed'`, `'Packed'`, `'Shipped'`, `'Delivered'`, and `'Cancelled'`.
3. **Atomic Order Line Items (Master Gate)**: Every `/orders/{orderId}/items/{itemId}` document must belong to an existing or atomically created (`getAfter`) parent order whose `customerUid` matches `request.auth.uid` (or caller is `isAdmin()`).
4. **PII Isolation**: `/customers/{customerId}` documents contain phone numbers, email addresses, and street addresses. Only the matching owner (`customerId == request.auth.uid`) or an `isAdmin()` may read or list their record. Non-admins cannot inject `role` or `isAdmin` fields.
5. **Admin Privilege Boundary**: Only existing verified admins (bootstrapped runtime admin email with `email_verified == true` or existing `/admins/{uid}` entry) can list or modify `/admins/{adminUid}` or `/storeMeta/{docId}`.

## 2. Dirty Dozen Adversarial Payloads
1. **Shadow Field Injection on Product Create**: `{ ..., isAdminOverride: true }` -> Rejected by `hasOnly(...)`.
2. **Unverified Email Admin Spoof**: `email: 'cozynestfinds108@gmail.com', email_verified: false` -> Rejected by `email_verified == true`.
3. **Order Identity Spoofing**: Creating `/orders/ord_1` with `customerUid: 'victim_uid'` -> Rejected by `incoming().customerUid == request.auth.uid`.
4. **Order Status Shortcutting**: Creating `/orders/ord_1` with `status: 'Delivered'` -> Rejected by `incoming().status == 'Pending'`.
5. **Non-Admin Price Tampering**: Customer updating `/orders/ord_1` changing `totalAmount` from `1499` to `1` -> Rejected by `affectedKeys().hasOnly(['status', 'updatedAt'])`.
6. **Terminal State Violation**: Customer cancelling an already `'Shipped'` order -> Rejected by `existing().status == 'Pending'`.
7. **Orphaned Order Item Write**: Writing `/orders/fake_order/items/item_1` without parent order -> Rejected by `existsAfter`/`getAfter` Master Gate.
8. **PII Blanket Read**: Signed-in non-admin calling `getDoc('/customers/other_uid')` or `getDocs('/customers')` -> Rejected by `isOwner(customerId) || isAdmin()`.
9. **Privilege Escalation via Customer Profile**: Customer writing `{ ..., role: 'admin' }` on `/customers/{uid}` -> Rejected by `hasOnly(...)`.
10. **Self-Admin Promotion**: Signed-in customer writing `/admins/{uid}` -> Rejected by `isAdmin()`.
11. **ID Poisoning**: Creating `/products/..%2Fadmin_hack` or 1.5KB ID -> Rejected by `isValidId()`.
12. **Client Timestamp Spoofing**: Creating `/orders/ord_1` with backdated `createdAt` -> Rejected by `incoming().createdAt == request.time`.
