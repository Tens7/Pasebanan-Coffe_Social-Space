
// =============================================
// PASEBANAN COFFEE & SOCIAL SPACE
// ADMIN AUTHENTICATION
// =============================================

const ADMIN_EMAIL = "sistem.informasi@anak.uii";

// Sembunyikan dashboard selama pemeriksaan login
document.body.classList.add("auth-checking");

// =============================================
// CEK HAK AKSES ADMIN
// =============================================

async function verifyAdmin(user) {
  if (!user) return false;

  if (user.email?.toLowerCase() !== ADMIN_EMAIL) {
    return false;
  }

  const { data, error } = await supabaseClient
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Gagal memeriksa hak akses:", error);
    throw error;
  }

  return Boolean(data);
}

// =============================================
// PERIKSA SESSION LOGIN
// =============================================

window.adminAuthReady = (async function () {
  if (!supabaseClient) {
    window.location.replace("./login.html");
    return false;
  }

  try {
    const { data, error } =
      await supabaseClient.auth.getSession();

    if (error || !data.session) {
      window.location.replace("./login.html");
      return false;
    }

    const authorized = await verifyAdmin(data.session.user);

    if (!authorized) {
      await supabaseClient.auth.signOut();
      window.location.replace("./login.html");
      return false;
    }

    document.body.classList.remove("auth-checking");

    console.log("Admin berhasil diverifikasi.");

    return true;

  } catch (error) {
    console.error("Authentication error:", error);

    window.location.replace("./login.html");

    return false;
  }
})();

// =============================================
// TOMBOL LOGOUT
// =============================================

document.addEventListener("DOMContentLoaded", () => {
  const logoutButton = document.getElementById("adminLogout");

  if (!logoutButton) return;

  logoutButton.addEventListener("click", async () => {
    const confirmed = confirm(
      "Apakah kamu yakin ingin keluar dari dashboard admin?"
    );

    if (!confirmed) return;

    logoutButton.disabled = true;

    try {
      const { error } = await supabaseClient.auth.signOut();

      if (error) throw error;

      window.location.replace("./login.html");

    } catch (error) {
      console.error("Logout error:", error);

      alert("Gagal logout. Silakan coba kembali.");

      logoutButton.disabled = false;
    }
  });
});

// =============================================
// PANTAU PERUBAHAN SESSION
// =============================================

if (supabaseClient) {
  supabaseClient.auth.onAuthStateChange(event => {
    if (event === "SIGNED_OUT") {
      window.location.replace("./login.html");
    }
  });
}
