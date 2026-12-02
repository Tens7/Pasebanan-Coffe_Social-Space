
import { db } from "./firebase.js";
import { adminAuthReady } from "./auth.js";

import {
  collection,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const $ = (id) => document.getElementById(id);

let orders = [];
let orderItems = [];
let payments = [];
let tables = [];

const ORDER_STATUSES = [
  "Menunggu Konfirmasi",
  "Diproses",
  "Siap Diambil",
  "Selesai",
  "Dibatalkan"
];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "-";

  const date = value?.toDate
    ? value.toDate()
    : new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function statusClass(status) {
  return String(status || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function showError(message) {
  alert(message);
}

async function loadAdminData() {
  try {
    const [
      orderSnapshot,
      itemSnapshot,
      paymentSnapshot,
      tableSnapshot
    ] = await Promise.all([
      getDocs(collection(db, "orders")),
      getDocs(collection(db, "order_items")),
      getDocs(collection(db, "payments")),
      getDocs(collection(db, "cafe_tables"))
    ]);

    orders = orderSnapshot.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    orderItems = itemSnapshot.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    payments = paymentSnapshot.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    tables = tableSnapshot.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    orders.sort((a, b) => {
      const dateA = a.created_at?.toDate
        ? a.created_at.toDate().getTime()
        : new Date(a.created_at || 0).getTime();

      const dateB = b.created_at?.toDate
        ? b.created_at.toDate().getTime()
        : new Date(b.created_at || 0).getTime();

      return dateB - dateA;
    });

    payments.sort((a, b) => {
      const dateA = a.created_at?.toDate
        ? a.created_at.toDate().getTime()
        : new Date(a.created_at || 0).getTime();

      const dateB = b.created_at?.toDate
        ? b.created_at.toDate().getTime()
        : new Date(b.created_at || 0).getTime();

      return dateB - dateA;
    });

    renderDashboard();
    renderOrders();
    renderPayments();
    renderTables();

  } catch (error) {
    console.error("Gagal memuat data admin:", error);
    showError("Gagal mengambil data Firebase. Periksa koneksi dan Firestore Rules.");
  }
}

// DASHBOARD
function renderDashboard() {
  const pending = orders.filter((order) =>
    !["Selesai", "Dibatalkan"].includes(order.status)
  );

  const unpaid = payments.filter((payment) =>
    payment.status !== "Lunas"
  );

  if ($("totalOrders")) {
    $("totalOrders").textContent = orders.length;
  }

  if ($("pendingOrders")) {
    $("pendingOrders").textContent = pending.length;
  }

  if ($("totalPayments")) {
    $("totalPayments").textContent = formatRupiah(
      payments
        .filter((payment) => payment.status === "Lunas")
        .reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
    );
  }

  if ($("availableTables")) {
    $("availableTables").textContent = tables.filter((table) =>
      String(table.status || "").toLowerCase() === "tersedia"
    ).length;
  }

  const recentContainer = $("recentOrders");

  if (recentContainer) {
    const recent = orders.slice(0, 5);

    recentContainer.innerHTML = recent.length
      ? recent.map((order) => `
          <div class="recent-order-item">
            <div>
              <strong>${escapeHTML(order.order_number || order.id)}</strong>
              <p>${escapeHTML(order.customer_name || "Pelanggan")}</p>
            </div>
            <span class="status-badge ${statusClass(order.status)}">
              ${escapeHTML(order.status || "Belum ada status")}
            </span>
          </div>
        `).join("")
      : "<p>Belum ada pesanan.</p>";
  }
}

// PESANAN
function renderOrders() {
  const container = $("allOrders");
  if (!container) return;

  container.innerHTML = orders.length
    ? orders.map((order) => `
        <div class="order-card">
          <div class="order-card-header">
            <div>
              <h3>${escapeHTML(order.order_number || order.id)}</h3>
              <p>${escapeHTML(order.customer_name || "Pelanggan")}</p>
            </div>

            <span class="status-badge ${statusClass(order.status)}">
              ${escapeHTML(order.status || "-")}
            </span>
          </div>

          <div class="order-card-info">
            <span>Meja: ${escapeHTML(order.table_number || "-")}</span>
            <span>${escapeHTML(order.area || "-")}</span>
            <span>${formatDate(order.created_at)}</span>
            <strong>${formatRupiah(order.total)}</strong>
          </div>

          <div class="order-card-actions">
            <button type="button" data-detail="${escapeHTML(order.id)}">
              Detail
            </button>

            <select data-status="${escapeHTML(order.id)}">
              ${ORDER_STATUSES.map((status) => `
                <option value="${escapeHTML(status)}"
                  ${order.status === status ? "selected" : ""}>
                  ${escapeHTML(status)}
                </option>
              `).join("")}
            </select>
          </div>
        </div>
      `).join("")
    : "<p>Belum ada pesanan masuk.</p>";

  container.querySelectorAll("[data-detail]").forEach((button) => {
    button.addEventListener("click", () => {
      showOrderDetail(button.dataset.detail);
    });
  });

  container.querySelectorAll("[data-status]").forEach((select) => {
    select.addEventListener("change", async () => {
      await updateOrderStatus(select.dataset.status, select.value);
    });
  });
}

async function updateOrderStatus(orderId, status) {
  if (!ORDER_STATUSES.includes(status)) return;

  try {
    await updateDoc(doc(db, "orders", orderId), {
      status,
      updated_at: serverTimestamp()
    });

    await loadAdminData();
  } catch (error) {
    console.error("Gagal memperbarui pesanan:", error);
    showError("Status pesanan gagal diperbarui.");
  }
}

// DETAIL PESANAN
function showOrderDetail(orderId) {
  const order = orders.find((item) => item.id === orderId);
  if (!order) return;

  const items = orderItems.filter((item) =>
    item.order_id === orderId
  );

  const itemHTML = items.length
    ? items.map((item) => `
        <div class="detail-item">
          <div>
            <strong>${escapeHTML(item.product_name || "Menu")}</strong>
            <p>Jumlah: ${Number(item.quantity || 0)}</p>
            <p>${escapeHTML(
              typeof item.customizations === "string"
                ? item.customizations
                : JSON.stringify(item.customizations || {})
            )}</p>
            <p>${escapeHTML(item.item_note || "")}</p>
          </div>
          <strong>${formatRupiah(item.subtotal)}</strong>
        </div>
      `).join("")
    : "<p>Detail menu belum tersedia.</p>";

  const modal = document.createElement("div");
  modal.className = "order-detail-modal";

  modal.innerHTML = `
    <div class="order-detail-content">
      <button type="button" class="modal-close">&times;</button>

      <h2>Detail Pesanan</h2>

      <p><strong>Nomor:</strong> ${escapeHTML(order.order_number || order.id)}</p>
      <p><strong>Nama:</strong> ${escapeHTML(order.customer_name || "-")}</p>
      <p><strong>Meja:</strong> ${escapeHTML(order.table_number || "-")}</p>
      <p><strong>Area:</strong> ${escapeHTML(order.area || "-")}</p>
      <p><strong>Tanggal:</strong> ${formatDate(order.created_at)}</p>
      <p><strong>Status:</strong> ${escapeHTML(order.status || "-")}</p>
      <p><strong>Catatan:</strong> ${escapeHTML(order.order_note || "-")}</p>

      <hr>

      <h3>Daftar Menu</h3>
      ${itemHTML}

      <hr>

      <h3>Total: ${formatRupiah(order.total)}</h3>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector(".modal-close").addEventListener("click", () => {
    modal.remove();
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.remove();
  });
}

// PEMBAYARAN
function renderPayments() {
  const container = $("allPayments");
  if (!container) return;

  container.innerHTML = payments.length
    ? payments.map((payment) => `
        <div class="payment-card">
          <div>
            <h3>${escapeHTML(payment.order_id || "-")}</h3>
            <p>Metode: ${escapeHTML(payment.payment_method || "-")}</p>
            <p>Jumlah: ${formatRupiah(payment.amount)}</p>
            <p>Status: ${escapeHTML(payment.status || "-")}</p>
            <p>${formatDate(payment.created_at)}</p>
          </div>

          ${payment.status !== "Lunas" ? `
            <button type="button" data-verify="${escapeHTML(payment.id)}">
              Verifikasi
            </button>
          ` : "<span class='status-badge'>Lunas</span>"}
        </div>
      `).join("")
    : "<p>Belum ada pembayaran.</p>";

  container.querySelectorAll("[data-verify]").forEach((button) => {
    button.addEventListener("click", async () => {
      await verifyPayment(button.dataset.verify);
    });
  });
}

async function verifyPayment(paymentId) {
  if (!confirm("Verifikasi pembayaran ini sebagai lunas?")) return;

  try {
    await updateDoc(doc(db, "payments", paymentId), {
      status: "Lunas",
      verified_at: serverTimestamp()
    });

    await loadAdminData();
  } catch (error) {
    console.error("Gagal verifikasi pembayaran:", error);
    showError("Pembayaran gagal diverifikasi.");
  }
}

// MEJA
function renderTables() {
  const container = $("tableManagement");
  if (!container) return;

  container.innerHTML = tables.length
    ? tables.map((table) => `
        <div class="table-card">
          <h3>Meja ${escapeHTML(table.table_number || table.id)}</h3>
          <p>${escapeHTML(table.area || "-")}</p>
          <span class="status-badge ${statusClass(table.status)}">
            ${escapeHTML(table.status || "-")}
          </span>
        </div>
      `).join("")
    : "<p>Data meja belum tersedia di Firestore.</p>";
}

// REFRESH
$("refreshOrders")?.addEventListener("click", loadAdminData);

// NAVIGASI SIDEBAR
document.querySelectorAll("[data-section]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = button.dataset.section;

    document.querySelectorAll(".admin-section").forEach((section) => {
      section.classList.toggle("active", section.id === target);
    });

    document.querySelectorAll("[data-section]").forEach((item) => {
      item.classList.toggle("active", item === button);
    });
  });
});

// MULAI SETELAH ADMIN TERVERIFIKASI
adminAuthReady.then((authorized) => {
  if (!authorized) return;

  loadAdminData();

  setInterval(() => {
    loadAdminData();
  }, 15000);
});
