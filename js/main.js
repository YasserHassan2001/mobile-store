
//إعدادات السلة والمنتجات

let cart = JSON.parse(localStorage.getItem("mobileZoneCart")) || [];

function isArabicPage() {
    return document.documentElement.lang === "ar" || window.location.pathname.includes("/ar/");
}

function updateCartCount() {
    const count = cart.reduce((acc, item) => acc + item.qty, 0);
    const badges = document.querySelectorAll("#cartCount");
    badges.forEach(badge => {
        badge.textContent = count;
        badge.style.display = count > -1 ? "flex" : "none";
    });
}

// عرض المنتجات (نسخة الأداء العالي)
function displayProducts(list) {
    const grid = document.getElementById("productsGrid");
    if (!grid) return;

    const isAr = isArabicPage();
    const imgPathPrefix = isAr ? "../" : "";

    if (list.length === 0) {
        grid.innerHTML = `<h3 style="grid-column: 1/-1; text-align:center; padding: 50px;">${isAr ? "لا توجد منتجات" : "No products found"}</h3>`;
        return;
    }

    const productsHTML = list.map(p => {
        const name = isAr ? p.name_ar : p.name_en;
        const currency = isAr ? "ج.م" : "EGP";
        const btnText = isAr ? "أضف للسلة" : "Add to Cart";

        return `
            <div class="product-card" onclick="window.location.href='product.html?id=${p.id}'">
                <div class="image-container">
                    <img src="${imgPathPrefix}${p.image}" alt="${name}" loading="lazy">
                </div>
                <div class="product-info">
                    <h3>${name}</h3>
                    <div class="prices">
                        <span class="old-price">${p.price_old.toLocaleString()} ${currency}</span>
                        <span class="new-price">${p.price_new.toLocaleString()} ${currency}</span>
                    </div>
                    <button class="add-to-cart" onclick="event.stopPropagation(); addToCart(${p.id})">
                        ${btnText}
                    </button>
                </div>
            </div>
        `;
    }).join('');

    grid.innerHTML = productsHTML;
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    saveCart();
    const isAr = isArabicPage();
    alert(isAr ? `تم إضافة "${product.name_ar}" للسلة` : `Added "${product.name_en}" to cart`);
}

function saveCart() {
    localStorage.setItem("mobileZoneCart", JSON.stringify(cart));
    updateCartCount();
    renderCartItems();
}


//  منطق السلايدر

function initSlider() {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const nextBtn = document.querySelector('.next-btn');
    const prevBtn = document.querySelector('.prev-btn');

    if (slides.length === 0) return; 

    let currentSlide = 0;
    let slideInterval;

    // دالة عرض الشريحة
    function showSlide(index) {
        // إزالة الكلاس active من الكل
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));

        // ضبط الاندكس لو عدى الحدود
        if (index >= slides.length) currentSlide = 0;
        else if (index < 0) currentSlide = slides.length - 1;
        else currentSlide = index;

        // تفعيل الشريحة الجديدة
        slides[currentSlide].classList.add('active');
        if(dots[currentSlide]) dots[currentSlide].classList.add('active');
    }

    // التالي
    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    // السابق
    function prevSlide() {
        showSlide(currentSlide - 1);
    }

    // تشغيل الأزرار
    if (nextBtn) nextBtn.addEventListener('click', () => {
        nextSlide();
        resetTimer();
    });

    if (prevBtn) prevBtn.addEventListener('click', () => {
        prevSlide();
        resetTimer();
    });

    // تشغيل النقاط (Dots)
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            showSlide(index);
            resetTimer();
        });
    });

    // تشغيل الأوتوماتيك
    function startTimer() {
        slideInterval = setInterval(nextSlide, 5000); // كل 5 ثواني
    }

    function resetTimer() {
        clearInterval(slideInterval);
        startTimer();
    }

    // البدء
    startTimer();
}


// 3. الفلاتر والتهيئة عند التحميل

function setupFilters() {
    const filterBtns = document.querySelectorAll(".filter-btn");
    filterBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            filterBtns.forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            const category = e.target.getAttribute("data-category");
            
            if (category === "all") {
                displayProducts(products);
            } else {
                const filtered = products.filter(p => p.category === category);
                displayProducts(filtered);
            }
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    initSlider(); // تشغيل السلايدر هنا
    setupFilters();

    // منطق الفلترة المبدئية والنزول التلقائي
    let filtered = products;
    const path = window.location.pathname;
    
    if (path.includes("phones.html")) {
        filtered = products.filter(p => p.category === "phones");
        activateFilterBtn('phones');
    } else if (path.includes("appliances.html")) {
        filtered = products.filter(p => p.category === "appliances");
        activateFilterBtn('appliances');
    }

    displayProducts(filtered);
    
    // النزول الناعم عند وجود #products في الرابط
    if (window.location.hash === "#products") {
        setTimeout(() => {
            const section = document.getElementById("products");
            if(section) {
                section.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }, 100);
    }
});

function activateFilterBtn(cat) {
    const btns = document.querySelectorAll('.filter-btn');
    btns.forEach(b => {
        if(b.dataset.category === cat) b.classList.add('active');
        else b.classList.remove('active');
    });
}


// 4. منطق المودال (السلة)

const cartModal = document.getElementById("cartModal");
const cartBtn = document.querySelector(".cart-icon");
const closeBtn = document.querySelector(".close-btn");

if (cartBtn) cartBtn.addEventListener("click", () => { renderCartItems(); if(cartModal) cartModal.style.display = "flex"; });
if (closeBtn) closeBtn.addEventListener("click", () => { if(cartModal) cartModal.style.display = "none"; });
window.onclick = function(event) { if (event.target == cartModal) cartModal.style.display = "none"; }

function renderCartItems() {
    const container = document.getElementById("cartItems");
    const totalEl = document.getElementById("totalPrice");
    if (!container) return;

    container.innerHTML = "";
    let total = 0;
    const isAr = isArabicPage();
    const imgPathPrefix = isAr ? "../" : "";

    if (cart.length === 0) {
        container.innerHTML = `<p style="text-align:center;">${isAr ? "السلة فارغة" : "Cart is empty"}</p>`;
        if(totalEl) totalEl.textContent = "0";
        return;
    }

    const itemsHTML = cart.map((item, index) => {
        total += item.price_new * item.qty;
        return `
            <div class="cart-item">
                <img src="${imgPathPrefix}${item.image}" style="width:50px;height:50px;object-fit:contain;">
                <div style="flex:1; margin:0 10px;">
                    <h4 style="font-size:14px;margin-bottom:5px;">${isAr ? item.name_ar : item.name_en}</h4>
                    <span style="color:#00bcd4;">${item.price_new.toLocaleString()}</span>
                </div>
                <div style="display:flex; gap:5px; align-items:center;">
                    <button onclick="changeQty(${index}, -1)" class="quantity-btn">-</button>
                    <span>${item.qty}</span>
                    <button onclick="changeQty(${index}, 1)" class="quantity-btn">+</button>
                </div>
                <i class="fas fa-trash" onclick="removeItem(${index})" style="color:red; cursor:pointer; margin:0 10px;"></i>
            </div>
        `;
    }).join('');

    container.innerHTML = itemsHTML;
    if(totalEl) totalEl.textContent = total.toLocaleString();
}

window.changeQty = function(index, change) {
    if (cart[index].qty + change > 0) cart[index].qty += change;
    saveCart();
};
window.removeItem = function(index) {
    cart.splice(index, 1);
    saveCart();
};

const searchInput = document.getElementById("searchInput");
if (searchInput) {
    searchInput.addEventListener("input", (e) => {
        const text = e.target.value.toLowerCase();
        const isAr = isArabicPage();
        const filtered = products.filter(p => {
            const name = isAr ? p.name_ar : p.name_en;
            return name.toLowerCase().includes(text);
        });
        displayProducts(filtered);
    });
}