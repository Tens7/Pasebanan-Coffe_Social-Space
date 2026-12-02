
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
// DOM ELEMENTS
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

const tableGrid = document.getElementById("tableGrid");
const areaTitle = document.getElementById("areaTitle");
const areaLabel = document.getElementById("areaLabel");
const selectedTableText = document.getElementById("selectedTableText");
const confirmTableBtn = document.getElementById("confirmTableBtn");
const tableLabel = document.getElementById("tableLabel");

const qrisPaymentDetails = document.getElementById("qrisPaymentDetails");
const qrisTotalAmount = document.getElementById("qrisTotalAmount");
const copyQrisAmount = document.getElementById("copyQrisAmount");
const submitPaymentBtn = document.getElementById("submitPaymentBtn");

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

const displayCategory = category => categoryNames[category] || category;
const displayBadge = badge => badgeNames[badge] || badge;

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

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  const text = toast.querySelector("span");
  if (text) text.textContent = message;

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

// =============================================
// RENDER MENU
// =============================================

function renderProducts() {
  if (!productGrid) {
    console.error("Elemen #productGrid tidak ditemukan di HTML!");
    return;
  }

  let filtered = [...products];

  // FILTER KATEGORI
  if (activeCategory === "Best Seller") {
    filtered = filtered.filter(p => p.badge === "Best Seller");
  } else if (activeCategory === "Promo") {
    filtered = filtered.filter(p => p.promoPrice);
  } else if (activeCategory !== "All Menu") {
    filtered = filtered.filter(p => p.category === activeCategory);
  }

  // PENCARIAN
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

  // FILTER HARGA
  const pf = priceFilter?.value || "all";

  if (pf === "under25") {
    filtered = filtered.filter(p => getPrice(p) < 25000);
  } else if (pf === "25to50") {
    filtered = filtered.filter(p => getPrice(p) >= 25000 && getPrice(p) <= 50000);
  } else if (pf === "above50") {
    filtered = filtered.filter(p => getPrice(p) > 50000);
  }

  // PENGURUTAN
  switch (sortSelect?.value || "popular") {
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

  // TAMPILKAN MENU
  productGrid.innerHTML = filtered.map(p => {
    const badge = p.badge
      ? `<span class="product-badge ${p.badge === "Promo" ? "promo" : ""}">
          ${displayBadge(p.badge).toUpperCase()}
        </span>`
      : "";

    return `
      <article class="product-card">
        <div class="product-image">
          <img
            src="${p.image}"
            alt="${escapeHTML(p.name)}"
            loading="lazy"
          >

          <div class="product-badges">
            ${badge}
          </div>
        </div>

        <div class="product-body">
          <span class="product-category">
            ${displayCategory(p.category)} · ${escapeHTML(p.subcategory)}
          </span>

          <h3>${escapeHTML(p.name)}</h3>

          <p class="product-description">
            ${escapeHTML(p.description)}
          </p>

          <div class="product-rating">
            <i class="fa-solid fa-star"></i>
            <strong>${p.rating}</strong>
            <span class="rating-count">(${p.reviews})</span>
          </div>

          <div class="product-bottom">
            <div>
              <div class="product-price">
                ${formatPrice(getPrice(p))}
              </div>

              ${
                p.promoPrice
                  ? `<div class="price-old">${formatPrice(p.price)}</div>`
                  : ""
              }
            </div>

            <button class="add-btn" data-id="${p.id}">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  if (emptyState) {
    emptyState.hidden = filtered.length > 0;
  }

  productGrid.querySelectorAll(".add-btn").forEach(button => {
    button.addEventListener("click", () => {
      openProductModal(Number(button.dataset.id));
    });
  });

  console.log("Menu berhasil dirender:", filtered.length, "produk");
}

// =============================================
// CATEGORY & NAVIGATION
// =============================================

function setCategory(category) {
  activeCategory = category;

  document.querySelectorAll(".category-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.category === category);
  });

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.category === category);
  });

  renderProducts();
}

document.querySelectorAll(".category-btn").forEach(button => {
  button.addEventListener("click", () => {
    setCategory(button.dataset.category);
  });
});

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();

    if (searchInput) searchInput.value = "";
    searchQuery = "";

    if (clearSearch) clearSearch.hidden = true;
    if (priceFilter) priceFilter.value = "all";

    setCategory(link.dataset.category);

    document.getElementById("menu")?.scrollIntoView({
      behavior: "smooth"
    });
  });
});

if (searchInput) {
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value.trim();

    if (clearSearch) {
      clearSearch.hidden = !searchQuery;
    }

    renderProducts();
  });
}

if (clearSearch) {
  clearSearch.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";

    searchQuery = "";
    clearSearch.hidden = true;

    renderProducts();
  });
}

priceFilter?.addEventListener("change", renderProducts);
sortSelect?.addEventListener("change", renderProducts);

// =============================================
// CUSTOMIZATION PRODUK
// =============================================

function getCustomPanel() {
  let panel = document.getElementById("dynamicCustomOptions");

  if (!panel) {
    panel = document.createElement("div");
    panel.id = "dynamicCustomOptions";
    panel.className = "dynamic-custom-options";

    const description = document.getElementById("modalDescription");

    if (description) {
      description.after(panel);
    }
  }

  return panel;
}

function groupIsVisible(group) {
  if (!group.showWhen || !currentProduct) return true;

  const targetIndex = currentProduct.customGroups.findIndex(
    item => item.name === group.showWhen.group
  );

  if (targetIndex === -1) return true;

  return selectedCustomizations[`select-${targetIndex}`] === group.showWhen.value;
}

function renderCustomOptions(groups) {
  const panel = getCustomPanel();
  if (!panel) return;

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

        const text = document.createElement("span");
        text.textContent = option;

        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = Boolean(selectedCustomizations[key]);

        input.addEventListener("change", () => {
          selectedCustomizations[key] = input.checked;
        });

        label.append(text, input);
        wrapper.appendChild(label);
      } else {
        const key = `select-${index}`;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "option-btn";
        button.textContent = option;

        if (selectedCustomizations[key] === option) {
          button.classList.add("selected");
        }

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
  currentProduct = products.find(product => product.id === id);
  if (!currentProduct || !productModal) return;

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
    const element = document.getElementById(id);

    if (element) {
      const parent = element.closest(".custom-option");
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

document.getElementById("modalMinus")?.addEventListener("click", () => {
  if (modalQuantity > 1) modalQuantity--;
  updateModalPrice();
});

document.getElementById("modalPlus")?.addEventListener("click", () => {
  modalQuantity++;
  updateModalPrice();
});

// =============================================
// ADD TO CART
// =============================================

document.getElementById("addToCartBtn")?.addEventListener("click", () => {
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

  const existing = cart.find(existingItem =>
    existingItem.productId === item.productId &&
    JSON.stringify(existingItem.toppings) === JSON.stringify(item.toppings) &&
    existingItem.notes === item.notes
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

document.getElementById("closeProductModal")?.addEventListener("click", () => {
  productModal?.classList.remove("open");
});

productModal?.addEventListener("click", event => {
  if (event.target === productModal) {
    productModal.classList.remove("open");
  }
});

// =============================================
// KERANJANG
// =============================================

function renderCart() {
  if (!cartItems) return;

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

  cartItems.innerHTML = cart.map((item, index) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${escapeHTML(item.name)}">

      <div class="cart-item-info">
        <h4>${escapeHTML(item.name)}</h4>

        <p>
          ${(item.toppings || []).map(text => escapeHTML(text)).join("<br>")}
          ${item.notes ? `<br>Catatan: ${escapeHTML(item.notes)}` : ""}
        </p>

        <strong>${formatPrice(item.unitPrice * item.quantity)}</strong>

        <div class="cart-item-actions">
          <div class="qty-control">
            <button data-act="minus" data-i="${index}">−</button>
            <span>${item.quantity}</span>
            <button data-act="plus" data-i="${index}">+</button>
          </div>

          <button class="remove-item" data-act="remove" data-i="${index}">
            <i class="fa-regular fa-trash-can"></i> Hapus
          </button>
        </div>
      </div>
    </div>
  `).join("");

  cartItems.querySelectorAll("[data-act]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.i);

      if (!cart[index]) return;

      if (button.dataset.act === "plus") {
        cart[index].quantity++;
      }

      if (button.dataset.act === "minus") {
        cart[index].quantity--;

        if (cart[index].quantity <= 0) {
          cart.splice(index, 1);
        }
      }

      if (button.dataset.act === "remove") {
        cart.splice(index, 1);
      }

      renderCart();
    });
  });
}

function openCart() {
  cartDrawer?.classList.add("open");
  overlay?.classList.add("open");
}

function closeCart() {
  cartDrawer?.classList.remove("open");
  overlay?.classList.remove("open");
}

document.getElementById("cartToggle")?.addEventListener("click", openCart);
document.getElementById("closeCart")?.addEventListener("click", closeCart);
overlay?.addEventListener("click", closeCart);

// =============================================
// CHECKOUT & PEMBAYARAN
// =============================================

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

function updateQrisPayment() {
  const payment = document.querySelector('input[name="payment"]:checked')?.value;

  if (payment === "cashless") {
    qrisPaymentDetails?.classList.remove("hidden");

    if (qrisTotalAmount) {
      qrisTotalAmount.textContent = formatPrice(getCartTotal());
    }

    if (submitPaymentBtn) {
      submitPaymentBtn.innerHTML = `
        Saya Sudah Membayar
        <i class="fa-solid fa-check"></i>
      `;
    }
  } else {
    qrisPaymentDetails?.classList.add("hidden");

    if (submitPaymentBtn) {
      submitPaymentBtn.innerHTML = `
        Pesan Sekarang
        <i class="fa-solid fa-arrow-right"></i>
      `;
    }
  }
}

copyQrisAmount?.addEventListener("click", async () => {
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

document.getElementById("checkoutBtn")?.addEventListener("click", () => {
  if (!cart.length) return;

  if (!tableNumber) {
    alert("Silakan pilih meja terlebih dahulu!");

    closeCart();

    document.querySelector(".table-picker")?.scrollIntoView({
      behavior: "smooth"
    });

    return;
  }

  closeCart();
  renderCheckoutSummary();

  checkoutModal?.classList.add("open");
  updateQrisPayment();
});

function renderCheckoutSummary() {
  const summary = document.getElementById("checkoutSummary");
  if (!summary) return;

  const total = getCartTotal();

  summary.innerHTML = cart.map(item => `
    <div class="checkout-item">
      <div>
        <span>${item.quantity}× ${escapeHTML(item.name)}</span>

        ${(item.toppings || []).length
          ? `<small>${item.toppings.map(text => escapeHTML(text)).join(", ")}</small>`
          : ""}
      </div>

      <strong>${formatPrice(item.unitPrice * item.quantity)}</strong>
    </div>
  `).join("") + `
    <div class="checkout-total">
      <span>Total</span>
      <strong>${formatPrice(total)}</strong>
    </div>
  `;

  updateQrisPayment();
}

document.querySelectorAll('input[name="payment"]').forEach(input => {
  input.addEventListener("change", updateQrisPayment);
});

// =============================================
// SIMPAN PESANAN KE FIREBASE
// =============================================

async function saveOrderToFirebase(order) {
  const batch = writeBatch(db);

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

  await batch.commit();

  return true;
}

// =============================================
// STATUS PESANAN REALTIME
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

      const statusElement = document.getElementById("orderStatusText");

      if (statusElement) {
        statusElement.textContent = newStatus;
      }

      const savedOrders = JSON.parse(
        localStorage.getItem("bluegoldOrders") || "[]"
      );

      const updatedOrders = savedOrders.map(order => {
        if (order.databaseId === databaseId) {
          return { ...order, status: newStatus };
        }

        return order;
      });

      localStorage.setItem("bluegoldOrders", JSON.stringify(updatedOrders));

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
// SUBMIT PESANAN
// =============================================

let isSubmittingOrder = false;

document.getElementById("checkoutForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  if (isSubmittingOrder) return;

  if (!tableNumber || !cart.length) {
    showToast("Pilih meja dan isi keranjang terlebih dahulu");
    return;
  }

  const customer = document.getElementById("customerName").value.trim();
  const note = document.getElementById("orderNote").value.trim();

  const payment = document.querySelector('input[name="payment"]:checked')?.value;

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

  isSubmittingOrder = true;

  if (submitPaymentBtn) {
    submitPaymentBtn.disabled = true;

    submitPaymentBtn.innerHTML = `
      <i class="fa-solid fa-spinner fa-spin"></i>
      Menyimpan Pesanan...
    `;
  }

  try {
    await saveOrderToFirebase(order);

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

    localStorage.setItem("bluegoldOrders", JSON.stringify(orders));

    checkoutModal?.classList.remove("open");

    document.getElementById("orderNumber").textContent = order.orderNumber;
    document.getElementById("orderStatusText").textContent = order.status;

    successModal?.classList.add("open");

    cart = [];
    renderCart();

    event.target.reset();

    qrisPaymentDetails?.classList.add("hidden");

    // Mulai pantau status pesanan yang baru dibuat
    listenToOrderStatus(databaseId);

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

    if (submitPaymentBtn) {
      submitPaymentBtn.disabled = false;
      updateQrisPayment();
    }
  }
});

// =============================================
// TUTUP & SELESAI CHECKOUT
// =============================================

document.getElementById("closeCheckout")?.addEventListener("click", () => {
  checkoutModal?.classList.remove("open");
});

document.getElementById("finishOrder")?.addEventListener("click", () => {
  successModal?.classList.remove("open");
});

// =============================================
// THEME TOGGLE
// =============================================

const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");

  if (themeToggle) {
    themeToggle.innerHTML = theme === "dark"
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
  }

  localStorage.setItem("bluegoldTheme", theme);
}

applyTheme(localStorage.getItem("bluegoldTheme") || "light");

themeToggle?.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("dark") ? "light" : "dark");
});

// =============================================
// TABLE PICKER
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

// Hanya ada satu fungsi renderTables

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
        class="table-seat ${isOccupied ? "occupied" : "available"} ${isSelected ? "selected" : ""}"
        data-table="${tableId}"
        ${isOccupied ? "disabled" : ""}
      >
        <span class="seat-chair seat-top"></span>
        <span class="seat-chair seat-right"></span>
        <span class="seat-chair seat-bottom"></span>
        <span class="seat-chair seat-left"></span>

        <span class="seat-table">
          <span>${escapeHTML(number)}</span>
        </span>
      </button>
    `;
  }).join("");

  tableGrid.querySelectorAll(".table-seat:not(:disabled)").forEach(button => {
    button.addEventListener("click", () => {
      selectedTable = button.dataset.table;
      tableArea = area;

      renderTables(area);

      if (selectedTableText) {
        selectedTableText.textContent =
          `Meja ${selectedTable.split(":")[1]} · ${areaNames[area]}`;
      }

      if (confirmTableBtn) confirmTableBtn.disabled = false;
    });
  });
}


// =============================================
// LOAD MEJA DARI FIREBASE
// =============================================

let unsubscribeTables = null;

function loadTablesFromFirebase() {
  if (unsubscribeTables) {
    unsubscribeTables();
    unsubscribeTables = null;
  }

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

      // Pastikan pilihan tidak lagi dipakai jika meja berubah menjadi terisi
      if (selectedTable && occupiedTables.includes(selectedTable)) {
        selectedTable = "";
        tableNumber = "";
        tableArea = "";

        if (confirmTableBtn) confirmTableBtn.disabled = true;

        if (selectedTableText) {
          selectedTableText.textContent = "Belum ada meja dipilih";
        }

        document.querySelector(".table-banner")?.classList.remove("confirmed");
      }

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
// TAB AREA MEJA
// =============================================

document.querySelectorAll(".area-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".area-btn").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    renderTables(button.dataset.area);
  });
});

// =============================================
// KONFIRMASI MEJA
// =============================================

confirmTableBtn?.addEventListener("click", () => {
  if (!selectedTable || !tableArea) {
    showToast("Silakan pilih meja terlebih dahulu");
    return;
  }

  const selectedNumber = selectedTable.split(":")[1];

  if (occupiedTables.includes(selectedTable)) {
    showToast("Meja tersebut sudah tidak tersedia");
    return;
  }

  tableNumber = selectedNumber;

  if (tableLabel) {
    tableLabel.textContent =
      `MEJA ${tableNumber} · ${areaNames[tableArea].toUpperCase()}`;
  }

  document.querySelector(".table-banner")?.classList.add("confirmed");

  document.querySelector(".table-banner")?.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  showToast(`Meja ${tableNumber} berhasil dipilih`);
});

// =============================================
// GANTI MEJA
// =============================================

document.getElementById("changeTableBtn")?.addEventListener("click", () => {
  tableNumber = "";
  tableArea = "";
  selectedTable = "";

  if (confirmTableBtn) {
    confirmTableBtn.disabled = true;
  }

  if (selectedTableText) {
    selectedTableText.textContent = "Belum ada meja dipilih";
  }

  document.querySelector(".table-banner")?.classList.remove("confirmed");

  const activeArea = document.querySelector(".area-btn.active");
  renderTables(activeArea?.dataset.area || "Indoor1");

  document.querySelector(".table-picker")?.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
});

// =============================================
// START APPLICATION
// =============================================

renderProducts();
renderCart();

// Atur area awal
document.querySelectorAll(".area-btn").forEach(button => {
  button.classList.toggle("active", button.dataset.area === "Indoor1");
});

if (confirmTableBtn) {
  confirmTableBtn.disabled = true;
}

if (selectedTableText) {
  selectedTableText.textContent = "Belum ada meja dipilih";
}

renderTables("Indoor1");

// Ambil data meja secara realtime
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
