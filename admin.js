import { db } from "./firebase.js";

import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  serverTimestamp,
  writeBatch,
  getDocs
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// =====================================
// ELEMENT DAN STATE
// =====================================

const $ = (id) => document.getElementById(id);

let orders = [];
let orderItems = [];
let payments = [];
let tables = [];
let unsubscribers = [];
let toastTimer;

const orderStatuses = [
  "Menunggu Konfirmasi",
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
  const value = String(status).toLowerCase();

  if (
    value === "lunas" ||
    value === "selesai" ||
    value === "available" ||
    value === "tersedia"
  ) {
    return "green";
  }

  if (
    value.includes("menunggu") ||
    value === "belum dibayar"
  ) {
    return "yellow";
  }

  if (
    value === "dibatalkan" ||
    value === "occupied" ||
    value === "terisi"
  ) {
    return "red";
  }

  return "blue";
}

function showToast(message) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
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

function sortOrders() {
  orders.sort((a, b) => {
    const dateA = a.created_at?.toMillis?.() || 0;
    const dateB = b.created_at?.toMillis?.() || 0;
    return dateB - dateA;
  });
}

function isPaymentPaid(orderId) {
  return getPayment(orderId)?.status === "Lunas";
}

// =====================================
// REALTIME FIRESTORE
// =====================================

function stopRealtimeListeners() {
  unsubscribers.forEach(unsubscribe => unsubscribe());
  unsubscribers = [];
}

function startRealtimeListeners() {
  stopRealtimeListeners();

  const refreshButton = $("refreshOrders");

  if (refreshButton) {
    refreshButton.disabled = true;
    refreshButton.textContent = "Menghubungkan...";
  }

  let firstOrdersSnapshot = false;

  const ordersListener = onSnapshot(
    collection(db, "orders"),
    snapshot => {
      orders = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      renderAllData();

      if (!firstOrdersSnapshot) {
        firstOrdersSnapshot = true;

        if (refreshButton) {
          refreshButton.disabled = false;
          refreshButton.innerHTML = '↻ <span>Refresh data</span>';
        }
      }
    },
    error => {
      console.error("Realtime orders gagal:", error);
      showToast("Gagal membaca pesanan. Periksa Firestore Rules.");

      if (refreshButton) {
        refreshButton.disabled = false;
        refreshButton.innerHTML = '↻ <span>Refresh data</span>';
      }
    }
  );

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
      showToast("Gagal membaca detail menu.");
    }
  );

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
      showToast("Gagal membaca data pembayaran.");
    }
  );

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
      showToast("Gagal membaca data meja.");
    }
  );

  unsubscribers = [
    ordersListener,
    itemsListener,
    paymentsListener,
    tablesListener
  ];
}

// Refresh mengambil ulang data dari Firestore.
// Listener real-time tetap aktif setelah refresh selesai.
async function refreshAdminData() {
  const button = $("refreshOrders");

  try {
    button.disabled = true;
    button.innerHTML = "Memuat...";

    const [
      ordersSnapshot,
      itemsSnapshot,
      paymentsSnapshot,
      tablesSnapshot
    ] = await Promise.all([
      getDocs(collection(db, "orders")),
      getDocs(collection(db, "order_items")),
      getDocs(collection(db, "payments")),
      getDocs(collection(db, "cafe_tables"))
    ]);

    orders = ordersSnapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    orderItems = itemsSnapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    payments = paymentsSnapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    tables = tablesSnapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    renderAllData();
    showToast("Data berhasil diperbarui.");
  } catch (error) {
    console.error("Refresh data gagal:", error);
    showToast("Gagal memperbarui data. Periksa koneksi dan Rules.");
  } finally {
    button.disabled = false;
    button.innerHTML = '↻ <span>Refresh data</span>';
  }
}

// =====================================
// RENDER SEMUA DATA
// =====================================

function renderAllData() {
  sortOrders();

  renderDashboard();
  renderOrders();
  renderPayments();
  renderTables();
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
    .reduce((sum, payment) => {
      return sum + Number(payment.amount || 0);
    }, 0);

  const availableTables = tables.filter(table =>
    ["available", "tersedia"].includes(
      String(table.status || "").toLowerCase()
    )
  ).length;

  $("totalOrders").textContent = orders.length;
  $("pendingOrders").textContent = activeOrders.length;
  $("totalPayments").textContent = rupiah(revenue);
  $("availableTables").textContent = availableTables;

  $("orderBadge").textContent = activeOrders.length;

  $("recentOrders").innerHTML = renderOrderTable(
    orders.slice(0, 6)
  );
}

// =====================================
// TABEL PESANAN
// =====================================

function renderOrderTable(data) {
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
          <th>STATUS PESANAN</th>
          <th>AKSI</th>
        </tr>
      </thead>

      <tbody>
        ${data.map(order => `
          <tr>
            <td>
              <strong>${escapeHTML(order.order_number || order.id)}</strong>
            </td>

            <td>${escapeHTML(order.customer_name || "-")}</td>

            <td>
              ${escapeHTML(order.table_number || "-")}<br>
              <small>${escapeHTML(getAreaName(order.area))}</small>
            </td>

            <td>${rupiah(order.total)}</td>

            <td>
              <span class="status ${statusClass(order.status)}">
                ${escapeHTML(order.status || "-")}
              </span>

              <select
                class="status-select"
                data-order-status="${escapeHTML(order.id)}"
                aria-label="Ubah status pesanan"
              >
                ${orderStatuses.map(status => `
                  <option
                    value="${escapeHTML(status)}"
                    ${order.status === status ? "selected" : ""}
                  >
                    ${escapeHTML(status)}
                  </option>
                `).join("")}
              </select>
            </td>

            <td>
              <button
                class="detail-button"
                data-detail="${escapeHTML(order.id)}"
              >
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

      ${
        items.length
          ? items.map(item => {
              const customizations = Array.isArray(item.customizations)
                ? item.customizations.join(", ")
                : String(item.customizations || "-");

              return `
                <div class="detail-item">
                  <strong>
                    ${escapeHTML(item.product_name || "Menu")}
                    × ${Number(item.quantity || 0)}
                  </strong>

                  <span style="float:right">
                    ${rupiah(item.subtotal)}
                  </span>

                  <small>
                    Harga satuan: ${rupiah(item.price)}<br>
                    Pilihan: ${escapeHTML(customizations || "-")}<br>
                    Catatan: ${escapeHTML(item.item_note || "-")}
                  </small>
                </div>
              `;
            }).join("")
          : '<div class="empty-state">Detail menu belum ditemukan.</div>'
      }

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

  const requiresPaid = [
    "Pesanan Diterima",
    "Diproses",
    "Siap Diambil",
    "Selesai"
  ].includes(newStatus);

  if (requiresPaid && !isPaymentPaid(orderId)) {
    showToast(
      order.payment_method === "QRIS"
        ? "Verifikasi pembayaran QRIS terlebih dahulu."
        : "Konfirmasi pembayaran tunai terlebih dahulu."
    );

    renderAllData();
    return;
  }

  if (order.status === newStatus) return;

  try {
    await updateDoc(doc(db, "orders", orderId), {
      status: newStatus,
      updated_at: serverTimestamp()
    });

    showToast("Status pesanan berhasil diperbarui.");
  } catch (error) {
    console.error("Update status pesanan gagal:", error);
    showToast("Gagal mengubah status pesanan. Periksa Firestore Rules.");
    renderAllData();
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
          const order = orders.find(item =>
            item.id === payment.order_id
          );

          let action = "";

          if (payment.status === "Lunas") {
            action = '<span class="status green">Terverifikasi</span>';
          } else if (payment.payment_method === "QRIS") {
            action = `
              <button
                class="verify-button"
                data-payment-action="verify"
                data-payment="${escapeHTML(payment.id)}"
              >
                Verifikasi QRIS
              </button>
            `;
          } else if (payment.payment_method === "Tunai") {
            action = `
              <button
                class="cash-button"
                data-payment-action="cash"
                data-payment="${escapeHTML(payment.id)}"
              >
                Konfirmasi Tunai
              </button>
            `;
          } else {
            action = '<span class="status yellow">Perlu diperiksa</span>';
          }

          return `
            <tr>
              <td>
                <strong>
                  ${escapeHTML(order?.order_number || payment.order_id || "-")}
                </strong>
              </td>

              <td>${escapeHTML(payment.payment_method || "-")}</td>

              <td>${rupiah(payment.amount)}</td>

              <td>
                <span class="status ${statusClass(payment.status)}">
                  ${escapeHTML(payment.status || "-")}
                </span>
              </td>

              <td>${escapeHTML(getDate(payment.created_at))}</td>

              <td>${action}</td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

// =====================================
// KONFIRMASI PEMBAYARAN
// =====================================

async function confirmPayment(paymentId) {
  const payment = payments.find(item => item.id === paymentId);

  if (!payment || payment.status === "Lunas") return;

  const isQRIS = payment.payment_method === "QRIS";
  const isCash = payment.payment_method === "Tunai";

  if (!isQRIS && !isCash) {
    showToast("Metode pembayaran tidak dikenali.");
    return;
  }

  const message = isQRIS
    ? "Pastikan pembayaran QRIS sudah diterima. Verifikasi pembayaran ini?"
    : "Pastikan uang tunai sudah diterima kasir. Konfirmasi pembayaran ini?";

  if (!confirm(message)) return;

  try {
    const batch = writeBatch(db);

    batch.update(doc(db, "payments", paymentId), {
      status: "Lunas",
      verified_at: serverTimestamp()
    });

    const order = orders.find(item =>
      item.id === payment.order_id
    );

    if (order) {
      const initialStatuses = [
        "Menunggu Konfirmasi",
        "Menunggu Verifikasi Pembayaran",
        "Menunggu Pembayaran"
      ];

      const nextStatus = initialStatuses.includes(order.status)
        ? "Pesanan Diterima"
        : order.status;

      batch.update(doc(db, "orders", order.id), {
        status: nextStatus,
        updated_at: serverTimestamp()
      });
    }

    await batch.commit();

    showToast(
      isQRIS
        ? "Pembayaran QRIS berhasil diverifikasi."
        : "Pembayaran tunai berhasil dikonfirmasi."
    );
  } catch (error) {
    console.error("Konfirmasi pembayaran gagal:", error);
    showToast("Gagal mengonfirmasi pembayaran. Periksa Firestore Rules.");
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
            ? `
              <div class="table-cards">
                ${areaTables.map(table => {
                  const status = String(
                    table.status || "available"
                  ).toLowerCase();

                  const occupied = [
                    "occupied",
                    "booked",
                    "reserved",
                    "unavailable",
                    "terisi",
                    "dipesan"
                  ].includes(status);

                  return `
                    <div class="table-card">
                      <div>
                        <strong>
                          Meja ${escapeHTML(table.table_number || "-")}
                        </strong>
                        <br>

                        <span class="status ${occupied ? "red" : "green"}">
                          ${occupied ? "Terisi" : "Tersedia"}
                        </span>
                      </div>

                      <select
                        class="table-status-select"
                        data-table="${escapeHTML(table.id)}"
                      >
                        <option
                          value="available"
                          ${!occupied ? "selected" : ""}
                        >
                          Tersedia
                        </option>

                        <option
                          value="occupied"
                          ${occupied ? "selected" : ""}
                        >
                          Terisi
                        </option>
                      </select>
                    </div>
                  `;
                }).join("")}
              </div>
            `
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

    showToast("Status meja berhasil diperbarui.");
  } catch (error) {
    console.error("Update meja gagal:", error);
    showToast("Gagal mengubah status meja. Periksa Firestore Rules.");
    renderTables();
  }
}

// =====================================
// NAVIGASI HALAMAN
// =====================================

function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle(
      "active",
      page.id === `page-${pageName}`
    );
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageName
    );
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
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-goto]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.goto);
  });
});

// =====================================
// EVENT PESANAN
// =====================================

function handleOrderClick(event) {
  const button = event.target.closest("[data-detail]");

  if (button) {
    openOrderDetail(button.dataset.detail);
  }
}

function handleOrderChange(event) {
  const select = event.target.closest("[data-order-status]");

  if (select) {
    updateOrderStatus(
      select.dataset.orderStatus,
      select.value
    );
  }
}

$("allOrders").addEventListener("click", handleOrderClick);
$("recentOrders").addEventListener("click", handleOrderClick);

$("allOrders").addEventListener("change", handleOrderChange);
$("recentOrders").addEventListener("change", handleOrderChange);

// =====================================
// EVENT PEMBAYARAN
// =====================================

$("allPayments").addEventListener("click", event => {
  const button = event.target.closest("[data-payment-action]");

  if (!button) return;

  confirmPayment(button.dataset.payment);
});

// =====================================
// EVENT MANAJEMEN MEJA
// =====================================

$("tableManagement").addEventListener("change", event => {
  const select = event.target.closest("[data-table]");

  if (select) {
    updateTableStatus(
      select.dataset.table,
      select.value
    );
  }
});

// =====================================
// MODAL DETAIL
// =====================================

$("closeDetail").addEventListener("click", () => {
  $("detailModal").classList.remove("open");
});

$("detailModal").addEventListener("click", event => {
  if (event.target === $("detailModal")) {
    $("detailModal").classList.remove("open");
  }
});

// =====================================
// REFRESH
// =====================================

$("refreshOrders").addEventListener("click", refreshAdminData);

// =====================================
// MULAI APLIKASI
// =====================================

function startAdmin() {
  startRealtimeListeners();
}

startAdmin();

window.addEventListener("beforeunload", () => {
  stopRealtimeListeners();
});
