/* eslint-disable no-alert */

const money = (n) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);

const STORAGE_KEYS = {
  cart: "klab_cart_v1",
  favs: "klab_favs_v1",
};

const PRODUCTS = [
  {
    id: "p1",
    title: "Modern Headphone",
    category: "Electronics",
    price: 10.02,
    compareAt: 13.05,
    rating: 4.6,
    stock: 14,
    image: svgThumb("Headphones", ["#7ad7ff", "#dff6ff"]),
    description:
      "Comfort-fit wireless headphones with deep bass, clear vocals, and soft ear cushions for long listening sessions.",
  },
  {
    id: "p2",
    title: "Best laptop and its stand",
    category: "Electronics",
    price: 10.02,
    compareAt: 13.05,
    rating: 4.4,
    stock: 7,
    image: svgThumb("Laptop", ["#ffd28f", "#fff0d9"]),
    description:
      "A productivity laptop bundle with an adjustable stand — perfect for study, work, and home office setups.",
  },
  {
    id: "p3",
    title: "Best laptop and its stand (Blue Edition)",
    category: "Electronics",
    price: 10.02,
    compareAt: 13.05,
    rating: 4.5,
    stock: 9,
    image: svgThumb("Laptop", ["#8fd0ff", "#e9f6ff"]),
    description:
      "A sleek blue-themed laptop bundle that includes a stable stand and cable organizer.",
  },
  {
    id: "p4",
    title: "Modern headphone (Yellow)",
    category: "Accessories",
    price: 10.02,
    compareAt: 13.05,
    rating: 4.2,
    stock: 11,
    image: svgThumb("Headphones", ["#ffcf3d", "#fff3c7"]),
    description:
      "Lightweight headphones with durable headband and crisp sound — designed for daily commuting.",
  },
  {
    id: "p5",
    title: "Shopping basket decor set",
    category: "Home & Living",
    price: 10.02,
    compareAt: 13.05,
    rating: 4.1,
    stock: 5,
    image: svgThumb("Basket", ["#b66cff", "#f2e6ff"]),
    description:
      "A playful home decor set with mini basket items — adds a fun pop of color to shelves and desks.",
  },
  {
    id: "p6",
    title: "Modern headphone (Orange)",
    category: "Electronics",
    price: 10.02,
    compareAt: 13.05,
    rating: 4.3,
    stock: 10,
    image: svgThumb("Headphones", ["#ffae4a", "#fff1da"]),
    description:
      "Stylish orange headphones with noise isolation and balanced tuning for music and podcasts.",
  },
  {
    id: "p7",
    title: "Yoga mat + bands kit",
    category: "Sports Equipments",
    price: 16.0,
    compareAt: 20.0,
    rating: 4.7,
    stock: 18,
    image: svgThumb("Sport", ["#66f2c2", "#dbfff3"]),
    description:
      "Non-slip mat and resistance bands for home workouts — easy to store and beginner-friendly.",
  },
  {
    id: "p8",
    title: "Building blocks set",
    category: "Toys and Games",
    price: 12.5,
    compareAt: 15.5,
    rating: 4.8,
    stock: 22,
    image: svgThumb("Blocks", ["#ff7b9a", "#ffe0e8"]),
    description:
      "Colorful building blocks to boost creativity — safe edges and durable pieces for kids.",
  },
  {
    id: "p9",
    title: "Compact tool kit (12-in-1)",
    category: "Tools and hardware",
    price: 14.75,
    compareAt: 18.0,
    rating: 4.5,
    stock: 12,
    image: svgThumb("Tools", ["#b4c2ce", "#f0f4f7"]),
    description:
      "A compact multi-tool kit for everyday fixes — includes bits, driver, and small wrench set.",
  },
];

const CATEGORIES = [
  "All",
  "Electronics",
  "Accessories",
  "Home & Living",
  "Sports Equipments",
  "Toys and Games",
  "Tools and hardware",
];

// --- DOM
const els = {
  heroImage: document.getElementById("heroImage"),
  heroDots: document.getElementById("heroDots"),
  heroPrev: document.getElementById("heroPrev"),
  heroNext: document.getElementById("heroNext"),

  statProducts: document.getElementById("statProducts"),
  categoryChips: document.getElementById("categoryChips"),
  categoryTitle: document.getElementById("categoryTitle"),
  productGrid: document.getElementById("productGrid"),
  emptyState: document.getElementById("emptyState"),
  clearFilters: document.getElementById("clearFilters"),

  searchInput: document.getElementById("searchInput"),
  searchButton: document.getElementById("searchButton"),

  overlay: document.getElementById("overlay"),
  productModal: document.getElementById("productModal"),
  modalClose: document.getElementById("modalClose"),
  modalImage: document.getElementById("modalImage"),
  modalTitle: document.getElementById("modalTitle"),
  modalMeta: document.getElementById("modalMeta"),
  modalPrice: document.getElementById("modalPrice"),
  modalDesc: document.getElementById("modalDesc"),
  modalBadge: document.getElementById("modalBadge"),
  modalAddToCart: document.getElementById("modalAddToCart"),
  modalBuyNow: document.getElementById("modalBuyNow"),

  cartButton: document.getElementById("cartButton"),
  cartDrawer: document.getElementById("cartDrawer"),
  cartClose: document.getElementById("cartClose"),
  cartItems: document.getElementById("cartItems"),
  cartSubtotal: document.getElementById("cartSubtotal"),
  cartTotal: document.getElementById("cartTotal"),
  cartCount: document.getElementById("cartCount"),
  clearCartBtn: document.getElementById("clearCartBtn"),
  checkoutBtn: document.getElementById("checkoutBtn"),
};

// --- State
let activeCategory = "Electronics";
let searchQuery = "";
let heroIndex = 0;

/** @type {Record<string, number>} */
let cart = loadJson(STORAGE_KEYS.cart, {});
/** @type {Record<string, boolean>} */
let favs = loadJson(STORAGE_KEYS.favs, {});

/** @type {{id:string}|null} */
let modalProduct = null;

// --- Init
els.statProducts.textContent = String(PRODUCTS.length).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
renderHero();
renderChips();
applyFiltersAndRender();
syncCartUI();
bindEvents();
openProductFromUrl();

// --- UI: Hero slider
function renderHero() {
  const slides = featuredSlides();
  heroIndex = clamp(heroIndex, 0, slides.length - 1);
  const slide = slides[heroIndex];
  els.heroImage.src = slide.image;
  els.heroImage.alt = slide.alt;

  els.heroDots.innerHTML = "";
  slides.forEach((_, idx) => {
    const b = document.createElement("button");
    b.className = `dot${idx === heroIndex ? " dot-active" : ""}`;
    b.type = "button";
    b.setAttribute("aria-label", `Go to slide ${idx + 1}`);
    b.addEventListener("click", () => {
      heroIndex = idx;
      renderHero();
    });
    els.heroDots.appendChild(b);
  });
}

function featuredSlides() {
  const picks = PRODUCTS.filter((p) => p.category === "Electronics").slice(0, 3);
  if (picks.length >= 3) {
    return picks.map((p) => ({ image: p.image, alt: p.title }));
  }
  return [
    { image: svgThumb("Watch", ["#c9ecff", "#ffffff"]), alt: "Featured watch" },
    { image: svgThumb("Headphones", ["#7ad7ff", "#dff6ff"]), alt: "Featured headphones" },
    { image: svgThumb("Laptop", ["#ffd28f", "#fff0d9"]), alt: "Featured laptop" },
  ];
}

// --- UI: Category chips
function renderChips() {
  els.categoryChips.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const b = document.createElement("button");
    b.className = `chip${cat === activeCategory ? " chip-active" : ""}`;
    b.type = "button";
    b.textContent = cat;
    b.addEventListener("click", () => {
      activeCategory = cat;
      els.searchInput.value = "";
      searchQuery = "";
      renderChips();
      applyFiltersAndRender();
      scrollToGrid();
    });
    els.categoryChips.appendChild(b);
  });
}

function setCategoryTitle(category, filteredCount) {
  const title = category === "All" ? "All Products" : category;
  const suffix = filteredCount === 1 ? " (1 item)" : ` (${filteredCount} items)`;
  els.categoryTitle.textContent = `${title}${suffix}`;
}

// --- UI: Product grid
function applyFiltersAndRender() {
  const filtered = filterProducts(PRODUCTS, activeCategory, searchQuery);
  setCategoryTitle(activeCategory, filtered.length);

  els.productGrid.innerHTML = "";
  if (!filtered.length) {
    els.emptyState.hidden = false;
    return;
  }
  els.emptyState.hidden = true;
  filtered.forEach((p) => els.productGrid.appendChild(productCard(p)));
}

function productCard(p) {
  const card = document.createElement("article");
  card.className = "card";

  const favBtn = document.createElement("button");
  favBtn.className = `fav${favs[p.id] ? " fav-on" : ""}`;
  favBtn.type = "button";
  favBtn.setAttribute("aria-label", favs[p.id] ? "Remove from favorites" : "Add to favorites");
  favBtn.textContent = "♥";
  favBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    favs[p.id] = !favs[p.id];
    saveJson(STORAGE_KEYS.favs, favs);
    applyFiltersAndRender();
  });

  const thumb = document.createElement("div");
  thumb.className = "thumb";
  const img = document.createElement("img");
  img.src = p.image;
  img.alt = p.title;
  thumb.appendChild(img);

  const title = document.createElement("h4");
  title.className = "card-title";
  title.textContent = p.title;
  title.addEventListener("click", () => openProduct(p.id));

  const price = document.createElement("div");
  price.className = "price";
  const now = document.createElement("div");
  now.className = "price-now";
  now.textContent = `${money(p.price)}`;
  const old = document.createElement("div");
  old.className = "price-old";
  old.textContent = `${money(p.compareAt)}`;
  price.appendChild(now);
  price.appendChild(old);

  const actions = document.createElement("div");
  actions.className = "card-actions";
  const add = document.createElement("button");
  add.className = "add";
  add.type = "button";
  add.innerHTML = `<span aria-hidden="true">🛒</span> Add to cart`;
  add.addEventListener("click", () => {
    addToCart(p.id, 1);
    openCart();
  });

  const view = document.createElement("button");
  view.className = "view";
  view.type = "button";
  view.textContent = "View";
  view.addEventListener("click", () => openProduct(p.id));

  actions.appendChild(add);
  actions.appendChild(view);

  card.appendChild(favBtn);
  card.appendChild(thumb);
  card.appendChild(title);
  card.appendChild(price);
  card.appendChild(actions);
  return card;
}

// --- Product modal (view product)
function openProduct(productId) {
  const p = PRODUCTS.find((x) => x.id === productId);
  if (!p) return;
  // Prevent stacking UI
  if (!els.cartDrawer.hidden) closeCart();
  modalProduct = { id: p.id };
  setUrlProduct(p.id);

  els.modalImage.src = p.image;
  els.modalImage.alt = p.title;
  els.modalTitle.textContent = p.title;
  els.modalMeta.textContent = `${p.category} • Rating ${p.rating.toFixed(1)} • Stock ${p.stock}`;
  els.modalPrice.textContent = `${money(p.price)}  `;
  els.modalDesc.textContent = p.description;
  els.modalBadge.hidden = p.stock <= 0;
  els.modalAddToCart.disabled = p.stock <= 0;

  openOverlay();
  els.productModal.hidden = false;
  els.productModal.setAttribute("aria-hidden", "false");
}

function closeProduct() {
  modalProduct = null;
  clearUrlProduct();
  els.productModal.hidden = true;
  els.productModal.setAttribute("aria-hidden", "true");
  closeOverlayIfNothingOpen();
}

// --- Cart
function addToCart(productId, qty) {
  const p = PRODUCTS.find((x) => x.id === productId);
  if (!p) return;
  const existing = cart[productId] ?? 0;
  cart[productId] = clamp(existing + qty, 1, 99);
  saveJson(STORAGE_KEYS.cart, cart);
  syncCartUI();
  openCart();
}

function setCartQty(productId, qty) {
  if (qty <= 0) {
    delete cart[productId];
  } else {
    cart[productId] = clamp(qty, 1, 99);
  }
  saveJson(STORAGE_KEYS.cart, cart);
  syncCartUI();
}

function clearCart() {
  cart = {};
  saveJson(STORAGE_KEYS.cart, cart);
  syncCartUI();
}

function cartLineItems() {
  return Object.entries(cart)
    .map(([id, qty]) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (!p) return null;
      return { p, qty };
    })
    .filter(Boolean);
}

function cartTotals() {
  const items = cartLineItems();
  const subtotal = items.reduce((sum, it) => sum + it.p.price * it.qty, 0);
  return { subtotal, total: subtotal };
}

function syncCartUI() {
  const items = cartLineItems();
  const count = items.reduce((sum, it) => sum + it.qty, 0);
  els.cartCount.textContent = String(count);

  const { subtotal, total } = cartTotals();
  els.cartSubtotal.textContent = money(subtotal);
  els.cartTotal.textContent = money(total);

  els.cartItems.innerHTML = "";
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.innerHTML = `<div class="empty-title">Your cart is empty</div>
      <div class="empty-sub">Add some products to continue.</div>`;
    els.cartItems.appendChild(empty);
    return;
  }

  items.forEach(({ p, qty }) => {
    const row = document.createElement("div");
    row.className = "drawer-item";

    const removeX = document.createElement("button");
    removeX.className = "drawer-remove-x";
    removeX.type = "button";
    removeX.setAttribute("aria-label", `Remove ${p.title} from cart`);
    removeX.textContent = "✕";
    removeX.addEventListener("click", () => setCartQty(p.id, 0));

    const thumb = document.createElement("div");
    thumb.className = "drawer-thumb";
    const img = document.createElement("img");
    img.src = p.image;
    img.alt = p.title;
    thumb.appendChild(img);

    const info = document.createElement("div");

    const name = document.createElement("p");
    name.className = "drawer-name";
    name.textContent = p.title;

    const sub = document.createElement("div");
    sub.className = "drawer-sub";
    const prices = document.createElement("div");
    prices.className = "drawer-prices";
    const unit = document.createElement("div");
    unit.className = "drawer-unit";
    unit.textContent = `${money(p.price)} each`;
    const total = document.createElement("div");
    total.className = "drawer-price";
    total.textContent = money(p.price * qty);
    prices.appendChild(unit);
    prices.appendChild(total);

    const qtyWrap = document.createElement("div");
    qtyWrap.className = "qty";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.addEventListener("click", () => setCartQty(p.id, qty - 1));
    const num = document.createElement("span");
    num.textContent = String(qty);
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.addEventListener("click", () => setCartQty(p.id, qty + 1));
    qtyWrap.appendChild(minus);
    qtyWrap.appendChild(num);
    qtyWrap.appendChild(plus);

    sub.appendChild(prices);
    sub.appendChild(qtyWrap);

    const remove = document.createElement("button");
    remove.className = "remove";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => setCartQty(p.id, 0));

    info.appendChild(name);
    info.appendChild(sub);
    info.appendChild(remove);

    row.appendChild(removeX);
    row.appendChild(thumb);
    row.appendChild(info);
    els.cartItems.appendChild(row);
  });
}

function openCart() {
  // Prevent stacking UI
  if (!els.productModal.hidden) closeProduct();
  openOverlay();
  els.cartDrawer.hidden = false;
  els.cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  els.cartDrawer.hidden = true;
  els.cartDrawer.setAttribute("aria-hidden", "true");
  closeOverlayIfNothingOpen();
}

// --- Overlay
function openOverlay() {
  els.overlay.hidden = false;
}

function closeOverlayIfNothingOpen() {
  const modalOpen = !els.productModal.hidden;
  const cartOpen = !els.cartDrawer.hidden;
  if (!modalOpen && !cartOpen) els.overlay.hidden = true;
}

// --- Events
function bindEvents() {
  els.heroPrev.addEventListener("click", () => {
    heroIndex = (heroIndex - 1 + featuredSlides().length) % featuredSlides().length;
    renderHero();
  });
  els.heroNext.addEventListener("click", () => {
    heroIndex = (heroIndex + 1) % featuredSlides().length;
    renderHero();
  });

  // Search
  els.searchButton.addEventListener("click", () => {
    searchQuery = els.searchInput.value.trim();
    applyFiltersAndRender();
  });
  els.searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      searchQuery = els.searchInput.value.trim();
      applyFiltersAndRender();
    }
  });
  els.searchInput.addEventListener("input", () => {
    searchQuery = els.searchInput.value.trim();
    applyFiltersAndRender();
  });

  els.clearFilters.addEventListener("click", () => {
    activeCategory = "All";
    searchQuery = "";
    els.searchInput.value = "";
    renderChips();
    applyFiltersAndRender();
  });

  // Modal
  els.modalClose.addEventListener("click", closeProduct);
  els.modalAddToCart.addEventListener("click", () => {
    const id = modalProduct?.id;
    if (!id) return;
    addToCart(id, 1);
    openCart();
  });
  els.modalBuyNow.addEventListener("click", () => {
    const id = modalProduct?.id;
    if (!id) return;
    addToCart(id, 1);
    openCart();
  });

  // Cart
  els.cartButton.addEventListener("click", openCart);
  els.cartClose.addEventListener("click", closeCart);
  els.clearCartBtn.addEventListener("click", () => {
    clearCart();
  });
  els.checkoutBtn.addEventListener("click", () => {
    const { total } = cartTotals();
    if (total <= 0) {
      alert("Your cart is empty.");
      return;
    }
    alert(`Checkout demo\n\nTotal: ${money(total)}\n\n(Connect this to your backend/payment later.)`);
  });

  // Overlay click closes
  els.overlay.addEventListener("click", () => {
    if (!els.productModal.hidden) closeProduct();
    if (!els.cartDrawer.hidden) closeCart();
    closeOverlayIfNothingOpen();
  });

  // Esc closes
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!els.productModal.hidden) closeProduct();
    if (!els.cartDrawer.hidden) closeCart();
    closeOverlayIfNothingOpen();
  });

  // Back/forward for product deep-link
  window.addEventListener("popstate", () => openProductFromUrl());
}

function openProductFromUrl() {
  const url = new URL(window.location.href);
  const pid = url.searchParams.get("product");
  if (pid) {
    openProduct(pid);
    return;
  }
  if (!els.productModal.hidden) closeProduct();
}

// --- Filtering
function filterProducts(list, category, query) {
  const q = (query ?? "").toLowerCase().trim();
  return list.filter((p) => {
    const catOk = category === "All" ? true : p.category === category;
    const qOk = !q
      ? true
      : `${p.title} ${p.category} ${p.description}`.toLowerCase().includes(q);
    return catOk && qOk;
  });
}

function scrollToGrid() {
  const y = document.getElementById("products")?.getBoundingClientRect()?.top ?? 0;
  if (!Number.isFinite(y)) return;
  window.scrollTo({ top: window.scrollY + y - 80, behavior: "smooth" });
}

// --- URL helpers
function setUrlProduct(productId) {
  const url = new URL(window.location.href);
  url.searchParams.set("product", productId);
  window.history.pushState({}, "", url);
}

function clearUrlProduct() {
  const url = new URL(window.location.href);
  url.searchParams.delete("product");
  window.history.pushState({}, "", url);
}

// --- Utils
function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function svgThumb(label, colors) {
  const [a, b] = colors;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="${a}"/>
        <stop offset="1" stop-color="${b}"/>
      </linearGradient>
      <filter id="s" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000" flood-opacity=".18"/>
      </filter>
    </defs>
    <rect width="800" height="600" rx="36" fill="url(#g)"/>
    <g filter="url(#s)">
      <rect x="80" y="110" width="640" height="380" rx="36" fill="rgba(255,255,255,.92)"/>
      <circle cx="620" cy="190" r="46" fill="rgba(0,0,0,.06)"/>
      <path d="M160 390c90-140 170-140 240 0s150 140 240 0" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="18" stroke-linecap="round"/>
    </g>
    <text x="50%" y="82%" text-anchor="middle" font-family="Inter, Arial" font-size="54" font-weight="800" fill="rgba(0,0,0,.35)">
      ${escapeXml(label)}
    </text>
  </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function escapeXml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

