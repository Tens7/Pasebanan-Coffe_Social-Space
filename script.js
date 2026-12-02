// =============================================
// PASEBANAN COFFEE & SOCIAL SPACE
// MENU ORDERING SYSTEM
// =============================================

import { db } from "./firebase.js";

import {
  collection,
  doc,
  onSnapshot,
  writeBatch,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// =============================================
// HARGA
// =============================================

const PRICE = {
  utama: 30000,
  snack: 20000,
  dessert: 25000,
  coffee: 25000,
  nonCoffee: 25000,
  tea: 20000,
  fresh: 22000
};

// =============================================
// DATA MENU
// =============================================

let products = [];
let idCounter = 1;

function addMenu(category, subcategory, names, price, customGroups = []) {
  names.forEach((item, i) => {
    const name = typeof item === "string" ? item : item.name;
    const extra = typeof item === "string" ? {} : item;

    products.push({
      id: idCounter++,
      name,
      category,
      subcategory,
      description: extra.description || `${name} dari PASEBANAN COFFEE & SOCIAL SPACE.`,
      price: extra.price || price,
      rating: extra.rating || 4.8,
      reviews: extra.reviews || 50 + i,
      popular: extra.popular || 50 + i,
      badge: extra.badge || "",
      promoPrice: null,
      image: extra.image || "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80",
      available: true,
      customGroups: extra.customGroups || customGroups
    });
  });
}

// =============================================
// PILIHAN CUSTOM
// =============================================

const spicyOptions = [
  "Tidak Pedas",
  "Sedikit Pedas",
  "Sedang",
  "Pedas",
  "Extra Pedas"
];

const riceToppings = ["Ayam", "Sapi", "Bakso", "Sosis"];

function drinkOptions(temperatures = ["Hot", "Ice"], sugar = true, ice = true) {
  const groups = [];

  if (temperatures.length > 1) {
    groups.push({
      name: "Suhu Minuman",
      type: "select",
      options: temperatures,
      default: "Ice"
    });
  }

  if (sugar) {
    groups.push({
      name: "Level Gula",
      type: "select",
      options: ["0%", "25%", "50%", "75%", "100%"],
      default: "50%"
    });
  }

  if (ice) {
    groups.push({
      name: "Level Es",
      type: "select",
      options: ["Tanpa Es", "Less Ice", "Normal", "Extra Ice"],
      default: "Normal",
      showWhen: temperatures.length > 1
        ? { group: "Suhu Minuman", value: "Ice" }
        : null
    });
  }

  return groups;
}

// =============================================
// MENU UTAMA
// =============================================

addMenu("Main Course", "Nasi Goreng", ["Nasi Goreng"], PRICE.utama, [
  {
    name: "Jenis Nasi Goreng",
    type: "select",
    options: ["Spesial", "Gila", "Mawut", "Teri Medan"],
    default: "Spesial"
  },
  {
    name: "Level Pedas",
    type: "select",
    options: spicyOptions,
    default: "Sedang"
  },
  {
    name: "Topping",
    type: "check",
    options: riceToppings
  }
]);

addMenu("Main Course", "Bakmie", ["Bakmie"], PRICE.utama, [
  {
    name: "Jenis Bakmie",
    type: "select",
    options: ["Goreng", "Nyemek", "Rebus"],
    default: "Goreng"
  },
  {
    name: "Level Pedas",
    type: "select",
    options: spicyOptions,
    default: "Sedang"
  },
  {
    name: "Topping",
    type: "check",
    options: riceToppings
  }
]);

addMenu("Main Course", "Mie Ayam", ["Mie Ayam"], PRICE.utama, [
  {
    name: "Jenis Mie Ayam",
    type: "select",
    options: ["Jamur", "Yamin", "Bakso", "Tetelan", "Komplit"],
    default: "Jamur"
  },
  {
    name: "Level Pedas",
    type: "select",
    options: spicyOptions,
    default: "Sedang"
  }
]);

addMenu("Main Course", "Bakso", ["Bakso"], PRICE.utama, [
  {
    name: "Jenis Bakso",
    type: "select",
    options: ["Halus", "Urat", "Jumbo Urat", "Mozarella", "Tetelan", "Mercon"],
    default: "Halus"
  },
  {
    name: "Level Pedas",
    type: "select",
    options: spicyOptions,
    default: "Sedang",
    showWhen: { group: "Jenis Bakso", value: "Mercon" }
  }
]);

addMenu("Main Course", "Rice Bowl", [
  "Chicken Katsu",
  "Saikoro Teriyaki",
  "Beef Hamburg",
  "Dorry Crispy"
], PRICE.utama, [
  {
    name: "Pilihan Sambal",
    type: "select",
    options: ["Tanpa Sambal", "Sambal Matah", "Sambal Ganja", "Sambal Minyak", "Sambal Bawang"],
    default: "Tanpa Sambal"
  },
  {
    name: "Extra Topping",
    type: "check",
    options: ["Jukut Goreng", "Lalapan", "Kremes"]
  }
]);

// =============================================
// SNACK
// =============================================

addMenu("Snack", "Chicken Wings", ["Chicken Wings"], PRICE.snack, [
  {
    name: "Pilihan Saus",
    type: "select",
    options: ["Original", "BBQ", "Cheesy"],
    default: "Original"
  }
]);

addMenu("Snack", "Mix Platter", ["Mix Platter"], PRICE.snack, [
  {
    name: "Ukuran",
    type: "select",
    options: ["Medium (M)", "Large (L)"],
    default: "Medium (M)"
  }
]);

addMenu("Snack", "Toast", [
  "Toast Coklat Keju",
  "Toast Serikaya",
  "Toast Garlic",
  "Toast Beef Cheese Grilled"
], PRICE.snack);

addMenu("Snack", "Tahu", ["Tahu Cabe Garam"], PRICE.snack, [
  {
    name: "Level Pedas",
    type: "select",
    options: spicyOptions,
    default: "Sedang"
  }
]);

addMenu("Snack", "Dimsum", [
  "Dimsum Kukus",
  "Dimsum Goreng"
], PRICE.snack, [
  {
    name: "Extra Topping",
    type: "check",
    options: ["Chili Oil", "Mentai", "Extra Moza"]
  }
]);

addMenu("Snack", "Jamur Crispy", [
  "Jamur Enoki",
  "Jamur Tiram Putih"
], PRICE.snack);

// =============================================
// DESSERT
// =============================================

addMenu("Dessert", "Sliced Cakes", [
  "Burnt Cheesecake",
  "Tiramisu",
  "Matcha Cake",
  "Red Velvet Cake"
], PRICE.dessert);

addMenu("Dessert", "Dessert", ["Mango Sticky Rice"], PRICE.dessert);

addMenu("Dessert", "Gelato", [
  "Gelato Vanilla",
  "Gelato Strawberry",
  "Gelato Chocolate",
  "Gelato Matcha"
], PRICE.dessert);

// =============================================
// COFFEE
// =============================================

addMenu("Coffee", "Black Coffee", [
  "Espresso",
  "Americano",
  "Long Black",
  "Americano on the Rock"
], PRICE.coffee, drinkOptions(["Hot", "Ice"], false, true));

addMenu("Coffee", "White Coffee", [
  "Cappuccino",
  "Caffe Latte",
  "Flat White",
  "Piccolo",
  "Macchiato"
], PRICE.coffee, drinkOptions(["Hot", "Ice"], true, true));

addMenu("Coffee", "Sweet Classic", [
  "Cafe Mocha",
  "Caramel Macchiato",
  "Vanilla Latte"
], PRICE.coffee, drinkOptions(["Hot", "Ice"], true, true));

addMenu("Coffee", "Signature Coffee", [
  "Kopi Susu Gula Aren",
  "Kopi Susu Pandan",
  "Butterscotch",
  "Hazelnut",
  "Salted Caramel"
], PRICE.coffee, drinkOptions(["Hot", "Ice"], true, true));

// =============================================
// NON-COFFEE
// =============================================

addMenu("Non-Coffee", "Avocado", ["Avocado Juice"], PRICE.nonCoffee,
  drinkOptions(["Ice"], false, true)
);

// =============================================
// TEA
// =============================================

addMenu("Tea", "Flavored Tea", [
  "Lychee Tea",
  "Peach Tea",
  "Lemon Tea",
  "Strawberry Tea",
  "Mango Tea",
  "Passion Fruit Tea"
], PRICE.tea, drinkOptions(["Ice"], true, true));

addMenu("Tea", "Artisan Tea", [
  "Earl Grey",
  "English Breakfast",
  "Chamomile",
  "Peppermint",
  "Jasmine Green Tea",
  "Oolong Tea"
], PRICE.tea, drinkOptions(["Hot", "Ice"], false, true));

addMenu("Tea", "Milk Tea", [
  "Thai Tea",
  "Teh Tarik",
  "Brown Sugar Milk Tea",
  "Earl Grey Milk Tea",
  "Matcha Milk Tea"
], PRICE.tea, drinkOptions(["Hot", "Ice"], true, true));

// =============================================
// MINUMAN SEGAR
// =============================================

addMenu("Refreshing Drinks", "Yakult Series", [
  "Lychee Yakult",
  "Strawberry Yakult",
  "Mango Yakult",
  "Orange Yakult"
], PRICE.fresh, drinkOptions(["Ice"], false, true));

addMenu("Refreshing Drinks", "Soda & Mocktail", [
  "Virgin Mojito",
  "Blue Ocean Soda",
  "Sunset Mocktail",
  "Melon Squash",
  "Cucumber Lime Soda"
], PRICE.fresh, drinkOptions(["Ice"], false, true));

addMenu("Refreshing Drinks", "Juice & Smoothie", [
  "Mango Juice",
  "Strawberry Smoothie",
  "Banana Berry Smoothie"
], PRICE.fresh, [
  ...drinkOptions(["Ice"], false, true),
  {
    name: "Tambahan",
    type: "check",
    options: ["Espresso (Avocado Coffee)"]
  }
]);

// =============================================
// PROMO & BEST SELLER
// =============================================

function setPromo(name, promoPrice) {
  const product = products.find(p => p.name === name);

  if (product) {
    product.promoPrice = promoPrice;
    product.badge = "Promo";
  }
}

setPromo("Nasi Goreng", 25000);
setPromo("Kopi Susu Gula Aren", 20000);
setPromo("Burnt Cheesecake", 20000);
setPromo("Chicken Wings", 18000);

["Nasi Goreng", "Bakmie", "Chicken Katsu", "Cappuccino", "Thai Tea"]
.forEach(name => {
  const product = products.find(p => p.name === name);

  if (product && !product.badge) {
    product.badge = "Best Seller";
  }
});

// =============================================
// STATE
// =============================================

let activeCategory = "All Menu";
let searchQuery = "";
let cart = [];

let currentProduct = null;
let modalQuantity = 1;
let selectedCustomizations = {};

let tableNumber = "";
let tableArea = "";
let selectedTable = "";

// =============================================
// DOM
// =============================================

const productGrid = document.getElementById("productGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const priceFilter = document.getElementById("priceFilter");
const sortSelect = document.getElementById("sortSelect");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");
const productModal = document.getElementById("productModal");
const checkoutModal = document.getElementById("checkoutModal");
const successModal = document.getElementById("successModal");

// =============================================
// LABELS
// =============================================

const categoryNames = {
  "Coffee": "Kopi",
  "Non-Coffee": "Non Kopi",
  "Tea": "Teh",
  "Refreshing Drinks": "Minuman Segar",
  "Main Course": "Menu Utama",
  "Snack": "Camilan",
  "Dessert": "Pencuci Mulut"
};

const badgeNames = {
  "Best Seller": "Paling Laris",
  "Promo": "Promo",
  "New": "Baru"
};

const displayCategory = c => categoryNames[c] || c;
const displayBadge = b => badgeNames[b] || b;

// =============================================
// HELPERS
// =============================================

function formatPrice(price) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(price);
}

function getPrice(product) {
  return product.promoPrice || product.price;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// Membuat UUID untuk primary key orders
function createUUID() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, char => {
    const random = Math.random() * 16 | 0;
    const value = char === "x" ? random : (random & 0x3 | 0x8);
    return value.toString(16);
  });
}

// =============================================
// RENDER MENU
// =============================================

function renderProducts() {
  let filtered = [...products];

  if (activeCategory === "Best Seller") {
    filtered = filtered.filter(p => p.badge === "Best Seller");
  } else if (activeCategory === "Promo") {
    filtered = filtered.filter(p => p.promoPrice);
  } else if (activeCategory !== "All Menu") {
    filtered = filtered.filter(p => p.category === activeCategory);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();

    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      displayCategory(p.category).toLowerCase().includes(q) ||
      p.subcategory.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }

  const pf = priceFilter.value;

  if (pf === "under25") {
    filtered = filtered.filter(p => getPrice(p) < 25000);
  }

  if (pf === "25to50") {
    filtered = filtered.filter(p =>
      getPrice(p) >= 25000 && getPrice(p) <= 50000
    );
  }

  if (pf === "above50") {
    filtered = filtered.filter(p => getPrice(p) > 50000);
  }

  switch (sortSelect.value) {
    case "price-low":
      filtered.sort((a, b) => getPrice(a) - getPrice(b));
      break;
    case "price-high":
      filtered.sort((a, b) => getPrice(b) - getPrice(a));
      break;
    case "rating":
      filtered.sort((a, b) => b.rating - a.rating);
      break;
    case "popular":
      filtered.sort((a, b) => b.popular - a.popular);
      break;
  }

  productGrid.innerHTML = filtered.map(p => {
    const badge = p.badge
      ? `<span class="product-badge ${p.badge === "Promo" ? "promo" : ""}">${displayBadge(p.badge).toUpperCase()}</span>`
      : "";

    return `
      <article class="product-card">
        <div class="product-image">
          <img src="${p.image}" alt="${escapeHTML(p.name)}" loading="lazy">
          <div class="product-badges">${badge}</div>
        </div>

        <div class="product-body">
          <span class="product-category">${displayCategory(p.category)} · ${p.subcategory}</span>
          <h3>${escapeHTML(p.name)}</h3>
          <p class="product-description">${escapeHTML(p.description)}</p>

          <div class="product-rating">
            <i class="fa-solid fa-star"></i>
            <strong>${p.rating}</strong>
            <span class="rating-count">(${p.reviews})</span>
          </div>

          <div class="product-bottom">
            <div>
              <div class="product-price">${formatPrice(getPrice(p))}</div>
              ${p.promoPrice ? `<div class="price-old">${formatPrice(p.price)}</div>` : ""}
            </div>

            <button class="add-btn" data-id="${p.id}">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  emptyState.hidden = filtered.length > 0;

  document.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      openProductModal(Number(btn.dataset.id));
    });
  });
}

// =============================================
// CATEGORY BUTTONS & NAVIGATION
// =============================================

function setCategory(category) {
  activeCategory = category;

  document.querySelectorAll(".category-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.category === category);
  });

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.category === category);
  });

  renderProducts();
}

document.querySelectorAll(".category-btn").forEach(btn => {
  btn.addEventListener("click", () => setCategory(btn.dataset.category));
});

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();

    searchInput.value = "";
    searchQuery = "";
    clearSearch.hidden = true;
    priceFilter.value = "all";

    setCategory(link.dataset.category);

    document.getElementById("menu").scrollIntoView({
      behavior: "smooth"
    });
  });
});

searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value.trim();
  clearSearch.hidden = !searchQuery;
  renderProducts();
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  searchQuery = "";
  clearSearch.hidden = true;
  renderProducts();
});

priceFilter.addEventListener("change", renderProducts);
sortSelect.addEventListener("change", renderProducts);

// =============================================
// PRODUCT MODAL CUSTOMIZATION
// =============================================

function getCustomPanel() {
  let panel = document.getElementById("dynamicCustomOptions");

  if (!panel) {
    panel = document.createElement("div");
    panel.id = "dynamicCustomOptions";
    panel.className = "dynamic-custom-options";
    document.getElementById("modalDescription").after(panel);
  }

  return panel;
}

function groupIsVisible(group) {
  if (!group.showWhen) return true;

  const targetIndex = currentProduct.customGroups.findIndex(
    g => g.name === group.showWhen.group
  );

  if (targetIndex === -1) return true;

  return selectedCustomizations[`select-${targetIndex}`] === group.showWhen.value;
}

function renderCustomOptions(groups) {
  const panel = getCustomPanel();
  panel.innerHTML = "";

  groups.forEach((group, index) => {
    if (!groupIsVisible(group)) return;

    const section = document.createElement("div");
    section.className = "custom-option";

    const heading = document.createElement("label");
    heading.textContent = group.name;
    section.appendChild(heading);

    const wrapper = document.createElement("div");
    wrapper.className = group.type === "check"
      ? "topping-list"
      : "option-buttons";

    group.options.forEach(option => {
      if (group.type === "check") {
        const key = `check-${index}-${option}`;

        const label = document.createElement("label");
        label.className = "topping-item";

        label.innerHTML = `
          <span>${escapeHTML(option)}</span>
          <input type="checkbox" ${selectedCustomizations[key] ? "checked" : ""}>
        `;

        const input = label.querySelector("input");

        input.addEventListener("change", () => {
          selectedCustomizations[key] = input.checked;
        });

        wrapper.appendChild(label);
      } else {
        const key = `select-${index}`;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "option-btn";

        if (selectedCustomizations[key] === option) {
          button.classList.add("selected");
        }

        button.textContent = option;

        button.addEventListener("click", () => {
          selectedCustomizations[key] = option;
          renderCustomOptions(groups);
        });

        wrapper.appendChild(button);
      }
    });

    section.appendChild(wrapper);
    panel.appendChild(section);
  });
}

function getSelectedCustomText() {
  if (!currentProduct) return [];

  const selected = [];

  currentProduct.customGroups.forEach((group, index) => {
    if (!groupIsVisible(group)) return;

    if (group.type === "select") {
      const value = selectedCustomizations[`select-${index}`];

      if (value) {
        selected.push(`${group.name}: ${value}`);
      }
    }

    if (group.type === "check") {
      group.options.forEach(option => {
        const key = `check-${index}-${option}`;

        if (selectedCustomizations[key]) {
          selected.push(`${group.name}: ${option}`);
        }
      });
    }
  });

  return selected;
}

function openProductModal(id) {
  currentProduct = products.find(p => p.id === id);
  if (!currentProduct) return;

  modalQuantity = 1;
  selectedCustomizations = {};

  currentProduct.customGroups.forEach((group, index) => {
    if (group.type === "select" && group.default) {
      selectedCustomizations[`select-${index}`] = group.default;
    }
  });

  document.getElementById("modalImage").src = currentProduct.image;
  document.getElementById("modalName").textContent = currentProduct.name;

  document.getElementById("modalCategory").textContent =
    `${displayCategory(currentProduct.category)} · ${currentProduct.subcategory}`;

  document.getElementById("modalDescription").textContent =
    currentProduct.description;

  document.getElementById("productNotes").value = "";
  document.getElementById("modalQuantity").textContent = "1";

  ["sizeOptions", "sugarOptions", "iceOptions", "toppingOptions"].forEach(id => {
    const el = document.getElementById(id);

    if (el) {
      const parent = el.closest(".custom-option");
      if (parent) parent.style.display = "none";
    }
  });

  renderCustomOptions(currentProduct.customGroups || []);
  updateModalPrice();

  productModal.classList.add("open");
}

function updateModalPrice() {
  if (!currentProduct) return;

  const price = getPrice(currentProduct) * modalQuantity;

  document.getElementById("modalQuantity").textContent = modalQuantity;
  document.getElementById("modalPrice").textContent = formatPrice(price);
}

document.getElementById("modalMinus").addEventListener("click", () => {
  if (modalQuantity > 1) modalQuantity--;
  updateModalPrice();
});

document.getElementById("modalPlus").addEventListener("click", () => {
  modalQuantity++;
  updateModalPrice();
});

// =============================================
// ADD TO CART
// =============================================

document.getElementById("addToCartBtn").addEventListener("click", () => {
  if (!currentProduct) return;

  const customText = getSelectedCustomText();
  const notes = document.getElementById("productNotes").value.trim();

  const item = {
    productId: currentProduct.id,
    name: currentProduct.name,
    image: currentProduct.image,
    unitPrice: getPrice(currentProduct),
    quantity: modalQuantity,
    size: "-",
    sugar: "-",
    ice: "-",
    toppings: customText,
    notes
  };

  const existing = cart.find(c =>
    c.productId === item.productId &&
    JSON.stringify(c.toppings) === JSON.stringify(item.toppings) &&
    c.notes === item.notes
  );

  if (existing) {
    existing.quantity += item.quantity;
  } else {
    cart.push(item);
  }

  productModal.classList.remove("open");
  renderCart();

  showToast(`${item.name} ditambahkan ke keranjang`);
});

document.getElementById("closeProductModal").addEventListener("click", () => {
  productModal.classList.remove("open");
});

productModal.addEventListener("click", e => {
  if (e.target === productModal) {
    productModal.classList.remove("open");
  }
});

// =============================================
// CART
// =============================================

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  document.getElementById("cartCount").textContent = count;
  document.getElementById("drawerCount").textContent = `(${count})`;
  document.getElementById("subtotal").textContent = formatPrice(total);
  document.getElementById("cartTotal").textContent = formatPrice(total);
  document.getElementById("checkoutBtn").disabled = !cart.length;

  if (!cart.length) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <i class="fa-solid fa-bag-shopping"></i>
        <p>Keranjang kamu masih kosong</p>
        <small>Tambahkan menu terlebih dahulu.</small>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = cart.map((item, i) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${escapeHTML(item.name)}">

      <div class="cart-item-info">
        <h4>${escapeHTML(item.name)}</h4>

        <p>
          ${item.toppings.map(t => escapeHTML(t)).join("<br>")}
          ${item.notes ? `<br>Catatan: ${escapeHTML(item.notes)}` : ""}
        </p>

        <strong>${formatPrice(item.unitPrice * item.quantity)}</strong>

        <div class="cart-item-actions">
          <div class="qty-control">
            <button data-act="minus" data-i="${i}">−</button>
            <span>${item.quantity}</span>
            <button data-act="plus" data-i="${i}">+</button>
          </div>

          <button class="remove-item" data-act="remove" data-i="${i}">
            <i class="fa-regular fa-trash-can"></i> Hapus
          </button>
        </div>
      </div>
    </div>
  `).join("");

  cartItems.querySelectorAll("[data-act]").forEach(btn => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.i);

      if (btn.dataset.act === "plus") {
        cart[i].quantity++;
      }

      if (btn.dataset.act === "minus") {
        cart[i].quantity--;

        if (cart[i].quantity <= 0) {
          cart.splice(i, 1);
        }
      }

      if (btn.dataset.act === "remove") {
        cart.splice(i, 1);
      }

      renderCart();
    });
  });
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("open");
}

document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

// =============================================
// CHECKOUT
// =============================================

function getCartTotal() {
  return cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
}

// =============================================
// QRIS PAYMENT
// =============================================

const qrisPaymentDetails = document.getElementById("qrisPaymentDetails");
const qrisTotalAmount = document.getElementById("qrisTotalAmount");
const copyQrisAmount = document.getElementById("copyQrisAmount");
const submitPaymentBtn = document.getElementById("submitPaymentBtn");

function updateQrisPayment() {
  const payment = document.querySelector(
    'input[name="payment"]:checked'
  )?.value;

  if (payment === "cashless") {
    qrisPaymentDetails.classList.remove("hidden");
    qrisTotalAmount.textContent = formatPrice(getCartTotal());

    submitPaymentBtn.innerHTML = `
      Saya Sudah Membayar
      <i class="fa-solid fa-check"></i>
    `;
  } else {
    qrisPaymentDetails.classList.add("hidden");

    submitPaymentBtn.innerHTML = `
      Pesan Sekarang
      <i class="fa-solid fa-arrow-right"></i>
    `;
  }
}

// =============================================
// COPY NOMINAL QRIS
// =============================================

copyQrisAmount.addEventListener("click", async () => {
  const total = getCartTotal();

  try {
    await navigator.clipboard.writeText(String(total));

    copyQrisAmount.innerHTML = `
      <i class="fa-solid fa-check"></i>
      Nominal berhasil disalin
    `;

    setTimeout(() => {
      copyQrisAmount.innerHTML = `
        <i class="fa-regular fa-copy"></i>
        Salin nominal
      `;
    }, 1800);

  } catch (error) {
    alert("Gagal menyalin nominal. Silakan salin secara manual.");
  }
});

// =============================================
// BUKA CHECKOUT
// =============================================

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (!cart.length) return;

  if (!tableNumber) {
    alert("Silakan pilih meja terlebih dahulu!");
    closeCart();

    document.querySelector(".table-picker").scrollIntoView({
      behavior: "smooth"
    });

    return;
  }

  closeCart();
  renderCheckoutSummary();
  checkoutModal.classList.add("open");

  updateQrisPayment();
});

// =============================================
// RINGKASAN CHECKOUT
// =============================================

function renderCheckoutSummary() {
  const total = getCartTotal();

  document.getElementById("checkoutSummary").innerHTML =
    cart.map(item => `
      <div class="checkout-item">
        <div>
          <span>${item.quantity}× ${escapeHTML(item.name)}</span>

          ${item.toppings.length
            ? `<small>${item.toppings.map(t => escapeHTML(t)).join(", ")}</small>`
            : ""}
        </div>

        <strong>${formatPrice(item.unitPrice * item.quantity)}</strong>
      </div>
    `).join("") +
    `
      <div class="checkout-total">
        <span>Total</span>
        <strong>${formatPrice(total)}</strong>
      </div>
    `;

  updateQrisPayment();
}

// =============================================
// GANTI METODE PEMBAYARAN
// =============================================

document.querySelectorAll('input[name="payment"]').forEach(input => {
  input.addEventListener("change", updateQrisPayment);
});

// =============================================
// SIMPAN PESANAN KE FIREBASE
// =============================================

async function saveOrderToFirebase(order) {
  const batch = writeBatch(db);

  // Data utama pesanan
  const orderRef = doc(db, "orders", order.databaseId);

  batch.set(orderRef, {
    order_number: order.orderNumber,
    customer_name: order.customer,
    total: order.total,
    table_number: order.table,
    area: order.area,
    order_note: order.note,
    payment_method: order.payment,
    status: order.status,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp()
  });

  // Detail menu yang dipesan
  order.items.forEach(item => {
    const itemRef = doc(collection(db, "order_items"));

    batch.set(itemRef, {
      order_id: order.databaseId,
      menu_item_id: null,
      product_name: item.name,
      quantity: item.quantity,
      price: item.unitPrice,
      subtotal: item.unitPrice * item.quantity,
      customizations: item.toppings || [],
      item_note: item.notes || "",
      created_at: serverTimestamp()
    });
  });

  // Informasi pembayaran
  const paymentRef = doc(db, "payments", order.databaseId);

  batch.set(paymentRef, {
    order_id: order.databaseId,
    payment_method: order.payment,
    amount: order.total,
    status: order.payment === "QRIS"
      ? "Menunggu Verifikasi"
      : "Belum Dibayar",
    created_at: serverTimestamp(),
    verified_at: null
  });

  // Simpan semua data secara bersamaan
  await batch.commit();

  return true;
}

// =============================================
// SUBMIT PESANAN
// =============================================

let isSubmittingOrder = false;

document.getElementById("checkoutForm").addEventListener("submit", async e => {
  e.preventDefault();

  if (isSubmittingOrder) return;

  if (!tableNumber || !cart.length) {
    showToast("Pilih meja dan isi keranjang terlebih dahulu");
    return;
  }

  const customer = document.getElementById("customerName").value.trim();
  const note = document.getElementById("orderNote").value.trim();

  const payment = document.querySelector(
    'input[name="payment"]:checked'
  )?.value;

  if (!customer || !payment) {
    showToast("Lengkapi data pesanan terlebih dahulu");
    return;
  }

  const total = getCartTotal();
  const orderNumber = "PS-" + Date.now().toString().slice(-6);
  const databaseId = createUUID();

  const order = {
    databaseId,
    orderNumber,
    customer,
    table: tableNumber,
    area: tableArea,
    items: cart.map(item => ({ ...item })),
    note,
    payment: payment === "cashless" ? "QRIS" : "Tunai",
    total,
    status: payment === "cashless"
    ? "Menunggu Konfirmasi"
    : "Menunggu Pembayaran",
    time: new Date().toLocaleString("id-ID")
  };

  const originalButtonHTML = submitPaymentBtn.innerHTML;

  isSubmittingOrder = true;
  submitPaymentBtn.disabled = true;

  submitPaymentBtn.innerHTML = `
    <i class="fa-solid fa-spinner fa-spin"></i>
    Menyimpan Pesanan...
  `;

  try {
    await saveOrderToFirebase(order);

    // Simpan salinan pesanan di browser
    const orders = JSON.parse(
      localStorage.getItem("bluegoldOrders") || "[]"
    );

    orders.push({
      id: order.orderNumber,
      databaseId: order.databaseId,
      customer: order.customer,
      table: order.table,
      area: order.area,
      items: order.items,
      note: order.note,
      payment: order.payment,
      total: order.total,
      status: order.status,
      time: order.time
    });

    localStorage.setItem(
      "bluegoldOrders",
      JSON.stringify(orders)
    );

    // Tampilkan konfirmasi pesanan
    checkoutModal.classList.remove("open");

    document.getElementById("orderNumber").textContent =
      order.orderNumber;

    document.getElementById("orderStatusText").textContent =
      order.status;

    successModal.classList.add("open");

    // Kosongkan keranjang setelah berhasil
    cart = [];
    renderCart();

    e.target.reset();

    qrisPaymentDetails.classList.add("hidden");

    showToast("Pesanan berhasil disimpan!");

  } catch (error) {
    console.error("Firebase checkout error:", error);

    alert(
      "Pesanan belum berhasil disimpan.\n\n" +
      error.message +
      "\n\nPeriksa koneksi dan pengaturan Firebase sebelum mencoba kembali."
    );

  } finally {
    isSubmittingOrder = false;
    submitPaymentBtn.disabled = false;

    updateQrisPayment();

    if (!document.querySelector('input[name="payment"]:checked')) {
      submitPaymentBtn.innerHTML = originalButtonHTML;
    }
  }
});

// =============================================
// TUTUP CHECKOUT
// =============================================

document.getElementById("closeCheckout").addEventListener("click", () => {
  checkoutModal.classList.remove("open");
});

// =============================================
// SELESAI PESANAN
// =============================================

document.getElementById("finishOrder").addEventListener("click", () => {
  successModal.classList.remove("open");
});

// =============================================
// THEME TOGGLE
// =============================================

const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");

  themeToggle.innerHTML = theme === "dark"
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';

  localStorage.setItem("bluegoldTheme", theme);
}

applyTheme(localStorage.getItem("bluegoldTheme") || "light");

themeToggle.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("dark") ? "light" : "dark");
});

// =============================================
// TABLE PICKER
// =============================================

const tableGrid = document.getElementById("tableGrid");
const areaTitle = document.getElementById("areaTitle");
const areaLabel = document.getElementById("areaLabel");
const selectedTableText = document.getElementById("selectedTableText");
const confirmTableBtn = document.getElementById("confirmTableBtn");
const tableLabel = document.getElementById("tableLabel");

let tables = {
  Indoor1: [],
  Indoor2: [],
  Outdoor: []
};

let occupiedTables = [];

const areaNames = {
  Indoor1: "Indoor Non-Smoking",
  Indoor2: "Indoor Smoking",
  Outdoor: "Outdoor Smoking"
};

// =============================================
// REALTIME STATUS PESANAN
// =============================================

let unsubscribeOrderStatus = null;
let previousOrderStatus = null;

function listenToOrderStatus(databaseId) {
  if (unsubscribeOrderStatus) {
    unsubscribeOrderStatus();
    unsubscribeOrderStatus = null;
  }

  if (!databaseId) return;

  const orderRef = doc(db, "orders", databaseId);

  previousOrderStatus = null;

  unsubscribeOrderStatus = onSnapshot(
    orderRef,

    snapshot => {
      if (!snapshot.exists()) return;

      const data = snapshot.data();
      const newStatus = data.status || "Status tidak diketahui";

      // Perbarui status pada tampilan konfirmasi
      const statusElement = document.getElementById("orderStatusText");

      if (statusElement) {
        statusElement.textContent = newStatus;
      }

      // Perbarui salinan pesanan di browser
      const savedOrders = JSON.parse(
        localStorage.getItem("bluegoldOrders") || "[]"
      );

      const updatedOrders = savedOrders.map(order => {
        if (order.databaseId === databaseId) {
          return {
            ...order,
            status: newStatus
          };
        }

        return order;
      });

      localStorage.setItem(
        "bluegoldOrders",
        JSON.stringify(updatedOrders)
      );

      // Beri tahu pelanggan ketika status berubah
      if (
        previousOrderStatus !== null &&
        previousOrderStatus !== newStatus
      ) {
        showToast(`Status pesanan diperbarui: ${newStatus}`);
      }

      previousOrderStatus = newStatus;

      console.log("Status pesanan realtime:", newStatus);
    },

    error => {
      console.error("Gagal memantau status pesanan:", error);
    }
  );
}

// =============================================
// INDIKATOR AREA SMOKING
// =============================================

function updateSmokingIndicator(area) {
  const smokingInfo = document.getElementById("smokingInfo");
  const smokingIcon = document.getElementById("smokingIcon");
  const smokingText = document.getElementById("smokingText");

  if (!smokingInfo || !smokingIcon || !smokingText) return;

  if (area === "Indoor1") {
    smokingInfo.classList.remove("smoking");
    smokingInfo.classList.add("non-smoking");

    smokingIcon.className = "fa-solid fa-ban-smoking";
    smokingText.textContent = "NON-SMOKING AREA";
  } else {
    smokingInfo.classList.remove("non-smoking");
    smokingInfo.classList.add("smoking");

    smokingIcon.className = "fa-solid fa-smoking";
    smokingText.textContent = "SMOKING AREA";
  }
}

// ---------- RENDER TAMPILAN MEJA ---------- //

function renderTables(area, preserveSelection = false) {
  if (!tableGrid) return;

  const areaTables = tables[area] || [];

  if (areaTables.length === 0) {
    tableGrid.innerHTML = `
      <p class="table-empty">
        Belum ada meja tersedia di area ini.
      </p>
    `;
    return;
  }

  tableGrid.innerHTML = areaTables.map((number) => {
    const tableId = `${area}:${number}`;
    const isOccupied = occupiedTables.includes(tableId);
    const isSelected = selectedTable === tableId;

    return `
      <button
        type="button"
        class="table-card ${isOccupied ? "occupied" : ""} ${isSelected ? "selected" : ""}"
        data-table="${tableId}"
        ${isOccupied ? "disabled" : ""}
      >
        <span class="table-icon">🪑</span>
        <span class="table-number">${number}</span>
        <span class="table-status">
          ${isOccupied ? "Terisi" : "Tersedia"}
        </span>
      </button>
    `;
  }).join("");

  tableGrid.querySelectorAll(".table-card:not(.occupied)").forEach((button) => {
    button.addEventListener("click", () => {
      selectedTable = button.dataset.table;
      renderTables(area, true);
    });
  });
}

// ---------- LOAD DATA MEJA DARI FIREBASE ---------- //

let unsubscribeTables = null;

function loadTablesFromFirebase() {
  if (unsubscribeTables) {
    unsubscribeTables();
  }

  const tablesRef = collection(db, "cafe_tables");

  unsubscribeTables = onSnapshot(
    tablesRef,
    (snapshot) => {
      tables = {
        Indoor1: [],
        Indoor2: [],
        Outdoor: []
      };

      occupiedTables = [];

      snapshot.forEach((docSnapshot) => {
        const data = docSnapshot.data();

        const area = String(data.area || "").trim();
        const number = String(data.table_number || "").trim();
        const status = String(data.status || "").toLowerCase().trim();

        if (!number || !tables[area]) return;

        tables[area].push(number);

        if (status !== "available") {
          occupiedTables.push(`${area}:${number}`);
        }
      });

      Object.keys(tables).forEach((area) => {
        tables[area].sort((a, b) => Number(a) - Number(b));
      });

      const activeArea = document.querySelector(".area-btn.active");
      const currentArea = activeArea?.dataset.area || "Indoor1";

      renderTables(currentArea, true);

      console.log("Data meja berhasil dimuat:", tables);
      console.log("Meja tidak tersedia:", occupiedTables);
    },
    (error) => {
      console.error("Gagal mengambil data meja:", error);
    }
  );
}

// ---------- RENDER TAMPILAN MEJA ---------- //

function renderTables(area) {
  if (!tableGrid) return;

  const areaTables = tables[area] || [];

  if (areaTitle) areaTitle.textContent = areaNames[area] || area;
  if (areaLabel) areaLabel.textContent = areaNames[area] || area;

  updateSmokingIndicator(area);

  if (!areaTables.length) {
    tableGrid.innerHTML = `
      <p class="table-empty">
        Belum ada meja tersedia di area ini.
      </p>
    `;
    return;
  }

  tableGrid.innerHTML = areaTables.map(number => {
    const tableId = `${area}:${number}`;
    const isOccupied = occupiedTables.includes(tableId);
    const isSelected = selectedTable === tableId;

    return `
      <button
        type="button"
        class="table-card ${isOccupied ? "occupied" : ""} ${isSelected ? "selected" : ""}"
        data-table="${tableId}"
        ${isOccupied ? "disabled" : ""}
      >
        <span class="table-icon">🪑</span>
        <span class="table-number">${number}</span>
        <span class="table-status">
          ${isOccupied ? "Terisi" : "Tersedia"}
        </span>
      </button>
    `;
  }).join("");

  tableGrid.querySelectorAll(".table-card:not(:disabled)").forEach(button => {
    button.addEventListener("click", () => {
      selectedTable = button.dataset.table;
      tableArea = area;
      renderTables(area);

      if (selectedTableText) {
        selectedTableText.textContent =
          `Meja ${selectedTable.split(":")[1]} · ${areaNames[area]}`;
      }

      if (confirmTableBtn) {
        confirmTableBtn.disabled = false;
      }
    });
  });
}

// ---------- LOAD DATA MEJA DARI FIREBASE ---------- //

let unsubscribeTables = null;

function loadTablesFromFirebase() {
  if (unsubscribeTables) unsubscribeTables();

  const tablesRef = collection(db, "cafe_tables");

  unsubscribeTables = onSnapshot(
    tablesRef,
    snapshot => {
      tables = {
        Indoor1: [],
        Indoor2: [],
        Outdoor: []
      };

      occupiedTables = [];

      snapshot.forEach(docSnapshot => {
        const data = docSnapshot.data();

        const area = String(data.area || "").trim();
        const number = String(data.table_number || "").trim();
        const status = String(data.status || "").toLowerCase().trim();

        if (!number || !tables[area]) return;

        tables[area].push(number);

        if (status !== "available") {
          occupiedTables.push(`${area}:${number}`);
        }
      });

      Object.keys(tables).forEach(area => {
        tables[area].sort((a, b) => Number(a) - Number(b));
      });

      const activeArea = document.querySelector(".area-btn.active");
      const currentArea = activeArea?.dataset.area || "Indoor1";

      renderTables(currentArea);

      console.log("Data meja berhasil dimuat:", tables);
      console.log("Meja tidak tersedia:", occupiedTables);
    },
    error => {
      console.error("Gagal mengambil data meja:", error);

      if (tableGrid) {
        tableGrid.innerHTML = `
          <p class="table-empty">
            Gagal memuat data meja. Periksa koneksi Firebase.
          </p>
        `;
      }
    }
  );
}

// =============================================
// TAB AREA
// =============================================

document.querySelectorAll(".area-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".area-btn").forEach(b => {
      b.classList.remove("active");
    });

    btn.classList.add("active");

    renderTables(btn.dataset.area);
  });
});

// =============================================
// KONFIRMASI MEJA
// =============================================

confirmTableBtn.addEventListener("click", () => {
  if (!selectedTable || !tableArea) {
    showToast("Silakan pilih meja terlebih dahulu");
    return;
  }

  tableNumber = selectedTable.split(":")[1];

  tableLabel.textContent =
    `MEJA ${tableNumber} · ${areaNames[tableArea].toUpperCase()}`;

  document.querySelector(".table-banner").classList.add("confirmed");

  document.querySelector(".table-banner").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  showToast(`Meja ${tableNumber} berhasil dipilih`);
});

// =============================================
// GANTI MEJA
// =============================================

document.getElementById("changeTableBtn").addEventListener("click", () => {
  tableNumber = "";
  selectedTable = "";

  document.querySelector(".table-banner").classList.remove("confirmed");

  document.querySelector(".table-picker").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
});

// =============================================
// TOAST
// =============================================

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.querySelector("span").textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

// =============================================
// START
// =============================================

// =============================================
// START
// =============================================

renderProducts();
renderCart();

document.querySelectorAll(".area-btn").forEach(btn => {
  btn.classList.toggle("active", btn.dataset.area === "Indoor1");
});

renderTables("Indoor1");
loadTablesFromFirebase();

// Pulihkan pemantauan pesanan terakhir
const savedOrders = JSON.parse(
  localStorage.getItem("bluegoldOrders") || "[]"
);

if (savedOrders.length > 0) {
  const latestOrder = savedOrders[savedOrders.length - 1];

  if (latestOrder.databaseId) {
    listenToOrderStatus(latestOrder.databaseId);
  }
}

console.log("PASEBANAN Coffee siap!");

console.log("PASEBANAN Coffee siap!");
