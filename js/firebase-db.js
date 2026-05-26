// js/firebase-db.js - ПОЛНАЯ ВЕРСИЯ С ПРОМОКОДАМИ

// ========== ПРОДУКТЫ ==========

async function getProducts() {
    try {
        const snapshot = await db.collection('products').get();
        const products = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            products.push({
                id: doc.id,
                productId: data.productId || doc.id,
                ...data
            });
        });
        products.sort((a, b) => (a.productId || 0) - (b.productId || 0));
        return products;
    } catch (error) {
        console.error('❌ Ошибка getProducts:', error);
        return [];
    }
}

async function getProductById(productId) {
    try {
        const snapshot = await db.collection('products').where('productId', '==', Number(productId)).get();
        if (!snapshot.empty) {
            const doc = snapshot.docs[0];
            return { id: doc.id, productId: doc.data().productId, ...doc.data() };
        }
        const doc = await db.collection('products').doc(String(productId)).get();
        if (doc.exists) {
            return { id: doc.id, productId: doc.data().productId || doc.id, ...doc.data() };
        }
        return null;
    } catch (error) {
        console.error('❌ Ошибка getProductById:', error);
        return null;
    }
}

async function addProductToDB(product) {
    try {
        const docRef = await db.collection('products').add(product);
        console.log('✅ Товар добавлен, ID документа:', docRef.id);
        return { id: docRef.id, ...product };
    } catch (error) {
        console.error('❌ Ошибка addProductToDB:', error);
        throw error;
    }
}

async function updateProduct(productId, data) {
    try {
        await db.collection('products').doc(productId).update(data);
        console.log('✅ Товар обновлён:', productId);
    } catch (error) {
        console.error('❌ Ошибка updateProduct:', error);
        throw error;
    }
}

async function deleteProductFromDB(productId) {
    try {
        await db.collection('products').doc(productId).delete();
        console.log('✅ Товар удалён из БД:', productId);
    } catch (error) {
        console.error('❌ Ошибка deleteProductFromDB:', error);
        throw error;
    }
}

// ========== ОТЗЫВЫ ==========

async function getReviews(productId) {
    try {
        const snapshot = await db.collection('reviews').where('productId', '==', Number(productId)).orderBy('createdAt', 'desc').get();
        const reviews = [];
        snapshot.forEach(doc => reviews.push({ id: doc.id, ...doc.data() }));
        return reviews;
    } catch (error) {
        console.error('❌ Ошибка getReviews:', error);
        return [];
    }
}

async function addReviewToDB(review) {
    try {
        const docRef = await db.collection('reviews').add({ ...review, createdAt: new Date().toISOString() });
        console.log('✅ Отзыв добавлен');
        return { id: docRef.id, ...review };
    } catch (error) {
        console.error('❌ Ошибка addReviewToDB:', error);
        throw error;
    }
}

async function deleteReviewFromDB(reviewId) {
    try {
        await db.collection('reviews').doc(reviewId).delete();
        console.log('✅ Отзыв удалён');
    } catch (error) {
        console.error('❌ Ошибка deleteReviewFromDB:', error);
        throw error;
    }
}

// ========== КОРЗИНА ==========

async function getCart(userId) {
    try {
        const doc = await db.collection('carts').doc(String(userId)).get();
        return doc.exists ? doc.data().items || [] : [];
    } catch (error) {
        console.error('❌ Ошибка getCart:', error);
        return [];
    }
}

async function saveCartToDB(userId, items) {
    try {
        await db.collection('carts').doc(String(userId)).set({ userId: String(userId), items, updatedAt: new Date().toISOString() });
        console.log('✅ Корзина сохранена, товаров:', items.length);
    } catch (error) {
        console.error('❌ Ошибка saveCartToDB:', error);
        throw error;
    }
}

// ========== ЗАКАЗЫ ==========

async function getOrders(userId) {
    try {
        const snapshot = await db.collection('orders').where('userId', '==', String(userId)).orderBy('createdAt', 'desc').get();
        const orders = [];
        snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));
        return orders;
    } catch (error) {
        console.error('❌ Ошибка getOrders:', error);
        return [];
    }
}

async function getAllOrdersFromDB() {
    try {
        const snapshot = await db.collection('orders').orderBy('createdAt', 'desc').get();
        const orders = [];
        snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));
        return orders;
    } catch (error) {
        console.error('❌ Ошибка getAllOrdersFromDB:', error);
        return [];
    }
}

async function createOrderInDB(orderData) {
    try {
        const docRef = await db.collection('orders').add({ ...orderData, createdAt: new Date().toISOString(), status: 'new' });
        console.log('✅ Заказ создан, ID:', docRef.id);
        return { id: docRef.id, ...orderData };
    } catch (error) {
        console.error('❌ Ошибка createOrderInDB:', error);
        throw error;
    }
}

async function updateOrderStatusInDB(orderId, status) {
    try {
        await db.collection('orders').doc(orderId).update({ status });
        console.log('✅ Статус заказа обновлён:', orderId, status);
    } catch (error) {
        console.error('❌ Ошибка updateOrderStatusInDB:', error);
        throw error;
    }
}

async function deleteOrderFromDB(orderId) {
    try {
        await db.collection('orders').doc(orderId).delete();
        console.log('✅ Заказ удалён из БД:', orderId);
    } catch (error) {
        console.error('❌ Ошибка deleteOrderFromDB:', error);
        throw error;
    }
}

// ========== ПОЛЬЗОВАТЕЛИ ==========

async function getUsersFromDB() {
    try {
        const snapshot = await db.collection('users').get();
        const users = [];
        snapshot.forEach(doc => users.push({ id: doc.id, ...doc.data() }));
        return users;
    } catch (error) {
        console.error('❌ Ошибка getUsersFromDB:', error);
        return [];
    }
}

async function getUserByIdFromDB(userId) {
    try {
        const doc = await db.collection('users').doc(userId).get();
        return doc.exists ? { id: doc.id, ...doc.data() } : null;
    } catch (error) {
        console.error('❌ Ошибка getUserByIdFromDB:', error);
        return null;
    }
}

async function updateUserInDB(userId, data) {
    try {
        await db.collection('users').doc(userId).update(data);
        console.log('✅ Пользователь обновлён:', userId);
    } catch (error) {
        console.error('❌ Ошибка updateUserInDB:', error);
        throw error;
    }
}

async function deleteUserFromDB(userId) {
    try {
        await db.collection('users').doc(userId).delete();
        console.log('✅ Пользователь удалён из БД:', userId);
    } catch (error) {
        console.error('❌ Ошибка deleteUserFromDB:', error);
        throw error;
    }
}

// ========== ПРОМОКОДЫ ==========

async function getAllPromoCodes() {
    try {
        const snapshot = await db.collection('promocodes').get();
        const promocodes = [];
        snapshot.forEach(doc => {
            promocodes.push({ id: doc.id, ...doc.data() });
        });
        return promocodes;
    } catch (error) {
        console.error('❌ Ошибка getAllPromoCodes:', error);
        return [];
    }
}

async function getPromoCodeByCode(code) {
    try {
        const snapshot = await db.collection('promocodes').where('code', '==', code.toUpperCase()).get();
        if (!snapshot.empty) {
            const doc = snapshot.docs[0];
            const data = doc.data();
            const now = new Date();
            const expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;
            
            if (expiresAt && expiresAt < now) {
                return { valid: false, message: 'Срок действия промокода истёк', promo: null };
            }
            if (data.maxUses && data.usedCount >= data.maxUses) {
                return { valid: false, message: 'Лимит использований промокода исчерпан', promo: null };
            }
            if (!data.isActive) {
                return { valid: false, message: 'Промокод неактивен', promo: null };
            }
            
            return { valid: true, message: 'Промокод действителен', promo: data };
        }
        return { valid: false, message: 'Промокод не найден', promo: null };
    } catch (error) {
        console.error('❌ Ошибка getPromoCodeByCode:', error);
        return { valid: false, message: 'Ошибка проверки промокода', promo: null };
    }
}

async function usePromoCode(code, userId) {
    try {
        const snapshot = await db.collection('promocodes').where('code', '==', code.toUpperCase()).get();
        if (snapshot.empty) return false;
        
        const doc = snapshot.docs[0];
        const data = doc.data();
        
        const now = new Date();
        const expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;
        if (expiresAt && expiresAt < now) return false;
        if (data.maxUses && data.usedCount >= data.maxUses) return false;
        
        if (data.perUserLimit && data.usedBy && data.usedBy[userId] >= data.perUserLimit) {
            return false;
        }
        
        const updateData = {
            usedCount: (data.usedCount || 0) + 1
        };
        
        if (data.perUserLimit) {
            updateData[`usedBy.${userId}`] = (data.usedBy?.[userId] || 0) + 1;
        }
        
        await db.collection('promocodes').doc(doc.id).update(updateData);
        return true;
    } catch (error) {
        console.error('❌ Ошибка usePromoCode:', error);
        return false;
    }
}

async function addPromoCode(promoData) {
    try {
        const existing = await db.collection('promocodes').where('code', '==', promoData.code.toUpperCase()).get();
        if (!existing.empty) {
            throw new Error('Промокод с таким названием уже существует');
        }
        
        const newPromo = {
            code: promoData.code.toUpperCase(),
            discountType: promoData.discountType,
            discountValue: promoData.discountValue,
            minOrderAmount: promoData.minOrderAmount || 0,
            maxDiscount: promoData.maxDiscount || null,
            expiresAt: promoData.expiresAt || null,
            maxUses: promoData.maxUses || null,
            perUserLimit: promoData.perUserLimit || 1,
            usedCount: 0,
            usedBy: {},
            isActive: true,
            createdAt: new Date().toISOString(),
            description: promoData.description || ''
        };
        
        const docRef = await db.collection('promocodes').add(newPromo);
        return { id: docRef.id, ...newPromo };
    } catch (error) {
        console.error('❌ Ошибка addPromoCode:', error);
        throw error;
    }
}

async function updatePromoCode(promoId, updateData) {
    try {
        await db.collection('promocodes').doc(promoId).update(updateData);
        return true;
    } catch (error) {
        console.error('❌ Ошибка updatePromoCode:', error);
        throw error;
    }
}

async function deletePromoCode(promoId) {
    try {
        await db.collection('promocodes').doc(promoId).delete();
        return true;
    } catch (error) {
        console.error('❌ Ошибка deletePromoCode:', error);
        throw error;
    }
}

// ========== СТАТИСТИКА ==========

async function getStatsFromDB() {
    try {
        const products = await getProducts();
        const orders = await getAllOrdersFromDB();
        const users = await getUsersFromDB();
        const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
        return {
            productsCount: products.length,
            ordersCount: orders.length,
            usersCount: users.length,
            totalRevenue: totalRevenue
        };
    } catch (error) {
        console.error('❌ Ошибка getStatsFromDB:', error);
        return { productsCount: 0, ordersCount: 0, usersCount: 0, totalRevenue: 0 };
    }
}

// ========== ЭКСПОРТ В ГЛОБАЛЬНУЮ ОБЛАСТЬ ==========

window.getProducts = getProducts;
window.getProductById = getProductById;
window.addProductToDB = addProductToDB;
window.updateProduct = updateProduct;
window.deleteProductFromDB = deleteProductFromDB;
window.getReviews = getReviews;
window.addReviewToDB = addReviewToDB;
window.deleteReviewFromDB = deleteReviewFromDB;
window.getCart = getCart;
window.saveCartToDB = saveCartToDB;
window.getOrders = getOrders;
window.getAllOrdersFromDB = getAllOrdersFromDB;
window.createOrderInDB = createOrderInDB;
window.updateOrderStatusInDB = updateOrderStatusInDB;
window.deleteOrderFromDB = deleteOrderFromDB;
window.getUsersFromDB = getUsersFromDB;
window.getUserByIdFromDB = getUserByIdFromDB;
window.updateUserInDB = updateUserInDB;
window.deleteUserFromDB = deleteUserFromDB;
window.getStatsFromDB = getStatsFromDB;
window.getAllPromoCodes = getAllPromoCodes;
window.getPromoCodeByCode = getPromoCodeByCode;
window.usePromoCode = usePromoCode;
window.addPromoCode = addPromoCode;
window.updatePromoCode = updatePromoCode;
window.deletePromoCode = deletePromoCode;

console.log('✅ firebase-db.js загружен, все функции экспортированы (включая промокоды)');