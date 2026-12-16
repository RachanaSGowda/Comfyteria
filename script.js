
console.log("COMFYTERIA JAVASCRIPT LOADED!");

// ===================================
// LANGUAGE SELECTION
// ===================================

function setLanguage(language) {

    const elements = document.querySelectorAll("[data-en]");

    elements.forEach(function(element) {
        element.textContent = element.getAttribute("data-" + language);
    });

    document.documentElement.lang = language;
}


// ===================================
// LOAD CAFÉ SETTINGS
// ===================================

function loadWebsiteSettings() {

    const savedSettings = JSON.parse(
        localStorage.getItem("comfyteriaSettings")
    );

    if (!savedSettings) return;

    if (savedSettings.name) {
        document.title = savedSettings.name +
            " | Your Little Corner of Comfort";
    }
}


// ===================================
// SHOPPING CART DATA
// ===================================

let cart = JSON.parse(
    localStorage.getItem("comfyteriaCart")
) || [];


// ===================================
// MENU CATEGORY FILTER
// ===================================

let selectedMenuCategory = "";

function updateActiveCollection() {

    const collectionCards = document.querySelectorAll(
        ".collection-card"
    );

    collectionCards.forEach(function(card) {

        if (card.dataset.category === selectedMenuCategory) {
            card.classList.add("active");
        } else {
            card.classList.remove("active");
        }

    });

}

function filterMenuByCategory(category) {

    selectedMenuCategory = category;

    updateActiveCollection();

    // Clear the search box
    const searchInput = document.getElementById("menu-search");

    if (searchInput) {
        searchInput.value = "";
    }

    // Display menu items
    displayWebsiteMenu();

    const menuGrid = document.getElementById("menu-grid");

    menuGrid.scrollIntoView({
    behavior: "smooth",
    block: "center"
});
    }
function showAllMenuItems() {

    selectedMenuCategory = "";

    updateActiveCollection();

    const searchInput = document.getElementById("menu-search");

    if (searchInput) {
        searchInput.value = "";
    }

    displayWebsiteMenu();

    const menuGrid = document.getElementById("menu-grid");

    if (menuGrid) {
        menuGrid.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

// ===================================
// DISPLAY MENU
// ===================================

function displayWebsiteMenu() {

    const menuGrid = document.getElementById("menu-grid");

    if (!menuGrid) return;

    const menuItems = JSON.parse(
        localStorage.getItem("comfyteriaMenu")
    ) || [];

    const menuImages = {
        "Cappuccino": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500",
        "Masala Tea": "https://th.bing.com/th/id/OIP.oRUQcrpSyy2cUTCE5piccwHaD8?w=338&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
        "Chocolate Cake": "https://th.bing.com/th/id/OIP.mRy1hFG4oZgFkOfeO_eHWwHaE7?w=282&h=188&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
        "Veg Sandwich": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500",
        "Grilled Chicken": "https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=500",
        "Pasta Alfredo": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=500",
        "Latte": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500",
        "Espresso": "https://img.freepik.com/premium-photo/capturing-essence-espresso-closeup-coffee-crema_1106454-17778.jpg",
        "Cold Coffee": "https://th.bing.com/th/id/OIP.pJmjTTZoO_j0ujl06k3J2gHaLH?w=195&h=292&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
        "Butter Croissant":"https://th.bing.com/th/id/OIP.i6Zzr_mDMI2kxiePswxLTgHaEJ?w=307&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
        "Blueberry Muffin":"https://th.bing.com/th/id/OIF.RSttwow1aVcBn7ejI2G0IA?w=195&h=195&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
        "Caramel Special Coffee":"https://th.bing.com/th/id/OIP.DzNYCA54yPqF1ojJPfvZlAHaK0?w=195&h=286&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
        "Brownie Sundae":"https://th.bing.com/th/id/OIP.3CCLwP7xY81zRZ3F4cADMwHaHa?w=282&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",


        
 




    };

    const searchInput = document.getElementById("menu-search");

    const searchTerm = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    menuGrid.innerHTML = "";

    const filteredItems = menuItems.filter(function(item) {

        if (!item.inStock) return false;

        const matchesCategory =
            selectedMenuCategory === "" ||
            (item.category || "").toLowerCase() ===
            selectedMenuCategory.toLowerCase();

        const matchesSearch =
            (item.name || "").toLowerCase().includes(searchTerm) ||
            (item.description || "").toLowerCase().includes(searchTerm) ||
            (item.category || "").toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;

    });

    if (filteredItems.length === 0) {

    menuGrid.innerHTML = `
        <div class="empty-menu-message">
            <h3>☕ Nothing on the menu right now!</h3>

            <p>
                ${
                    selectedMenuCategory
                    ? "No items available in " + selectedMenuCategory + " right now. Please check back soon!"
                    : "No matching items found. Try another search."
                }
            </p>

            <button type="button" onclick="showAllMenuItems()">
                View All Menu Items
            </button>
        </div>
    `;

    return;
}

    filteredItems.forEach(function(item) {

        const image = menuImages[item.name] ||
            "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500";

        const cartItem = cart.find(function(cartItem) {
            return String(cartItem.id) === String(item.id);
        });

        const quantity = cartItem ? cartItem.quantity : 0;

        menuGrid.innerHTML += `
            <div class="menu-card">

                <img src="${image}" alt="${item.name}" referrerpolicy="no-referrer">

                <h3>${item.name}</h3>

                <p>${item.description}</p>

                <h4>₹${item.price}</h4>

                ${
                    quantity === 0
                    ?
                    `<button type="button"
                        data-action="add"
                        data-item-id="${item.id}">
                        ADD
                    </button>`
                    :
                    `<div class="menu-quantity">

                        <button type="button"
                            data-action="decrease"
                            data-item-id="${item.id}">−</button>

                        <span>${quantity}</span>

                        <button type="button"
                            data-action="increase"
                            data-item-id="${item.id}">+</button>

                    </div>`
                }

            </div>
        `;

    });

    menuGrid.onclick = function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const itemId = button.dataset.itemId;
        const action = button.dataset.action;

        if (action === "add" || action === "increase") {
            addToCart(itemId);
        }

        if (action === "decrease") {
            decreaseCartQuantity(itemId);
        }

    };

}


// ===================================
// MENU SEARCH EVENT
// ===================================

const menuSearchInput = document.getElementById("menu-search");

if (menuSearchInput) {

    menuSearchInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {

            event.preventDefault();

            displayWebsiteMenu();

            const menuSection = document.getElementById("menu");

            if (menuSection) {
                menuSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        }

    });

}



// ===================================
// ADD ITEM TO CART
// ===================================

function addToCart(itemId) {

    const menuItems = JSON.parse(
        localStorage.getItem("comfyteriaMenu")
    ) || [];

    const selectedItem = menuItems.find(function(item) {
        return String(item.id) === String(itemId);
    });

    if (!selectedItem || !selectedItem.inStock) {
        alert("This item is currently unavailable.");
        return;
    }

    const existingItem = cart.find(function(item) {
        return String(item.id) === String(itemId);
    });

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            ...selectedItem,
            quantity: 1
        });

    }

    localStorage.setItem(
    "comfyteriaCart",
    JSON.stringify(cart)
);

displayCart();
displayWebsiteMenu();

}


// ===================================
// DECREASE CART QUANTITY
// ===================================

function decreaseCartQuantity(itemId) {

    const selectedItem = cart.find(function(item) {
        return String(item.id) === String(itemId);
    });

    if (!selectedItem) return;

    selectedItem.quantity--;

    if (selectedItem.quantity <= 0) {

        cart = cart.filter(function(item) {
            return String(item.id) !== String(itemId);
        });

    }
localStorage.setItem(
    "comfyteriaCart",
    JSON.stringify(cart)
);

displayCart();
displayWebsiteMenu();

}

// REMOVE ITEM FROM CART

function removeCartItem(itemId) {

    cart = cart.filter(function(item) {
        return String(item.id) !== String(itemId);
    });

    localStorage.setItem(
        "comfyteriaCart",
        JSON.stringify(cart)
    );

    displayCart();
    displayWebsiteMenu();

}

// ===================================
// DISPLAY CART
// ===================================

function displayCart() {

    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");

    if (!cartItems || !cartTotal) return;

    cartItems.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {

        cartItems.innerHTML = "<p>Your cart is empty.</p>";
        cartTotal.textContent = "0";

        return;
    }

    cart.forEach(function(item) {

        const itemTotal = item.price * item.quantity;

        total += itemTotal;

        cartItems.innerHTML += `
    <div class="cart-item">

        <h3>${item.name}</h3>

        <p>Price: ₹${item.price}</p>

        <div class="cart-quantity">

            <button onclick="decreaseCartQuantity('${item.id}')">
                −
            </button>

            <span>${item.quantity}</span>

            <button onclick="addToCart('${item.id}')">
                +
            </button>

        </div>

        <p>Subtotal: ₹${itemTotal}</p>

    </div>
`;

    });

    cartTotal.textContent = total;

}


// ===================================
// RUN WEBSITE FUNCTIONS
// ===================================

loadWebsiteSettings();
displayWebsiteMenu();
displayCart();
// OPEN CHECKOUT FORM

document.getElementById("checkout-btn").addEventListener("click", function () {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    document.getElementById("checkout-form").style.display = "block";

});
// SHOW DELIVERY ADDRESS WHEN HOME DELIVERY IS SELECTED

document.getElementById("order-type").addEventListener("change", function() {

    const addressSection = document.getElementById("delivery-address-section");

    if (this.value === "Home Delivery") {
        addressSection.style.display = "block";
    } else {
        addressSection.style.display = "none";
    }

});
// PLACE CUSTOMER ORDER
document.getElementById("place-order-btn").addEventListener("click", function () {

    const customerName = document.getElementById("customer-name").value.trim();
    const customerPhone = document.getElementById("customer-phone").value.trim();
    const orderType = document.getElementById("order-type").value;
    const paymentMethod = document.getElementById("payment-method").value;
    const customerAddress = document.getElementById("customer-address").value.trim();

    // Validate customer details
if (customerName === "" || customerPhone === "" || orderType === "" || paymentMethod === "") {
    alert("Please fill in all customer details, including payment method.");
    return;
}
// Validate delivery address
if (orderType === "Home Delivery" && customerAddress === "") {
    alert("Please enter your delivery address.");
    return;
}

    // Validate phone number
    if (!/^\d{10}$/.test(customerPhone)) {
        alert("Please enter a valid 10-digit phone number.");
        return;
    }
// Get table number from QR code URL
const tableNumberFromQR = new URLSearchParams(
    window.location.search
).get("table");

    // Create new order
    const newOrder = {
        id: Date.now(),
        customerName: customerName,
        customerPhone: customerPhone,
        orderType: orderType,
        tableNumber: tableNumberFromQR
    ? "Table " + tableNumberFromQR
    : "",
        paymentMethod: paymentMethod,
        customerAddress: orderType === "Home Delivery" ? customerAddress : "",

        items: cart.map(function(item) {
            return {
                name: item.name,
                quantity: item.quantity
            };
        }),

        total: cart.reduce(function(sum, item) {
            return sum + item.price * item.quantity;
        }, 0),

        status: "Pending"
    };

    // Save order in localStorage
    let customerOrders = JSON.parse(
        localStorage.getItem("comfyteriaCustomerOrders")
    ) || [];

    customerOrders.push(newOrder);

    localStorage.setItem(
        "comfyteriaCustomerOrders",
        JSON.stringify(customerOrders)
    );

    // Clear shopping cart
    cart = [];

    localStorage.setItem("comfyteriaCart", JSON.stringify(cart));

    displayCart();
    displayWebsiteMenu();

    document.getElementById("checkout-form").style.display = "none";

    
// Professional order confirmation popup

const confirmationOverlay = document.createElement("div");
confirmationOverlay.className = "order-confirmation-overlay";

const confirmationCard = document.createElement("div");
confirmationCard.className = "order-confirmation-card";

const confirmationTitle = document.createElement("h2");
confirmationTitle.textContent = "Order Placed Successfully!";

const confirmationMessage = document.createElement("p");
confirmationMessage.textContent =
    "Thank you, " + customerName + "! Your order has been received.";

const orderIdText = document.createElement("p");
orderIdText.textContent = "Order ID: #" + newOrder.id;

const itemsHeading = document.createElement("h3");
itemsHeading.textContent = "Your Order";

const itemsList = document.createElement("div");
itemsList.className = "confirmation-items";

newOrder.items.forEach(function(item) {
    const itemLine = document.createElement("p");
    itemLine.textContent =
        item.quantity + " × " + item.name;
    itemsList.appendChild(itemLine);
});

const totalText = document.createElement("h3");
totalText.textContent = "Total: ₹" + newOrder.total;

const trackButton = document.createElement("button");
trackButton.textContent = "Track My Order";

trackButton.addEventListener("click", function() {
    confirmationOverlay.remove();

    const trackingInput = document.getElementById("tracking-order-id");

    if (trackingInput) {
        trackingInput.value = String(newOrder.id);
        trackingInput.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        document.getElementById("track-order-btn").click();
    }
});

const closeButton = document.createElement("button");
closeButton.textContent = "Continue Shopping";
closeButton.className = "confirmation-close-btn";

closeButton.addEventListener("click", function() {
    confirmationOverlay.remove();
});

confirmationCard.appendChild(confirmationTitle);
confirmationCard.appendChild(confirmationMessage);
confirmationCard.appendChild(orderIdText);
confirmationCard.appendChild(itemsHeading);
confirmationCard.appendChild(itemsList);
confirmationCard.appendChild(totalText);
confirmationCard.appendChild(trackButton);
confirmationCard.appendChild(closeButton);

confirmationOverlay.appendChild(confirmationCard);
document.body.appendChild(confirmationOverlay);


});
// ===================================
// CUSTOMER ORDER TRACKING
// ===================================

console.log("Tracking code loaded");

const trackOrderButton = document.getElementById("track-order-btn");

if (trackOrderButton) {

    trackOrderButton.addEventListener("click", function() {

        const orderId = document.getElementById("tracking-order-id").value.trim();
        const trackingResult = document.getElementById("tracking-result");

        if (orderId === "") {
            trackingResult.textContent = "Please enter your Order ID.";
            return;
        }

        const customerOrders = JSON.parse(
            localStorage.getItem("comfyteriaCustomerOrders")
        ) || [];

        const order = customerOrders.find(function(item) {
            return String(item.id) === orderId;
        });

        if (!order) {
            trackingResult.textContent =
                "Order not found. Please check your Order ID.";
            return;
        }

        const savedOrders = JSON.parse(
            localStorage.getItem("comfyteriaOrderStatuses")
        ) || {};

        const status = savedOrders[order.id] || order.status || "Pending";

        const steps = [
            "Order Placed",
            "Preparing",
            "Ready",
            "Completed"
        ];

        const statusIndex = {
            "Pending": 0,
            "Preparing": 1,
            "Ready": 2,
            "Completed": 3
        };

        const currentStep = statusIndex[status];

        let progressHTML = "";

        if (status === "Cancelled") {

            progressHTML = `
                <div class="tracking-cancelled">
                    <span>✕</span>
                    <h3>Order Cancelled</h3>
                    <p>This order has been cancelled.</p>
                </div>
            `;

        } else if (currentStep !== undefined) {

            progressHTML = `
                <div class="order-progress">

                    <h3>Order Progress</h3>

                    <div class="progress-line">
                        <div class="progress-fill"
                            style="width: ${currentStep * 33.33}%">
                        </div>
                    </div>

                    <div class="progress-steps">

                        ${steps.map(function(step, index) {

                            const completed = index <= currentStep;

                            return `
                                <div class="progress-step ${completed ? "active" : ""}">
                                    <div class="step-circle">
                                        ${completed ? "✓" : index + 1}
                                    </div>
                                    <span>${step}</span>
                                </div>
                            `;

                        }).join("")}

                    </div>

                    <p class="progress-message">
                        ${
                            currentStep === 0
                            ? "Your order has been placed successfully."
                            : currentStep === 1
                            ? "Your order is being prepared."
                            : currentStep === 2
                            ? "Your order is ready!"
                            : "Your order has been completed. Enjoy!"
                        }
                    </p>

                </div>
            `;

        } else {

            progressHTML = `<p>Current status: ${status}</p>`;

        }

        trackingResult.innerHTML = `
            <div class="tracking-card">

                <div class="tracking-card-heading">
                    <h3>Order Details</h3>
                    <span class="tracking-status">${status}</span>
                </div>

                <p><strong>Order ID:</strong> #${order.id}</p>

                <p><strong>Customer:</strong> ${order.customerName}</p>

                <p><strong>Items:</strong>
                    ${order.items.map(function(item) {
                        return item.quantity + " " + item.name;
                    }).join(", ")}
                </p>

                <p><strong>Total:</strong> ₹${order.total}</p>

                ${progressHTML}

            </div>
        `;

    });

}
