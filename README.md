# BROTHER STUDIO PHOTOGRAPHY

A responsive studio website with a Firebase-backed owner dashboard and public event albums.

## Current repository features
- Responsive black/red/gold public homepage and service navigation.
- Google sign-in page for the two equal Owner accounts.
- Owner dashboard for creating albums, uploading photos/videos, publishing albums, generating album QR codes, and uploading studio branding.
- Public gallery reads published albums and their media.
- Firestore and Storage security rules restrict management to the two verified owner Google accounts.

## Required one-time setup before the live features can run
The Firebase project belongs to the studio owners and must be created inside an owner-controlled Google account. The source code is prepared, but this repository does not contain Firebase project credentials.

1. Follow **FIREBASE_SETUP_HI.md**.
2. Create a Firebase project and Web App.
3. Copy the public Web App config values into `firebase-config.js`.
4. Enable Google Authentication, create Firestore and Storage.
5. Publish `firestore.rules` and `storage.rules` from this repository.
6. Add the GitHub Pages domain to Firebase Authentication authorized domains.
7. In GitHub repository Settings → Pages, select **GitHub Actions** as the build and deployment source. The workflow in `.github/workflows/pages.yml` deploys the site on pushes to `main`.

## Owner accounts
The security rules grant equal Owner/Super Admin access only to:
- `vishalparma.9696@gmail.com`
- `brotherstudio11.11@gmail.com`

No staff accounts are included. Do not commit passwords, OTPs, service-account JSON, or private keys.

## Important limitations before production use
- Selfie-based face matching is not implemented. It needs consent-based biometric processing, a secure server-side matching service, deletion controls, and testing.
- Automatic camera tethering for Canon, Nikon, Sony and other camera models is not implemented. Browser support varies; a desktop uploader and model-specific connection tests are required.
- Event deletion currently removes the album record, not all media objects. Keep backups and manually clean Storage until a safe cascading-delete service is implemented.
- Firebase Storage quotas and billing may apply. Review the project's plan before uploading large wedding galleries.

## Local preview
Open `index.html` or serve the repository root with a static web server. Live login, albums and uploads require the Firebase setup above.
