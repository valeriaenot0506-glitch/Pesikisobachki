// js/catalog.js - ПОЛНАЯ ВЕРСИЯ

let allProducts = [];
let uniqueBrands = [];

async function loadProducts() {
    console.log('🔄 Загрузка товаров...');
    try {
        allProducts = await getProducts();
        console.log('✅ Загружено товаров:', allProducts.length);
        
        extractUniqueBrands();
        populateBrandFilter();
        
        if (allProducts.length === 0) {
            const grid = document.getElementById('catalogGrid');
            if (grid) grid.innerHTML = '<div style="text-align:center;padding:3rem;">📦 Нет товаров. Добавьте их через админ-панель.</div>';
        }
        
        applyFilters();
    } catch (error) {
        console.error('❌ Ошибка загрузки:', error);
        const grid = document.getElementById('catalogGrid');
        if (grid) grid.innerHTML = '<div style="text-align:center;padding:3rem;color:#dc2626;">❌ Ошибка загрузки товаров</div>';
    }
}

function extractUniqueBrands() {
    const brandsSet = new Set();
    for (const product of allProducts) {
        if (product.brand && product.brand.trim() !== '') {
            brandsSet.add(product.brand.trim());
        }
    }
    uniqueBrands = Array.from(brandsSet).sort((a, b) => a.localeCompare(b));
    console.log('✅ Уникальные бренды:', uniqueBrands);
}

function populateBrandFilter() {
    const brandSelect = document.getElementById('filterBrand');
    if (!brandSelect) return;
    
    const currentValue = brandSelect.value;
    brandSelect.innerHTML = '<option value="all">🏷️ Все бренды</option>';
    
    for (const brand of uniqueBrands) {
        const option = document.createElement('option');
        option.value = brand;
        option.textContent = brand;
        brandSelect.appendChild(option);
    }
    
    if (currentValue && currentValue !== 'all' && uniqueBrands.includes(currentValue)) {
        brandSelect.value = currentValue;
    }
}

function setupSubcategoryFilter() {
    const petTypeSelect = document.getElementById('filterPetType');
    const subcategorySection = document.getElementById('subcategoryFilterSection');
    const subcategorySelect = document.getElementById('filterSubcategory');
    
    if (!petTypeSelect || !subcategorySection || !subcategorySelect) return;
    
    petTypeSelect.addEventListener('change', function() {
        const selectedPetType = this.value;
        
        if (selectedPetType !== 'all' && window.CATEGORIES_CONFIG && window.CATEGORIES_CONFIG[selectedPetType]) {
            subcategorySection.style.display = 'block';
            const subcategories = window.getSubcategories(selectedPetType);
            subcategorySelect.innerHTML = '<option value="all">📦 Все категории</option>';
            
            for (const sub of subcategories) {
                const option = document.createElement('option');
                option.value = sub.id;
                option.textContent = sub.name;
                subcategorySelect.appendChild(option);
            }
        } else {
            subcategorySection.style.display = 'none';
            subcategorySelect.value = 'all';
        }
        applyFilters();
    });
}

function getRatingStarsHtml(rating) {
    if (!rating || rating === 0) return '<span style="color:#94a3b8;">⭐ Нет отзывов</span>';
    
    let html = '';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 0; i < fullStars; i++) {
        html += '<img src="images/star-filled.png" class="icon-btn" style="width:14px;height:14px;">';
    }
    if (hasHalfStar) {
        html += '<img src="images/star-half.png" class="icon-btn" style="width:14px;height:14px;">';
    }
    for (let i = html.length / 8; i < 5; i++) {
        html += '<img src="images/star.png" class="icon-btn" style="width:14px;height:14px;">';
    }
    return html;
}

function applyFilters() {
    if (!allProducts.length) return;
    
    let products = [...allProducts];
    
    const petType = document.getElementById('filterPetType')?.value || 'all';
    if (petType !== 'all') {
        products = products.filter(p => p.petType === petType);
    }
    
    const subcategory = document.getElementById('filterSubcategory')?.value || 'all';
    if (subcategory !== 'all') {
        products = products.filter(p => p.subcategory === subcategory);
    }
    
    const priceMin = parseInt(document.getElementById('priceMin')?.value) || 0;
    const priceMax = parseInt(document.getElementById('priceMax')?.value) || 100000;
    products = products.filter(p => p.price >= priceMin && p.price <= priceMax);
    
    const brand = document.getElementById('filterBrand')?.value || 'all';
    if (brand !== 'all') {
        products = products.filter(p => p.brand === brand);
    }
    
    const rating = parseInt(document.querySelector('input[name="rating"]:checked')?.value) || 0;
    if (rating > 0) {
        products = products.filter(p => (p.rating || 0) >= rating);
    }
    
    const inStockOnly = document.getElementById('inStockOnly')?.checked || false;
    if (inStockOnly) {
        products = products.filter(p => p.stock > 0);
    }
    
    const search = document.getElementById('searchInput')?.value || '';
    if (search) {
        const s = search.toLowerCase();
        products = products.filter(p => 
            p.name.toLowerCase().includes(s) || 
            (p.brand && p.brand.toLowerCase().includes(s))
        );
    }
    
    const sort = document.getElementById('sortSelect')?.value || 'default';
    if (sort === 'price-asc') {
        products.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
        products.sort((a, b) => b.price - a.price);
    } else if (sort === 'name-asc') {
        products.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'rating-desc') {
        products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    
    const countEl = document.getElementById('productsCount');
    if (countEl) countEl.innerHTML = `📦 Найдено товаров: ${products.length}`;
    
    renderCatalog(products);
}

function renderCatalog(products) {
    const grid = document.getElementById('catalogGrid');
    if (!grid) return;
    
    if (!products.length) {
        grid.innerHTML = '<div style="text-align:center;padding:3rem;">❌ Товаров не найдено</div>';
        return;
    }
    
    let html = '';
    for (const p of products) {
        const stockClass = p.stock > 0 ? 'stock-in' : 'stock-out';
        const stockText = p.stock > 0 ? `✅ В наличии (${p.stock} шт.)` : '❌ Нет в наличии';
        const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
        const productId = p.productId || p.id;
        
        let subcategoryName = '';
        if (window.getSubcategoryName && p.petType && p.subcategory) {
            subcategoryName = window.getSubcategoryName(p.petType, p.subcategory);
        }
        
        let imgHtml;
        if (p.imageUrl) {
            imgHtml = `<img src="${p.imageUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.src='images/paw.png'">`;
        } else {
            imgHtml = `<img src="images/paw.png" style="width:80px;height:80px;object-fit:contain;">`;
        }
        
        html += `<div class="product-card" data-id="${productId}">
            ${p.oldPrice ? `<div class="product-badge">-${discount}%</div>` : ''}
            <div class="product-img">${imgHtml}</div>
            <div class="product-info">
                <div class="product-title">${escapeHtml(p.name)}</div>
                ${subcategoryName ? `<div style="font-size:0.7rem; color:#64748b; margin-bottom:0.3rem;">📂 ${subcategoryName}</div>` : ''}
                <div class="rating-stars">${getRatingStarsHtml(p.rating)}${p.reviewsCount ? `<span class="rating-count">(${p.reviewsCount})</span>` : ''}</div>
                <div class="product-price-wrapper">
                    <span class="product-current-price">${p.price.toLocaleString()} ₽</span>
                    ${p.oldPrice ? `<span class="product-old-price">${p.oldPrice.toLocaleString()} ₽</span>` : ''}
                </div>
                <div class="product-stock ${stockClass}">${stockText}</div>
                <button class="add-to-cart" data-id="${productId}" data-name="${escapeHtml(p.name)}" data-price="${p.price}" data-image="${p.imageUrl || ''}">
                    <img src="images/cart.png" class="icon-btn"> В корзину
                </button>
            </div>
        </div>`;
    }
    grid.innerHTML = html;
    
    const addButtons = document.querySelectorAll('.add-to-cart');
    addButtons.forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const productId = parseInt(btn.getAttribute('data-id'));
            const productName = btn.getAttribute('data-name');
            const productPrice = parseInt(btn.getAttribute('data-price'));
            const productImage = btn.getAttribute('data-image');
            
            await window.addToCart(productId, 1, {
                name: productName,
                price: productPrice,
                imageUrl: productImage
            });
        });
    });
    
    const cards = document.querySelectorAll('.product-card');
    cards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.add-to-cart')) {
                openModal(card.dataset.id);
            }
        });
    });
}

function resetFilters() {
    const filterPetType = document.getElementById('filterPetType');
    const priceMin = document.getElementById('priceMin');
    const priceMax = document.getElementById('priceMax');
    const filterBrand = document.getElementById('filterBrand');
    const rating0 = document.getElementById('rating0');
    const inStockOnly = document.getElementById('inStockOnly');
    const sortSelect = document.getElementById('sortSelect');
    const searchInput = document.getElementById('searchInput');
    const filterSubcategory = document.getElementById('filterSubcategory');
    const subcategorySection = document.getElementById('subcategoryFilterSection');
    
    if (filterPetType) filterPetType.value = 'all';
    if (priceMin) priceMin.value = 0;
    if (priceMax) priceMax.value = 10000;
    if (filterBrand) filterBrand.value = 'all';
    if (rating0) rating0.checked = true;
    if (inStockOnly) inStockOnly.checked = false;
    if (sortSelect) sortSelect.value = 'default';
    if (searchInput) searchInput.value = '';
    if (filterSubcategory) filterSubcategory.value = 'all';
    if (subcategorySection) subcategorySection.style.display = 'none';
    
    applyFilters();
}

async function openModal(productId) {
    const products = await getProducts();
    const product = products.find(p => (p.productId || p.id) == productId);
    if (!product) return;
    
    const modalName = document.getElementById('modalName');
    const modalBrand = document.getElementById('modalBrand');
    const modalPrice = document.getElementById('modalPrice');
    const modalOldPrice = document.getElementById('modalOldPrice');
    const modalStock = document.getElementById('modalStock');
    const modalDescription = document.getElementById('modalDescription');
    const modalPetType = document.getElementById('modalPetType');
    const modalBrandValue = document.getElementById('modalBrandValue');
    const modalRating = document.getElementById('modalRating');
    const modalSku = document.getElementById('modalSku');
    const modalImage = document.getElementById('modalImage');
    
    if (modalName) modalName.innerHTML = product.name;
    if (modalBrand) modalBrand.innerHTML = product.brand || 'ПЁСиКОТ';
    if (modalPrice) modalPrice.innerHTML = `${product.price.toLocaleString()} ₽`;
    
    if (product.oldPrice) {
        if (modalOldPrice) {
            modalOldPrice.innerHTML = `${product.oldPrice.toLocaleString()} ₽`;
            modalOldPrice.style.display = 'inline';
        }
    } else {
        if (modalOldPrice) modalOldPrice.style.display = 'none';
    }
    
    if (modalStock) {
        if (product.stock > 0) {
            modalStock.innerHTML = `✅ В наличии (${product.stock} шт.)`;
            modalStock.className = 'modal-stock stock-in-modal';
        } else {
            modalStock.innerHTML = '❌ Нет в наличии';
            modalStock.className = 'modal-stock stock-out-modal';
        }
    }
    
    if (modalDescription) modalDescription.innerHTML = product.description || 'Описание отсутствует';
    
    const petTypeMap = { cat: '🐱 Кошка', dog: '🐶 Собака', rodent: '🐹 Грызун', bird: '🐦 Птица', fish: '🐟 Рыба' };
    if (modalPetType) modalPetType.innerHTML = petTypeMap[product.petType] || product.petType;
    if (modalBrandValue) modalBrandValue.innerHTML = product.brand || 'ПЁСиКОТ';
    if (modalRating) modalRating.innerHTML = getRatingStarsHtml(product.rating) + (product.reviewsCount ? ` (${product.reviewsCount} отзывов)` : '');
    if (modalSku) modalSku.innerHTML = `PET-${String(product.productId || product.id).slice(-6).padStart(6, '0')}`;
    
    if (modalImage) {
        if (product.imageUrl) {
            modalImage.innerHTML = `<div style="background:#f1f5f9;border-radius:20px;padding:20px;display:flex;align-items:center;justify-content:center;min-height:400px;"><img src="${product.imageUrl}" style="width:100%;max-width:450px;max-height:380px;object-fit:contain;border-radius:16px;" onerror="this.src='images/paw.png'"></div>`;
        } else {
            modalImage.innerHTML = `<div style="background:#f1f5f9;border-radius:20px;padding:80px;display:flex;align-items:center;justify-content:center;min-height:400px;"><img src="images/paw.png" style="width:120px;height:120px;opacity:0.4;"></div>`;
        }
    }
    
    const reviews = await getReviews(product.productId || product.id);
    const reviewsContainer = document.getElementById('modalReviewsList');
    const reviewsCount = document.getElementById('reviewsCount');
    const user = await getCurrentUser();
    const isAdmin = user?.role === 'admin';
    
    if (reviewsCount) reviewsCount.innerHTML = reviews.length;
    
    const reviewFormContainer = document.getElementById('reviewFormContainer');
    if (reviewFormContainer) {
        reviewFormContainer.style.display = user ? 'block' : 'none';
    }
    
    if (reviewsContainer) {
        if (!reviews.length) {
            reviewsContainer.innerHTML = '<div style="text-align:center;padding:1rem;color:#94a3b8;">Пока нет отзывов. Будьте первым!</div>';
        } else {
            let reviewsHtml = '';
            for (const r of reviews) {
                let stars = '';
                for (let i = 0; i < 5; i++) {
                    stars += `<img src="images/${i < r.rating ? 'star-filled' : 'star'}.png" style="width:14px;height:14px;">`;
                }
                reviewsHtml += `<div style="border-bottom:1px solid #e2e8f0;padding:0.8rem 0;">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
                        <div><strong>${escapeHtml(r.userName)}</strong> <span style="color:#94a3b8;font-size:0.7rem;">${new Date(r.createdAt).toLocaleDateString()}</span></div>
                        <div>${stars}</div>
                    </div>
                    <div style="color:#475569;font-size:0.8rem;margin-top:0.3rem;">${escapeHtml(r.comment)}</div>
                    ${isAdmin ? `<button onclick="deleteReviewHandler('${r.id}', '${product.productId || product.id}')" style="background:none;border:none;color:#ef4444;font-size:0.7rem;cursor:pointer;margin-top:0.5rem;">🗑️ Удалить</button>` : ''}
                </div>`;
            }
            reviewsContainer.innerHTML = reviewsHtml;
        }
    }
    
    const modal = document.getElementById('productModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    window.currentProductId = product.productId || product.id;
}

function closeModal() {
    const modal = document.getElementById('productModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

async function submitReview() {
    const user = await getCurrentUser();
    if (!user) {
        alert('Войдите, чтобы оставить отзыв');
        window.location.href = 'login.html';
        return;
    }
    
    const rating = parseInt(document.getElementById('reviewRating')?.value || 5);
    const comment = document.getElementById('reviewComment')?.value.trim();
    
    if (!comment) {
        alert('Напишите текст отзыва');
        return;
    }
    
    await addReviewToDB({
        productId: Number(window.currentProductId),
        userName: user.name,
        rating: rating,
        comment: comment,
        createdAt: new Date().toISOString()
    });
    
    const reviews = await getReviews(window.currentProductId);
    const avgRating = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
    
    const snapshot = await db.collection('products').where('productId', '==', Number(window.currentProductId)).get();
    if (!snapshot.empty) {
        const docId = snapshot.docs[0].id;
        await db.collection('products').doc(docId).update({
            rating: Math.round(avgRating * 10) / 10,
            reviewsCount: reviews.length
        });
    }
    
    const reviewComment = document.getElementById('reviewComment');
    if (reviewComment) reviewComment.value = '';
    
    await openModal(window.currentProductId);
    alert('Спасибо за отзыв!');
}

async function deleteReviewHandler(reviewId, productId) {
    if (confirm('Удалить отзыв?')) {
        await deleteReviewFromDB(reviewId);
        
        const reviews = await getReviews(productId);
        const avgRating = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
        
        const snapshot = await db.collection('products').where('productId', '==', Number(productId)).get();
        if (!snapshot.empty) {
            const docId = snapshot.docs[0].id;
            await db.collection('products').doc(docId).update({
                rating: Math.round(avgRating * 10) / 10,
                reviewsCount: reviews.length
            });
        }
        
        await openModal(productId);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text).replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

window.applyFilters = applyFilters;
window.resetFilters = resetFilters;
window.openModal = openModal;
window.closeModal = closeModal;
window.submitReview = submitReview;
window.deleteReviewHandler = deleteReviewHandler;

document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('productModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === e.currentTarget) closeModal();
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
    
    const modalAddBtn = document.getElementById('modalAddToCartBtn');
    if (modalAddBtn) {
        modalAddBtn.addEventListener('click', () => {
            if (window.currentProductId) {
                window.addToCart(window.currentProductId);
                closeModal();
            }
        });
    }
    
    const searchBtn = document.getElementById('searchBtn');
    if (searchBtn) {
        searchBtn.addEventListener('click', () => applyFilters());
    }
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') applyFilters();
        });
    }
    
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', () => applyFilters());
    }
    
    setupSubcategoryFilter();
});

loadProducts();
updateCartCount();

if (typeof window.CATEGORIES_CONFIG === 'undefined') {
    const script = document.createElement('script');
    script.src = 'js/categories-config.js';
    document.head.appendChild(script);
}