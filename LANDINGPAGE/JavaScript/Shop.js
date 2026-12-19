const products = [
  { name: 'Signature Red Hoodie', category: 'hoodies', categoryName: 'Hoodie', price: 499, color: '#a94336', backdrop: '#f0e2d9', label: 'Bestseller' },
  { name: 'Everyday Tan Hoodie', category: 'hoodies', categoryName: 'Hoodie', price: 499, color: '#ad906b', backdrop: '#eee8dc', label: 'Essential' },
  { name: 'Classic Navy Hoodie', category: 'hoodies', categoryName: 'Hoodie', price: 499, color: '#30435f', backdrop: '#e5e9ec', label: 'Essential' },
  { name: 'Heritage Trench Coat', category: 'outerwear', categoryName: 'Outerwear', price: 1299, color: '#b19b78', backdrop: '#eee8dc', label: 'New season' },
  { name: 'Tailored Wool Coat', category: 'outerwear', categoryName: 'Outerwear', price: 1499, color: '#51483e', backdrop: '#e7e2dc', label: 'Limited' }
];

const productGrid = document.getElementById('productGrid');
const productSearch = document.getElementById('productSearch');
const sortProducts = document.getElementById('sortProducts');
const resultCount = document.getElementById('resultCount');
const emptyState = document.getElementById('emptyState');
const bagCount = document.getElementById('bagCount');
const categoryFilters = [...document.querySelectorAll('[data-category]')];
let activeCategory = 'all';
let bagItems = 0;

function garmentArt(product) {
  const garment = product.category === 'hoodies'
    ? `<path class="hood" d="M86 69c1-24 13-38 34-38s33 14 34 38l-15 12H101z"/><path d="M101 69 84 78 57 98l18 25 15-10v91h60v-91l15 10 18-25-27-20-17-9-18 20z"/><path class="detail" d="M101 70c0 12 8 21 19 21s19-9 19-21M119 91v24m-8 0h16m-16 7v18m16-18v18"/>`
    : `<path d="m93 36 26-10 26 10 20 20-11 20-12-8v112H96V68l-12 8-11-20z"/><path class="detail" d="m93 36 26 37 26-37m-26 37v107m-17-83h12m-12 15h12m22-15h12m-12 15h12"/>`;

  return `<svg viewBox="0 0 240 250" aria-hidden="true" focusable="false">
    <g class="garment" fill="${product.color}" stroke="rgba(26,23,20,.14)" stroke-width="2" stroke-linejoin="round">${garment}</g>
    <path class="stitch" d="${product.category === 'hoodies' ? 'M99 181h40' : 'M106 182h26'}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/>
  </svg>`;
}

function renderProducts() {
  const query = productSearch.value.trim().toLowerCase();
  const visibleProducts = products
    .filter(product => activeCategory === 'all' || product.category === activeCategory)
    .filter(product => `${product.name} ${product.categoryName}`.toLowerCase().includes(query))
    .sort((a, b) => {
      if (sortProducts.value === 'low') return a.price - b.price;
      if (sortProducts.value === 'high') return b.price - a.price;
      if (sortProducts.value === 'name') return a.name.localeCompare(b.name);
      return products.indexOf(a) - products.indexOf(b);
    });

  productGrid.innerHTML = visibleProducts.map(product => `
    <article class="product-card">
      <div class="product-art" style="--art-bg:${product.backdrop}">
        <span class="product-tag">${product.label}</span>
        ${garmentArt(product)}
      </div>
      <div class="product-info">
        <div><h3>${product.name}</h3><p>${product.categoryName}</p></div>
        <span class="product-price">$${product.price.toLocaleString('en-US')}</span>
      </div>
      <button class="add-button" type="button" data-add="${product.name}">Add to bag</button>
    </article>
  `).join('');

  resultCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? 'piece' : 'pieces'}`;
  emptyState.hidden = visibleProducts.length > 0;
  productGrid.hidden = visibleProducts.length === 0;
}

categoryFilters.forEach(button => {
  button.addEventListener('click', () => {
    activeCategory = button.dataset.category;
    categoryFilters.forEach(filter => {
      const selected = filter === button;
      filter.classList.toggle('active', selected);
      filter.setAttribute('aria-pressed', String(selected));
    });
    renderProducts();
  });
});

productSearch.addEventListener('input', renderProducts);
sortProducts.addEventListener('change', renderProducts);

productGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;

  bagItems += 1;
  bagCount.textContent = String(bagItems);
  toast(`${button.dataset.add} added to your bag.`);
});

renderProducts();
