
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
  "Menunggu Pembayaran",
  "Menunggu Verifikasi Pembayaran",
  "Menunggu Konfirmasi",
  "Pesanan Diterima",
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

function rupiah(value) {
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

function getStatusClass(status) {
  return String(status || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getOrderItems(orderId) {
  return orderItems.filter((item) => item.order_id === orderId);
}

// ======================================
// AMBIL DATA FIREBASE
// ======================================

async function loadAdminData() {
  try {
    const [orderData, itemData, paymentData, tableData] =
      await Promise.all([
        getDocs(collection(db, "orders")),
        getDocs(collection(db, "order_items")),
        getDocs(collection(db, "payments")),
        getDocs(collection(db, "cafe_tables"))
      ]);

    orders = orderData.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    orderItems = itemData.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    payments = paymentData.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    tables = tableData.docs.map((item) => ({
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

    renderDashboard();
    renderOrders();
    renderPayments();
    renderTables();

  } catch (error) {
    console.error("Gagal memuat data:", error);
    alert("Data gagal dimuat. Periksa Firestore Rules dan koneksi Firebase.");
  }
}

// ======================================
// DASHBOARD
// ======================================

function renderDashboard() {
  const pending = orders.filter((order) =>
    !["Selesai", "Dibatalkan"].includes(order.status)
  );

  const paidPayments = payments.filter(
    (payment) => payment.status === "Lunas"
  );

const availableTables = tables.filter((table) => {
  const status = String(table.status || "").trim().toLowerCase();

  return status === "available" || status === "tersedia";
});

  $("totalOrders").textContent = orders.length;
  $("pendingOrders").textContent = pending.length;

  $("totalPayments").textContent = rupiah(
    paidPayments.reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    )
  );

  $("availableTables").textContent = availableTables.length;

  $("orderBadge").textContent = pending.length;

  const recentContainer = $("recentOrders");

  recentContainer.innerHTML = orders.length
    ? orders.slice(0, 5).map((order) => `
        <tr>
          <td>${escapeHTML(order.order_number || order.id)}</td>
          <td>${escapeHTML(order.customer_name || "-")}</td>
          <td>${escapeHTML(order.table_number || "-")}</td>
          <td>${rupiah(order.total)}</td>
          <td>
            <span class="status-badge ${getStatusClass(order.status)}">
              ${escapeHTML(order.status || "-")}
            </span>
          </td>
        </tr>
      `).join("")
    : `<tr><td colspan="5">Belum ada pesanan.</td></tr>`;
}

// ======================================
// MANAJEMEN PESANAN
// ======================================

function renderOrders() {
  const container = $("allOrders");

  container.innerHTML = orders.length
    ? orders.map((order) => `
        <tr>
          <td>${escapeHTML(order.order_number || order.id)}</td>
          <td>${escapeHTML(order.customer_name || "-")}</td>
          <td>${escapeHTML(order.table_number || "-")}</td>
          <td>${rupiah(order.total)}</td>
          <td>
            <span class="status-badge ${getStatusClass(order.status)}">
              ${escapeHTML(order.status || "-")}
            </span>
          </td>
          <td>
            <div class="action-buttons">
              <button
                class="detail-button"
                data-detail="${escapeHTML(order.id)}"
                type="button"
              >
                Detail
              </button>

              <select
                class="status-select"
                data-status="${escapeHTML(order.id)}"
              >
                ${ORDER_STATUSES.map((status) => `
                  <option value="${escapeHTML(status)}"
                    ${order.status === status ? "selected" : ""}>
                    ${escapeHTML(status)}
                  </option>
                `).join("")}
              </select>
            </div>
          </td>
        </tr>
      `).join("")
    : `<tr><td colspan="6">Belum ada pesanan masuk.</td></tr>`;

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
    console.error("Gagal mengubah status:", error);
    alert("Status pesanan gagal diperbarui.");
  }
}

// ======================================
// DETAIL PESANAN
// ======================================

function showOrderDetail(orderId) {
  const order = orders.find((item) => item.id === orderId);
  if (!order) return;

  const items = getOrderItems(orderId);

  const modal = document.createElement("div");
  modal.className = "order-detail-modal";

  modal.innerHTML = `
    <div class="order-detail-content">
      <button class="modal-close" type="button">&times;</button>

      <h2>Detail Pesanan</h2>

      <p><strong>Nomor:</strong> ${escapeHTML(order.order_number || order.id)}</p>
      <p><strong>Pelanggan:</strong> ${escapeHTML(order.customer_name || "-")}</p>
      <p><strong>Meja:</strong> ${escapeHTML(order.table_number || "-")}</p>
      <p><strong>Area:</strong> ${escapeHTML(order.area || "-")}</p>
      <p><strong>Tanggal:</strong> ${formatDate(order.created_at)}</p>
      <p><strong>Status:</strong> ${escapeHTML(order.status || "-")}</p>
      <p><strong>Catatan:</strong> ${escapeHTML(order.order_note || "-")}</p>

      <hr>

      <h3>Daftar Menu</h3>

      ${
        items.length
          ? items.map((item) => `
              <div class="detail-item">
                <div>
                  <strong>${escapeHTML(item.product_name || "-")}</strong>
                  <p>Jumlah: ${Number(item.quantity || 0)}</p>
                  <p>Harga: ${rupiah(item.price)}</p>
                  <p>Catatan: ${escapeHTML(item.item_note || "-")}</p>
                </div>
                <strong>${rupiah(item.subtotal)}</strong>
              </div>
            `).join("")
          : "<p>Belum ada detail menu.</p>"
      }

      <hr>

      <h3>Total: ${rupiah(order.total)}</h3>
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

// ======================================
// MANAJEMEN PEMBAYARAN
// ======================================

function renderPayments() {
  const container = $("allPayments");

  container.innerHTML = payments.length
    ? payments.map((payment) => `
        <tr>
          <td>${escapeHTML(payment.order_id || "-")}</td>
          <td>${escapeHTML(payment.payment_method || "-")}</td>
          <td>${rupiah(payment.amount)}</td>
          <td>
            <span class="status-badge ${getStatusClass(payment.status)}">
              ${escapeHTML(payment.status || "-")}
            </span>
          </td>
          <td>
            ${
              payment.status === "Lunas"
                ? "Terverifikasi"
                : `
                  <button
                    class="verify-button"
                    data-verify="${escapeHTML(payment.id)}"
                    type="button"
                  >
                    Verifikasi
                  </button>
                `
            }
          </td>
        </tr>
      `).join("")
    : `<tr><td colspan="5">Belum ada pembayaran.</td></tr>`;

  container.querySelectorAll("[data-verify]").forEach((button) => {
    button.addEventListener("click", async () => {
      await verifyPayment(button.dataset.verify);
    });
  });
}

async function verifyPayment(paymentId) {
  if (!confirm("Verifikasi pembayaran ini?")) return;

  try {
    await updateDoc(doc(db, "payments", paymentId), {
      status: "Lunas",
      verified_at: serverTimestamp()
    });

    await loadAdminData();

  } catch (error) {
    console.error("Gagal memverifikasi pembayaran:", error);
    alert("Pembayaran gagal diverifikasi.");
  }
}

// ======================================
// MANAJEMEN MEJA
// ======================================

function renderTables() {
  const container = $("tableManagement");

  container.innerHTML = tables.length
    ? `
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
            ${tables.map((table) => `
              <tr>
                <td>${escapeHTML(table.table_number || table.id)}</td>
                <td>${escapeHTML(table.area || "-")}</td>
                <td>
                  <span class="status-badge ${getStatusClass(table.status)}">
                    ${escapeHTML(table.status || "-")}
                  </span>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `
    : "<p>Data meja belum tersedia.</p>";
}

// ======================================
// NAVIGASI HALAMAN
// ======================================

function setupNavigation() {
  const navItems = document.querySelectorAll(".nav-item");
  const pages = document.querySelectorAll(".page");
  const pageTitle = $("pageTitle");

  function openPage(pageName) {
    pages.forEach((page) => {
      page.classList.toggle("active", page.id === pageName);
    });

    navItems.forEach((item) => {
      item.classList.toggle("active", item.dataset.page === pageName);
    });

    if (pageTitle) {
      const activeItem = [...navItems].find(
        (item) => item.dataset.page === pageName
      );

      pageTitle.textContent = activeItem
        ? activeItem.textContent.trim()
        : "Dashboard";
    }
  }

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      openPage(item.dataset.page);
    });
  });

  document.querySelectorAll("[data-goto]").forEach((button) => {
    button.addEventListener("click", () => {
      openPage(button.dataset.goto);
    });
  });
}

// ======================================
// MULAI DASHBOARD
// ======================================

$("refreshOrders")?.addEventListener("click", loadAdminData);

setupNavigation();

adminAuthReady.then((authorized) => {
  if (!authorized) return;

  loadAdminData();

  setInterval(loadAdminData, 15000);
});

