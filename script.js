// =============================================
// PASEBANAN COFFEE & SOCIAL SPACE
// MENU ORDERING SYSTEM
// =============================================

import { db } from "./firebase.js";
import {
  collection,
  doc,
  getDocs,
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

// NASI GORENG
addMenu("Main Course", "Nasi Goreng", [
  "Nasi Goreng"
], PRICE.utama, [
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

// BAKMIE
addMenu("Main Course", "Bakmie", [
  "Bakmie"
], PRICE.utama, [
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

// MIE AYAM
addMenu("Main Course", "Mie Ayam", [
  "Mie Ayam"
], PRICE.utama, [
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

// BAKSO
addMenu("Main Course", "Bakso", [
  "Bakso"
], PRICE.utama, [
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

// RICE BOWL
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

addMenu("Snack", "Chicken Wings", [
  "Chicken Wings"
], PRICE.snack, [
  {
    name: "Pilihan Saus",
    type: "select",
    options: ["Original", "BBQ", "Cheesy"],
    default: "Original"
  }
]);

addMenu("Snack", "Mix Platter", [
  "Mix Platter"
], PRICE.snack, [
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

addMenu("Snack", "Tahu", [
  "Tahu Cabe Garam"
], PRICE.snack, [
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

addMenu("Dessert", "Dessert", [
  "Mango Sticky Rice"
], PRICE.dessert);

addMenu("Dessert", "Gelato", [
  "Gelato Vanilla",
  "Gelato Strawberry",
  "Gelato Chocolate",
  "Gelato Matcha"
], PRICE.dessert);

// =============================================
// COFFEE
// =============================================

// BLACK COFFEE
addMenu("Coffee", "Black Coffee", [
  "Espresso",
  "Americano",
  "Long Black",
  "Americano on the Rock"
], PRICE.coffee, drinkOptions(
  ["Hot", "Ice"],
  false,
  true
));

// WHITE COFFEE
addMenu("Coffee", "White Coffee", [
  "Cappuccino",
  "Caffe Latte",
  "Flat White",
  "Piccolo",
  "Macchiato"
], PRICE.coffee, drinkOptions(
  ["Hot", "Ice"],
  true,
  true
));

// SWEET CLASSIC
addMenu("Coffee", "Sweet Classic", [
  "Cafe Mocha",
  "Caramel Macchiato",
  "Vanilla Latte"
], PRICE.coffee, drinkOptions(
  ["Hot", "Ice"],
  true,
  true
));

// SIGNATURE COFFEE
addMenu("Coffee", "Signature Coffee", [
  "Kopi Susu Gula Aren",
  "Kopi Susu Pandan",
  "Butterscotch",
  "Hazelnut",
  "Salted Caramel"
], PRICE.coffee, drinkOptions(
  ["Hot", "Ice"],
  true,
  true
));

// =============================================
// NON-COFFEE
// =============================================

addMenu("Non-Coffee", "Avocado", [
  "Avocado Juice"
], PRICE.nonCoffee, drinkOptions(
  ["Ice"],
  false,
  true
));

// =============================================
// TEA
// =============================================

// FLAVORED TEA
addMenu("Tea", "Flavored Tea", [
  "Lychee Tea",
  "Peach Tea",
  "Lemon Tea",
  "Strawberry Tea",
  "Mango Tea",
  "Passion Fruit Tea"
], PRICE.tea, drinkOptions(
  ["Ice"],
  true,
  true
));

// ARTISAN TEA
addMenu("Tea", "Artisan Tea", [
  "Earl Grey",
  "English Breakfast",
  "Chamomile",
  "Peppermint",
  "Jasmine Green Tea",
  "Oolong Tea"
], PRICE.tea, drinkOptions(
  ["Hot", "Ice"],
  false,
  true
));

// MILK TEA
addMenu("Tea", "Milk Tea", [
  "Thai Tea",
  "Teh Tarik",
  "Brown Sugar Milk Tea",
  "Earl Grey Milk Tea",
  "Matcha Milk Tea"
], PRICE.tea, drinkOptions(
  ["Hot", "Ice"],
  true,
  true
));

// =============================================
// MINUMAN SEGAR
// =============================================

// YAKULT
addMenu("Refreshing Drinks", "Yakult Series", [
  "Lychee Yakult",
  "Strawberry Yakult",
  "Mango Yakult",
  "Orange Yakult"
], PRICE.fresh, drinkOptions(
  ["Ice"],
  false,
  true
));

// SODA & MOCKTAIL
addMenu("Refreshing Drinks", "Soda & Mocktail", [
  "Virgin Mojito",
  "Blue Ocean Soda",
  "Sunset Mocktail",
  "Melon Squash",
  "Cucumber Lime Soda"
], PRICE.fresh, drinkOptions(
  ["Ice"],
  false,
  true
));

// JUICE & SMOOTHIE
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
// PROMO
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

// BEST SELLER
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

    default:
      filtered.sort((a, b) => b.popular - a.popular);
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

  cartItems.innerHTML = cart.map((item, index) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${escapeHTML(item.name)}">

      <div class="cart-item-info">
        <h4>${escapeHTML(item.name)}</h4>

        ${
          item.toppings.length
            ? `<small>${item.toppings.map(t => escapeHTML(t)).join(", ")}</small>`
            : ""
        }

        ${
          item.notes
            ? `<small>Catatan: ${escapeHTML(item.notes)}</small>`
            : ""
        }

        <strong>${formatPrice(item.unitPrice * item.quantity)}</strong>

        <div class="cart-quantity">
          <button onclick="changeCartQty(${index}, -1)">−</button>
          <span>${item.quantity}</span>
          <button onclick="changeCartQty(${index}, 1)">+</button>
        </div>
      </div>

      <button class="remove-cart-item" onclick="removeCartItem(${index})">
        <i class="fa-solid fa-trash"></i>
      </button>
    </div>
  `).join("");
}

function changeCartQty(index, change) {
  if (!cart[index]) return;

  cart[index].quantity += change;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  renderCart();
}

function removeCartItem(index) {
  cart.splice(index, 1);
  renderCart();
}

document.getElementById("cartButton").addEventListener("click", () => {
  cartDrawer.classList.add("open");
});

document.getElementById("closeCart").addEventListener("click", () => {
  cartDrawer.classList.remove("open");
});

document.getElementById("cartOverlay").addEventListener("click", () => {
  cartDrawer.classList.remove("open");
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
  const selectedPayment = document.querySelector(
    'input[name="payment"]:checked'
  )?.value;

  if (selectedPayment === "cashless") {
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

// Perubahan metode pembayaran
document.querySelectorAll('input[name="payment"]').forEach(input => {
  input.addEventListener("change", updateQrisPayment);
});

// Salin nominal pembayaran
copyQrisAmount.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(String(getCartTotal()));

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
  } catch {
    alert("Gagal menyalin nominal. Silakan salin secara manual.");
  }
});

// Buka checkout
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
  updateQrisPayment();
  checkoutModal.classList.add("open");
});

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
// SIMPAN PESANAN KE FIREBASE
// =============================================

async function saveOrderToFirebase(order) {
  const batch = writeBatch(db);
  const orderRef = doc(db, "orders", order.databaseId);
  const paymentRef = doc(db, "payments", order.databaseId);

  batch.set(orderRef, {
    order_number: order.orderNumber,
    customer_name: order.customer,
    total: Number(order.total),
    table_number: String(order.table),
    area: order.area,
    order_note: order.note || "",
    status: order.status,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp()
  });

  order.items.forEach((item, index) => {
    const itemRef = doc(
      db,
      "order_items",
      `${order.databaseId}_${index + 1}`
    );

    batch.set(itemRef, {
      order_id: order.databaseId,
      menu_item_id: null,
      product_name: item.name,
      quantity: Number(item.quantity),
      price: Number(item.unitPrice),
      subtotal: Number(item.unitPrice) * Number(item.quantity),
      customizations: Array.isArray(item.toppings) ? item.toppings : [],
      item_note: item.notes || "",
      created_at: serverTimestamp()
    });
  });

  batch.set(paymentRef, {
    order_id: order.databaseId,
    payment_method: order.payment,
    amount: Number(order.total),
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
// PROSES CHECKOUT CUSTOMER
// =============================================

document.getElementById("checkoutForm").addEventListener("submit", async e => {
  e.preventDefault();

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
  const databaseId = crypto.randomUUID
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === "x" ? r : (r & 3 | 8)).toString(16);
      });

  const order = {
    databaseId,
    orderNumber,
    customer,
    table: tableNumber,
    area: tableArea,
    items: cart.map(item => ({ ...item, toppings: [...(item.toppings || [])] })),
    note,
    payment: payment === "cashless" ? "QRIS" : "Tunai",
    total,
    status: payment === "cashless" ? "Menunggu Verifikasi Pembayaran" : "Pesanan Diterima",
    time: new Date().toLocaleString("id-ID")
  };

  const originalButtonHTML = submitPaymentBtn.innerHTML;
  submitPaymentBtn.disabled = true;
  submitPaymentBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan Pesanan...';

  try {
    await saveOrderToFirebase(order);

    const orders = JSON.parse(localStorage.getItem("pasebananOrders") || "[]");
    orders.push({ ...order, id: order.orderNumber });
    localStorage.setItem("pasebananOrders", JSON.stringify(orders));

    checkoutModal.classList.remove("open");
    document.getElementById("orderNumber").textContent = order.orderNumber;
    document.getElementById("orderStatusText").textContent = order.status;
    successModal.classList.add("open");

    cart = [];
    renderCart();
    e.target.reset();
    qrisPaymentDetails.classList.add("hidden");
    showToast("Pesanan berhasil disimpan!");
  } catch (error) {
    console.error("Checkout Firebase gagal:", error);
    alert(
      "Pesanan belum berhasil diproses.\n\n" +
      (error.message || "Periksa koneksi Firebase dan Firestore Rules.") +
      "\n\nJangan kirim ulang sebelum memastikan pesanan belum masuk ke admin."
    );
  } finally {
    submitPaymentBtn.disabled = false;
    updateQrisPayment();

    if (!document.querySelector('input[name="payment"]:checked')) {
      submitPaymentBtn.innerHTML = originalButtonHTML;
    }
  }
});

document.getElementById("closeCheckout").addEventListener("click", () => {
  checkoutModal.classList.remove("open");
});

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

// Data cadangan jika koleksi cafe_tables Firebase kosong.
let tables = {
  Indoor1: ["01", "02", "03", "04", "05", "06", "07", "08"],
  Indoor2: ["09", "10", "11", "12", "13", "14"],
  Outdoor: ["15", "16", "17", "18", "19", "20"]
};

let occupiedTables = [];

async function loadTablesFromFirebase() {
  try {
    const snapshot = await getDocs(collection(db, "cafe_tables"));

    if (snapshot.empty) {
      console.warn("Koleksi cafe_tables kosong. Menampilkan data meja cadangan.");
      renderTables(tableArea || "Indoor1");
      return;
    }

    const loadedTables = {
      Indoor1: [],
      Indoor2: [],
      Outdoor: []
    };

    const loadedOccupied = [];

    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      const area = String(data.area || "").toLowerCase().trim();
      const status = String(data.status || "available").toLowerCase().trim();

      let areaKey = "";

      if (area.includes("outdoor")) {
        areaKey = "Outdoor";
      } else if (
        area === "indoor1" ||
        area.includes("non-smoking") ||
        area.includes("non smoking")
      ) {
        areaKey = "Indoor1";
      } else if (
        area === "indoor2" ||
        (area.includes("indoor") && !area.includes("non"))
      ) {
        areaKey = "Indoor2";
      }

      if (!areaKey) {
        console.warn("Area meja tidak dikenali:", data.area, docSnap.id);
        return;
      }

      const number = String(
        data.table_number ?? data.number ?? docSnap.id
      ).trim();

      if (!number) return;

      loadedTables[areaKey].push(number);

      if ([
        "occupied",
        "booked",
        "reserved",
        "unavailable",
        "terisi",
        "dipesan"
      ].includes(status)) {
        loadedOccupied.push(number);
      }
    });

    Object.keys(loadedTables).forEach(area => {
      loadedTables[area].sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
      );
    });

    if (Object.values(loadedTables).some(list => list.length > 0)) {
      tables = loadedTables;
      occupiedTables = loadedOccupied;
    }

    renderTables(tableArea || "Indoor1");
    console.log("Data meja Firebase:", tables);

  } catch (error) {
    console.error("Gagal memuat meja dari Firebase:", error);
    showToast("Meja ditampilkan dari data cadangan");
    renderTables(tableArea || "Indoor1");
  }
}

// Nama area untuk tampilan
const areaNames = {
  Indoor1: "Indoor Non-Smoking",
  Indoor2: "Indoor Smoking",
  Outdoor: "Outdoor Smoking"
};

// =============================================
// RENDER TABLES
// =============================================

function renderTables(area) {
  tableArea = area;

  const areaButtons = document.querySelectorAll(".area-btn");

  areaButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.area === area);
  });

  if (areaTitle) {
    areaTitle.textContent = areaNames[area] || area;
  }

  if (areaLabel) {
    areaLabel.textContent = areaNames[area] || area;
  }

  const areaTables = tables[area] || [];

  if (!tableGrid) return;

  tableGrid.innerHTML = areaTables.map(number => {
    const occupied = occupiedTables.includes(number);
    const selected = selectedTable === number && !occupied;

    return `
      <button
        type="button"
        class="table-card ${occupied ? "occupied" : ""} ${selected ? "selected" : ""}"
        data-table="${escapeHTML(number)}"
        ${occupied ? "disabled" : ""}
      >
        <i class="fa-solid fa-chair"></i>
        <strong>${escapeHTML(number)}</strong>
        <small>${occupied ? "Terisi" : "Tersedia"}</small>
      </button>
    `;
  }).join("");

  tableGrid.querySelectorAll(".table-card:not(.occupied)").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedTable = btn.dataset.table;

      tableGrid.querySelectorAll(".table-card").forEach(card => {
        card.classList.toggle(
          "selected",
          card.dataset.table === selectedTable
        );
      });

      if (selectedTableText) {
        selectedTableText.textContent = selectedTable;
      }

      if (confirmTableBtn) {
        confirmTableBtn.disabled = false;
      }
    });
  });
}

// =============================================
// AREA BUTTONS
// =============================================

document.querySelectorAll(".area-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    selectedTable = "";

    if (selectedTableText) {
      selectedTableText.textContent = "Belum dipilih";
    }

    if (confirmTableBtn) {
      confirmTableBtn.disabled = true;
    }

    renderTables(btn.dataset.area);
  });
});

// =============================================
// CONFIRM TABLE
// =============================================

if (confirmTableBtn) {
  confirmTableBtn.addEventListener("click", () => {
    if (!selectedTable) {
      showToast("Pilih meja terlebih dahulu");
      return;
    }

    tableNumber = selectedTable;

    if (tableLabel) {
      tableLabel.textContent =
        `Meja ${tableNumber} · ${areaNames[tableArea] || tableArea}`;
    }

    const selectedTableInfo = document.getElementById("selectedTableInfo");

    if (selectedTableInfo) {
      selectedTableInfo.textContent =
        `Meja ${tableNumber} (${areaNames[tableArea] || tableArea})`;
    }

    showToast(`Meja ${tableNumber} berhasil dipilih`);

    const tableModal = document.getElementById("tableModal");

    if (tableModal) {
      tableModal.classList.remove("open");
    }
  });
}

// =============================================
// OPEN TABLE PICKER
// =============================================

const openTablePicker = document.getElementById("openTablePicker");
const tableModal = document.getElementById("tableModal");
const closeTableModal = document.getElementById("closeTableModal");

if (openTablePicker && tableModal) {
  openTablePicker.addEventListener("click", () => {
    tableModal.classList.add("open");
    renderTables(tableArea || "Indoor1");
  });
}

if (closeTableModal && tableModal) {
  closeTableModal.addEventListener("click", () => {
    tableModal.classList.remove("open");
  });
}

// =============================================
// INITIALIZATION
// =============================================

async function initializeApp() {
  renderProducts();
  renderCart();

  if (selectedTableText) {
    selectedTableText.textContent = tableNumber || "Belum dipilih";
  }

  if (confirmTableBtn) {
    confirmTableBtn.disabled = !selectedTable;
  }

  await loadTablesFromFirebase();
}

initializeApp();

