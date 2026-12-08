import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { getStorage, ref, uploadBytesResumable, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js";
import { firebaseConfig } from "./firebase-config.js";

const configured = Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId);
let app, auth, db, storage;
if (configured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}
export const OWNER_EMAILS = ["vishalparma.9696@gmail.com", "brotherstudio11.11@gmail.com"];
export const isConfigured = () => configured;
export function requireFirebase() {
  if (!configured) throw new Error("Firebase setup बाकी है। FIREBASE_SETUP_HI.md के निर्देश पूरे करें और firebase-config.js भरें।");
  return { auth, db, storage };
}
export async function googleLogin() {
  requireFirebase();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const result = await signInWithPopup(auth, provider);
  const email = (result.user.email || "").toLowerCase();
  if (!result.user.emailVerified || !OWNER_EMAILS.includes(email)) {
    await signOut(auth);
    throw new Error("यह Google account BROTHER STUDIO के अधिकृत Owner accounts में नहीं है।");
  }
  return result.user;
}
export async function logout() { if (configured) await signOut(auth); }
export function watchAuth(callback) {
  if (!configured) { callback(null); return () => {}; }
  return onAuthStateChanged(auth, user => {
    const email = (user?.email || "").toLowerCase();
    callback(user && user.emailVerified && OWNER_EMAILS.includes(email) ? user : null);
  });
}
function assertOwner(user) {
  if (!user || !user.emailVerified || !OWNER_EMAILS.includes((user.email || "").toLowerCase())) {
    throw new Error("Owner permission नहीं है।");
  }
}
export async function createEvent(user, data) {
  assertOwner(user); const {db}=requireFirebase();
  return addDoc(collection(db,"events"), {
    name: String(data.name).trim().slice(0,120),
    category: String(data.category || "Other").slice(0,50),
    eventDate: data.eventDate || "",
    description: String(data.description || "").slice(0,1000),
    published: Boolean(data.published),
    photoCount: 0, videoCount: 0,
    createdAt: serverTimestamp(), updatedAt: serverTimestamp()
  });
}
export async function listEvents(user, includePrivate=false) {
  const {db}=requireFirebase();
  const base=collection(db,"events");
  const q=user && includePrivate
    ? query(base,orderBy("createdAt","desc"))
    : query(base,where("published","==",true),orderBy("createdAt","desc"));
  const snap=await getDocs(q);
  return snap.docs.map(d=>({id:d.id,...d.data()}));
}
export async function setEventPublished(user,id,published) {
  assertOwner(user); const {db}=requireFirebase();
  await updateDoc(doc(db,"events",id),{published:Boolean(published),updatedAt:serverTimestamp()});
}
export async function removeEvent(user,id) {
  assertOwner(user); const {db}=requireFirebase();
  await deleteDoc(doc(db,"events",id));
}
export async function uploadEventFiles(user,eventId,files,onProgress=()=>{}) {
  assertOwner(user); const {storage,db}=requireFirebase();
  const uploaded=[];
  for (const file of files) {
    if (!/^(image|video)\//.test(file.type)) continue;
    const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-100);
    const path=`events/${eventId}/${Date.now()}_${crypto.randomUUID()}_${safeName}`;
    const task=uploadBytesResumable(ref(storage,path),file,{contentType:file.type});
    const url=await new Promise((resolve,reject)=>{
      task.on("state_changed",s=>onProgress(file.name,s.bytesTransferred/s.totalBytes),reject,async()=>resolve(await getDownloadURL(task.snapshot.ref)));
    });
    uploaded.push({name:file.name,path,url,type:file.type,size:file.size});
  }
  const {updateDoc,doc,increment}=await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js");
  const photoCount=uploaded.filter(x=>x.type.startsWith("image/")).length;
  const videoCount=uploaded.filter(x=>x.type.startsWith("video/")).length;
  if(uploaded.length) await updateDoc(doc(db,"events",eventId),{photoCount:photoCount,videoCount:videoCount,updatedAt:serverTimestamp()});
  return uploaded;
}
export async function deleteEventFile(user,path) {
  assertOwner(user); const {storage}=requireFirebase();
  await deleteObject(ref(storage,path));
}
