
// =============================================
// PASEBANAN COFFEE & SOCIAL SPACE
// ADMIN DASHBOARD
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
let orderItemsData = [];
let paymentsData = [];
let tablesData = [];
let loading = false;
let refreshTimer = null;

// =============================================
// NAVIGASI
// =============================================

function openPage(page) {
  const target = document.getElementById(page);
  if (!target) return;

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  target.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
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

document.addEventListener("click", event => {
  const navButton = event.target.closest(".nav-item");
  const gotoButton = event.target.closest("[data-goto]");

  if (navButton) {
    openPage(navButton.dataset.page);
  }

  if (gotoButton) {
    openPage(gotoButton.dataset.goto);
  }
});

window.openPage = openPage;

// =============================================
// FORMAT DATA
// =============================================

function getOrderStatus(order) {
  return order.status || "Menunggu Konfirmasi";
}

function getOrderNumber(order) {
  return order.order_number || order.id || "-";
}

function getCustomerName(order) {
  return order.customer_name || "-";
}

function getTableNumber(order) {
  return order.table_number || "-";
}

function getOrderTotal(order) {
  return order.total ?? 0;
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function statusClass(status) {
  const value = String(status || "").toLowerCase();

  if (
    value.includes("selesai") ||
    value.includes("lunas") ||
    value.includes("terverifikasi") ||
    value.includes("dibayar")
  ) return "success";

  if (
    value.includes("batal") ||
    value.includes("gagal")
  ) return "danger";

  return "";
}

// =============================================
// MEMUAT DATABASE
// =============================================

async function loadAdminData() {
  if (loading) return;

  if (!supabaseClient) {
    showAdminError("Koneksi Supabase tidak tersedia.");
    return;
  }

  loading = true;

  const refreshButton = document.getElementById("refreshOrders");

  if (refreshButton) {
    refreshButton.disabled = true;
    refreshButton.innerHTML =
      '<i class="fa-solid fa-spinner fa-spin"></i> Memuat...';
  }

  try {
    const [
      ordersResult,
      itemsResult,
      paymentsResult,
      tablesResult
    ] = await Promise.all([
      supabaseClient
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false }),

      supabaseClient
        .from("order_items")
        .select("*"),

      supabaseClient
        .from("payments")
        .select("*")
        .order("created_at", { ascending: false }),

      supabaseClient
        .from("cafe_tables")
        .select("*")
    ]);

    if (ordersResult.error) {
      throw new Error(
        "Gagal mengambil pesanan: " +
        ordersResult.error.message
      );
    }

    ordersData = ordersResult.data || [];

    if (itemsResult.error) {
      console.error("Rincian pesanan:", itemsResult.error);
      orderItemsData = [];
    } else {
      orderItemsData = itemsResult.data || [];
    }

    if (paymentsResult.error) {
      console.error("Data pembayaran:", paymentsResult.error);
      paymentsData = [];
    } else {
      paymentsData = paymentsResult.data || [];
    }

    if (tablesResult.error) {
      console.error("Data meja:", tablesResult.error);
      tablesData = [];
    } else {
      tablesData = tablesResult.data || [];
    }

    renderDashboard();
    renderOrders();
    renderPayments();
    renderTables();

  } catch (error) {
    console.error("Admin database error:", error);
    showAdminError(error.message);

  } finally {
    loading = false;

    if (refreshButton) {
      refreshButton.disabled = false;
      refreshButton.innerHTML =
        '<i class="fa-solid fa-rotate"></i> Refresh';
    }
  }
}

// =============================================
// DASHBOARD STATISTIK
// =============================================

function renderDashboard() {
  const pending = ordersData.filter(order => {
    const status = getOrderStatus(order).toLowerCase();

    return !status.includes("selesai") &&
      !status.includes("batal");
  }).length;

  const available = tablesData.filter(table => {
    const status = String(table.status || "").toLowerCase();

    return [
      "available",
      "tersedia",
      "kosong"
    ].includes(status);
  }).length;

  document.getElementById("totalOrders").textContent =
    ordersData.length;

  document.getElementById("pendingOrders").textContent =
    pending;

  document.getElementById("totalPayments").textContent =
    paymentsData.length;

  document.getElementById("availableTables").textContent =
    available;

  document.getElementById("orderBadge").textContent =
    pending;

  const recent = ordersData.slice(0, 5);

  document.getElementById("recentOrders").innerHTML =
    recent.length
      ? recent.map(order => `
          <tr>
            <td>
              <strong>${escapeHTML(getOrderNumber(order))}</strong>
            </td>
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
// RINCIAN PESANAN
// =============================================

function getOrderItems(orderId) {
  return orderItemsData.filter(item =>
    String(item.order_id) === String(orderId)
  );
}

function formatCustomizations(value) {
  if (!value) return "-";

  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return escapeHTML(value);
    }
  }

  if (Array.isArray(value)) {
    if (!value.length) return "-";

    return value.map(item => {
      if (typeof item === "object" && item !== null) {
        return Object.entries(item)
          .map(([key, val]) =>
            `${escapeHTML(key)}: ${escapeHTML(val)}`
          )
          .join(", ");
      }

      return escapeHTML(item);
    }).join(", ");
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, val]) =>
        `${escapeHTML(key)}: ${escapeHTML(val)}`
      ).join(", ");
  }

  return escapeHTML(value);
}

function showOrderDetail(orderId) {
  const order = ordersData.find(item =>
    String(item.id) === String(orderId)
  );

  if (!order) return;

  const items = getOrderItems(order.id);

  const itemRows = items.length
    ? items.map(item => `
        <div class="admin-detail-item">
          <div>
            <strong>${escapeHTML(item.product_name || "Menu")}</strong>

            <small>
              ${Number(item.quantity) || 0} x ${money(item.price)}
            </small>

            <small>
              Pilihan: ${formatCustomizations(item.customizations)}
            </small>

            ${item.item_note ? `
              <small>
                Catatan: ${escapeHTML(item.item_note)}
              </small>
            ` : ""}
          </div>

          <strong>${money(item.subtotal)}</strong>
        </div>
      `).join("")
    : "<p>Rincian menu belum tersedia.</p>";

  document.getElementById("orderDetailModal")?.remove();

  const modal = document.createElement("div");
  modal.id = "orderDetailModal";

  modal.innerHTML = `
    <div class="admin-modal-backdrop">
      <div class="admin-modal">

        <div class="admin-modal-heading">
          <div>
            <h2>Detail Pesanan</h2>
            <p>${escapeHTML(getOrderNumber(order))}</p>
          </div>

          <button class="admin-close" id="closeOrderModal">
            &times;
          </button>
        </div>

        <div class="admin-detail-info">
          <p>
            <strong>Pelanggan:</strong>
            ${escapeHTML(getCustomerName(order))}
          </p>

          <p>
            <strong>Meja:</strong>
            ${escapeHTML(getTableNumber(order))}
          </p>

          <p>
            <strong>Area:</strong>
            ${escapeHTML(order.area || "-")}
          </p>

          <p>
            <strong>Waktu:</strong>
            ${escapeHTML(formatDate(order.created_at))}
          </p>

          <p>
            <strong>Status:</strong>
            ${escapeHTML(getOrderStatus(order))}
          </p>

          <p>
            <strong>Catatan:</strong>
            ${escapeHTML(order.order_note || "-")}
          </p>
        </div>

        <h3>Daftar Menu</h3>

        <div class="admin-detail-items">
          ${itemRows}
        </div>

        <div class="admin-detail-total">
          <span>Total Pembayaran</span>
          <strong>${money(getOrderTotal(order))}</strong>
        </div>

      </div>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById("closeOrderModal").onclick = () => {
    modal.remove();
  };

  modal.querySelector(".admin-modal-backdrop").onclick = event => {
    if (event.target === event.currentTarget) {
      modal.remove();
    }
  };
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

  container.innerHTML = ordersData.map(order => `
    <tr>
      <td>
        <strong>${escapeHTML(getOrderNumber(order))}</strong>
      </td>

      <td>${escapeHTML(getCustomerName(order))}</td>

      <td>
        ${escapeHTML(getTableNumber(order))}
        <small style="display:block;color:#8792a3">
          ${escapeHTML(order.area || "")}
        </small>
      </td>

      <td>${money(getOrderTotal(order))}</td>

      <td>
        <span class="status ${statusClass(getOrderStatus(order))}">
          ${escapeHTML(getOrderStatus(order))}
        </span>
      </td>

      <td>
        <button
          class="text-button"
          data-detail="${escapeHTML(order.id)}"
        >
          Detail
        </button>

        <select
          class="admin-status-select"
          data-order-status="${escapeHTML(order.id)}"
        >
          <option value="">Ubah Status</option>

          ${[
            "Menunggu Konfirmasi",
            "Diproses",
            "Siap Diambil",
            "Selesai",
            "Dibatalkan"
          ].map(status => `
            <option
              value="${status}"
              ${getOrderStatus(order) === status ? "selected" : ""}
            >
              ${status}
            </option>
          `).join("")}
        </select>
      </td>
    </tr>
  `).join("");
}

// =============================================
// UPDATE STATUS PESANAN
// =============================================

async function updateOrderStatus(orderId, newStatus) {
  if (!newStatus) return;

  const confirmed = confirm(
    `Ubah status pesanan menjadi "${newStatus}"?`
  );

  if (!confirmed) {
    renderOrders();
    return;
  }

  const { error } = await supabaseClient
    .from("orders")
    .update({ status: newStatus })
    .eq("id", orderId);

  if (error) {
    console.error(error);

    alert(
      "Gagal mengubah status pesanan: " +
      error.message
    );

    renderOrders();
    return;
  }

  alert("Status pesanan berhasil diperbarui.");

  await loadAdminData();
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

  container.innerHTML = paymentsData.map(payment => {
    const order = ordersData.find(item =>
      String(item.id) === String(payment.order_id)
    );

    const paid = [
      "lunas",
      "terverifikasi",
      "dibayar",
      "success",
      "paid"
    ].includes(String(payment.status || "").toLowerCase());

    return `
      <tr>
        <td>
          <strong>
            ${escapeHTML(
              order ? getOrderNumber(order) : payment.order_id
            )}
          </strong>
        </td>

        <td>${escapeHTML(payment.payment_method)}</td>

        <td>${money(payment.amount)}</td>

        <td>
          <span class="status ${statusClass(payment.status)}">
            ${escapeHTML(payment.status || "Menunggu")}
          </span>
        </td>

        <td>
          ${paid
            ? '<span class="status success">Terverifikasi</span>'
            : `
              <button
                class="primary-button"
                data-verify-payment="${escapeHTML(payment.id)}"
              >
                Konfirmasi
              </button>
            `
          }
        </td>
      </tr>
    `;
  }).join("");
}

// =============================================
// VERIFIKASI PEMBAYARAN
// =============================================

async function verifyPayment(paymentId) {
  const confirmed = confirm(
    "Apakah pembayaran ini benar-benar sudah diterima?"
  );

  if (!confirmed) return;

  const { error } = await supabaseClient
    .from("payments")
    .update({
      status: "Lunas",
      verified_at: new Date().toISOString()
    })
    .eq("id", paymentId);

  if (error) {
    console.error(error);

    alert(
      "Gagal memverifikasi pembayaran: " +
      error.message
    );

    return;
  }

  alert("Pembayaran berhasil diverifikasi.");

  await loadAdminData();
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
              <td>
                <strong>${escapeHTML(table.table_number)}</strong>
              </td>

              <td>${escapeHTML(table.area)}</td>

              <td>
                <span class="status ${statusClass(table.status)}">
                  ${escapeHTML(table.status || "Tersedia")}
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
// EVENT DETAIL DAN PEMBAYARAN
// =============================================

document.addEventListener("click", event => {
  const detailButton = event.target.closest("[data-detail]");
  const verifyButton = event.target.closest("[data-verify-payment]");

  if (detailButton) {
    showOrderDetail(detailButton.dataset.detail);
  }

  if (verifyButton) {
    verifyPayment(verifyButton.dataset.verifyPayment);
  }
});

// =============================================
// EVENT UBAH STATUS
// =============================================

document.addEventListener("change", event => {
  const statusSelect = event.target.closest("[data-order-status]");

  if (statusSelect && statusSelect.value) {
    updateOrderStatus(
      statusSelect.dataset.orderStatus,
      statusSelect.value
    );
  }
});

// =============================================
// TAMPILKAN ERROR
// =============================================

function showAdminError(message) {
  document.getElementById("recentOrders").innerHTML = `
    <tr>
      <td colspan="5">${escapeHTML(message)}</td>
    </tr>
  `;

  document.getElementById("allOrders").innerHTML = `
    <tr>
      <td colspan="6">${escapeHTML(message)}</td>
    </tr>
  `;
}

// =============================================
// REFRESH MANUAL
// =============================================

document.getElementById("refreshOrders").addEventListener(
  "click",
  loadAdminData
);

// =============================================
// STYLE MODAL DETAIL
// =============================================

const adminStyle = document.createElement("style");

adminStyle.textContent = `
  .admin-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 30, 50, .55);
    z-index: 1000;
    display: grid;
    place-items: center;
    padding: 20px;
  }

  .admin-modal {
    background: white;
    width: 100%;
    max-width: 570px;
    max-height: 85vh;
    overflow-y: auto;
    padding: 26px;
    border-radius: 15px;
    box-shadow: 0 15px 50px rgba(0,0,0,.15);
  }

  .admin-modal-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 22px;
  }

  .admin-modal-heading h2 {
    color: #173f78;
    font-size: 20px;
  }

  .admin-modal-heading p {
    color: #8792a3;
    font-size: 12px;
    margin-top: 5px;
  }

  .admin-close {
    border: none;
    background: #f1f3f7;
    border-radius: 50%;
    width: 34px;
    height: 34px;
    font-size: 23px;
    cursor: pointer;
  }

  .admin-detail-info {
    background: #f5f7fb;
    border-radius: 10px;
    padding: 15px;
    margin-bottom: 22px;
  }

  .admin-detail-info p {
    font-size: 12px;
    margin: 8px 0;
    line-height: 1.5;
  }

  .admin-modal h3 {
    color: #173f78;
    font-size: 15px;
    margin-bottom: 12px;
  }

  .admin-detail-item {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    padding: 13px 0;
    border-bottom: 1px solid #e9edf3;
    font-size: 12px;
  }

  .admin-detail-item small {
    display: block;
    color: #8792a3;
    margin-top: 5px;
    white-space: normal;
  }

  .admin-detail-total {
    display: flex;
    justify-content: space-between;
    margin-top: 20px;
    padding-top: 15px;
    border-top: 2px solid #e9edf3;
    color: #173f78;
    font-size: 15px;
  }

  .admin-status-select {
    margin: 5px;
    padding: 8px;
    border: 1px solid #e1e6ef;
    border-radius: 7px;
    font-family: inherit;
    font-size: 11px;
    max-width: 150px;
  }

  @media (max-width: 600px) {
    .admin-modal {
      padding: 19px;
    }

    .admin-status-select {
      max-width: 120px;
    }
  }
`;

document.head.appendChild(adminStyle);

// =============================================
// MULAI SETELAH LOGIN TERVERIFIKASI
// =============================================

if (window.adminAuthReady) {
  window.adminAuthReady.then(isAdmin => {
    if (!isAdmin) return;

    loadAdminData();

    refreshTimer = setInterval(() => {
      loadAdminData();
    }, 15000);

    console.log("PASEBANAN Admin Dashboard siap!");
  });
} else {
  console.error("Sistem autentikasi admin belum dimuat.");
}
