# Security Specification — Prasarika Resort

## 1. Data Invariants
- Public visitors can read only explicitly public resort website sections (`/siteSections/{sectionId}` where `sectionId` is in the 12-section allowlist and `isPublic == true`).
- Only a verified administrator (`email_verified == true` and email `prasarikakumari@gmail.com` or UID present in `/admins/{uid}`) may create, update, or delete `/siteSections/{sectionId}`.
- `/admins/{adminId}` is immutable from client SDKs to prevent self-promotion.
- All timestamps (`updatedAt`) must strictly equal `request.time`.
- Every `sectionId` and `updatedBy` must pass regex `'^[a-zA-Z0-9_\\-]+$'` and size bounds.
- `payload` must be a native Firestore map with `<= 40` keys.

## 2. Dirty Dozen Negative Test Payloads
1. Unauthenticated create on `/siteSections/hero` -> DENIED
2. Unauthenticated update on `/siteSections/topbar` -> DENIED
3. Spoofed admin email with `email_verified: false` -> DENIED
4. Non-admin signed-in user updating `/siteSections/rooms` -> DENIED
5. Admin injecting shadow field `isSuperAdmin: true` -> DENIED (`keys().hasOnly(...)`)
6. Invalid section ID path `/siteSections/../../evil` -> DENIED (`isValidId`)
7. Oversized `sectionId` (> 40 chars) -> DENIED
8. Setting `updatedAt` to client timestamp instead of `request.time` -> DENIED
9. Setting `updatedBy` to another user's UID -> DENIED
10. Setting `payload` to a string/JSON blob instead of map -> DENIED
11. Attempting to write `/admins/{attackerUid}` from client -> DENIED
12. Querying `/siteSections` without `where('isPublic', '==', true)` -> DENIED (`allow list`)
