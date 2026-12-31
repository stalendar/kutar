/* =========================================================
   KUTAR SHOP — UI & Cart Logic (paired with agate3d.js)
   ========================================================= */

const PRODUCTS = [
  { id: "geode-amethyst", name: "ژئود عقیق آمیتیست", cat: "collector", catLabel: "ژئود و کلکسیونی", price: 6000000, badge: "تک‌نسخه", img: "assets/p_geode.jpg", desc: "برش کلکسیونی کم‌نظیر از ژئود عقیق آمیتیست با باندبندی بنفش، سفید و کهربایی و حفره‌ای پر از بلورهای شفاف." },
  { id: "delroba-hug", name: "آغوش دلربا", cat: "hug", catLabel: "گردنبند آغوش", price: 900000, badge: "پرفروش", img: "assets/p_delroba.jpg", desc: "گردنبند دست‌ساز آغوش با سنگ دلربای سرمه‌ای اکلیلی در میان دو دست نقره‌ای." },
  { id: "amethyst-hug", name: "آغوش آمیتیست", cat: "hug", catLabel: "گردنبند آغوش", price: 1650000, badge: "ویژه", img: "assets/p_amethyst_hug.jpg", desc: "سنگ کروی آمیتیست طبیعی با طیف بنفش عمیق در قاب آغوش استیل." },
  { id: "aqiq-yasi", name: "عقیق یاسی", cat: "stone", catLabel: "سنگ و کابوشن", price: 2000000, badge: "کمیاب", img: "assets/p_aqiq_yasi.jpg", desc: "مجموعه‌ای از کابوشن‌های عقیق یاسی طبیعی با شفافیت لطیف بنفش-خاکستری." },
  { id: "rose-quartz-hug", name: "آغوش کوارتز صورتی", cat: "hug", catLabel: "گردنبند آغوش", price: 1200000, badge: "محبوب", img: "assets/p_rose_quartz.jpg", desc: "کوارتز صورتی لطیف و نیمه‌شفاف در آغوش دستان نقره‌ای." },
  { id: "dragon-blue", name: "دراگون استون آبی", cat: "collector", catLabel: "ژئود و کلکسیونی", price: 1600000, badge: "خاص", img: "assets/p_dragon.jpg", desc: "آویزهای دراگون استون آبی با بافت ترک‌خورده اژدهایی و حلقه طلایی." },
  { id: "aqiq-zard", name: "عقیق زرد", cat: "stone", catLabel: "سنگ و کابوشن", price: 3000000, badge: "کلکسیونی", img: "assets/p_aqiq_zard.jpg", desc: "عقیق‌های زرد و عسلی گرم با جلوه آفتابی و بافت طبیعی." },
  { id: "tiger-eye-hug", name: "آغوش چشم ببری", cat: "hug", catLabel: "گردنبند آغوش", price: 1200000, badge: "طبیعی", img: "assets/p_tiger.jpg", desc: "بازتاب ابریشمی طلایی و قهوه‌ای سنگ چشم ببری." },
  { id: "delroba-hug-classic", name: "آغوش دلربا کلاسیک", cat: "hug", catLabel: "گردنبند آغوش", price: 800000, badge: "روزمره", img: "assets/p_delroba_2.jpg", desc: "نسخه کلاسیک گردنبند آغوش با سنگ دلربای براق." },
  { id: "delroba-random", name: "دلربا رندوم", cat: "stone", catLabel: "سنگ و کابوشن", price: 500000, badge: "رندوم", img: "assets/p_delroba_rand.jpg", desc: "سنگ دلربای طبیعی در طیف بنفش و نارنجی گرم." },
  { id: "delroba-q", name: "پلاک دلربا Q", cat: "stone", catLabel: "سنگ و کابوشن", price: 500000, badge: "تراش خاص", img: "assets/p_delroba_q.jpg", desc: "پلاک ظریف و خوش‌تراش دلربا مدل Q." },
  { id: "frame-3d", name: "قاب سه بعدی", cat: "accessory", catLabel: "اکسسوری", price: 150000, badge: "نمایشگر", img: "assets/p_frame.jpg", desc: "قاب نمایشگر سه‌بعدی با غشای شفاف برای نمایش معلق سنگ‌ها." },
  { id: "postcard-candle", name: "کارت پستال و شمع تولد", cat: "accessory", catLabel: "اکسسوری", price: 50000, badge: "هدیه", img: "assets/p_postcard.jpg", desc: "کارت پستال هنری به همراه شمع تولد." }
];

const toFa = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const fmtPrice = (n) => toFa(Number(n).toLocaleString("en-US").replace(/,/g, "٫")) + " تومان";

/* Scroll progress rail */
window.addEventListener("scroll", () => {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  document.getElementById("scrollRail").style.width = ((window.scrollY / max) * 100).toFixed(2) + "%";
}, { passive: true });

/* Reveal on scroll */
const revObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("is-visible");
      revObs.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => revObs.observe(el));

/* 3D Stone Preset Switcher */
document.querySelectorAll(".stone-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".stone-pill").forEach((b) => b.classList.toggle("active", b === btn));
    if (typeof window.setAgatePreset === "function") {
      window.setAgatePreset(btn.dataset.preset);
    }
  });
});

/* Collection Grid + Specular 3D Tilt */
let currentCat = "all";
let currentQuery = "";

function attachTilt(card) {
  if (!window.matchMedia("(pointer: fine)").matches) return;
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 9}deg) rotateY(${(x - 0.5) * 9}deg) translateY(-4px)`;
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  });
}

function renderProducts() {
  const grid = document.getElementById("productsGrid");
  const q = currentQuery.trim().toLowerCase();
  const list = PRODUCTS.filter((p) => {
    const okCat = currentCat === "all" || p.cat === currentCat;
    const okQ = !q || p.name.toLowerCase().includes(q) || p.catLabel.toLowerCase().includes(q);
    return okCat && okQ;
  });

  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--ink-3);padding:60px 0;">محصولی پیدا نشد.</div>`;
    return;
  }

  grid.innerHTML = list.map((p) => `
    <article class="product-card">
      <div class="product-media" onclick="openQuickView('${p.id}')">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
        <div class="product-sheen"></div>
        <span class="product-badge">${p.badge}</span>
      </div>
      <div class="product-body">
        <span class="product-cat">${p.catLabel}</span>
        <h3 class="product-title">${p.name}</h3>
        <div class="product-foot">
          <span class="product-price num">${fmtPrice(p.price)}</span>
          <button class="add-btn" onclick="addToCart('${p.id}')" aria-label="افزودن ${p.name}">+</button>
        </div>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll(".product-card").forEach(attachTilt);
}

document.querySelectorAll(".filter-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
    currentCat = pill.dataset.cat;
    renderProducts();
  });
});

document.getElementById("searchInput")?.addEventListener("input", (e) => {
  currentQuery = e.target.value;
  renderProducts();
});

document.getElementById("jumpSearchBtn")?.addEventListener("click", () => {
  document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
  setTimeout(() => document.getElementById("searchInput")?.focus(), 480);
});

renderProducts();

/* Quick View Modal */
const modal = document.getElementById("quickModal");
const modalMedia = document.getElementById("modalMedia");
const modalImg = document.getElementById("modalImg");
let activeModalId = null;

window.openQuickView = function (id) {
  const p = PRODUCTS.find((item) => item.id === id);
  if (!p) return;
  activeModalId = p.id;
  modalImg.src = p.img;
  modalImg.alt = p.name;
  modalImg.style.transform = "scale(1)";
  document.getElementById("modalCat").textContent = p.catLabel;
  document.getElementById("modalTitle").textContent = p.name;
  document.getElementById("modalPrice").textContent = fmtPrice(p.price);
  document.getElementById("modalDesc").textContent = p.desc;
  document.getElementById("giftCheck").checked = false;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
};

function closeQuickView() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

document.getElementById("closeModalBtn")?.addEventListener("click", closeQuickView);
modal?.addEventListener("click", (e) => { if (e.target === modal) closeQuickView(); });

modalMedia?.addEventListener("mousemove", (e) => {
  const r = modalMedia.getBoundingClientRect();
  modalImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  modalImg.style.transform = "scale(2.1)";
});
modalMedia?.addEventListener("mouseleave", () => { modalImg.style.transform = "scale(1)"; });

document.getElementById("modalAddBtn")?.addEventListener("click", () => {
  if (!activeModalId) return;
  addToCart(activeModalId);
  if (document.getElementById("giftCheck").checked) addToCart("postcard-candle");
  closeQuickView();
});

/* Cart State */
let cart = [];
let promoApplied = false;
try { cart = JSON.parse(localStorage.getItem("kutar_cart") || "[]"); } catch { cart = []; }

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(window._toastT);
  window._toastT = setTimeout(() => t.classList.remove("show"), 2400);
}

window.addToCart = function (id) {
  const p = PRODUCTS.find((item) => item.id === id);
  if (!p) return;
  const ex = cart.find((c) => c.id === id);
  if (ex) ex.qty += 1;
  else cart.push({ id: p.id, qty: 1 });
  localStorage.setItem("kutar_cart", JSON.stringify(cart));
  renderCart();
  showToast(`«${p.name}» به سبد اضافه شد`);
};

window.changeQty = function (id, delta) {
  const ex = cart.find((c) => c.id === id);
  if (!ex) return;
  ex.qty += delta;
  if (ex.qty <= 0) cart = cart.filter((c) => c.id !== id);
  localStorage.setItem("kutar_cart", JSON.stringify(cart));
  renderCart();
};

function renderCart() {
  const el = document.getElementById("cartItems");
  const badge = document.getElementById("cartBadge");
  const totalEl = document.getElementById("cartTotal");
  const fill = document.getElementById("shippingFill");
  const ship = document.getElementById("shippingText");

  badge.textContent = toFa(cart.reduce((s, c) => s + c.qty, 0));

  if (!cart.length) {
    el.innerHTML = `<div class="cart-empty">سبد خرید خالی است</div>`;
    totalEl.textContent = "۰ تومان";
    fill.style.width = "0%";
    ship.textContent = "ارسال رایگان بالای ۲٫۰۰۰٫۰۰۰ تومان";
    return;
  }

  let sub = 0;
  el.innerHTML = cart.map((c) => {
    const p = PRODUCTS.find((item) => item.id === c.id);
    if (!p) return "";
    sub += p.price * c.qty;
    return `
      <div class="cart-item">
        <img src="${p.img}" alt="${p.name}" />
        <div class="cart-item-info">
          <div class="cart-item-title">${p.name}</div>
          <div class="cart-item-price num">${fmtPrice(p.price)}</div>
          <div class="qty-row">
            <button class="qty-btn" onclick="changeQty('${p.id}', -1)">−</button>
            <span class="num">${toFa(c.qty)}</span>
            <button class="qty-btn" onclick="changeQty('${p.id}', 1)">+</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  const limit = 2000000;
  fill.style.width = Math.min(100, (sub / limit) * 100) + "%";
  ship.textContent = sub >= limit ? "ارسال این سفارش رایگان است" : `${fmtPrice(limit - sub)} تا ارسال رایگان`;
  const total = promoApplied ? Math.round(sub * 0.9) : sub;
  totalEl.textContent = fmtPrice(total) + (promoApplied ? " (۱۰٪ تخفیف)" : "");
}

const cartDrawer = document.getElementById("cartDrawer");
const cartBackdrop = document.getElementById("cartBackdrop");
document.getElementById("openCartBtn")?.addEventListener("click", () => {
  cartDrawer.classList.add("open");
  cartBackdrop.classList.add("open");
});
function closeCart() {
  cartDrawer.classList.remove("open");
  cartBackdrop.classList.remove("open");
}
document.getElementById("closeCartBtn")?.addEventListener("click", closeCart);
cartBackdrop?.addEventListener("click", closeCart);

document.getElementById("applyPromoBtn")?.addEventListener("click", () => {
  const code = document.getElementById("promoInput").value.trim().toUpperCase();
  if (code === "SABAD") {
    promoApplied = true;
    renderCart();
    showToast("کد تخفیف SABAD اعمال شد");
  } else {
    showToast("کد تخفیف معتبر نیست");
  }
});

document.getElementById("checkoutBtn")?.addEventListener("click", () => {
  if (!cart.length) return showToast("سبد خرید خالی است");
  showToast("پیش‌نمایش ثبت سفارش انجام شد");
  closeCart();
});

renderCart();

/* FAQ Accordion */
document.querySelectorAll(".faq-q").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".faq-item");
    const ans = item.querySelector(".faq-a");
    const open = item.classList.toggle("open");
    ans.style.maxHeight = open ? ans.scrollHeight + "px" : "0px";
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeQuickView(); closeCart(); }
});

/* =========================================================
   PWA Service Worker, Web Notifications & Bottom App Dock
   ========================================================= */
let swRegistration = null;
let deferredInstallPrompt = null;

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").then((reg) => {
      swRegistration = reg;
    }).catch(() => {});
  });
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

async function sendAppNotification(title, body) {
  if (!("Notification" in window)) {
    showToast(title);
    return;
  }
  if (Notification.permission === "granted") {
    try {
      if (swRegistration && swRegistration.showNotification) {
        await swRegistration.showNotification(title, {
          body,
          icon: "./assets/icon-192.png",
          badge: "./assets/icon-192.png",
          dir: "rtl",
          lang: "fa"
        });
      } else {
        new Notification(title, { body, icon: "./assets/icon-192.png" });
      }
    } catch {
      showToast(title);
    }
  }
}

// Keep bottom dock cart badge synced with main cart count
const origRenderCart = renderCart;
renderCart = function () {
  origRenderCart();
  const dockBadge = document.getElementById("dockCartBadge");
  if (dockBadge) {
    const count = cart.reduce((s, c) => s + c.qty, 0);
    dockBadge.textContent = toFa(count);
    dockBadge.style.display = count > 0 ? "grid" : "none";
  }
};
renderCart();

// Notify user when adding to cart (only if they granted notification permission)
const origAddToCart = window.addToCart;
window.addToCart = function (id) {
  origAddToCart(id);
  const p = PRODUCTS.find((item) => item.id === id);
  if (p && "Notification" in window && Notification.permission === "granted") {
    sendAppNotification("کوتار شاپ", `«${p.name}» به سبد خرید اضافه شد.`);
  }
};

// Bottom Dock Actions
const dockHome = document.getElementById("dockHome");
const dockCats = document.getElementById("dockCats");
const dockNotif = document.getElementById("dockNotif");
const dockCart = document.getElementById("dockCart");
const dockGemBtn = document.getElementById("dockGemBtn");

function setActiveDock(btn) {
  [dockHome, dockCats, dockCart].forEach((b) => b && b.classList.remove("active"));
  if (btn) btn.classList.add("active");
}

dockHome?.addEventListener("click", () => {
  setActiveDock(dockHome);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

dockCats?.addEventListener("click", () => {
  setActiveDock(dockCats);
  document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
});

dockCart?.addEventListener("click", () => {
  setActiveDock(dockCart);
  cartDrawer.classList.add("open");
  cartBackdrop.classList.add("open");
});

dockGemBtn?.addEventListener("click", async () => {
  dockGemBtn.classList.remove("shimmer");
  void dockGemBtn.offsetWidth;
  dockGemBtn.classList.add("shimmer");

  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
  } else {
    document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
  }
});

// Notification permission indicator & click handler
if ("Notification" in window && Notification.permission === "granted") {
  dockNotif?.classList.add("notif-on");
}

dockNotif?.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    showToast("مرورگر شما از اعلان‌ها پشتیبانی نمی‌کند");
    return;
  }
  if (Notification.permission === "granted") {
    await sendAppNotification("کوتار شاپ", "اعلان‌های فروشگاه فعال است و تخفیف‌ها اطلاع‌رسانی می‌شوند.");
    showToast("اعلان‌ها فعال است");
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm === "granted") {
    dockNotif.classList.add("notif-on");
    await sendAppNotification("کوتار شاپ", "اعلان‌ها فعال شد! از موجودی‌های جدید و تخفیف‌ها باخبر می‌شوید.");
    showToast("اعلان‌های وب‌اپ فعال شد");
  } else {
    showToast("اجازه ارسال اعلان داده نشد");
  }
});
