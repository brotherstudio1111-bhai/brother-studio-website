# BROTHER STUDIO Google Drive Upload (Apps Script)

यह Apps Script portal मौजूदा Drive folder में फोटो/वीडियो अपलोड करता है। यह Firebase Storage का विकल्प नहीं, बल्कि अलग Drive upload portal है।

## Setup
1. Google Apps Script में उसी प्रोजेक्ट को खोलें जिसमें deployment बनाना है।
2. Code.gs की पूरी सामग्री को `apps-script/Code.gs` से बदलें।
3. HTML file का नाम ठीक `Index` रखें और उसमें `apps-script/Index.html` की सामग्री डालें।
4. Save करें।
5. दोनों Owner Google accounts को Drive folder पर Editor access दें:
   https://drive.google.com/drive/folders/1wVWoLjwdSFodoyXtvwHHZKpzgWiakFVm
6. Deploy > New deployment > Web app:
   - Execute as: User accessing the web app
   - Who has access: Anyone with Google account
7. दोनों Owners अलग-अलग login करके permissions approve करें और portal test करें।

## Security and limits
- Script checks the active Google account against the two Owner email addresses.
- Uploads are limited to image/video and 15 MB per file.
- Do not change execution to "Me" for this owner-gated version.
- Apps Script identity may be unavailable in some account/deployment contexts. If the portal says owner email is blank, do not loosen access; stop and troubleshoot.
- This is a standalone upload portal. It does not yet create Firestore media records or attach Drive files to a specific album. That integration is a later step after successful owner-only upload testing.
