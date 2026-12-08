# BROTHER STUDIO — Firebase सेटअप (एक बार करना होगा)

यह repository GitHub Pages पर केवल static files से पूरी secure website नहीं चला सकती। Owner login, online photo/video storage और live event galleries के लिए Firebase project जरूरी है। यह guide उस एक बार के setup के लिए है। Owner Dashboard में अब albums बनाना, फोटो/वीडियो/reels अपलोड करना, QR बनाना और studio logo upload करना शामिल है।

## 1. Firebase project और Web App
1. https://console.firebase.google.com/ खोलें और अपने Google account से नया project बनाएं: **BROTHER STUDIO**.
2. Project Overview → Add app → Web चुनें। App nickname: `Brother Studio Website`.
3. Firebase जो web config दिखाए, उसे repo की `firebase-config.js` file में भरें। ये web config values browser में दिखती हैं; इनमें service-account key न डालें।
4. Authentication → Sign-in method → Google enable करें। Support email चुनें।
5. Authentication → Settings → Authorized domains में अपनी GitHub Pages domain जोड़ें (जैसे `brotherstudio1111-bhai.github.io`) और बाद में custom domain भी।

## 2. Database और Storage
1. Firestore Database → Create database.
2. Firestore database को `asia-south1 (Mumbai)` location में बनाएं और Production mode चुनें.\n3. Firebase Storage फिलहाल चालू नहीं हो पा रहा है क्योंकि आपके project पर Blaze billing माँगी जा रही है. बिना billing के dashboard में albums बनाए जा सकते हैं, लेकिन photo/video/logo uploads काम नहीं करेंगे. Drive API का कनेक्शन भी अभी पूरा नहीं हुआ है; Google Drive folder link अपने-आप website upload integration नहीं बनाता.
4. Firebase Console → Firestore Rules में repository की `firestore.rules` सामग्री publish करें। इसमें दो Owner Gmail को बराबर अधिकार दिए गए हैं।
5. Storage Rules में repository की `storage.rules` सामग्री publish करें। यह `events/{eventId}/` में फोटो/वीडियो और `branding/` में logo upload को सुरक्षित करता है।
5. दोनों मालिकों को Google sign-in से account बनाना होगा। Rules केवल verified Google email `vishalparma.9696@gmail.com` और `brotherstudio11.11@gmail.com` को owner अधिकार देते हैं। दोनों बराबर owner हैं; कोई staff role नहीं है।

## 3. Deploy
Firebase CLI install करके repository root से:
```bash
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy --only firestore:rules,storage
```
Hosting चाहिए तो:
```bash
firebase deploy --only hosting
```

## सुरक्षा और सीमाएँ
- Firebase web config public हो सकता है; service-account JSON, private keys या passwords कभी GitHub पर न डालें।
- Owner allowlist Firestore/Storage security rules और Google sign-in UI दोनों में लागू है; केवल UI में email जाँच करना पर्याप्त सुरक्षा नहीं होता।
- यह setup staff accounts नहीं बनाता। Dashboard में albums Firestore की `events` collection में सेव होते हैं और media `events/{eventId}/media` में रखा जाता है। Published albums public gallery में दिखते हैं; unpublished albums सिर्फ Owners को दिखते हैं.
- Face/selfie matching biometric processing है। इसे consent, retention/deletion controls और secure server-side matching के बिना चालू नहीं किया जाएगा।
- Canon/Nikon/Sony camera tethering हर model/phone/browser में समान रूप से उपलब्ध नहीं है। पहले exact camera models और connection method test करने होंगे; manual upload fallback रहेगा।
- Firebase Storage पर billing/quotas लागू हो सकते हैं। बहुत बड़ी wedding galleries डालने से पहले billing plan और storage cost देख लें।
