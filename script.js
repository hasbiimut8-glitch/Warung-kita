/* =========================================
   WARUNG KITA — script.js
   ========================================= */

// ===========================================
// 1. DATA PRODUK (Array of Objects)
// ===========================================
const products = [
  {
    id: 1,
    name: "Keripik Pisang Coklat",
    category: "Camilan",
    price: 18000,
    badge: "Terlaris",
    img: "https://images.unsplash.com/photo-1528826007177-f38517ce4b23?w=400&q=80",
  },
  {
    id: 2,
    name: "Kopi Arabika Gayo",
    category: "Minuman",
    price: 55000,
    badge: "Pilihan",
    img: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&q=80",
  },
  {
    id: 3,
    name: "Batik Tulis Motif Parang",
    category: "Fashion",
    price: 250000,
    badge: "Premium",
    img: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=400&q=80",
  },
  {
    id: 4,
    name: "Sambal Bajak Homemade",
    category: "Bumbu",
    price: 25000,
    badge: null,
    img: "https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?w=400&q=80",
  },
  {
    id: 5,
    name: "Madu Hutan Asli",
    category: "Kesehatan",
    price: 85000,
    badge: "Organik",
    img: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&q=80",
  },
  {
    id: 6,
    name: "Tempeh Murni 500gr",
    category: "Makanan",
    price: 12000,
    badge: null,
    img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80",
  },
  {
    id: 7,
    name: "Teh Rosella Kering",
    category: "Minuman",
    price: 32000,
    badge: "Baru",
    img: "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400&q=80",
  },
  {
    id: 8,
    name: "Anyaman Tas Rotan",
    category: "Kerajinan",
    price: 135000,
    badge: "Handmade",
    img: "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&q=80",
  },
];

// ===========================================
// 2. NOMOR WA TOKO (ganti dengan nomor kamu)
//    Format: kode negara + nomor tanpa 0 awal
// ===========================================
const WA_NUMBER = "6288994227807"; // Ganti ini!

// ===========================================
// 3. STATE & LOCALSTORAGE
// ===========================================
let cart = JSON.parse(localStorage.getItem("wk_cart")) || [];

function saveCart() {
  localStorage.setItem("wk_cart", JSON.stringify(cart));
}

// ===========================================
// 4. FORMAT HARGA
// ===========================================
function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// ===========================================
// 5. RENDER PRODUK
// ===========================================
function renderProducts() {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = "";

  products.forEach((p) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <p class="product-name">${p.name}</p>
        <p class="product-price">${formatRupiah(p.price)}</p>
        <button class="btn-add" onclick="addToCart(${p.id})">
          🛒 Tambah
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// ===========================================
// 6. CART LOGIC
// ===========================================
function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  updateBadge();
  renderCartItems();
  showToast(`✅ ${product.name} ditambahkan!`);
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  updateBadge();
  renderCartItems();
}

function changeQty(productId, delta) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
  renderCartItems();
}

function clearCart() {
  if (!confirm("Kosongkan semua keranjang?")) return;
  cart = [];
  saveCart();
  updateBadge();
  renderCartItems();
}

function getTotalItems() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function getTotalPrice() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

// ===========================================
// 7. RENDER CART SIDEBAR
// ===========================================
function renderCartItems() {
  const container = document.getElementById("cartItems");
  const footer = document.getElementById("cartFooter");

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="empty-icon">🛒</div>
        <p>Keranjang masih kosong</p>
        <p style="font-size:0.8rem;margin-top:6px;opacity:0.7">Yuk pilih produk di katalog!</p>
      </div>`;
    footer.innerHTML = "";
    return;
  }

  container.innerHTML = "";
  cart.forEach((item) => {
    const el = document.createElement("div");
    el.className = "cart-item";
    el.innerHTML = `
      <img class="cart-item-img" src="${item.img}" alt="${item.name}" />
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">${formatRupiah(item.price)}</p>
        <div class="cart-qty">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
      <button class="btn-remove" onclick="removeFromCart(${item.id})" title="Hapus">🗑</button>
    `;
    container.appendChild(el);
  });

  footer.innerHTML = `
    <div class="cart-total">
      <span class="total-label">Total (${getTotalItems()} item)</span>
      <span class="total-value">${formatRupiah(getTotalPrice())}</span>
    </div>
    <button class="btn-checkout" onclick="checkoutWA()">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
      </svg>
      Checkout via WhatsApp
    </button>
    <button class="btn-clear" onclick="clearCart()">🗑 Kosongkan Keranjang</button>
  `;
}

// ===========================================
// 8. UPDATE BADGE
// ===========================================
function updateBadge() {
  const badge = document.getElementById("cartBadge");
  const total = getTotalItems();
  badge.textContent = total;
  badge.classList.remove("pop");
  void badge.offsetWidth; // reflow trick
  badge.classList.add("pop");
}

// ===========================================
// 9. CHECKOUT VIA WHATSAPP
// ===========================================
function checkoutWA() {
  if (cart.length === 0) {
    showToast("❌ Keranjang masih kosong!");
    return;
  }

  let pesan = "Halo, saya ingin memesan:\n\n";
  cart.forEach((item, i) => {
    pesan += `${i + 1}. ${item.name}\n`;
    pesan += `   ${item.qty} x ${formatRupiah(item.price)} = ${formatRupiah(item.qty * item.price)}\n`;
  });
  pesan += `\n*Total: ${formatRupiah(getTotalPrice())}*`;
  pesan += "\n\nMohon konfirmasi ketersediaan dan info pengiriman. Terima kasih! 🙏";

  const encoded = encodeURIComponent(pesan);
  const url = `https://wa.me/${+62 852-5701-7300}?text=${encoded}`;
  window.open(url, "_blank");
}

// ===========================================
// 10. DARK MODE TOGGLE
// ===========================================
function initTheme() {
  const saved = localStorage.getItem("wk_theme");
  if (saved === "dark") {
    document.body.classList.add("dark");
    document.getElementById("themeIcon").textContent = "☀️";
  }
}

function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");
  const icon = document.getElementById("themeIcon");
  if (isDark) {
    icon.textContent = "☀️";
    localStorage.setItem("wk_theme", "dark");
  } else {
    icon.textContent = "🌙";
    localStorage.setItem("wk_theme", "light");
  }
}

// ===========================================
// 11. CART SIDEBAR TOGGLE
// ===========================================
function openCart() {
  document.getElementById("cartSidebar").classList.add("open");
  document.getElementById("cartOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  document.getElementById("cartSidebar").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("open");
  document.body.style.overflow = "";
}

// ===========================================
// 12. TOAST NOTIFICATION
// ===========================================
let toastTimeout;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2500);
}

// ===========================================
// 13. EVENT LISTENERS
// ===========================================
document.getElementById("themeToggle").addEventListener("click", toggleTheme);
document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
document.getElementById("cartOverlay").addEventListener("click", closeCart);

// Close cart with ESC key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCart();
});

// ===========================================
// 14. INIT APP
// ===========================================
initTheme();
renderProducts();
renderCartItems();
updateBadge();
