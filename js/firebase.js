// =============================================
// FIREBASE — Configuración central
// =============================================

import { initializeApp }          from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore,
         collection,
         addDoc,
         getDocs,
         updateDoc,
         deleteDoc,
         doc,
         orderBy,
         query }                  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth,
         signInWithEmailAndPassword,
         signOut,
         onAuthStateChanged }     from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey:            "AIzaSyDKwb-wSitZxOBgjAe_O9HQ2nvkKGZxkic",
  authDomain:        "apex-ventures-24405.firebaseapp.com",
  projectId:         "apex-ventures-24405",
  storageBucket:     "apex-ventures-24405.firebasestorage.app",
  messagingSenderId: "1063830367246",
  appId:             "1:1063830367246:web:61053b8ba9bd700aa6205f"
};

const app = initializeApp(firebaseConfig);
const db   = getFirestore(app);
const auth = getAuth(app);

export { db, auth, collection, addDoc, getDocs, updateDoc,
         deleteDoc, doc, orderBy, query,
         signInWithEmailAndPassword, signOut, onAuthStateChanged };