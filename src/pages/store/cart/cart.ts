import { getCart, removeFromCart, updateQuantity, clearCart, getCartTotal } from "../../../utils/cart";

function initCart(): void {
  renderCart();
  updateCartCount();
  setupEventListeners();
}

function renderCart(): void {
  const cart = getCart();
  const cartContent = document.querySelector<HTMLDivElement>("#cart-content");
  
  if (!cartContent) return;
  
  if (cart.length === 0) {
    cartContent.innerHTML = `
      <div class="empty-state">
        <p>🛒 Tu carrito está vacío</p>
        <p>¡Explora nuestro catálogo y agrega tus productos favoritos!</p>
        <a href="../home/home.html" style="display: inline-block; margin-top: 1rem; padding: 0.75rem 1.5rem; background-color: #ff6b35; color: white; text-decoration: none; border-radius: 8px;">Ver productos</a>
      </div>
    `;
    return;
  }
  
  const cartHtml = `
    <div class="cart-table">
      <div class="cart-header-row">
        <span>Producto</span>
        <span>Precio Unitario</span>
        <span>Cantidad</span>
        <span>Subtotal</span>
        <span></span>
      </div>
      ${cart.map(item => `
        <div class="cart-item" data-product-id="${item.product.id}">
          <div class="item-info">
            <h3>${item.product.nombre}</h3>
            <p>${item.product.descripcion.substring(0, 60)}...</p>
          </div>
          <div class="item-price">$${item.product.precio.toLocaleString()}</div>
          <div class="item-quantity">
            <button class="quantity-btn decrease" data-product-id="${item.product.id}">-</button>
            <span class="quantity-value">${item.quantity}</span>
            <button class="quantity-btn increase" data-product-id="${item.product.id}">+</button>
          </div>
          <div class="item-subtotal">$${(item.product.precio * item.quantity).toLocaleString()}</div>
          <button class="remove-item" data-product-id="${item.product.id}">🗑️</button>
        </div>
      `).join('')}
    </div>
    <div class="cart-footer">
      <div class="cart-total">
        <span>Total:</span>
        <span>$${getCartTotal().toLocaleString()}</span>
      </div>
      <button class="checkout-btn" ${cart.length === 0 ? 'disabled' : ''}>
        Proceder al Pago
      </button>
    </div>
  `;
  
  cartContent.innerHTML = cartHtml;
}

function updateCartCount(): void {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartCountElements = document.querySelectorAll<HTMLSpanElement>(".cart-count");
  cartCountElements.forEach(element => {
    element.textContent = totalItems.toString();
  });
}

function setupEventListeners(): void {
  document.querySelectorAll<HTMLButtonElement>(".quantity-btn.decrease").forEach(btn => {
    btn.addEventListener("click", () => {
      const productId = parseInt(btn.getAttribute("data-product-id") || "0");
      const cart = getCart();
      const item = cart.find(i => i.product.id === productId);
      if (item) {
        const newQuantity = item.quantity - 1;
        updateQuantity(productId, newQuantity);
        renderCart();
        updateCartCount();
        setupEventListeners();
      }
    });
  });
  
  document.querySelectorAll<HTMLButtonElement>(".quantity-btn.increase").forEach(btn => {
    btn.addEventListener("click", () => {
      const productId = parseInt(btn.getAttribute("data-product-id") || "0");
      const cart = getCart();
      const item = cart.find(i => i.product.id === productId);
      if (item && item.quantity < item.product.stock) {
        updateQuantity(productId, item.quantity + 1);
        renderCart();
        updateCartCount();
        setupEventListeners();
      } else if (item && item.quantity >= item.product.stock) {
        showToast("No hay suficiente stock disponible");
      }
    });
  });
  
  document.querySelectorAll<HTMLButtonElement>(".remove-item").forEach(btn => {
    btn.addEventListener("click", () => {
      const productId = parseInt(btn.getAttribute("data-product-id") || "0");
      removeFromCart(productId);
      renderCart();
      updateCartCount();
      setupEventListeners();
      showToast("Producto eliminado del carrito");
    });
  });
  
  const clearBtn = document.querySelector<HTMLButtonElement>("#clear-cart-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (confirm("¿Estás seguro de que quieres vaciar el carrito?")) {
        clearCart();
        renderCart();
        updateCartCount();
        setupEventListeners();
        showToast("Carrito vaciado");
      }
    });
  }
  
  const checkoutBtn = document.querySelector<HTMLButtonElement>(".checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const cart = getCart();
      if (cart.length > 0) {
        alert("¡Gracias por tu compra! (Demo - No se procesó el pago)");
        clearCart();
        renderCart();
        updateCartCount();
        setupEventListeners();
      }
    });
  }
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

document.addEventListener("DOMContentLoaded", initCart);