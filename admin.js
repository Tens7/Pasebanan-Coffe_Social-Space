
// =============================================
// PASEBANAN ADMIN DASHBOARD
// =============================================

const money = value => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
}).format(Number(value) || 0);

const escapeHTML = value => String(value ?? "-").replace(/[&<>"']/g, char => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;"
})[char]);

let ordersData = [];
let paymentsData = [];
let tablesData = [];


 // =============================================
 // NAVIGASI PANEL - FIX
 // =============================================

function openPage(page) {
  const target = document.getElementById(page);

  if (!target) {
    console.error("Halaman tidak ditemukan:", page);
    return;
  }

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  target.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  const titles = {
    dashboard: "Dashboard",
    orders: "Manajemen Pesanan",
    payments: "Pembayaran",
    menus: "Manajemen Menu",
    tables: "Manajemen Meja"
  };

  document.getElementById("pageTitle").textContent =
    titles[page] || "Dashboard";
}

// Event delegation: menangani klik menu dan tombol Lihat Semua
document.addEventListener("click", function(event) {
  const navButton = event.target.closest(".nav-item");
  const gotoButton = event.target.closest("[data-goto]");

  if (navButton) {
    event.preventDefault();
    openPage(navButton.dataset.page);
    return;
  }

  if (gotoButton) {
    event.preventDefault();
    openPage(gotoButton.dataset.goto);
  }
});

window.openPage = openPage;


// =============================================
// FORMAT STATUS
// =============================================

function statusClass(status) {
  const value = String(status || "").toLowerCase();

  if (
    value.includes("selesai") ||
    value.includes("paid") ||
    value.includes("lunas") ||
    value.includes("diterima")
  ) return "success";

  if (
    value.includes("batal") ||
    value.includes("failed") ||
    value.includes("gagal")
  ) return "danger";

  return "";
}

// =============================================
// AMBIL DATA DATABASE
// =============================================

async function loadAdminData() {
  if (typeof supabaseClient === "undefined") {
    console.error("Supabase belum tersedia.");
    showAdminError("Koneksi Supabase belum tersedia.");
    return;
  }

  const [ordersResult, paymentsResult, tablesResult] =
    await Promise.all([
      supabaseClient.from("orders").select("*"),
      supabaseClient.from("payments").select("*"),
      supabaseClient.from("cafe_tables").select("*")
    ]);

  if (ordersResult.error) {
    console.error("Gagal mengambil pesanan:", ordersResult.error);
    document.getElementById("allOrders").innerHTML =
      `<tr><td colspan="6">Gagal memuat pesanan. Periksa izin SELECT tabel orders.</td></tr>`;
  } else {
    ordersData = ordersResult.data || [];
  }

  if (paymentsResult.error) {
    console.error("Gagal mengambil pembayaran:", paymentsResult.error);
    document.getElementById("allPayments").innerHTML =
      `<tr><td colspan="5">Gagal memuat pembayaran. Periksa izin SELECT tabel payments.</td></tr>`;
  } else {
    paymentsData = paymentsResult.data || [];
  }

  if (tablesResult.error) {
    console.error("Gagal mengambil meja:", tablesResult.error);
    document.getElementById("tableManagement").textContent =
      "Gagal memuat data meja.";
  } else {
    tablesData = tablesResult.data || [];
  }

  renderDashboard();
  renderOrders();
  renderPayments();
  renderTables();
}

// =============================================
// DASHBOARD
// =============================================

function getOrderStatus(order) {
  return order.status || order.order_status || "Menunggu";
}

function getOrderNumber(order) {
  return order.order_number || order.id || "-";
}

function getCustomerName(order) {
  return order.customer_name || order.customer || "-";
}

function getTableNumber(order) {
  return order.table_number || order.table_id || order.table || "-";
}

function getOrderTotal(order) {
  return order.total_amount ?? order.total_price ?? order.total ?? 0;
}

function renderDashboard() {
  const pending = ordersData.filter(order => {
    const status = getOrderStatus(order).toLowerCase();
    return !status.includes("selesai") &&
      !status.includes("cancel") &&
      !status.includes("batal");
  }).length;

  const available = tablesData.filter(table =>
    ["available", "tersedia", "kosong"].includes(
      String(table.status || "").toLowerCase()
    )
  ).length;

  document.getElementById("totalOrders").textContent =
    ordersData.length;

  document.getElementById("pendingOrders").textContent = pending;

  document.getElementById("totalPayments").textContent =
    paymentsData.length;

  document.getElementById("availableTables").textContent =
    available;

  document.getElementById("orderBadge").textContent = pending;

  const recent = [...ordersData].reverse().slice(0, 5);

  document.getElementById("recentOrders").innerHTML =
    recent.length
      ? recent.map(order => `
        <tr>
          <td><strong>${escapeHTML(getOrderNumber(order))}</strong></td>
          <td>${escapeHTML(getCustomerName(order))}</td>
          <td>${escapeHTML(getTableNumber(order))}</td>
          <td>${money(getOrderTotal(order))}</td>
          <td>
            <span class="status ${statusClass(getOrderStatus(order))}">
              ${escapeHTML(getOrderStatus(order))}
            </span>
          </td>
        </tr>
      `).join("")
      : `<tr><td colspan="5">Belum ada pesanan masuk.</td></tr>`;
}

// =============================================
// DAFTAR PESANAN
// =============================================

function renderOrders() {
  const container = document.getElementById("allOrders");

  if (!ordersData.length) {
    container.innerHTML =
      `<tr><td colspan="6">Belum ada pesanan masuk.</td></tr>`;
    return;
  }

  container.innerHTML = [...ordersData].reverse().map(order => `
    <tr>
      <td><strong>${escapeHTML(getOrderNumber(order))}</strong></td>
      <td>${escapeHTML(getCustomerName(order))}</td>
      <td>${escapeHTML(getTableNumber(order))}</td>
      <td>${money(getOrderTotal(order))}</td>
      <td>
        <span class="status ${statusClass(getOrderStatus(order))}">
          ${escapeHTML(getOrderStatus(order))}
        </span>
      </td>
      <td>Data pesanan</td>
    </tr>
  `).join("");
}

// =============================================
// DAFTAR PEMBAYARAN
// =============================================

function renderPayments() {
  const container = document.getElementById("allPayments");

  if (!paymentsData.length) {
    container.innerHTML =
      `<tr><td colspan="5">Belum ada pembayaran.</td></tr>`;
    return;
  }

  container.innerHTML = [...paymentsData].reverse().map(payment => `
    <tr>
      <td>${escapeHTML(payment.order_id)}</td>
      <td>${escapeHTML(payment.payment_method)}</td>
      <td>${money(payment.amount)}</td>
      <td>
        <span class="status ${statusClass(payment.status)}">
          ${escapeHTML(payment.status)}
        </span>
      </td>
      <td>Menunggu integrasi verifikasi</td>
    </tr>
  `).join("");
}

// =============================================
// DAFTAR MEJA
// =============================================

function renderTables() {
  const container = document.getElementById("tableManagement");

  if (!tablesData.length) {
    container.innerHTML = "<p>Belum ada data meja.</p>";
    return;
  }

  container.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Nomor Meja</th>
            <th>Area</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${tablesData.map(table => `
            <tr>
              <td><strong>${escapeHTML(table.table_number)}</strong></td>
              <td>${escapeHTML(table.area)}</td>
              <td>
                <span class="status ${statusClass(table.status)}">
                  ${escapeHTML(table.status)}
                </span>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

// =============================================
// ERROR
// =============================================

function showAdminError(message) {
  document.getElementById("recentOrders").innerHTML =
    `<tr><td colspan="5">${escapeHTML(message)}</td></tr>`;
}

// =============================================
// REFRESH
// =============================================

document.getElementById("refreshOrders").addEventListener(
  "click",
  loadAdminData
);

// =============================================
// MULAI
// =============================================

loadAdminData();

console.log("PASEBANAN Admin Dashboard siap!");
