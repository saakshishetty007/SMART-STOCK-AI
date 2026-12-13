const STORAGE_KEY = 'smartstock-products-v1';
const LOW_STOCK_LIMIT = 5;

const form = document.querySelector('#product-form');
const productList = document.querySelector('#product-list');
const searchInput = document.querySelector('#search-input');
const emptyMessage = document.querySelector('#empty-message');
const productCountNote = document.querySelector('#product-count-note');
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

function getStockStatus(quantity) {
  if (quantity === 0) return { label: 'Out of stock', className: 'out' };
  if (quantity <= LOW_STOCK_LIMIT) return { label: 'Low stock', className: 'low' };
  return { label: 'In stock', className: 'in-stock' };
}

function addCell(row, text) {
  const cell = document.createElement('td');
  cell.textContent = text;
  row.append(cell);
  return cell;
}

function renderProducts() {
  const searchText = searchInput.value.trim().toLowerCase();
  const matchingProducts = products.filter((product) =>
    `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(searchText),
  );

  productList.replaceChildren();

  matchingProducts.forEach((product) => {
    const row = document.createElement('tr');
    const status = getStockStatus(product.quantity);

    addCell(row, product.name);
    addCell(row, product.sku || '—');
    addCell(row, product.category);
    addCell(row, `${product.quantity} units`);
    addCell(row, `₹${Number(product.price).toFixed(2)}`);

    const statusCell = addCell(row, status.label);
    statusCell.className = `status ${status.className}`;

    const actionCell = addCell(row, '');
    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.type = 'button';
    deleteButton.dataset.productId = product.id;
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', `Delete ${product.name}`);
    actionCell.append(deleteButton);

    productList.append(row);
  });

  const hasProducts = products.length > 0;
  emptyMessage.hidden = hasProducts;
  productCountNote.hidden = !hasProducts;
  productCountNote.textContent = matchingProducts.length
    ? `Showing ${matchingProducts.length} of ${products.length} products`
    : 'No products match your search.';
  document.querySelector('.table-wrap').hidden = !hasProducts;

  document.querySelector('#product-count').textContent = products.length;
  document.querySelector('#unit-count').textContent = products.reduce((total, product) => total + product.quantity, 0);
  document.querySelector('#low-stock-count').textContent = products.filter(
    (product) => product.quantity <= LOW_STOCK_LIMIT,
  ).length;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(form);

  products.unshift({
    id: `${Date.now()}`,
    name: formData.get('name').trim(),
    sku: formData.get('sku').trim(),
    category: formData.get('category').trim(),
    quantity: Number(formData.get('quantity')),
    price: Number(formData.get('price')),
  });

  saveProducts();
  form.reset();
  searchInput.value = '';
  formMessage.textContent = 'Product added.';
  renderProducts();
});

productList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-product-id]');
  if (!button) return;

  products = products.filter((product) => product.id !== button.dataset.productId);
  saveProducts();
  formMessage.textContent = 'Product deleted.';
  renderProducts();
});

searchInput.addEventListener('input', renderProducts);
renderProducts();
