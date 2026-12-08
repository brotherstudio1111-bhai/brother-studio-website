# BROTHER STUDIO — Firebase सेटअप

यह repository मौजूदा BROTHER STUDIO वेबसाइट है; कोई दूसरा project बनाने की जरूरत नहीं है। Dashboard में event albums बनाना, publish/unpublish करना और QR code बनाना उपलब्ध है। Online login और database चलाने से पहले Firebase Web App config भरना और rules publish करना जरूरी है।

## 1. Firebase project और Web App
1. https://console.firebase.google.com/ खोलें और मौजूदा **BROTHER STUDIO** project चुनें।
2. Project Overview → Add app → Web चुनें। App nickname: `Brother Studio Website`.
3. Firebase जो web config दिखाए, उसे repo की `firebase-config.js` file में भरें: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`. Web config browser में इस्तेमाल होने के लिए होती है; service-account key इसमें न डालें।
4. Authentication → Sign-in method → Google enable करें और support email चुनें।
5. Authentication → Settings → Authorized domains में GitHub Pages domain जोड़ें: `brotherstudio1111-bhai.github.io`.

## 2. Firestore
1. Firestore database की location `asia-south1 (Mumbai)` और mode Production चुनें।
2. Firebase Console → Firestore Database → Rules में repository की `firestore.rules` सामग्री publish करें।
3. दोनों Owners अपने Google accounts से sign in करें। Rules केवल verified email `vishalparma.9696@gmail.com` और `brotherstudio11.11@gmail.com` को बराबर Owner अधिकार देते हैं। कोई staff role नहीं है।
4. Dashboard में albums `events` collection में सेव होते हैं। Published albums public gallery में दिखते हैं; unpublished albums सिर्फ Owners को दिखते हैं।

## 3. Photo/video storage — अभी रुका हुआ है
Firebase Storage इस project पर Blaze billing माँग रहा है। Billing account के बिना Firebase Storage में uploads अभी चालू नहीं हो सकते। इसलिए dashboard में album create/publish और QR का code तैयार है, लेकिन photo/video/logo upload buttons Storage उपलब्ध होने तक disabled रहेंगे।

Google Drive का Restricted folder अपने-आप website storage integration नहीं बनाता। Drive API access और OAuth consent/client configuration अभी पूरा नहीं हुआ है; इसलिए Drive upload को भी अभी working feature न समझें। किसी भी ग्राहक की फोटो को public sharing पर न रखें।

जब Storage बाद में चालू हो:
1. Firebase Storage create करें।
2. Repository की `storage.rules` सामग्री Firebase Storage Rules में publish करें।
3. `firebase-config.js` में Firebase Web App का `storageBucket` value भरें।

## 4. Deploy और सुरक्षा
GitHub Actions workflow `.github/workflows/pages.yml` हर push पर GitHub Pages deploy करने के लिए configured है। Firebase rules को publish करने के लिए Firebase Console या Firebase CLI का उपयोग करना होगा; GitHub में rules file commit करने से वे अपने-आप Firebase पर लागू नहीं होते।

- Firebase web config public हो सकती है; service-account JSON, private keys, passwords या OTP कभी GitHub पर न डालें।
- Selfie-based face matching अभी implement नहीं है। इसके लिए consent, secure server-side biometric matching और deletion controls चाहिए।
- Canon/Nikon/Sony camera tethering अभी implement नहीं है; camera model-specific testing जरूरी होगी।
- Event deletion के साथ Storage media का automatic cascading deletion अभी implement नहीं है।
