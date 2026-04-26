const API_BASE = 'http://localhost:5000/api';

// ── Auth guard ──────────────────────────────────────────────────────────────
const token    = localStorage.getItem('token');
const username = localStorage.getItem('username');

if (!token) {
  window.location.href = 'index.html';
}

// ── DOM references ──────────────────────────────────────────────────────────
const productGrid = document.getElementById('productGrid');
const logoutBtn   = document.getElementById('logoutBtn');
const welcomeMsg  = document.getElementById('welcomeMsg');
const checkoutBtn = document.getElementById('checkoutBtn');
const toast       = document.getElementById('toast');

welcomeMsg.textContent = `Hello, ${username}`;

// ── Toast helper ────────────────────────────────────────────────────────────
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ── In-memory quantity state ─────────────────────────────────────────────────
// Keyed by product _id  →  current quantity selected by the user
const quantities = {};

// ── Fetch and render products as cards ──────────────────────────────────────
async function loadProducts() {
  productGrid.innerHTML = '<p class="state-msg">Loading products…</p>';

  try {
    const res = await fetch(`${API_BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.status === 401) {
      localStorage.clear();
      window.location.href = 'index.html';
      return;
    }

    const products = await res.json();

    if (products.length === 0) {
      productGrid.innerHTML = '<p class="state-msg">No products available right now.</p>';
      return;
    }

    // Initialise quantity counters to 0 for each product
    products.forEach(p => { quantities[p._id] = 0; });

    // Build one card per product
    productGrid.innerHTML = products.map(p => `
      <div class="product-card" id="card-${p._id}">
        <h3>${escapeHtml(p.name)}</h3>
        <p class="price">$${p.price.toFixed(2)}</p>

        <!-- +/- quantity controls -->
        <div class="qty-controls">
          <button class="qty-btn" data-id="${p._id}" data-action="minus">−</button>
          <span class="qty-display" id="qty-${p._id}">0</span>
          <button class="qty-btn" data-id="${p._id}" data-action="plus">+</button>
        </div>

        <!-- Add to cart button -->
        <button class="btn-cart" data-id="${p._id}" data-name="${escapeHtml(p.name)}">
          Add to Cart
        </button>
      </div>
    `).join('');

    // ── Event delegation: qty buttons ────────────────────────────────────────
    // One listener on the grid handles all +/- button clicks
    productGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.qty-btn');
      if (!btn) return;

      const id     = btn.dataset.id;
      const action = btn.dataset.action;

      if (action === 'plus') {
        quantities[id] = (quantities[id] || 0) + 1;
      } else if (action === 'minus') {
        quantities[id] = Math.max(0, (quantities[id] || 0) - 1);
      }

      document.getElementById(`qty-${id}`).textContent = quantities[id];
    });

    // ── Event delegation: Add to Cart buttons ────────────────────────────────
    productGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-cart');
      if (!btn) return;

      const id  = btn.dataset.id;
      const qty = quantities[id] || 0;

      if (qty === 0) {
        showToast('⚠️ Select a quantity first using + / −');
        return;
      }

      showToast(`🛒 ${qty}× "${btn.dataset.name}" added to cart!`);
    });

  } catch (err) {
    productGrid.innerHTML = '<p class="state-msg">Failed to load products.</p>';
  }
}

// ── Checkout button (UI only — not functional per spec) ──────────────────────
checkoutBtn.addEventListener('click', () => {
  showToast('🚀 Checkout is not yet implemented.');
});

// ── Logout ───────────────────────────────────────────────────────────────────
logoutBtn.addEventListener('click', () => {
  localStorage.clear();
  window.location.href = 'index.html';
});

// ── Security: escape HTML to prevent XSS ─────────────────────────────────────
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Initial load ──────────────────────────────────────────────────────────────
loadProducts();
