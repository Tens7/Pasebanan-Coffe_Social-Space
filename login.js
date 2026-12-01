
const ADMIN_EMAIL = "sistem.informasi@anak.uii";

const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

function showMessage(message, type = "error") {
  loginMessage.textContent = message;
  loginMessage.className = `login-message ${type}`;
}

function setLoading(active) {
  loginButton.disabled = active;
  loginButton.innerHTML = active
    ? '<i class="fa-solid fa-spinner fa-spin"></i> Memeriksa...'
    : '<span>Masuk ke Dashboard</span><i class="fa-solid fa-arrow-right"></i>';
}

async function checkAdmin(user) {
  if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL) {
    return false;
  }

  const { data, error } = await supabaseClient
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error(error);
    throw new Error("Gagal memeriksa hak akses administrator.");
  }

  return Boolean(data);
}

// Jika sudah login, periksa apakah akun tersebut admin.
async function checkExistingSession() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error || !data.session) return;

  try {
    if (await checkAdmin(data.session.user)) {
      window.location.replace("./admin.html");
    } else {
      await supabaseClient.auth.signOut();
      showMessage("Akun ini tidak memiliki akses administrator.");
    }
  } catch (error) {
    showMessage(error.message);
  }
}

document.getElementById("togglePassword").addEventListener("click", () => {
  const visible = passwordInput.type === "text";
  passwordInput.type = visible ? "password" : "text";

  document.querySelector("#togglePassword i").className =
    visible ? "fa-regular fa-eye" : "fa-regular fa-eye-slash";
});

form.addEventListener("submit", async event => {
  event.preventDefault();

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (email !== ADMIN_EMAIL) {
    showMessage("Email ini bukan email administrator PASEBANAN.");
    return;
  }

  setLoading(true);
  loginMessage.className = "login-message";

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    const authorized = await checkAdmin(data.user);

    if (!authorized) {
      await supabaseClient.auth.signOut();
      throw new Error("Akun berhasil login, tetapi tidak terdaftar sebagai administrator.");
    }

    showMessage("Login berhasil. Mengalihkan ke dashboard...", "success");

    window.location.replace("./admin.html");

  } catch (error) {
    console.error("Login error:", error);
    showMessage(error.message || "Login gagal. Periksa email dan password.");

  } finally {
    setLoading(false);
  }
});

if (!supabaseClient) {
  showMessage("Koneksi Supabase gagal dimuat.");
} else {
  checkExistingSession();
}
