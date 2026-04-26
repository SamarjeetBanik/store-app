const API_BASE = 'http://localhost:5000/api';

// ── Auth guard ──────────────────────────────────────────────────────────────
// If no token exists or the stored role is not admin, kick back to login.
const token    = localStorage.getItem('token');
const role     = localStorage.getItem('role');
const username = localStorage.getItem('username');

if (!token || role !== 'admin') {
  window.location.href = 'index.html';
}

// ── DOM references ──────────────────────────────────────────────────────────
const tableBody   = document.getElementById('productTableBody');
const addBtn      = document.getElementById('addBtn');
const logoutBtn   = document.getElementById('logoutBtn');
const welcomeMsg  = document.getElementById('welcomeMsg');
const toast       = document.getElementById('toast');

welcomeMsg.textContent = `Hello, ${username}`;

// ── Toast helper ────────────────────────────────────────────────────────────
// Shows a brief notification at the bottom-right of the screen
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ── Fetch and render all products ───────────────────────────────────────────
// Called on page load and after every add/remove so the table stays in sync.
async function loadProducts() {
  tableBody.innerHTML = '<tr><td colspan="4" class="state-msg">Loading…</td></tr>';

  try {
    const res = await fetch(`${API_BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.status === 401) {
      // Token expired — send back to login
      localStorage.clear();
      window.location.href = 'index.html';
      return;
    }

    const products = await res.json();

    if (products.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="4" class="state-msg">No products yet. Add one above.</td></tr>';
      return;
    }

    // Build a table row for each product
    tableBody.innerHTML = products.map((p, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${escapeHtml(p.name)}</td>
        <td>$${p.price.toFixed(2)}</td>
        <td>
          <button class="btn-remove" data-id="${p._id}">Remove</button>
        </td>
      </tr>
    `).join('');

    // Attach click listener to every Remove button
    tableBody.querySelectorAll('.btn-remove').forEach(btn => {
      btn.addEventListener('click', () => removeProduct(btn.dataset.id));
    });

  } catch (err) {
    tableBody.innerHTML = '<tr><td colspan="4" class="state-msg">Failed to load products.</td></tr>';
  }
}

// ── Add product ─────────────────────────────────────────────────────────────
addBtn.addEventListener('click', async () => {
  const name  = document.getElementById('productName').value.trim();
  const price = parseFloat(document.getElementById('productPrice').value);

  if (!name) { showToast('⚠️ Product name is required.'); return; }
  if (isNaN(price) || price < 0) { showToast('⚠️ Enter a valid price.'); return; }

  addBtn.disabled = true;
  addBtn.textContent = 'Adding…';

  try {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ name, price })
    });

    const data = await res.json();

    if (!res.ok) {
      showToast(`❌ ${data.message}`);
      return;
    }

    // Clear the inputs and refresh the table
    document.getElementById('productName').value  = '';
    document.getElementById('productPrice').value = '';
    showToast(`✅ "${name}" added successfully.`);
    loadProducts();

  } catch (err) {
    showToast('❌ Failed to add product.');
  } finally {
    addBtn.disabled = false;
    addBtn.textContent = '+ Add Product';
  }
});

// ── Remove product ───────────────────────────────────────────────────────────
async function removeProduct(id) {
  try {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();

    if (!res.ok) {
      showToast(`❌ ${data.message}`);
      return;
    }

    showToast('🗑 Product removed.');
    loadProducts();

  } catch (err) {
    showToast('❌ Failed to remove product.');
  }
}

// ── Logout ───────────────────────────────────────────────────────────────────
logoutBtn.addEventListener('click', () => {
  localStorage.clear();
  window.location.href = 'index.html';
});

// ── Security: escape HTML to prevent XSS when rendering user-supplied text ──
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Initial load ─────────────────────────────────────────────────────────────
loadProducts();
