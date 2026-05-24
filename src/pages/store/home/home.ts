import { PRODUCTS, getCategories } from "../../../data/data";
import type { Product } from "../../../types/product";
import type { ICategory } from "../../../types/category";
import { addToCart, getCartItemCount } from "../../../utils/cart";

let currentProducts: Product[] = [...PRODUCTS];
let currentCategory: number | null = null;
let searchTerm: string = "";

function init(): void {
  renderCategories();
  renderProducts();
  updateCartCount();
  
  const searchInput = document.querySelector<HTMLInputElement>("#search-input");
  if (searchInput) {
    searchInput.addEventListener("input", handleSearch);
  }
}

function renderCategories(): void {
  const categories = getCategories();
  const categoryList = document.querySelector<HTMLUListElement>(".category-list");
  
  if (!categoryList) return;
  
  const allCategoryHtml = `
    <li class="category-item">
      <button class="category-btn ${currentCategory === null ? 'active' : ''}" data-category-id="all">
        Todos los productos
      </button>
    </li>
  `;
  
  const categoriesHtml = categories.map(category => `
    <li class="category-item">
      <button class="category-btn ${currentCategory === category.id ? 'active' : ''}" data-category-id="${category.id}">
        ${category.nombre}
      </button>
    </li>
  `).join("");
  
  categoryList.innerHTML = allCategoryHtml + categoriesHtml;
  
  const categoryButtons = document.querySelectorAll<HTMLButtonElement>(".category-btn");
  categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
      const categoryId = button.getAttribute("data-category-id");
      if (categoryId === "all") {
        currentCategory = null;
      } else {
        currentCategory = parseInt(categoryId || "0");
      }
      filterProducts();
      renderCategories();
    });
  });
}

function handleSearch(event: Event): void {
  const input = event.target as HTMLInputElement;
  searchTerm = input.value.toLowerCase();
  filterProducts();
}

function filterProducts(): void {
  let filtered = [...PRODUCTS];
  
  if (currentCategory !== null) {
    filtered = filtered.filter(product => 
      product.categorias.some(cat => cat.id === currentCategory)
    );
  }
  
  if (searchTerm) {
    filtered = filtered.filter(product => 
      product.nombre.toLowerCase().includes(searchTerm)
    );
  }
  
  filtered = filtered.filter(product => product.disponible);
  
  currentProducts = filtered;
  renderProducts();
}

function renderProducts(): void {
  const productsGrid = document.querySelector<HTMLDivElement>(".products-grid");
  const productsCount = document.querySelector<HTMLSpanElement>(".products-count");
  
  if (!productsGrid) return;
  
  if (productsCount) {
    productsCount.textContent = `${currentProducts.length} productos encontrados`;
  }
  
  if (currentProducts.length === 0) {
    productsGrid.innerHTML = `
      <div class="empty-state">
        <p>No se encontraron productos</p>
        <p>Intenta con otra búsqueda o categoría</p>
      </div>
    `;
    return;
  }
  
  const productsHtml = currentProducts.map(product => `
    <div class="product-card" data-product-id="${product.id}">
      <img src="${product.imagen}" alt="${product.nombre}" class="product-image">
      <div class="product-info">
        <h3 class="product-title">${product.nombre}</h3>
        <p class="product-description">${product.descripcion}</p>
        <div class="product-price">$${product.precio.toLocaleString()}</div>
        <div class="product-stock ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
          ${product.stock > 0 ? `Stock: ${product.stock} unidades` : 'Sin stock'}
        </div>
        <button class="add-to-cart-btn" data-product-id="${product.id}" ${product.stock <= 0 ? 'disabled' : ''}>
          ${product.stock > 0 ? 'Agregar al Carrito' : 'Sin Stock'}
        </button>
      </div>
    </div>
  `).join("");
  
  productsGrid.innerHTML = productsHtml;
  
  const addButtons = document.querySelectorAll<HTMLButtonElement>(".add-to-cart-btn");
  addButtons.forEach(button => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const productId = parseInt(button.getAttribute("data-product-id") || "0");
      const product = PRODUCTS.find(p => p.id === productId);
      if (product && product.stock > 0) {
        addToCart(product, 1);
        updateCartCount();
        showToast(`${product.nombre} agregado al carrito!`);
      }
    });
  });
}

function updateCartCount(): void {
  const cartCount = getCartItemCount();
  const cartCountElements = document.querySelectorAll<HTMLSpanElement>(".cart-count");
  cartCountElements.forEach(element => {
    element.textContent = cartCount.toString();
  });
}

function showToast(message: string): void {
  const existingToast = document.querySelector(".toast");
  if (existingToast) {
    existingToast.remove();
  }
  
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

document.addEventListener("DOMContentLoaded", init);