
import { auth, isAdmin } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

document.body.classList.add("auth-checking");

export const adminAuthReady = new Promise((resolve) => {
  onAuthStateChanged(auth, async (user) => {
    if (!user || !isAdmin(user)) {
      if (user) {
        await signOut(auth).catch(console.error);
      }

      resolve(false);

      if (!window.location.pathname.endsWith("/login.html")) {
        window.location.replace("./login.html");
      }

      return;
    }

    document.body.classList.remove("auth-checking");
    resolve(true);
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const logoutButton = document.getElementById("adminLogout");

  logoutButton?.addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.replace("./login.html");
    } catch (error) {
      console.error("Gagal logout:", error);
      alert("Gagal keluar dari akun. Silakan coba lagi.");
    }
  });
});
