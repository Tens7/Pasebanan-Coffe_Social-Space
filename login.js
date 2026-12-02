
import { auth, isAdmin } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

function showMessage(message, type = "error") {
  if (!loginMessage) return;

  loginMessage.textContent = message;
  loginMessage.className = `login-message ${type}`;
}

function setLoading(loading) {
  if (!loginButton) return;

  loginButton.disabled = loading;
  loginButton.textContent = loading ? "Memproses..." : "Masuk";
}

// Periksa apakah admin sudah login
onAuthStateChanged(auth, async (user) => {
  if (!user) return;

  if (isAdmin(user)) {
    window.location.replace("./admin.html");
    return;
  }

  await signOut(auth).catch(console.error);
});

// Tampilkan/sembunyikan password
togglePassword?.addEventListener("click", () => {
  if (!passwordInput) return;

  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";

  togglePassword.classList.toggle("fa-eye");
  togglePassword.classList.toggle("fa-eye-slash");
});

// Proses login
loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showMessage("Email dan password wajib diisi.");
    return;
  }

  setLoading(true);
  showMessage("");

  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    if (!isAdmin(credential.user)) {
      await signOut(auth);
      showMessage("Akun ini tidak memiliki akses admin.");
      setLoading(false);
      return;
    }

    showMessage("Login berhasil. Mengalihkan ke dashboard...", "success");
    window.location.replace("./admin.html");

  } catch (error) {
    console.error("Login gagal:", error);

    let message = "Login gagal. Silakan coba kembali.";

    if (
      error.code === "auth/invalid-credential" ||
      error.code === "auth/wrong-password" ||
      error.code === "auth/user-not-found"
    ) {
      message = "Email atau password salah.";
    } else if (error.code === "auth/invalid-email") {
      message = "Format email tidak valid.";
    } else if (error.code === "auth/too-many-requests") {
      message = "Terlalu banyak percobaan. Coba lagi nanti.";
    }

    showMessage(message);
    setLoading(false);
  }
});
