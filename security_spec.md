# Security Specification — Uychi gullari Firestore Rules

## 1. Data Invariants
1. **Owner-Only Mutations**: Only the verified store owner (`nosirjontohirjanov28@gmail.com` with `email_verified == true`, or an explicitly registered `/admins/{uid}` record) can create, update, or delete `/flowerOverrides/{flowerId}` or update `/storeSettings/main`.
2. **Public Catalog Readability**: Shoppers (including unauthenticated mobile/desktop visitors) must be able to read public flower prices, discount percentages, and storewide promotion settings without accessing any PII.
3. **Strict Numeric Bounds**: `price` must be a finite number between `1000` and `50000000`; `discountPercent`, `fridayDiscountPercent`, `newYearStemDiscount`, and `newYearBouquetDiscount` must be numbers between `0` and `90`.
4. **Server Timestamp & Identity Integrity**: `updatedAt` must equal `request.time` and `updatedBy` must equal `request.auth.uid` on every write.
5. **No Ghost Fields / No Wildcard Writes**: Every write strictly validates `keys().hasAll(...)` and `keys().hasOnly(...)` (and `affectedKeys().hasOnly(...)` on update).

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated write to `/flowerOverrides/jumila-atirguli` -> `PERMISSION_DENIED`.
2. Authenticated non-owner customer (`customer@gmail.com`) write to `/flowerOverrides/jumila-atirguli` -> `PERMISSION_DENIED`.
3. Spoofed admin email with `email_verified: false` -> `PERMISSION_DENIED`.
4. Shadow/ghost field injection (`isAdmin: true`) inside `/flowerOverrides/jumila-atirguli` -> `PERMISSION_DENIED`.
5. Negative price (`price: -5000`) -> `PERMISSION_DENIED`.
6. Discount over 90% (`discountPercent: 150`) -> `PERMISSION_DENIED`.
7. Client-forged `updatedAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`.
8. Forged `updatedBy` UID not equal to `request.auth.uid` -> `PERMISSION_DENIED`.
9. Oversized/malformed document ID (`../admins/hacker` or >128 chars) -> `PERMISSION_DENIED`.
10. Writing to `/storeSettings/other` instead of `main` -> `PERMISSION_DENIED`.
11. Invalid `newYearPromoMode: "hacked"` -> `PERMISSION_DENIED`.
12. Deleting `/storeSettings/main` -> `PERMISSION_DENIED`.
