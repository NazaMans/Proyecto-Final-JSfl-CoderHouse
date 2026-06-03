let products = []; // Catalogo completo cargado del JSON
let cart = [];     // Artículos agregados al carrito

// Mapeo de categorías a iconos de Lucide (usado en el carrito)
const categoryIcons = {
    "Proteina": "dumbbell",
    "Creatina": "zap",
    "Vitamina": "shield-check",
    "Quemador de grasa": "flame"
};

const DOM = {
    productsGrid: document.getElementById('products-grid'),
    loader: document.getElementById('loader'),
    noProductsMsg: document.getElementById('no-products-msg'),
    clearFiltersBtn: document.getElementById('clear-filters-btn'),
    searchInput: document.getElementById('search-input'),
    categoryButtons: document.querySelectorAll('.category-btn'),
    sortSelect: document.getElementById('sort-select'),
    
    //Carrito Drawer
    cartToggleBtn: document.getElementById('cart-toggle-btn'),
    cartCloseBtn: document.getElementById('cart-close-btn'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartDrawerOverlay: document.getElementById('cart-drawer-overlay'),
    cartBadge: document.getElementById('cart-badge'),
    cartItemsContainer: document.getElementById('cart-items-container'),
    cartFooter: document.getElementById('cart-footer'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartTotal: document.getElementById('cart-total'),
    clearCartBtn: document.getElementById('clear-cart-btn'),
    checkoutBtn: document.getElementById('checkout-btn'),
    
    //Checkout Modal
    checkoutModal: document.getElementById('checkout-modal'),
    checkoutCloseBtn: document.getElementById('checkout-close-btn'),
    checkoutForm: document.getElementById('checkout-form'),
    checkoutItemsCount: document.getElementById('checkout-items-count'),
    checkoutTotalPrice: document.getElementById('checkout-total-price'),
    checkoutName: document.getElementById('checkout-name'),
    checkoutEmail: document.getElementById('checkout-email'),
    checkoutAddress: document.getElementById('checkout-address'),
    checkoutPhone: document.getElementById('checkout-phone'),
    checkoutPayment: document.getElementById('checkout-payment')
};

// Filtro de categoría seleccionado por defecto ('all' para mostrar todos)
let activeCategory = 'all';

//  Inicializacion del sitio
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();      // Carga de iconos Lucide estáticos
    updateCartUI();            // Inicializar vista vacía del carrito
    fetchProducts();           // Carga asíncrona del catálogo de productos
    setupEventListeners();     // Configuración de eventos de los controles de usuario
});

// Carga asincrona (Fetch)
async function fetchProducts() {
    try {
        //Simulamos una carga de productos usando timeOut
        await new Promise(resolve => setTimeout(resolve, 600));
        
        const response = await fetch('productos.json');
        if (!response.ok) {
            throw new Error(`Ocurrio un error, error: ${response.status}`);
        }
        products = await response.json();
        
        DOM.loader.classList.add('hidden');
        DOM.productsGrid.classList.remove('hidden');
        
        renderProducts();
    } catch (error) {
        DOM.loader.innerHTML = `
            <i data-lucide="alert-triangle" style="color: var(--danger); width: 48px; height: 48px;"></i>
            <p>Error al cargar el catálogo de productos. Por favor, intenta de nuevo más tarde.</p>
        `;
        lucide.createIcons();
    }
}

// Renderizado del Catalogo
function renderProducts() {
    const searchQuery = DOM.searchInput.value.toLowerCase().trim();
    
    // Filtrado por buscador y por categoría activa
    let filteredProducts = products.filter(product => {
        const matchesSearch = product.nombre.toLowerCase().includes(searchQuery) || 
                              product.descripcion.toLowerCase().includes(searchQuery);
        return matchesSearch;
    });
    
    const sortValue = DOM.sortSelect.value;
    if (sortValue === 'price-asc') {
        filteredProducts.sort((a, b) => a.precio - b.precio);
    } else if (sortValue === 'price-desc') {
        filteredProducts.sort((a, b) => b.precio - a.precio);
    } else if (sortValue === 'alphabetical') {
        filteredProducts.sort((a, b) => a.nombre.localeCompare(b.nombre));
    }
    
    // Limpiar contenido previo de la grilla
    DOM.productsGrid.innerHTML = '';
    
    // Si no hay coincidencias, mostrar mensaje vacío
    if (filteredProducts.length === 0) {
        DOM.noProductsMsg.classList.remove('hidden');
        DOM.productsGrid.classList.add('hidden');
    } else {
        DOM.noProductsMsg.classList.add('hidden');
        DOM.productsGrid.classList.remove('hidden');
        
        // Crear las tarjetas para cada producto filtrado
        filteredProducts.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            
            // Determinar la imagen correspondiente a la categoría del producto
            let iconName = "";
            if (product.categoria === "Proteina") {
                 iconName = "imagenes/imagenProteina.jpg";
            } else if (product.categoria === "Creatina") {
                 iconName = "imagenes/imagenCreatina.jpg";
            } else if (product.categoria === "Vitamina") {
                 iconName = "imagenes/imagenVitamina.jpg";
            } else if (product.categoria === "Quemador de grasa") {
                 iconName = "imagenes/imagenQuemador.jpg";
            }
            
            card.innerHTML = `
                <div class="card-image-wrapper">
                    <span class="card-badge">${product.categoria}</span>
                    <img src="${iconName}" alt="${product.nombre}" class="card-img">
                </div>
                <div class="card-content">
                    <h4>${product.nombre}</h4>
                    <p>${product.descripcion}</p>
                    <div class="card-footer">
                        <span class="product-price">$${product.precio.toFixed(2)}</span>
                        <button class="add-to-cart-btn" data-id="${product.id}" aria-label="Agregar ${product.nombre} al carrito">
                            <i data-lucide="plus"></i>
                        </button>
                    </div>
                </div>
            `;
            
            DOM.productsGrid.appendChild(card);
        });
        
        // Actualizar iconos Lucide de las tarjetas cargadas
        lucide.createIcons();
        
        // Agregar listeners a los botones de "Agregar al Carrito"
        const addButtons = DOM.productsGrid.querySelectorAll('.add-to-cart-btn');
        addButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(e.currentTarget.dataset.id);
                addToCart(productId);
            });
        });
    }
}

// Configuración de Eventos de la UI
function setupEventListeners() {
    // Buscador interactivo en tiempo real
    DOM.searchInput.addEventListener('input', () => {
        renderProducts();
    });
    
    // Manejador para botones de categoría
    DOM.categoryButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            DOM.categoryButtons.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            activeCategory = e.currentTarget.dataset.category;
            renderProducts();
        });
    });
    
    // Evento de ordenamiento
    DOM.sortSelect.addEventListener('change', () => {
        renderProducts();
    });
    
    // Botón para limpiar filtros de búsqueda
    DOM.clearFiltersBtn.addEventListener('click', () => {
        DOM.searchInput.value = '';
        DOM.sortSelect.value = 'default';
        activeCategory = 'all';
        DOM.categoryButtons.forEach(b => b.classList.remove('active'));
        document.querySelector('.category-btn[data-category="all"]').classList.add('active');
        renderProducts();
    });
    
    // Abrir y cerrar el carrito lateral (Drawer)
    DOM.cartToggleBtn.addEventListener('click', toggleCartDrawer);
    DOM.cartCloseBtn.addEventListener('click', toggleCartDrawer);
    DOM.cartDrawerOverlay.addEventListener('click', toggleCartDrawer);
    
    // Acciones de limpieza y pago del carrito
    DOM.clearCartBtn.addEventListener('click', handleClearCart);
    DOM.checkoutBtn.addEventListener('click', handleOpenCheckout);
    
    // Cerrar el modal de pago simulado
    DOM.checkoutCloseBtn.addEventListener('click', closeCheckoutModal);
    DOM.checkoutModal.querySelector('.modal-overlay').addEventListener('click', closeCheckoutModal);
    
    // Envío del formulario de compra final
    DOM.checkoutForm.addEventListener('submit', handleCheckoutSubmit);
}

// --- Métodos de Control del Carrito ---

// Alternar visibilidad del carrito deslizable
function toggleCartDrawer() {
    DOM.cartDrawer.classList.toggle('active');
    DOM.cartDrawerOverlay.classList.toggle('active');
    
    if (DOM.cartDrawer.classList.contains('active')) {
        document.body.style.overflow = 'hidden'; // Evita el scroll del fondo
    } else {
        document.body.style.overflow = '';
    }
}

// Añadir un artículo al carrito
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.cantidad += 1;
    } else {
        cart.push({
            id: product.id,
            nombre: product.nombre,
            precio: product.precio,
            categoria: product.categoria,
            cantidad: 1
        });
    }
    
    // Mostrar notificación Toastify
    showToast(`¡${product.nombre} agregado al carrito!`, 'success');
    
    updateCartUI();
    animateBadge();
}

function updateCartUI() {
    // Calcular cantidad total e inyectar en el badge
    const totalQty = cart.reduce((acc, item) => acc + item.cantidad, 0);
    DOM.cartBadge.textContent = totalQty;
    
    // Limpiar contenedor del carrito
    DOM.cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        DOM.cartItemsContainer.innerHTML = `
            <div class="cart-empty-message">
                <i data-lucide="shopping-basket"></i>
                <p>Tu carrito está vacío</p>
                <span>¡Agrega algunos suplementos para potenciar tu entrenamiento!</span>
            </div>
        `;
        DOM.cartFooter.classList.add('hidden');
    } else {
        DOM.cartFooter.classList.remove('hidden');
        
        let subtotal = 0;
        
        cart.forEach(item => {
            const itemTotal = item.precio * item.cantidad;
            subtotal += itemTotal;
            
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            
            let iconName = "";

            if (item.categoria === "Proteina") {
                 iconName = "imagenes/imagenProteina.jpg";
            } else if (item.categoria === "Creatina") {
                 iconName = "imagenes/imagenCreatina.jpg";
            } else if (item.categoria === "Vitamina") {
                 iconName = "imagenes/imagenVitamina.jpg";
            } else if (item.categoria === "Quemador de grasa") {
                 iconName = "imagenes/imagenQuemador.jpg";
            }
            
            itemElement.innerHTML = `
                <div class="cart-item-icon">
                    <img src="${iconName}" alt="${item.nombre}" class="cart-item-img">
                </div>
                <div class="cart-item-details">
                    <h4>${item.nombre}</h4>
                    <div class="cart-item-price">$${item.precio.toFixed(2)}</div>
                    <div class="cart-item-controls">
                        <div class="qty-selectors">
                            <button class="qty-btn dec-btn" data-id="${item.id}" aria-label="Disminuir cantidad">-</button>
                            <span class="qty-val">${item.cantidad}</span>
                            <button class="qty-btn inc-btn" data-id="${item.id}" aria-label="Aumentar cantidad">+</button>
                        </div>
                        <button class="remove-item-btn" data-id="${item.id}" aria-label="Eliminar ${item.nombre}">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                </div>
            `;
            
            DOM.cartItemsContainer.appendChild(itemElement);
        });
        
        DOM.cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
        DOM.cartTotal.textContent = `$${subtotal.toFixed(2)}`;
        
        // Listeners para los botones dentro del carrito
        DOM.cartItemsContainer.querySelectorAll('.dec-btn').forEach(btn => {
            btn.addEventListener('click', (e) => updateItemQuantity(parseInt(e.target.dataset.id), -1));
        });
        DOM.cartItemsContainer.querySelectorAll('.inc-btn').forEach(btn => {
            btn.addEventListener('click', (e) => updateItemQuantity(parseInt(e.target.dataset.id), 1));
        });
        DOM.cartItemsContainer.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', (e) => removeProductFromCart(parseInt(e.currentTarget.dataset.id)));
        });
    }
    
    // Volver a renderizar iconos en el carrito
    lucide.createIcons();
}

function updateItemQuantity(productId, delta) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    item.cantidad += delta;
    
    if (item.cantidad <= 0) {
        removeProductFromCart(productId);
    } else {
        updateCartUI();
    }
}

// Eliminar un artículo del carrito completamente
function removeProductFromCart(productId) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    cart = cart.filter(item => item.id !== productId);
    showToast(`Se quitó ${item.nombre} del carrito.`, 'error');
    
    updateCartUI();
}

// Confirmación para vaciar el carrito completo (SweetAlert2)
function handleClearCart() {
    Swal.fire({
        title: '¿Vaciar carrito?',
        text: "Se eliminarán todos los suplementos seleccionados.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: 'var(--primary)',
        cancelButtonColor: 'var(--danger)',
        confirmButtonText: 'Sí, vaciar',
        cancelButtonText: 'Cancelar',
        background: 'var(--bg-surface)',
        color: 'var(--text-main)',
        iconColor: '#f59e0b'
    }).then((result) => {
        if (result.isConfirmed) {
            cart = [];
            updateCartUI();
            toggleCartDrawer();
            showToast('Carrito vaciado.', 'info');
        }
    });
}

// Animación del Badge
function animateBadge() {
    DOM.cartBadge.classList.add('pop');
    setTimeout(() => {
        DOM.cartBadge.classList.remove('pop');
    }, 200);
}

// Toastify Helper
function showToast(message, type = 'success') {
    let background = 'var(--primary)';
    let color = 'var(--text-inverse)';
    
    if (type === 'error') {
        background = 'var(--danger)';
        color = 'var(--text-main)';
    } else if (type === 'info') {
        background = 'var(--bg-surface-elevated)';
        color = 'var(--text-main)';
    }
    
    Toastify({
        text: message,
        duration: 3000,
        close: true,
        gravity: "bottom", 
        position: "right", 
        stopOnFocus: true, 
        style: {
            background: background,
            color: color,
            fontFamily: 'var(--font-sans)',
            borderRadius: 'var(--border-radius-sm)',
            boxShadow: 'var(--shadow-premium)',
            border: '1px solid var(--border-color)',
            fontSize: '0.9rem',
            fontWeight: '500'
        }
    }).showToast();
}

//  Flujo del Formulario de Compra 

// Abrir modal de pago y pasar valores del total
function handleOpenCheckout() {
    toggleCartDrawer();
    
    const totalQty = cart.reduce((acc, item) => acc + item.cantidad, 0);
    const subtotal = cart.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
    
    DOM.checkoutItemsCount.textContent = `${totalQty} ${totalQty === 1 ? 'producto' : 'productos'}`;
    DOM.checkoutTotalPrice.textContent = `$${subtotal.toFixed(2)}`;
    
    DOM.checkoutModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Cerrar modal de pago
function closeCheckoutModal() {
    DOM.checkoutModal.classList.remove('active');
    document.body.style.overflow = '';
}

// Envío y Simulación de Procesamiento de Pedido
function handleCheckoutSubmit(e) {
    e.preventDefault();
    
    const name = DOM.checkoutName.value.trim();
    const email = DOM.checkoutEmail.value.trim();
    const address = DOM.checkoutAddress.value.trim();
    const phone = DOM.checkoutPhone.value.trim();
    const payment = DOM.checkoutPayment.options[DOM.checkoutPayment.selectedIndex].text;
    
    const subtotal = cart.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
    
    closeCheckoutModal();
    
    Swal.fire({
        title: '¡Pedido Confirmado!',
        html: `
            <div style="text-align: left; font-size: 0.95rem; margin-top: 15px;">
                <p style="margin-bottom: 8px;"><strong>Cliente:</strong> ${name}</p>
                <p style="margin-bottom: 8px;"><strong>Dirección:</strong> ${address}</p>
                <p style="margin-bottom: 8px;"><strong>Contacto:</strong> ${phone} / ${email}</p>
                <p style="margin-bottom: 8px;"><strong>Método de Pago:</strong> ${payment}</p>
                <hr style="border-color: var(--border-color); margin: 15px 0;">
                <p style="font-size: 1.15rem; color: var(--accent); display: flex; justify-content: space-between;">
                    <strong>Total a abonar:</strong> <strong>$${subtotal.toFixed(2)}</strong>
                </p>
            </div>
        `,
        icon: 'success',
        confirmButtonText: 'Entendido',
        confirmButtonColor: 'var(--primary)',
        background: 'var(--bg-surface)',
        color: 'var(--text-main)',
        iconColor: 'var(--success)'
    }).then(() => {
        cart = []; // Vaciar carrito de compras
        updateCartUI();
        DOM.checkoutForm.reset(); // Resetear campos del formulario
    });
}