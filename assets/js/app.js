/**
 * Test Store Demo
 * - Static site (no real payment)
 * - Fake cart uses localStorage
 * - Product data from /assets/products.json
 */
const $ = (q, el=document) => el.querySelector(q);
const $$ = (q, el=document) => [...el.querySelectorAll(q)];

const store = {
  key: "demo_cart_v1",
  getCart(){
    try { return JSON.parse(localStorage.getItem(this.key) || "[]"); }
    catch { return []; }
  },
  setCart(items){ localStorage.setItem(this.key, JSON.stringify(items)); },
  add(item){
    const cart = this.getCart();
    const hit = cart.find(x => x.id === item.id);
    if(hit) hit.qty += 1;
    else cart.push({...item, qty: 1});
    this.setCart(cart);
    return cart;
  },
  update(id, qty){
    const cart = this.getCart().map(x => x.id===id ? {...x, qty: Math.max(1, qty)} : x);
    this.setCart(cart); return cart;
  },
  remove(id){
    const cart = this.getCart().filter(x => x.id!==id);
    this.setCart(cart); return cart;
  },
  clear(){ this.setCart([]); return []; }
};

function formatMoney(amount, currency="TRY"){
  // Simple formatting for demo; adjust later for multi-currency
  try {
    return new Intl.NumberFormat("tr-TR", { style:"currency", currency }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

function toast(msg){
  const el = $("#toast");
  if(!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 2200);
}

async function loadProducts(){
  const res = await fetch("/assets/products.json", { cache: "no-store" });
  if(!res.ok) throw new Error("Ürünler yüklenemedi.");
  const data = await res.json();
  return data.products || data;
}

function setCartCount(){
  const cart = store.getCart();
  const count = cart.reduce((s,x)=>s+x.qty,0);
  const el = $("#cartCount");
  if(el) el.textContent = String(count);
}

function openDrawer(){
  const d = $("#cartDrawer");
  if(d) d.classList.add("open");
  renderCart();
}
function closeDrawer(){
  const d = $("#cartDrawer");
  if(d) d.classList.remove("open");
}

function cartTotals(cart){
  const subtotal = cart.reduce((s,x)=>s + x.price*x.qty, 0);
  return { subtotal, total: subtotal };
}

function renderCart(){
  const body = $("#cartBody");
  if(!body) return;

  const cart = store.getCart();
  setCartCount();

  if(cart.length === 0){
    body.innerHTML = `<p class="small">Sepetin boş. Ürün ekleyince burada görünecek.</p>`;
    const t = $("#cartTotal");
    if(t) t.textContent = formatMoney(0);
    return;
  }

  body.innerHTML = cart.map(item => `
    <div class="card pad" style="padding:12px; margin-bottom:10px;">
      <div class="row" style="justify-content:space-between;">
        <div>
          <div style="font-weight:900">${item.name}</div>
          <div class="small">${formatMoney(item.price, item.currency)} • ${item.id}</div>
        </div>
        <button class="btn danger" data-remove="${item.id}" aria-label="Ürünü kaldır">Kaldır</button>
      </div>
      <div class="row" style="justify-content:space-between; margin-top:10px;">
        <div class="row">
          <button class="btn" data-dec="${item.id}">-</button>
          <input class="input" style="width:86px" inputmode="numeric" value="${item.qty}" data-qty="${item.id}" />
          <button class="btn" data-inc="${item.id}">+</button>
        </div>
        <div style="font-weight:900">${formatMoney(item.price*item.qty, item.currency)}</div>
      </div>
    </div>
  `).join("");

  const totals = cartTotals(cart);
  const t = $("#cartTotal");
  if(t) t.textContent = formatMoney(totals.total);

  // Bind
  $$("[data-remove]").forEach(b => b.onclick = () => { store.remove(b.dataset.remove); renderCart(); toast("Ürün kaldırıldı"); });
  $$("[data-inc]").forEach(b => b.onclick = () => { const id=b.dataset.inc; const it=store.getCart().find(x=>x.id===id); store.update(id, (it?.qty||1)+1); renderCart(); });
  $$("[data-dec]").forEach(b => b.onclick = () => { const id=b.dataset.dec; const it=store.getCart().find(x=>x.id===id); store.update(id, Math.max(1,(it?.qty||1)-1)); renderCart(); });
  $$("[data-qty]").forEach(inp => inp.onchange = () => {
    const id=inp.dataset.qty;
    const n=parseInt(inp.value,10);
    store.update(id, isFinite(n)?n:1);
    renderCart();
  });
}

function bindGlobalUI(){
  // Drawer buttons
  const openBtn = $("#openCart");
  if(openBtn) openBtn.onclick = openDrawer;
  const closeBtn = $("#closeCart");
  if(closeBtn) closeBtn.onclick = closeDrawer;

  // Escape closes drawer
  document.addEventListener("keydown", (e)=>{
    if(e.key==="Escape") closeDrawer();
  });

  // Overlay click closes drawer
  const overlay = $("#drawerOverlay");
  if(overlay) overlay.onclick = closeDrawer;

  // Clear
  const clearBtn = $("#clearCart");
  if(clearBtn) clearBtn.onclick = () => { store.clear(); renderCart(); toast("Sepet temizlendi"); };

  // Fake checkout
  const checkoutBtn = $("#checkoutBtn");
  if(checkoutBtn) checkoutBtn.onclick = () => {
    const cart = store.getCart();
    if(cart.length===0) return toast("Sepet boş.");
    toast("Demo: Ödeme entegrasyonu yok (sonra ekleriz).");
  };
}

async function renderProductGrid(){
  const grid = $("#productGrid");
  if(!grid) return;

  const products = await loadProducts();
  grid.innerHTML = products.map(p => `
    <article class="card pcard">
      <a class="pimg" href="/products/${p.slug}.html" aria-label="${p.name}">
        <img src="/${p.image}" alt="${p.name}">
      </a>
      <div class="pbody">
        <div class="ptop">
          <div class="ptitle">${p.name}</div>
          <span class="ptag">${p.tag}</span>
        </div>
        <div class="pdesc">${p.short}</div>
        <div class="pprice">
          <div class="price">${formatMoney(p.price, p.currency)}</div>
          <button class="btn primary" data-add="${p.id}">Sepete Ekle</button>
        </div>
      </div>
    </article>
  `).join("");

  // Add handlers
  $$("[data-add]").forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.add;
      const p = products.find(x => x.id === id);
      if(!p) return;
      store.add({ id: p.id, name: p.name, price: p.price, currency: p.currency });
      setCartCount();
      toast("Sepete eklendi");
    };
  });
}

async function renderProductPage(){
  const host = $("#productHost");
  if(!host) return;

  const products = await loadProducts();
  const slug = host.dataset.slug;
  const p = products.find(x => x.slug === slug);
  if(!p){
    host.innerHTML = `<p class="small">Ürün bulunamadı.</p>`;
    return;
  }

  // Fill meta bits
  $("#productName").textContent = p.name;
  $("#productTag").textContent = p.tag;
  $("#productDesc").textContent = p.short;
  $("#productPrice").textContent = formatMoney(p.price, p.currency);
  $("#productImg").src = "/"+p.image;
  $("#productImg").alt = p.name;

  $("#addToCart").onclick = () => {
    store.add({ id: p.id, name: p.name, price: p.price, currency: p.currency });
    setCartCount();
    toast("Sepete eklendi");
    openDrawer();
  };
}

document.addEventListener("DOMContentLoaded", async () => {
  bindGlobalUI();
  setCartCount();
  try {
    await renderProductGrid();
    await renderProductPage();
  } catch (e){
    console.error(e);
    toast("Bir şeyler ters gitti. Konsola bak.");
  }
});
