import { db } from "./firebase.js";

import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  serverTimestamp,
  writeBatch
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// =====================================
// ELEMENT DAN STATE
// =====================================

const $ = (id) => document.getElementById(id);

let orders = [];
let orderItems = [];
let payments = [];
let tables = [];
let loading = false;
let toastTimer;

const orderStatuses = [
  "Menunggu Konfirmasi",
  "Menunggu Verifikasi Pembayaran",
  "Menunggu Pembayaran",
  "Pesanan Diterima",
  "Diproses",
  "Siap Diambil",
  "Selesai",
  "Dibatalkan"
];

const areaNames = {
  Indoor1: "Indoor Non-Smoking",
  Indoor2: "Indoor Smoking",
  Outdoor: "Outdoor Smoking"
};

// =====================================
// HELPER
// =====================================

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function rupiah(value = 0) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function getDate(value) {
  if (!value) return "-";

  try {
    const date = value.toDate
      ? value.toDate()
      : new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  } catch {
    return "-";
  }
}

function statusClass(status = "") {
  const value = status.toLowerCase();

  if (value === "lunas" || value === "selesai" || value === "available") {
    return "green";
  }

  if (value.includes("menunggu") || value === "belum dibayar") {
    return "yellow";
  }

  if (value === "dibatalkan" || value === "occupied" || value === "terisi") {
    return "red";
  }

  return "blue";
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function getPayment(orderId) {
  return payments.find(payment => payment.order_id === orderId);
}

function getItems(orderId) {
  return orderItems.filter(item => item.order_id === orderId);
}

function getAreaName(area) {
  return areaNames[area] || area || "-";
}

// =====================================
// REALTIME FIRESTORE
// =====================================

let unsubscribers = [];

function sortOrders() {
  orders.sort((a, b) => {
    const dateA = a.created_at?.toMillis?.() || 0;
    const dateB = b.created_at?.toMillis?.() || 0;
    return dateB - dateA;
  });
}

function renderAllData() {
  sortOrders();

  renderDashboard();
  renderOrders();
  renderPayments();
  renderTables();
}

function startRealtimeListeners() {
  const refreshButton = $("refreshOrders");

  refreshButton.disabled = true;
  refreshButton.textContent = "Menghubungkan...";

  // PESANAN
  const ordersListener = onSnapshot(
    collection(db, "orders"),
    snapshot => {
      orders = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      renderAllData();

      refreshButton.disabled = false;
      refreshButton.innerHTML = "↻ <span>Refresh data</span>";
    },
    error => {
      console.error("Realtime orders gagal:", error);
      showToast("Gagal mengambil data pesanan.");
      refreshButton.disabled = false;
    }
  );

  // DETAIL MENU
  const itemsListener = onSnapshot(
    collection(db, "order_items"),
    snapshot => {
      orderItems = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      renderAllData();
    },
    error => {
      console.error("Realtime order_items gagal:", error);
      showToast("Gagal mengambil detail pesanan.");
    }
  );

  // PEMBAYARAN
  const paymentsListener = onSnapshot(
    collection(db, "payments"),
    snapshot => {
      payments = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      renderAllData();
    },
    error => {
      console.error("Realtime payments gagal:", error);
      showToast("Gagal mengambil data pembayaran.");
    }
  );

  // MEJA
  const tablesListener = onSnapshot(
    collection(db, "cafe_tables"),
    snapshot => {
      tables = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      renderAllData();
    },
    error => {
      console.error("Realtime meja gagal:", error);
      showToast("Gagal mengambil data meja.");
    }
  );

  unsubscribers = [
    ordersListener,
    itemsListener,
    paymentsListener,
    tablesListener
  ];
}

// Tombol refresh hanya untuk menggambar ulang data terbaru
function refreshAdminData() {
  renderAllData();
  showToast("Data sudah diperbarui otomatis melalui Firebase.");
}

// =====================================
// DASHBOARD
// =====================================

function renderDashboard() {
  const activeOrders = orders.filter(order =>
    !["Selesai", "Dibatalkan"].includes(order.status)
  );

  const revenue = payments
    .filter(payment => payment.status === "Lunas")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  const availableTables = tables.filter(table =>
    ["available", "tersedia"].includes(
      String(table.status || "").toLowerCase()
    )
  ).length;

  $("totalOrders").textContent = orders.length;
  $("pendingOrders").textContent = activeOrders.length;
  $("totalPayments").textContent = rupiah(revenue);
  $("availableTables").textContent = availableTables;

  $("orderBadge").textContent = orders.filter(order =>
    !["Selesai", "Dibatalkan"].includes(order.status)
  ).length;

  $("recentOrders").innerHTML = renderOrderTable(
    orders.slice(0, 6),
    true
  );
}

// =====================================
// TABEL PESANAN
// =====================================

function renderOrderTable(data, compact = false) {
  if (!data.length) {
    return '<div class="empty-state">Belum ada pesanan masuk.</div>';
  }

  return `
    <table>
      <thead>
        <tr>
          <th>NO. PESANAN</th>
          <th>PELANGGAN</th>
          <th>MEJA</th>
          <th>TOTAL</th>
          <th>STATUS</th>
          <th>AKSI</th>
        </tr>
      </thead>
      <tbody>
        ${data.map(order => `
          <tr>
            <td><strong>${escapeHTML(order.order_number || order.id)}</strong></td>
            <td>${escapeHTML(order.customer_name || "-")}</td>
            <td>${escapeHTML(order.table_number || "-")}<br>
              <small>${escapeHTML(getAreaName(order.area))}</small>
            </td>
            <td>${rupiah(order.total)}</td>
            <td>
              <span class="status ${statusClass(order.status)}">
                ${escapeHTML(order.status || "-")}
              </span>
            </td>
            <td>
              <button class="detail-button" data-detail="${escapeHTML(order.id)}">
                Detail
              </button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function renderOrders() {
  $("allOrders").innerHTML = renderOrderTable(orders);
}

// =====================================
// DETAIL PESANAN
// =====================================

function openOrderDetail(orderId) {
  const order = orders.find(item => item.id === orderId);
  if (!order) return;

  const items = getItems(orderId);
  const payment = getPayment(orderId);

  $("orderDetailContent").innerHTML = `
    <div class="detail-grid">
      <div class="detail-box">
        <small>Nomor pesanan</small>
        <strong>${escapeHTML(order.order_number || order.id)}</strong>
      </div>
      <div class="detail-box">
        <small>Nama pelanggan</small>
        <strong>${escapeHTML(order.customer_name || "-")}</strong>
      </div>
      <div class="detail-box">
        <small>Nomor meja</small>
        <strong>${escapeHTML(order.table_number || "-")}</strong>
      </div>
      <div class="detail-box">
        <small>Area</small>
        <strong>${escapeHTML(getAreaName(order.area))}</strong>
      </div>
      <div class="detail-box">
        <small>Metode pembayaran</small>
        <strong>${escapeHTML(order.payment_method || "-")}</strong>
      </div>
      <div class="detail-box">
        <small>Status pembayaran</small>
        <strong>${escapeHTML(payment?.status || "-")}</strong>
      </div>
      <div class="detail-box">
        <small>Status pesanan</small>
        <strong>${escapeHTML(order.status || "-")}</strong>
      </div>
      <div class="detail-box">
        <small>Waktu pesanan</small>
        <strong>${escapeHTML(getDate(order.created_at))}</strong>
      </div>
    </div>

    <div class="detail-items">
      <h3>Menu yang dipesan</h3>

      ${items.length ? items.map(item => {
        const customizations = Array.isArray(item.customizations)
          ? item.customizations.join(", ")
          : String(item.customizations || "-");

        return `
          <div class="detail-item">
            <strong>${escapeHTML(item.product_name || "Menu")} × ${Number(item.quantity || 0)}</strong>
            <span style="float:right">${rupiah(item.subtotal)}</span>
            <small>
              Harga satuan: ${rupiah(item.price)}<br>
              Pilihan: ${escapeHTML(customizations || "-")}<br>
              Catatan: ${escapeHTML(item.item_note || "-")}
            </small>
          </div>
        `;
      }).join("") : '<div class="empty-state">Detail menu tidak ditemukan.</div>'}

      <div class="detail-total">
        <span>Total pembayaran</span>
        <span>${rupiah(order.total)}</span>
      </div>

      <div class="detail-item">
        <strong>Catatan pesanan</strong>
        <small>${escapeHTML(order.order_note || "-")}</small>
      </div>
    </div>
  `;

  $("detailModal").classList.add("open");
}

// =====================================
// UPDATE STATUS PESANAN
// =====================================

async function updateOrderStatus(orderId, newStatus) {
  const order = orders.find(item => item.id === orderId);
  if (!order || !orderStatuses.includes(newStatus)) return;

  const payment = getPayment(orderId);

  const requiresPaid = [
    "Diproses",
    "Siap Diambil",
    "Selesai"
  ].includes(newStatus);

  if (
    requiresPaid &&
    order.payment_method === "QRIS" &&
    payment?.status !== "Lunas"
  ) {
    showToast("Verifikasi pembayaran QRIS terlebih dahulu.");
    renderOrders();
    return;
  }

  try {
    await updateDoc(doc(db, "orders", orderId), {
      status: newStatus,
      updated_at: serverTimestamp()
    });

    order.status = newStatus;
    renderDashboard();
    renderOrders();
    showToast("Status pesanan berhasil diperbarui.");
  } catch (error) {
    console.error("Update status gagal:", error);
    showToast("Gagal mengubah status pesanan.");
  }
}

// =====================================
// PEMBAYARAN
// =====================================

function renderPayments() {
  if (!payments.length) {
    $("allPayments").innerHTML =
      '<div class="empty-state">Belum ada data pembayaran.</div>';
    return;
  }

  $("allPayments").innerHTML = `
    <table>
      <thead>
        <tr>
          <th>PESANAN</th>
          <th>METODE</th>
          <th>NOMINAL</th>
          <th>STATUS</th>
          <th>WAKTU</th>
          <th>AKSI</th>
        </tr>
      </thead>
      <tbody>
        ${payments.map(payment => {
          const order = orders.find(item => item.id === payment.order_id);

          return `
            <tr>
              <td><strong>${escapeHTML(order?.order_number || payment.order_id || "-")}</strong></td>
              <td>${escapeHTML(payment.payment_method || "-")}</td>
              <td>${rupiah(payment.amount)}</td>
              <td>
                <span class="status ${statusClass(payment.status)}">
                  ${escapeHTML(payment.status || "-")}
                </span>
              </td>
              <td>${escapeHTML(getDate(payment.created_at))}</td>
              <td>
                ${
                  payment.status === "Lunas"
                    ? '<span class="status green">Terverifikasi</span>'
                    : payment.payment_method === "QRIS"
                      ? `<button class="verify-button" data-verify="${escapeHTML(payment.id)}">Verifikasi</button>`
                      : '<span class="status yellow">Tunai di kasir</span>'
                }
              </td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

async function verifyPayment(paymentId) {
  const payment = payments.find(item => item.id === paymentId);
  if (!payment || payment.status === "Lunas") return;

  if (payment.payment_method !== "QRIS") {
    showToast("Pembayaran tunai perlu dikonfirmasi saat diterima kasir.");
    return;
  }

  const confirmed = confirm(
    "Pastikan pembayaran QRIS sudah diterima. Verifikasi pembayaran ini?"
  );

  if (!confirmed) return;

  try {
    const batch = writeBatch(db);

    batch.update(doc(db, "payments", paymentId), {
      status: "Lunas",
      verified_at: serverTimestamp()
    });

    const order = orders.find(item => item.id === payment.order_id);

    if (order) {
      const nextStatus = [
        "Menunggu Verifikasi Pembayaran",
        "Menunggu Pembayaran"
      ].includes(order.status)
        ? "Pesanan Diterima"
        : order.status;

      batch.update(doc(db, "orders", order.id), {
        status: nextStatus,
        updated_at: serverTimestamp()
      });
    }

    await batch.commit();

    showToast("Pembayaran berhasil diverifikasi.");
    await loadAdminData();

  } catch (error) {
    console.error("Verifikasi pembayaran gagal:", error);
    showToast("Gagal memverifikasi pembayaran.");
  }
}

// =====================================
// MANAJEMEN MEJA
// =====================================

function renderTables() {
  const areas = ["Indoor1", "Indoor2", "Outdoor"];

  $("tableManagement").innerHTML = areas.map(area => {
    const areaTables = tables.filter(table => table.area === area);

    return `
      <div class="area-block">
        <h3>${escapeHTML(areaNames[area])}</h3>

        ${
          areaTables.length
            ? `<div class="table-cards">
                ${areaTables.map(table => {
                  const status = String(table.status || "available").toLowerCase();
                  const occupied = [
                    "occupied", "booked", "reserved",
                    "unavailable", "terisi", "dipesan"
                  ].includes(status);

                  return `
                    <div class="table-card">
                      <div>
                        <strong>Meja ${escapeHTML(table.table_number || "-")}</strong><br>
                        <span class="status ${occupied ? "red" : "green"}">
                          ${occupied ? "Terisi" : "Tersedia"}
                        </span>
                      </div>

                      <select class="table-status-select"
                        data-table="${escapeHTML(table.id)}">
                        <option value="available" ${!occupied ? "selected" : ""}>Tersedia</option>
                        <option value="occupied" ${occupied ? "selected" : ""}>Terisi</option>
                      </select>
                    </div>
                  `;
                }).join("")}
              </div>`
            : '<div class="empty-state">Belum ada meja di area ini.</div>'
        }
      </div>
    `;
  }).join("");
}

async function updateTableStatus(tableId, status) {
  const table = tables.find(item => item.id === tableId);
  if (!table) return;

  try {
    await updateDoc(doc(db, "cafe_tables", tableId), {
      status,
      updated_at: serverTimestamp()
    });

    table.status = status;
    renderDashboard();
    renderTables();
    showToast("Status meja berhasil diperbarui.");
  } catch (error) {
    console.error("Update meja gagal:", error);
    showToast("Gagal mengubah status meja.");
    renderTables();
  }
}

// =====================================
// NAVIGASI HALAMAN
// =====================================

function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === `page-${pageName}`);
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageName);
  });

  const titles = {
    dashboard: "Dashboard",
    orders: "Daftar Pesanan",
    payments: "Pembayaran",
    tables: "Manajemen Meja"
  };

  $("pageTitle").textContent = titles[pageName] || "Dashboard";
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-goto]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.goto));
});

// =====================================
// EVENT DELEGATION
// =====================================

$("allOrders").addEventListener("click", event => {
  const button = event.target.closest("[data-detail]");
  if (button) openOrderDetail(button.dataset.detail);
});

$("recentOrders").addEventListener("click", event => {
  const button = event.target.closest("[data-detail]");
  if (button) openOrderDetail(button.dataset.detail);
});

$("allPayments").addEventListener("click", event => {
  const button = event.target.closest("[data-verify]");
  if (button) verifyPayment(button.dataset.verify);
});

$("tableManagement").addEventListener("change", event => {
  const select = event.target.closest("[data-table]");
  if (select) updateTableStatus(select.dataset.table, select.value);
});

$("closeDetail").addEventListener("click", () => {
  $("detailModal").classList.remove("open");
});

$("detailModal").addEventListener("click", event => {
  if (event.target === $("detailModal")) {
    $("detailModal").classList.remove("open");
  }
});

$("refreshOrders").addEventListener("click", refreshAdminData);

// =====================================
// MULAI APLIKASI
// =====================================

function startAdmin() {
  startRealtimeListeners();
}

startAdmin();

window.addEventListener("beforeunload", () => {
  unsubscribers.forEach(unsubscribe => unsubscribe());
});

startAdmin();
