# BROTHER STUDIO Website

Responsive dark-cinematic website starter for BROTHER STUDIO.

## Included in this first build
- Responsive single-page website with Home, Portfolio, Services, About, Booking and Contact sections.
- Black, red, white and gold visual theme.
- Sample Unsplash images (replace with studio-approved photos before launch).
- Booking enquiry form prepares a WhatsApp message; it is not yet connected to a studio phone number.

## Not implemented yet
Backend/database, secure owner dashboard, customer-private galleries, event QR workflow, selfie/face matching, media storage, and camera tethering. These require secure backend services and testing; they are not simulated as working features.

## Preview
Open index.html in a browser.

## Publish using GitHub Pages
1. Open repository Settings → Pages.
2. Choose Deploy from a branch.
3. Select main and /(root), then Save.
4. Wait for GitHub Pages to publish and show the site URL.

## Details needed
Send the two public studio phone numbers, two owner Gmail addresses, Instagram profile URL, and approved logo/reference images. Never send passwords or OTPs.

## Security and camera notes
Owner access must use real authentication and server-side authorization; frontend email checks are not secure. Private event galleries need protected storage and event permissions. Face search needs explicit consent, event-scoped processing and deletion controls. Direct browser connection is not compatible with every camera; a tested desktop bridge/model-specific SDK and manual upload fallback are needed. Add backups, trash and restore before enabling permanent media deletion.


## Owner access — current status
- An Owner Admin Login screen is available at `admin.html`.
- The form is intentionally **not connected to authentication** yet. It does not store or transmit passwords.
- The two owner email addresses supplied by the studio owner must be added as authorized users in the chosen authentication provider (for example, Firebase Authentication) during private backend setup. They are deliberately not hard-coded into this public repository.
- Do not commit passwords, OTPs, API keys, Firebase service-account files, or database secrets to GitHub.

## Next implementation steps
1. Configure Firebase project and authorized owner accounts.
2. Add role-based owner/staff access and protected dashboard routes.
3. Add secure event creation, private gallery uploads, QR invite tokens and download permissions.
4. Add a backend for consent-based selfie matching.
5. Build a desktop camera uploader using supported tethering SDKs/workflows for the studio's camera models (Canon, Nikon, Sony and other supported devices).


## Owner Dashboard update
- `admin.html`: Google sign-in for the two equal Super Admin accounts.
- `dashboard.html`: create/publish albums, upload multiple photos and videos/reels, generate downloadable album QR codes, and upload/replace the studio logo.
- `gallery.html`: displays published albums and their uploaded photos/videos.
- Firestore and Storage security rules allow writes only for the two verified Owner Gmail accounts; no staff accounts are included.

## Required before live use
Firebase is not connected until the owner fills the Web App values in `firebase-config.js`, enables Google Authentication, creates Firestore and Storage, and publishes `firestore.rules` and `storage.rules`. Follow `FIREBASE_SETUP_HI.md`. The exact previously shared camera-logo image was not present in the accessible project files, so upload that original logo from Owner Dashboard after Firebase is connected.
