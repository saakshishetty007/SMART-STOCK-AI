const STORAGE_KEY = 'smartstock-products-v1';
const LOW_STOCK_LIMIT = 5;

const form = document.querySelector('#product-form');
const tableBody = document.querySelector('#product-table-body');
const emptyState = document.querySelector('#empty-state');
const searchInput = document.querySelector('#search-input');
const formMessage = document.querySelector('#form-message');

let products = loadProducts();

function loadProducts() {
  try {
    const savedProducts = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedProducts) ? savedProducts : [];
  } catch {
    return [];
  }
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function getStatus(quantity) {
  if (quantity === 0) return { label: 'Out of stock', className: 'out' };
  if (quantity <= LOW_STOCK_LIMIT) return { label: 'Low stock', className: 'low' };
  return { label: 'In stock', className: '' };
}

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const visibleProducts = products.filter((product) =>
    `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(query),
  );

  tableBody.replaceChildren();
  visibleProducts.forEach((product) => {
    const row = document.createElement('tr');
    const status = getStatus(product.quantity);
    const colorNumber = product.name.charCodeAt(0) % 4;
    row.innerHTML = `
      <td><span class="product-name"><span class="product-avatar color-${colorNumber}">${escapeHtml(product.name.charAt(0).toUpperCase())}</span>${escapeHtml(product.name)}</span></td>
      <td>${escapeHtml(product.sku || '—')}</td>
      <td>${escapeHtml(product.category)}</td>
      <td><span class="stock-number">${product.quantity}</span> units</td>
      <td>₹${Number(product.price).toFixed(2)}</td>
      <td><span class="status ${status.className}">${status.label}</span></td>
      <td><button class="delete-button" type="button" data-delete-id="${product.id}" aria-label="Delete ${escapeHtml(product.name)}">×</button></td>`;
    tableBody.append(row);
  });

  const hasProducts = products.length > 0;
  emptyState.hidden = hasProducts;
  document.querySelector('.table-scroll').hidden = !hasProducts;
  document.querySelector('.table-footer').hidden = !hasProducts;
  document.querySelector('#search-empty').hidden = !hasProducts || visibleProducts.length > 0;
  document.querySelector('#product-count').textContent = products.length;
  document.querySelector('#unit-count').textContent = products.reduce((total, product) => total + product.quantity, 0);
  document.querySelector('#low-stock-count').textContent = products.filter((product) => product.quantity <= LOW_STOCK_LIMIT).length;
  document.querySelector('#table-count').textContent = `Showing ${visibleProducts.length} of ${products.length} ${products.length === 1 ? 'product' : 'products'}`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const product = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name: formData.get('name').trim(),
    sku: formData.get('sku').trim(),
    category: formData.get('category').trim(),
    quantity: Number(formData.get('quantity')),
    price: Number(formData.get('price')),
  };

  products.unshift(product);
  saveProducts();
  form.reset();
  searchInput.value = '';
  formMessage.textContent = `${product.name} was added to your inventory.`;
  renderProducts();
});

tableBody.addEventListener('click', (event) => {
  const deleteButton = event.target.closest('[data-delete-id]');
  if (!deleteButton) return;
  products = products.filter((product) => product.id !== deleteButton.dataset.deleteId);
  saveProducts();
  formMessage.textContent = 'Product removed from your inventory.';
  renderProducts();
});

searchInput.addEventListener('input', renderProducts);
renderProducts();
