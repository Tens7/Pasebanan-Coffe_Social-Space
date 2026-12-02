
import { db } from "./firebase.js";
import { adminAuthReady } from "./auth.js";

import {
  collection,
  getDocs,
  doc,
  updateDoc,
  writeBatch,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ==========================================
// PASEBANAN ADMIN DASHBOARD
// Firebase Authentication + Cloud Firestore
// ==========================================

const $ = (id) => document.getElementById(id);

let orders = [];
let orderItems = [];
let payments = [];
let tables = [];

let isLoading = false;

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

// ==========================================
// HELPER
// ==========================================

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

function statusClass(status) {
  const value = String(status || "").toLowerCase();

  if (
    value.includes("lunas") ||
    value.includes("selesai") ||
    value.includes("diterima") ||
    value.includes("tersedia")
  ) {
    return "success";
  }

  if (
    value.includes("batal") ||
    value.includes("ditolak") ||
    value.includes("terisi")
  ) {
    return "danger";
  }

  return "pending";
}

function getOrderItems(orderId) {
  return orderItems.filter((item) => item.order_id === orderId);
}

function getOrder(orderId) {
  return orders.find((order) => order.id === orderId);
}

function getPayment(orderId) {
  return payments.find((payment) => payment.order_id === orderId);
}

function showError(message, error) {
  console.error(message, error);
  alert(message);
}

// ==========================================
// LOAD FIRESTORE
// ==========================================

async function loadAdminData() {
  if (isLoading) return;

  isLoading = true;

  const refreshButton = $("refreshOrders");

  if (refreshButton) {
    refreshButton.disabled = true;
  }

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

    orders = orderSnapshot.docs.map((snapshot) => ({
      id: snapshot.id,
      ...snapshot.data()
    }));

    orderItems = itemSnapshot.docs.map((snapshot) => ({
      id: snapshot.id,
      ...snapshot.data()
    }));

    payments = paymentSnapshot.docs.map((snapshot) => ({
      id: snapshot.id,
      ...snapshot.data()
    }));

    tables = tableSnapshot.docs.map((snapshot) => ({
      id: snapshot.id,
      ...snapshot.data()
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
    showError(
      "Data admin gagal dimuat. Periksa koneksi dan Firestore Rules.",
      error
    );
  } finally {
    isLoading = false;

    if (refreshButton) {
      refreshButton.disabled = false;
    }
  }
}

// ==========================================
// DASHBOARD
// ==========================================

function renderDashboard() {
  const pendingOrders = orders.filter((order) =>
    !["Selesai", "Dibatalkan"].includes(order.status)
  );

  const paidPayments = payments.filter(
    (payment) => payment.status === "Lunas"
  );

  const totalRevenue = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const availableTables = tables.filter((table) => {
    const status = String(table.status || "").toLowerCase();

    return [
      "available",
      "tersedia"
    ].includes(status);
  });

  $("totalOrders").textContent = orders.length;
  $("pendingOrders").textContent = pendingOrders.length;
  $("totalPayments").textContent = rupiah(totalRevenue);
  $("availableTables").textContent = availableTables.length;
  $("orderBadge").textContent = pendingOrders.length;

  const recentContainer = $("recentOrders");

  if (!recentContainer) return;

  recentContainer.innerHTML = orders.length
    ? orders.slice(0, 5).map((order) => `
        <tr>
          <td><strong>${escapeHTML(order.order_number || order.id)}</strong></td>
          <td>${escapeHTML(order.customer_name || "-")}</td>
          <td>${escapeHTML(order.table_number || "-")}</td>
          <td>${rupiah(order.total)}</td>
          <td>
            <span class="status ${statusClass(order.status)}">
              ${escapeHTML(order.status || "-")}
            </span>
          </td>
        </tr>
      `).join("")
    : `
        <tr>
          <td colspan="5" class="empty-state">
            Belum ada pesanan.
          </td>
        </tr>
      `;
}

// ==========================================
// MANAJEMEN PESANAN
// ==========================================

function renderOrders() {
  const container = $("allOrders");

  if (!container) return;

  container.innerHTML = orders.length
    ? orders.map((order) => `
        <tr>
          <td>
            <strong>${escapeHTML(order.order_number || order.id)}</strong>
            <br>
            <small>${formatDate(order.created_at)}</small>
          </td>

          <td>${escapeHTML(order.customer_name || "-")}</td>

          <td>
            ${escapeHTML(order.table_number || "-")}
            <br>
            <small>${escapeHTML(order.area || "-")}</small>
          </td>

          <td>${rupiah(order.total)}</td>

          <td>
            <span class="status ${statusClass(order.status)}">
              ${escapeHTML(order.status || "-")}
            </span>
          </td>

          <td>
            <div class="action-buttons">
              <button
                class="detail-button"
                type="button"
                data-detail="${escapeHTML(order.id)}"
              >
                Detail
              </button>

              <select
                class="status-select"
                data-status="${escapeHTML(order.id)}"
              >
                ${ORDER_STATUSES.map((status) => `
                  <option
                    value="${escapeHTML(status)}"
                    ${order.status === status ? "selected" : ""}
                  >
                    ${escapeHTML(status)}
                  </option>
                `).join("")}
              </select>
            </div>
          </td>
        </tr>
      `).join("")
    : `
        <tr>
          <td colspan="6" class="empty-state">
            Belum ada pesanan masuk.
          </td>
        </tr>
      `;

  container.querySelectorAll("[data-detail]").forEach((button) => {
    button.addEventListener("click", () => {
      showOrderDetail(button.dataset.detail);
    });
  });

  container.querySelectorAll("[data-status]").forEach((select) => {
    select.addEventListener("change", async () => {
      await updateOrderStatus(
        select.dataset.status,
        select.value
      );
    });
  });
}

async function updateOrderStatus(orderId, newStatus) {
  if (!ORDER_STATUSES.includes(newStatus)) return;

  const order = getOrder(orderId);

  if (!order) return;

  if (
    newStatus === "Pesanan Diterima" ||
    newStatus === "Diproses" ||
    newStatus === "Siap Diambil" ||
    newStatus === "Selesai"
  ) {
    const payment = getPayment(orderId);

    if (
      payment &&
      payment.payment_method === "QRIS" &&
      payment.status !== "Lunas"
    ) {
      alert("Pembayaran QRIS harus diverifikasi terlebih dahulu.");
      renderOrders();
      return;
    }
  }

  if (!confirm(`Ubah status pesanan menjadi "${newStatus}"?`)) {
    renderOrders();
    return;
  }

  try {
    await updateDoc(doc(db, "orders", orderId), {
      status: newStatus,
      updated_at: serverTimestamp()
    });

    await loadAdminData();

  } catch (error) {
    showError("Status pesanan gagal diperbarui.", error);
    await loadAdminData();
  }
}

// ==========================================
// DETAIL PESANAN
// ==========================================

function renderCustomizations(customizations) {
  if (!Array.isArray(customizations) || !customizations.length) {
    return `<p class="detail-muted">Tidak ada pilihan tambahan.</p>`;
  }

  return `
    <div class="customization-list">
      ${customizations.map((value) => `
        <span>${escapeHTML(value)}</span>
      `).join("")}
    </div>
  `;
}

function showOrderDetail(orderId) {
  const order = getOrder(orderId);

  if (!order) return;

  const items = getOrderItems(orderId);
  const payment = getPayment(orderId);

  document.querySelector(".order-detail-modal")?.remove();

  const modal = document.createElement("div");
  modal.className = "order-detail-modal";

  modal.innerHTML = `
    <div class="order-detail-content">

      <button
        class="modal-close"
        type="button"
        aria-label="Tutup"
      >
        &times;
      </button>

      <h2>Detail Pesanan</h2>

      <div class="detail-section">
        <div class="detail-row">
          <span>Nomor Pesanan</span>
          <strong>${escapeHTML(order.order_number || order.id)}</strong>
        </div>

        <div class="detail-row">
          <span>Nama Pelanggan</span>
          <strong>${escapeHTML(order.customer_name || "-")}</strong>
        </div>

        <div class="detail-row">
          <span>Nomor Meja</span>
          <strong>${escapeHTML(order.table_number || "-")}</strong>
        </div>

        <div class="detail-row">
          <span>Area</span>
          <strong>${escapeHTML(order.area || "-")}</strong>
        </div>

        <div class="detail-row">
          <span>Tanggal</span>
          <strong>${formatDate(order.created_at)}</strong>
        </div>

        <div class="detail-row">
          <span>Metode Pembayaran</span>
          <strong>${escapeHTML(order.payment_method || payment?.payment_method || "-")}</strong>
        </div>

        <div class="detail-row">
          <span>Status Pesanan</span>
          <strong>${escapeHTML(order.status || "-")}</strong>
        </div>

        <div class="detail-row">
          <span>Catatan Pesanan</span>
          <strong>${escapeHTML(order.order_note || "-")}</strong>
        </div>
      </div>

      <h3>Menu yang Dipesan</h3>

      <div class="detail-menu-list">
        ${
          items.length
            ? items.map((item) => `
                <div class="detail-item">
                  <div class="detail-item-info">
                    <strong>${escapeHTML(item.product_name || "-")}</strong>

                    <p>${Number(item.quantity || 0)} × ${rupiah(item.price)}</p>

                    <div class="detail-customizations">
                      <small>Pilihan menu:</small>
                      ${renderCustomizations(item.customizations)}
                    </div>

                    ${
                      item.item_note
                        ? `<p class="detail-note">Catatan: ${escapeHTML(item.item_note)}</p>`
                        : ""
                    }
                  </div>

                  <strong>${rupiah(item.subtotal)}</strong>
                </div>
              `).join("")
            : `<p>Detail menu belum tersedia.</p>`
        }
      </div>

      <div class="detail-total">
        <span>Total Pesanan</span>
        <strong>${rupiah(order.total)}</strong>
      </div>

      <div class="detail-payment">
        <span>Status Pembayaran</span>
        <strong>${escapeHTML(payment?.status || "Belum ada data")}</strong>
      </div>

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

// ==========================================
// MANAJEMEN PEMBAYARAN
// ==========================================

function renderPayments() {
  const container = $("allPayments");

  if (!container) return;

  container.innerHTML = payments.length
    ? payments.map((payment) => {
        const order = getOrder(payment.order_id);

        const isPaid = payment.status === "Lunas";

        return `
          <tr>
            <td>
              <strong>
                ${escapeHTML(order?.order_number || payment.order_id || "-")}
              </strong>
              <br>
              <small>${escapeHTML(order?.customer_name || "-")}</small>
            </td>

            <td>${escapeHTML(payment.payment_method || "-")}</td>

            <td>${rupiah(payment.amount)}</td>

            <td>
              <span class="status ${statusClass(payment.status)}">
                ${escapeHTML(payment.status || "-")}
              </span>
            </td>

            <td>
              ${
                isPaid
                  ? `<span class="verified-label">Terverifikasi</span>`
                  : `
                    <button
                      class="verify-button"
                      type="button"
                      data-verify="${escapeHTML(payment.id)}"
                    >
                      Verifikasi
                    </button>
                  `
              }
            </td>
          </tr>
        `;
      }).join("")
    : `
        <tr>
          <td colspan="5" class="empty-state">
            Belum ada data pembayaran.
          </td>
        </tr>
      `;

  container.querySelectorAll("[data-verify]").forEach((button) => {
    button.addEventListener("click", async () => {
      await verifyPayment(button.dataset.verify);
    });
  });
}

async function verifyPayment(paymentId) {
  const payment = payments.find((item) => item.id === paymentId);

  if (!payment) return;

  if (payment.status === "Lunas") return;

  const order = getOrder(payment.order_id);

  if (!order) {
    alert("Data pesanan tidak ditemukan. Pembayaran tidak dapat diverifikasi.");
    return;
  }

  const confirmed = confirm(
    `Verifikasi pembayaran ${rupiah(payment.amount)} untuk pesanan ${order.order_number || order.id}?`
  );

  if (!confirmed) return;

  try {
    const batch = writeBatch(db);

    batch.update(doc(db, "payments", paymentId), {
      status: "Lunas",
      verified_at: serverTimestamp()
    });

    if (
      order.status === "Menunggu Verifikasi Pembayaran" ||
      order.status === "Menunggu Pembayaran"
    ) {
      batch.update(doc(db, "orders", order.id), {
        status: "Pesanan Diterima",
        updated_at: serverTimestamp()
      });
    }

    await batch.commit();

    alert("Pembayaran berhasil diverifikasi.");

    await loadAdminData();

  } catch (error) {
    showError("Pembayaran gagal diverifikasi.", error);
  }
}

// ==========================================
// MANAJEMEN MEJA
// ==========================================

function renderTables() {
  const container = $("tableManagement");

  if (!container) return;

  const sortedTables = [...tables].sort((a, b) =>
    String(a.table_number || a.id).localeCompare(
      String(b.table_number || b.id),
      undefined,
      { numeric: true }
    )
  );

  container.innerHTML = sortedTables.length
    ? `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nomor Meja</th>
              <th>Area</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            ${sortedTables.map((table) => `
              <tr>
                <td>
                  <strong>Meja ${escapeHTML(table.table_number || table.id)}</strong>
                </td>

                <td>${escapeHTML(table.area || "-")}</td>

                <td>
                  <span class="status ${statusClass(table.status)}">
                    ${escapeHTML(table.status || "-")}
                  </span>
                </td>

                <td>
                  <select
                    class="table-status-select"
                    data-table="${escapeHTML(table.id)}"
                  >
                    <option
                      value="available"
                      ${["available", "tersedia"].includes(String(table.status).toLowerCase()) ? "selected" : ""}
                    >
                      Tersedia
                    </option>

                    <option
                      value="occupied"
                      ${["occupied", "terisi"].includes(String(table.status).toLowerCase()) ? "selected" : ""}
                    >
                      Terisi
                    </option>
                  </select>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `
    : `<p class="empty-state">Data meja belum tersedia.</p>`;

  container.querySelectorAll("[data-table]").forEach((select) => {
    select.addEventListener("change", async () => {
      await updateTableStatus(select.dataset.table, select.value);
    });
  });
}

async function updateTableStatus(tableId, newStatus) {
  if (!["available", "occupied"].includes(newStatus)) return;

  const confirmed = confirm(
    `Ubah status meja menjadi "${newStatus === "available" ? "Tersedia" : "Terisi"}"?`
  );

  if (!confirmed) {
    renderTables();
    return;
  }

  try {
    await updateDoc(doc(db, "cafe_tables", tableId), {
      status: newStatus,
      updated_at: serverTimestamp()
    });

    await loadAdminData();

  } catch (error) {
    showError("Status meja gagal diperbarui.", error);
    await loadAdminData();
  }
}

// ==========================================
// MANAJEMEN MENU
// ==========================================

function renderMenus() {
  const container = $("menuManagement");

  if (!container) return;

  container.innerHTML = `
    <div class="empty-state">
      <i class="fa-solid fa-utensils"></i>
      <p>
        Menu pelanggan saat ini masih dikelola melalui data menu
        di script.js.
      </p>
      <small>
        Pengelolaan menu dari dashboard memerlukan koleksi menu_items
        di Firestore. Belum ada perubahan pada menu pelanggan.
      </small>
    </div>
  `;
}

// ==========================================
// NAVIGASI
// ==========================================

function setupNavigation() {
  const navItems = document.querySelectorAll(".nav-item");
  const pages = document.querySelectorAll(".page");
  const pageTitle = $("pageTitle");

  function openPage(pageName) {
    const targetPage = document.getElementById(pageName);

    if (!targetPage) return;

    pages.forEach((page) => {
      page.classList.toggle("active", page.id === pageName);
    });

    navItems.forEach((item) => {
      item.classList.toggle(
        "active",
        item.dataset.page === pageName
      );
    });

    const activeItem = [...navItems].find(
      (item) => item.dataset.page === pageName
    );

    if (pageTitle) {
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

// ==========================================
// REFRESH
// ==========================================

$("refreshOrders")?.addEventListener("click", loadAdminData);

// ==========================================
// START ADMIN
// ==========================================

setupNavigation();
renderMenus();

adminAuthReady.then((authorized) => {
  if (!authorized) return;

  loadAdminData();

  // Perbarui data secara berkala.
  window.setInterval(() => {
    loadAdminData();
  }, 15000);
});
