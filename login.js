
import { auth, isAdmin } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const message = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

document.getElementById("togglePassword").addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  document.getElementById("togglePassword").textContent =
    isPassword ? "Sembunyikan" : "Lihat";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (!email || !password) {
    message.textContent = "Email dan password wajib diisi.";
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = "Memeriksa akun...";
  message.textContent = "";

  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);

    if (!isAdmin(credential.user)) {
      await signOut(auth);
      throw new Error("Akun ini tidak memiliki akses administrator.");
    }

    window.location.replace("./admin.html");
  } catch (error) {
    console.error("Login gagal:", error);

    const messages = {
      "auth/invalid-credential": "Email atau password salah.",
      "auth/user-not-found": "Akun admin tidak ditemukan.",
      "auth/wrong-password": "Password yang dimasukkan salah.",
      "auth/invalid-email": "Format email tidak valid.",
      "auth/too-many-requests": "Terlalu banyak percobaan. Coba lagi nanti.",
      "auth/api-key-not-valid": "API key Firebase tidak valid. Periksa konfigurasi Firebase."
    };

    message.textContent =
      messages[error.code] || error.message || "Login gagal. Coba kembali.";

    loginButton.disabled = false;
    loginButton.innerHTML = 'Masuk ke Dashboard <span>→</span>';
  }
});
