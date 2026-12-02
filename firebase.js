
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD60HkpZ9ZIgf6up4V1SSlZ3JUUKJ56myw",
  authDomain: "pasebanan-coffe.firebaseapp.com",
  projectId: "pasebanan-coffe",
  storageBucket: "pasebanan-coffe.firebasestorage.app",
  messagingSenderId: "984985533552",
  appId: "1:984985533552:web:d1c87c9ddb3269eccf88b5",
  measurementId: "G-WC5TKKSG4M"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export const ADMIN_UID = "Lm4oV1zCEYZusByDy2ZPCTazqWr1";
export const ADMIN_EMAIL = "sistem.informasi@anak.uii.baik";

export function isAdmin(user) {
  return Boolean(
    user &&
    user.uid === ADMIN_UID &&
    user.email?.toLowerCase() === ADMIN_EMAIL
  );
}
