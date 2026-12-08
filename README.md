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
