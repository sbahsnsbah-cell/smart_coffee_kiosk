let cart = [];

function addToCart(coffeeId, price, name) {
    const existingItem = cart.find(item => item.id === coffeeId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: coffeeId,
            name: name,
            price: price,
            quantity: 1
        });
    }
    
    updateCart();
    showAddedNotification(name);
}

function removeFromCart(coffeeId) {
    cart = cart.filter(item => item.id !== coffeeId);
    updateCart();
}

function updateQuantity(coffeeId, change) {
    const item = cart.find(item => item.id === coffeeId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(coffeeId);
        } else {
            updateCart();
        }
    }
}

function updateCart() {
    const cartItemsContainer = document.getElementById('cartItems');
    const totalPriceElement = document.getElementById('totalPrice');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">السلة فارغة</p>';
        totalPriceElement.textContent = '0 دينار عراقي';
        checkoutBtn.disabled = true;
    } else {
        let cartHTML = '';
        let total = 0;
        
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            cartHTML += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">${item.price} دينار عراقي × ${item.quantity} = ${itemTotal} دينار عراقي</div>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                        <button class="remove-btn" onclick="removeFromCart('${item.id}')">حذف</button>
                    </div>
                </div>
            `;
        });
        
        cartItemsContainer.innerHTML = cartHTML;
        totalPriceElement.textContent = `${total} دينار عراقي`;
        checkoutBtn.disabled = false;
        
        console.log('Total calculated:', total);
    }
}

function checkout() {
    if (cart.length === 0) {
        alert('السلة فارغة! الرجاء إضافة منتجات أولاً.');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemsList = cart.map(item => `${item.name} (${item.quantity})`).join(', ');
    
    const confirmMessage = `تأكيد الطلب:\n\nالمنتجات: ${itemsList}\nالمجموع الكلي: ${total} دينار عراقي\n\nهل تريد إتمام الطلب؟`;
    
    if (confirm(confirmMessage)) {
        // Prompt for payment amount
        const paymentAmount = prompt(`المبلغ الإجمالي: ${total} دينار عراقي\n\nيرجى إدخال المبلغ المدفوع:`);
        
        if (paymentAmount === null) {
            // User cancelled
            return;
        }
        
        const payment = parseFloat(paymentAmount);
        
        if (isNaN(payment) || payment <= 0) {
            alert('يرجى إدخال مبلغ صحيح!');
            return;
        }
        
        if (payment < total) {
            alert(`المبلغ المدفوع غير كافٍ! المطلوب: ${total} دينار عراقي، المدفوع: ${payment} دينار عراقي\nالنقص: ${total - payment} دينار عراقي`);
            return;
        }
        
        const change = payment - total;
        
        // Generate receipt
        generateReceipt(total, payment, change);
        
        // Clear cart after successful payment
        cart = [];
        updateCart();
    }
}

function generateReceipt(total, payment, change) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('ar-SA');
    const timeStr = now.toLocaleTimeString('ar-SA');
    
    let receiptHTML = `
        <div style="direction: rtl; text-align: center; font-family: 'Tajawal', sans-serif; max-width: 400px; margin: 20px auto; padding: 30px; background: linear-gradient(135deg, #FFF8F0 0%, #F5E6D3 100%); border-radius: 20px; box-shadow: 0 15px 35px rgba(111, 78, 55, 0.2); border: 2px solid #8B5A3C;">
            <div style="margin-bottom: 25px;">
                <h1 style="color: #6F4E37; font-size: 2rem; margin-bottom: 10px; text-shadow: 0 2px 4px rgba(111, 78, 55, 0.1);">القهوة الذكية</h1>
                <p style="color: #8B5A3C; font-size: 0.9rem; margin: 5px 0;">فاتورة ضريبية</p>
                <div style="border-top: 2px solid #D2B48C; border-bottom: 2px solid #D2B48C; padding: 10px 0; margin: 15px 0;">
                    <p style="color: #6F4E37; font-size: 0.8rem; margin: 3px 0;">التاريخ: ${dateStr}</p>
                    <p style="color: #6F4E37; font-size: 0.8rem; margin: 3px 0;">الوقت: ${timeStr}</p>
                </div>
            </div>
            
            <div style="text-align: right; margin-bottom: 20px;">
                <h3 style="color: #6F4E37; font-size: 1.2rem; margin-bottom: 15px; text-align: center; border-bottom: 1px solid #D2B48C; padding-bottom: 10px;">تفاصيل الطلب</h3>
    `;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        receiptHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px dashed #D2B48C;">
                <div style="flex: 1;">
                    <span style="color: #6F4E37; font-weight: 600;">${item.name}</span>
                    <span style="color: #8B5A3C; font-size: 0.9rem; margin-right: 10px;">×${item.quantity}</span>
                </div>
                <div style="color: #6F4E37; font-weight: 700;">${itemTotal} دينار عراقي</div>
            </div>
        `;
    });
    
    receiptHTML += `
            </div>
            
            <div style="border-top: 2px solid #8B5A3C; border-bottom: 2px solid #8B5A3C; padding: 15px 0; margin: 20px 0;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="color: #6F4E37; font-weight: 600;">المجموع:</span>
                    <span style="color: #6F4E37; font-weight: 700;">${total} دينار عراقي</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="color: #6F4E37; font-weight: 600;">المدفوع:</span>
                    <span style="color: #28a745; font-weight: 700;">${payment} دينار عراقي</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span style="color: #6F4E37; font-weight: 600; font-size: 1.1rem;">الباقي:</span>
                    <span style="color: #28a745; font-weight: 800; font-size: 1.2rem;">${change} دينار عراقي</span>
                </div>
            </div>
            
            <div style="margin-top: 25px; text-align: center;">
                <p style="color: #8B5A3C; font-size: 0.9rem; margin: 5px 0;">شكراً لزيارتك!</p>
                <p style="color: #8B5A3C; font-size: 0.8rem; margin: 5px 0;">نتمنى لك يوماً سعيداً ☕</p>
                <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #D2B48C;">
                    <p style="color: #6F4E37; font-size: 0.7rem; margin: 3px 0;">القهوة الذكية - جميع الحقوق محفوظة</p>
                </div>
            </div>
        </div>
    `;
    
    // Create modal overlay
    const modalOverlay = document.createElement('div');
    modalOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        backdrop-filter: blur(5px);
    `;
    
    modalOverlay.innerHTML = receiptHTML;
    
    // Add click to close functionality
    modalOverlay.addEventListener('click', function(e) {
        if (e.target === modalOverlay) {
            document.body.removeChild(modalOverlay);
        }
    });
    
    document.body.appendChild(modalOverlay);
    
    // Auto-close after 10 seconds
    setTimeout(() => {
        if (document.body.contains(modalOverlay)) {
            document.body.removeChild(modalOverlay);
        }
    }, 10000);
}

function showAddedNotification(coffeeName) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = `تمت إضافة ${coffeeName} إلى السلة`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #28a745;
        color: white;
        padding: 15px 25px;
        border-radius: 25px;
        font-weight: 600;
        z-index: 1000;
        opacity: 0;
        transition: opacity 0.3s ease;
        box-shadow: 0 5px 15px rgba(40, 167, 69, 0.4);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '1';
    }, 10);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 2000);
}

document.addEventListener('DOMContentLoaded', function() {
    updateCart();
});

document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const notifications = document.querySelectorAll('.notification');
        notifications.forEach(notification => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        });
    }
});
