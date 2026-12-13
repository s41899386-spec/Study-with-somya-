STUDY WITH SOMYA – COMPLETE PWA STARTER

ଏହି ZIP ରେ Mobile Number + OTP ଆଧାରିତ Firebase Authentication ଯୋଡ଼ାଯାଇଛି। ଏହା starter project; Firebase credentials ବିନା OTP କାମ କରିବ ନାହିଁ।

ଆବଶ୍ୟକ setup:
1. https://console.firebase.google.com ରେ project ତିଆରି କରନ୍ତୁ।
2. Project settings > Your apps > Web app ତିଆରି କରି firebase-config.js ରେ config ଭରନ୍ତୁ।
3. Authentication > Sign-in method ରେ Phone provider enable କରନ୍ତୁ।
4. Authentication settings ରେ reCAPTCHA/authorized domains ଯାଞ୍ଚ କରନ୍ତୁ।
5. Firestore Database ତିଆରି କରି firestore.rules publish କରନ୍ତୁ।
6. Firebase Hosting କିମ୍ବା HTTPS hosting ରେ deploy କରନ୍ତୁ।
7. Android Chrome ରେ website ଖୋଲି Install app ବାଛନ୍ତୁ।

ସୁରକ୍ଷା ଓ ଅସମ୍ପୂର୍ଣ୍ଣ integration:
- Firebase config ନିଜ project ରୁ ଆଣିବା ଆବଶ୍ୟକ।
- Admin role କେବଳ trusted server/Admin SDK ରୁ custom claim ଭାବେ ଦିଅନ୍ତୁ। Frontend ରୁ admin role ଦିଅନ୍ତୁ ନାହିଁ।
- OTP SMS ର ଦେଶ/ଅଞ୍ଚଳ ଅନୁସାରେ Firebase billing/quota ଲାଗୁ ହୋଇପାରେ।
- ପ୍ରକୃତ Exam results, PDF upload, video hosting, live quiz, notifications, payment gateway ଓ admin CRUD ପାଇଁ backend/cloud functions ଆହୁରି ତିଆରି କରିବାକୁ ପଡ଼ିବ।
- Payment secret କେବେ frontend ରେ ରଖନ୍ତୁ ନାହିଁ। Payment verification server-side ହେବା ଦରକାର।
- Privacy Policy, Terms, data retention ଓ consent ବ୍ୟବସ୍ଥା ପ୍ରକାଶ ପୂର୍ବରୁ ଯୋଡ଼ନ୍ତୁ।

Demo MCQ ଓ କିଛି app navigation ଚାଲେ; real student accounts ପାଇଁ Firebase setup ଆବଶ୍ୟକ।
