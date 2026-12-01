
document.body.classList.add("auth-checking");

window.adminAuthReady = (async function () {
  if (!supabaseClient) {
    window.location.replace("./login.html");
    return false;
  }

  try {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
      window.location.replace("./login.html");
      return false;
    }

    const user = data.session.user;

    if (
      user.email?.toLowerCase() !== "sistem.informasi@anak.uii"
    ) {
      await supabaseClient.auth.signOut();
      window.location.replace("./login.html");
      return false;
    }

    const { data: admin, error: adminError } = await supabaseClient
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError || !admin) {
      await supabaseClient.auth.signOut();
      window.location.replace("./login.html");
      return false;
    }

    document.body.classList.remove("auth-checking");
    return true;

  } catch (error) {
    console.error("Pemeriksaan admin gagal:", error);
    window.location.replace("./login.html");
    return false;
  }
})();

document.addEventListener("DOMContentLoaded", () => {
  const logoutButton = document.getElementById("adminLogout");

  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      const confirmed = confirm("Yakin ingin keluar dari dashboard?");

      if (!confirmed) return;

      const { error } = await supabaseClient.auth.signOut();

      if (error) {
        alert("Gagal logout: " + error.message);
        return;
      }

      window.location.replace("./login.html");
    });
  }
});

supabaseClient?.auth.onAuthStateChange(event => {
  if (event === "SIGNED_OUT") {
    window.location.replace("./login.html");
  }
});
