
// ===================================
// COMFYTERIA - ADMIN DASHBOARD
// ===================================


// ===================================
// MENU MANAGEMENT
// ===================================

let menuItems = JSON.parse(
    localStorage.getItem("comfyteriaMenu")
) || [
        {
            id: 1,
            name: "Cappuccino",
            description: "Rich and creamy coffee",
            price: 120,
            inStock: true
        },
        {
            id: 2,
            name: "Masala Tea",
            description: "Fresh and refreshing tea",
            price: 50,
            inStock: true
        },
        {
            id: 3,
            name: "Chocolate Cake",
            description: "Soft and delicious cake",
            price: 150,
            inStock: false
        },
        {
            id: 4,
            name: "Veg Sandwich",
            description: "Healthy and tasty sandwich",
            price: 80,
            inStock: true
        },
        {
            id: 5,
            name: "Grilled Chicken",
            description: "Juicy and flavorful chicken",
            price: 200,
            inStock: true
        },
        {
            id: 6,
            name: "Pasta Alfredo",
            description: "Creamy pasta with cheese",
            price: 180,
            inStock: false
        }
    ];


// Assign categories to existing menu items

const defaultMenuCategories = {
    "Cappuccino": "Coffee",
    "Masala Tea": "Tea",
    "Chocolate Cake": "Desserts",
    "Veg Sandwich": "Food",
    "Grilled Chicken": "Food",
    "Pasta Alfredo": "Food",
    "Latte": "Coffee",
    "Espresso": "Coffee",
    "Cold Coffee": "Coffee"
};

menuItems.forEach(function(item) {

    if (!item.category && defaultMenuCategories[item.name]) {
        item.category = defaultMenuCategories[item.name];
    }

});

// Save categories permanently
localStorage.setItem(
    "comfyteriaMenu",
    JSON.stringify(menuItems)
);


const form = document.getElementById("item-form");

function saveData() {
    localStorage.setItem(
        "comfyteriaMenu",
        JSON.stringify(menuItems)
    );
}

function displayItems() {

    const list = document.getElementById("menu-list");

    list.innerHTML = "";

    menuItems.forEach(item => {

        list.innerHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.description}</td>
                <td>₹${item.price}</td>
                <td>
                    <button onclick="toggleStock(${item.id})">
                        ${item.inStock ? "In Stock" : "Out of Stock"}
                    </button>
                </td>
                <td>
    <button onclick="manageRecipe(${item.id})">🧾 Recipe</button>
    <button onclick="editItem(${item.id})">✏️ Edit</button>
    <button onclick="deleteItem(${item.id})">🗑️ Delete</button>
</td>
            </tr>
        `;

    });

    document.getElementById("total-items").textContent =
        menuItems.length;

    document.getElementById("in-stock").textContent =
        menuItems.filter(item => item.inStock).length;

    document.getElementById("out-stock").textContent =
        menuItems.filter(item => !item.inStock).length;
}

function showForm() {
    form.style.display = "flex";
}

function hideForm() {

    form.reset();

    document.getElementById("edit-id").value = "";

    form.style.display = "none";
}

form.addEventListener("submit", function (event) {

    event.preventDefault();

    const id = document.getElementById("edit-id").value;

    const name = document.getElementById("item-name").value.trim();

    const description =
        document.getElementById("item-description").value.trim();

    const category = document.getElementById("item-category").value;

    const price = Number(
        document.getElementById("item-price").value
    );

    if (!name || !description || !category || price <= 0) {
    alert("Please enter valid item details.");
    return;
}

    if (id) {

        const item = menuItems.find(
            item => item.id === Number(id)
        );

        if (!item) return;

        item.name = name;
        item.description = description;
        item.category = category;
        item.price = price;

    } else {

        menuItems.push({
            id: Date.now(),
            name,
            description,
            category,
            price,
            inStock: true
        });

    }

    saveData();
    displayItems();
    hideForm();

});

function editItem(id) {

    const item = menuItems.find(
        item => item.id === id
    );

    if (!item) return;

    // Open the form first
    showForm();
    document.getElementById("item-category").value =
    item.category || "";

    // Fill the existing item details
    document.getElementById("edit-id").value = item.id;

    document.getElementById("item-name").value =
        item.name;

    document.getElementById("item-description").value =
        item.description;

    document.getElementById("item-price").value =
        item.price;
}
function deleteItem(id) {

    if (confirm("Are you sure you want to delete this item?")) {

        menuItems = menuItems.filter(
            item => item.id !== id
        );

        saveData();
        displayItems();

    }
}

function toggleStock(id) {

    const item = menuItems.find(
        item => item.id === id
    );

    if (!item) return;

    item.inStock = !item.inStock;

    saveData();
    displayItems();
}

displayItems();


// ===================================
// ORDERS MANAGEMENT
// ===================================

let savedOrders = JSON.parse(
    localStorage.getItem("comfyteriaOrderStatuses")
) || {};

function updateOrderStatus(selectElement) {

    const orderId = selectElement.dataset.orderId;
    const status = selectElement.value;

    const previousStatus = savedOrders[orderId] || "Pending";

    // Deduct inventory only when an order becomes Completed
    if (status === "Completed") {

        const orderRow = selectElement.closest("tr");

        const result = deductOrderStock(orderRow, orderId);

        if (!result.success) {

            selectElement.value = previousStatus;

            alert("Cannot complete this order:\n" + result.message);

            renderOrderCounts();

            return;
        }

        alert(result.message);
    }

    // Save the updated order status
    savedOrders[orderId] = status;

    localStorage.setItem(
        "comfyteriaOrderStatuses",
        JSON.stringify(savedOrders)
    );

    renderOrderCounts();
    renderReports();

    if (status !== "Completed") {
        alert("Order status updated to " + status);
    }
}


// Restore order statuses

document.querySelectorAll("#orders-list select").forEach(
    function (select) {

        const orderId = select.dataset.orderId;

        if (savedOrders[orderId]) {
            select.value = savedOrders[orderId];
        }

    }
);
// LOAD CUSTOMER ORDERS FROM WEBSITE

function loadCustomerOrders() {

    const customerOrders = JSON.parse(
        localStorage.getItem("comfyteriaCustomerOrders")
    ) || [];

    const ordersList = document.getElementById("orders-list");

    // Remove previously loaded customer orders to avoid duplicates
    ordersList.querySelectorAll(".customer-order").forEach(function(row) {
        row.remove();
    });

    customerOrders.forEach(function(order) {

        const row = document.createElement("tr");

        row.classList.add("customer-order");

        // Store order items for inventory deduction and reports
        row.dataset.items = JSON.stringify(order.items);

        // Order ID
        const idCell = document.createElement("td");
        idCell.textContent = "#" + order.id;
        row.appendChild(idCell);

        // Customer name
        const nameCell = document.createElement("td");
        nameCell.textContent = order.customerName;
        row.appendChild(nameCell);

        // Ordered items
        const itemsCell = document.createElement("td");

        itemsCell.textContent = order.items.map(function(item) {
            return item.quantity + " " + item.name;
        }).join(", ");

        row.appendChild(itemsCell);

        // Total amount
        const totalCell = document.createElement("td");
        totalCell.textContent = "₹" + order.total;
        row.appendChild(totalCell);

        // Order type
        const typeCell = document.createElement("td");
        typeCell.textContent = order.orderType;
        row.appendChild(typeCell);

        // Payment Method
const paymentCell = document.createElement("td");
paymentCell.textContent = order.paymentMethod || "Not specified";
row.appendChild(paymentCell);

// Delivery Address
const addressCell = document.createElement("td");
addressCell.textContent = order.orderType === "Home Delivery"
    ? (order.customerAddress || "Address not available")
    : "—";
row.appendChild(addressCell);

        // Order status
        const statusCell = document.createElement("td");
        const select = document.createElement("select");

        select.dataset.orderId = String(order.id);

        const statuses = [
            "Pending",
            "Preparing",
            "Ready",
            "Completed",
            "Cancelled"
        ];

        statuses.forEach(function(status) {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            select.appendChild(option);
        });

        select.value = savedOrders[order.id] || order.status || "Pending";

        select.addEventListener("change", function() {
            updateOrderStatus(this);
        });

        statusCell.appendChild(select);
        row.appendChild(statusCell);

        ordersList.appendChild(row);
    });
}

// Load customer orders
loadCustomerOrders();

function renderOrderCounts() {

    const statuses = {
        Pending: 0,
        Preparing: 0,
        Ready: 0,
        Completed: 0,
        Cancelled: 0
    };

    document.querySelectorAll("#orders-list select").forEach(
        function (select) {

            const status = select.value;

            if (statuses[status] !== undefined) {
                statuses[status]++;
            }

        }
    );

    document.getElementById("pending-orders").textContent =
        statuses.Pending;

    document.getElementById("preparing-orders").textContent =
        statuses.Preparing;

    document.getElementById("ready-orders").textContent =
        statuses.Ready;

    document.getElementById("completed-orders").textContent =
        statuses.Completed;

    document.getElementById("cancelled-orders").textContent =
        statuses.Cancelled;
}

// ===================================
// REPORTS MANAGEMENT
// ===================================

function renderReports() {

    const orderRows = document.querySelectorAll(
        "#orders-list tr"
    );

    let totalOrders = orderRows.length;
    let totalRevenue = 0;
    let completedOrders = 0;
    let cancelledOrders = 0;

    let bestSellingItems = {};

    orderRows.forEach(function(row) {

        const select = row.querySelector("select");

        if (!select) return;

        const status = select.value;

        // Count cancelled orders
        if (status === "Cancelled") {
            cancelledOrders++;
        }

        // Calculate completed orders
        if (status === "Completed") {

            completedOrders++;

            // Calculate revenue
            const totalText = row.cells[3].textContent;

            const amount = Number(
                totalText.replace(/[^\d.]/g, "")
            );

            totalRevenue += amount;

            // Calculate best-selling items
            const items = JSON.parse(
                row.dataset.items || "[]"
            );

            items.forEach(function(item) {

                bestSellingItems[item.name] =
                    (bestSellingItems[item.name] || 0) +
                    Number(item.quantity);

            });
        }
    });

    // Display report summary
    document.getElementById("report-total-orders").textContent =
        totalOrders;

    document.getElementById("report-total-revenue").textContent =
        "₹" + totalRevenue;

    document.getElementById("report-completed-orders").textContent =
        completedOrders;

    document.getElementById("report-cancelled-orders").textContent =
        cancelledOrders;

    // Display best-selling items
    const bestSellingList = document.getElementById(
        "report-best-selling"
    );

    bestSellingList.innerHTML = "";

    const sortedItems = Object.entries(bestSellingItems)
        .sort(function(a, b) {
            return b[1] - a[1];
        });

    if (sortedItems.length === 0) {

        bestSellingList.innerHTML = `
            <tr>
                <td colspan="2">No completed orders yet.</td>
            </tr>
        `;

        return;
    }

    sortedItems.forEach(function(item) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${item[0]}</td>
            <td>${item[1]}</td>
        `;

        bestSellingList.appendChild(row);

    });

}

renderOrderCounts();
renderReports();


// ===================================
// RESERVATION MANAGEMENT
// ===================================

const reservationList =
    document.getElementById("reservations-list");

const reservationForm =
    document.getElementById("reservation-form");

let savedReservations = JSON.parse(
    localStorage.getItem("comfyteriaReservationStatuses")
) || {};

let additionalReservations = JSON.parse(
    localStorage.getItem("comfyteriaAdditionalReservations")
) || [];


// Show reservation form

function showReservationForm() {

    reservationForm.style.display = "flex";

}


// Convert 6:00 PM into 18:00

function normalizeTime(time) {

    time = String(time).trim();

    const match = time.match(
        /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
    );

    if (!match) {
        return time;
    }

    let hours = Number(match[1]);

    const minutes = match[2];

    const period = match[3].toUpperCase();

    if (period === "PM" && hours !== 12) {
        hours += 12;
    }

    if (period === "AM" && hours === 12) {
        hours = 0;
    }

    return String(hours).padStart(2, "0") + ":" + minutes;
}


// Convert 18:00 into 6:00 PM

function formatTimeAMPM(time) {

    time = normalizeTime(time);

    const parts = time.split(":");

    if (parts.length !== 2) {
        return time;
    }

    let hours = Number(parts[0]);

    const minutes = parts[1];

    const period = hours >= 12 ? "PM" : "AM";

    hours = hours % 12 || 12;

    return hours + ":" + minutes + " " + period;

}


// Save additional reservations

function saveReservations() {

    localStorage.setItem(
        "comfyteriaAdditionalReservations",
        JSON.stringify(additionalReservations)
    );

}


// Save original reservation statuses

function saveReservationStatuses() {

    localStorage.setItem(
        "comfyteriaReservationStatuses",
        JSON.stringify(savedReservations)
    );

}


// Update reservation summary cards

function renderReservationCounts() {

    const statuses = {
        Pending: 0,
        Confirmed: 0,
        Seated: 0,
        Completed: 0,
        Cancelled: 0
    };

    document.querySelectorAll(
        "#reservations-list select"
    ).forEach(function (select) {

        const status = select.value;

        if (statuses[status] !== undefined) {
            statuses[status]++;
        }

    });

    document.getElementById("pending-reservations").textContent =
        statuses.Pending;

    document.getElementById("confirmed-reservations").textContent =
        statuses.Confirmed;

    document.getElementById("completed-reservations").textContent =
        statuses.Completed;

    document.getElementById("cancelled-reservations").textContent =
        statuses.Cancelled;

}


// Restore Check In / Check Out button states

function restoreReservationButtons(row) {

    const select = row.querySelector("select");

    const buttons = row.querySelectorAll(
        "td:last-child button"
    );

    const checkInButton = buttons[0];

    const checkOutButton = buttons[1];

    if (!select || !checkInButton || !checkOutButton) {
        return;
    }

    if (select.value === "Seated") {

        checkInButton.disabled = true;
        checkOutButton.disabled = false;

    }
    else if (
        select.value === "Completed" ||
        select.value === "Cancelled"
    ) {

        checkInButton.disabled = true;
        checkOutButton.disabled = true;

    }
    else {

        checkInButton.disabled = false;
        checkOutButton.disabled = true;

    }

}


// Initialize original HTML reservations

function initializeReservations() {

    const originalRows = reservationList.querySelectorAll("tr");

    originalRows.forEach(function (row, index) {

        const select = row.querySelector("select");

        if (!select) return;

        // Restore saved status using the original row index

        if (
            Object.prototype.hasOwnProperty.call(
                savedReservations,
                index
            )
        ) {

            select.value = savedReservations[index];

        }

        // Save every status change

        select.addEventListener("change", function () {

            savedReservations[index] = select.value;

            saveReservationStatuses();

            restoreReservationButtons(row);

            renderReservationCounts();

            updateTableStatuses();

            alert("Reservation status updated successfully!");

        });

        // Restore buttons after refreshing

        restoreReservationButtons(row);

    });

}


// ===================================
// CHECK DOUBLE BOOKING
// ===================================

function checkDoubleBooking(reservation, currentRow = null) {

    let tableAlreadyBooked = false;

    const allRows = reservationList.querySelectorAll("tr");

    allRows.forEach(function (row) {

        if (row === currentRow) return;

        const cells = row.querySelectorAll("td");

        if (cells.length < 7) return;

        const existingDate = cells[1].textContent.trim();

        const existingTable = Number(
            cells[4].textContent
        );

        const statusSelect = row.querySelector("select");

        if (!statusSelect) return;

        const existingStatus = statusSelect.value;

        if (
            existingDate === reservation.date &&
            existingTable === Number(reservation.table) &&
            existingStatus !== "Cancelled" &&
            existingStatus !== "Completed"
        ) {

            tableAlreadyBooked = true;

        }

    });

    return tableAlreadyBooked;

}


// ===================================
// ADD RESERVATION ROW
// ===================================

function addReservationRow(reservation) {

    const row = document.createElement("tr");

    row.dataset.reservationId = reservation.id;

    const details = [
        reservation.name,
        reservation.date,
        formatTimeAMPM(reservation.time),
        reservation.guests,
        String(reservation.table).padStart(2, "0")
    ];

    // Add reservation details

    details.forEach(function (detail) {

        const cell = document.createElement("td");

        cell.textContent = detail;

        row.appendChild(cell);

    });


    // Status dropdown

    const statusCell = document.createElement("td");

    const select = document.createElement("select");

    const statuses = [
        "Pending",
        "Confirmed",
        "Seated",
        "Completed",
        "Cancelled"
    ];

    statuses.forEach(function (status) {

        const option = document.createElement("option");

        option.value = status;

        option.textContent = status;

        select.appendChild(option);

    });

    select.value = reservation.status || "Pending";

    select.addEventListener("change", function () {

        reservation.status = select.value;

        saveReservations();

        restoreReservationButtons(row);

        renderReservationCounts();

        updateTableStatuses();

        alert("Reservation status updated successfully!");

    });

    statusCell.appendChild(select);

    row.appendChild(statusCell);


    // Actions column

    const actionsCell = document.createElement("td");


    // Check In button

    const checkInButton = document.createElement("button");

    checkInButton.textContent = "✅ Check In";

    checkInButton.type = "button";

    checkInButton.onclick = function () {

        checkInReservation(checkInButton);

    };


    // Check Out button

    const checkOutButton = document.createElement("button");

    checkOutButton.textContent = "🚪 Check Out";

    checkOutButton.type = "button";

    checkOutButton.disabled = true;

    checkOutButton.onclick = function () {

        checkOutReservation(checkOutButton);

    };


    actionsCell.appendChild(checkInButton);

    actionsCell.appendChild(checkOutButton);


    // Edit button

    const editButton = document.createElement("button");

    editButton.textContent = "✏️ Edit";

    editButton.type = "button";

    editButton.className = "edit-btn";

    editButton.onclick = function () {

        const newName = prompt(
            "Enter customer name:",
            reservation.name
        );

        if (newName === null || !newName.trim()) return;


        const newDate = prompt(
            "Enter date (YYYY-MM-DD):",
            reservation.date
        );

        if (newDate === null || !newDate.trim()) return;


        const newTime = prompt(
            "Enter time (HH:MM):",
            reservation.time
        );

        if (newTime === null || !newTime.trim()) return;


        const newGuests = prompt(
            "Enter number of guests:",
            reservation.guests
        );

        if (
            newGuests === null ||
            !Number.isInteger(Number(newGuests)) ||
            Number(newGuests) < 1
        ) {

            alert("Please enter a valid guest count.");

            return;

        }


        const newTable = prompt(
            "Enter table number (1-15):",
            reservation.table
        );

        if (
            newTable === null ||
            !Number.isInteger(Number(newTable)) ||
            Number(newTable) < 1 ||
            Number(newTable) > 15
        ) {

            alert("Please enter a valid table number between 1 and 15.");

            return;

        }


        const updatedReservation = {

            ...reservation,

            name: newName.trim(),

            date: newDate.trim(),

            time: newTime.trim(),

            guests: Number(newGuests),

            table: Number(newTable)

        };


        if (checkDoubleBooking(updatedReservation, row)) {

            alert("Sorry! This table is already booked on that date.");

            return;

        }


        Object.assign(reservation, updatedReservation);

        saveReservations();

        row.cells[0].textContent = reservation.name;

        row.cells[1].textContent = reservation.date;

        row.cells[2].textContent =
            formatTimeAMPM(reservation.time);

        row.cells[3].textContent = reservation.guests;

        row.cells[4].textContent =
            String(reservation.table).padStart(2, "0");

        updateTableStatuses();

        alert("Reservation updated successfully!");

    };


    // Delete button

    const deleteButton = document.createElement("button");

    deleteButton.textContent = "🗑️ Delete";

    deleteButton.type = "button";

    deleteButton.className = "delete-btn";

    deleteButton.onclick = function () {

        if (!confirm("Are you sure you want to delete this reservation?")) {
            return;
        }

        additionalReservations = additionalReservations.filter(
            item => item.id !== reservation.id
        );

        saveReservations();

        row.remove();

        renderReservationCounts();

        updateTableStatuses();

        alert("Reservation deleted successfully!");

    };


    actionsCell.appendChild(editButton);

    actionsCell.appendChild(deleteButton);

    row.appendChild(actionsCell);

    reservationList.appendChild(row);

    restoreReservationButtons(row);

}


// ===================================
// RESTORE ORIGINAL RESERVATIONS
// ===================================

initializeReservations();


// Restore previously added reservations

additionalReservations.forEach(function (reservation, index) {

    if (!reservation.id) {

        reservation.id = Date.now() + index;

    }

    if (!reservation.status) {

        reservation.status = "Pending";

    }

    addReservationRow(reservation);

});


// Save generated IDs if any

saveReservations();


// ===================================
// ADD NEW RESERVATION
// ===================================

reservationForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const reservation = {

        id: Date.now(),

        name: document.getElementById("customer-name").value.trim(),

        date: document.getElementById("reservation-date").value,

        time: document.getElementById("reservation-time").value,

        guests: Number(
            document.getElementById("guest-count").value
        ),

        table: Number(
            document.getElementById("table-number").value
        ),

        status: "Pending"

    };


    // Validate reservation

    if (!reservation.name) {

        alert("Please enter the customer name.");

        return;

    }

    if (!reservation.date || !reservation.time) {

        alert("Please select a reservation date and time.");

        return;

    }

    if (
        !Number.isInteger(reservation.guests) ||
        reservation.guests < 1
    ) {

        alert("Please enter a valid guest count.");

        return;

    }

    if (
        !Number.isInteger(reservation.table) ||
        reservation.table < 1 ||
        reservation.table > 15
    ) {

        alert("Please enter a table number between 1 and 15.");

        return;

    }


    // Prevent double booking

    if (checkDoubleBooking(reservation)) {

        alert(
            "Sorry! This table is already booked on that date."
        );

        return;

    }


    // Save reservation

    additionalReservations.push(reservation);

    saveReservations();


    // Display reservation

    addReservationRow(reservation);


    // Update summary cards

    renderReservationCounts();

    updateTableStatuses();


    // Clear form

    reservationForm.reset();

    document.getElementById("selected-table-label").textContent =
        "No table selected";

    alert("New reservation added successfully!");

});


// Display reservation counts on page load

renderReservationCounts();


// ===================================
// INVENTORY MANAGEMENT
// ===================================

const inventoryForm =
    document.getElementById("inventory-form");
// ===================================
// RECIPE MANAGEMENT
// ===================================

let recipes = JSON.parse(
    localStorage.getItem("comfyteriaRecipes")
) || {};

function saveRecipes() {
    localStorage.setItem(
        "comfyteriaRecipes",
        JSON.stringify(recipes)
    );
}

function manageRecipe(itemId) {

    const item = menuItems.find(function (menuItem) {
        return menuItem.id === itemId;
    });

    if (!item) return;

    const recipe = recipes[itemId] || [];

    let recipeHTML = `
        <div id="recipe-modal" class="recipe-modal">
            <div class="recipe-modal-content">

                <h2>🧾 ${item.name} Recipe</h2>
                <p>Ingredients required for ONE serving</p>

                <div class="recipe-inputs">
                    <select id="recipe-ingredient">
    <option value="">Select an inventory item</option>

    ${inventoryItems.map(function (inventoryItem) {
        return `
            <option value="${inventoryItem.name}">
                ${inventoryItem.name}
            </option>
        `;
    }).join("")}
</select>

                    <input type="number"
                        id="recipe-quantity"
                        placeholder="Quantity"
                        min="0.01"
                        step="any">

                    <select id="recipe-unit">
                        <option value="g">Grams (g)</option>
                        <option value="kg">Kilograms (kg)</option>
                        <option value="ml">Millilitres (ml)</option>
                        <option value="litres">Litres</option>
                        <option value="pieces">Pieces</option>
                        <option value="packets">Packets</option>
                    </select>

                    <button type="button"
                        onclick="addRecipeIngredient(${itemId})">
                        + Add Ingredient
                    </button>
                </div>

                <h3>Recipe Ingredients</h3>

                <div id="recipe-ingredient-list"></div>

                <button type="button"
                    onclick="closeRecipeManager()">
                    Close
                </button>

            </div>
        </div>
    `;

    const oldModal = document.getElementById("recipe-modal");

    if (oldModal) {
        oldModal.remove();
    }

    document.body.insertAdjacentHTML("beforeend", recipeHTML);

    displayRecipeIngredients(itemId);
}


// Display saved recipe ingredients
function displayRecipeIngredients(itemId) {

    const list = document.getElementById("recipe-ingredient-list");

    if (!list) return;

    const recipe = recipes[itemId] || [];

    if (recipe.length === 0) {
        list.innerHTML = "<p>No ingredients added yet.</p>";
        return;
    }

    list.innerHTML = recipe.map(function (ingredient, index) {

        return `
            <div class="recipe-ingredient-row">
                <span>
                    ${ingredient.name} -
                    ${ingredient.quantity}
                    ${ingredient.unit}
                </span>

                <button type="button"
    onclick="editRecipeIngredient(${itemId}, ${index})">
    ✏️
</button>

<button type="button"
    onclick="deleteRecipeIngredient(${itemId}, ${index})">
    🗑️
</button>
            </div>
        `;

    }).join("");
}


// Add an ingredient
function addRecipeIngredient(itemId) {

    const nameInput = document.getElementById("recipe-ingredient");
    const quantityInput = document.getElementById("recipe-quantity");
    const unitInput = document.getElementById("recipe-unit");

    const name = nameInput.value.trim();
    const quantity = Number(quantityInput.value);
    const unit = unitInput.value;

    if (!name || !quantity || quantity <= 0) {
        alert("Please enter a valid ingredient and quantity.");
        return;
    }

    if (!recipes[itemId]) {
        recipes[itemId] = [];
    }

    recipes[itemId].push({
        name: name,
        quantity: quantity,
        unit: unit
    });

    saveRecipes();

    nameInput.value = "";
    quantityInput.value = "";

    displayRecipeIngredients(itemId);
}

// Edit a recipe ingredient
function editRecipeIngredient(itemId, index) {

    const ingredient = recipes[itemId][index];

    const newName = prompt(
        "Enter ingredient name:",
        ingredient.name
    );

    if (newName === null || newName.trim() === "") return;

    const newQuantity = prompt(
        "Enter quantity:",
        ingredient.quantity
    );

    if (newQuantity === null) return;

    const quantity = Number(newQuantity);

    if (!quantity || quantity <= 0) {
        alert("Please enter a valid quantity.");
        return;
    }

    const newUnit = prompt(
        "Enter unit (g, kg, ml, litres, pieces, packets):",
        ingredient.unit
    );

    if (newUnit === null || newUnit.trim() === "") return;

    ingredient.name = newName.trim();
    ingredient.quantity = quantity;
    ingredient.unit = newUnit.trim();

    saveRecipes();

    displayRecipeIngredients(itemId);

    alert("Ingredient updated successfully!");
}
// Delete an ingredient
function deleteRecipeIngredient(itemId, index) {

    if (!confirm("Delete this ingredient from the recipe?")) {
        return;
    }

    recipes[itemId].splice(index, 1);

    saveRecipes();

    displayRecipeIngredients(itemId);
}


// Close recipe manager
function closeRecipeManager() {

    const modal = document.getElementById("recipe-modal");

    if (modal) {
        modal.remove();
    }
}

let inventoryItems = JSON.parse(
    localStorage.getItem("comfyteriaInventory")
) || [
        {
            id: 1,
            name: "Coffee Beans",
            category: "Beverages",
            quantity: 10,
            unit: "kg",
            minimum: 3
        },
        {
            id: 2,
            name: "Milk",
            category: "Dairy",
            quantity: 15,
            unit: "litres",
            minimum: 5
        },
        {
            id: 3,
            name: "Sugar",
            category: "Ingredients",
            quantity: 8,
            unit: "kg",
            minimum: 2
        },
        {
            id: 4,
            name: "Paper Cups",
            category: "Packaging",
            quantity: 200,
            unit: "pieces",
            minimum: 50
        }
    ];

// Orders whose stock has already been deducted
let processedOrders = JSON.parse(
    localStorage.getItem("comfyteriaProcessedOrders")
) || [];

// Inventory stock usage history
let stockHistory = JSON.parse(
    localStorage.getItem("comfyteriaStockHistory")
) || [];

// Save processed orders
function saveProcessedOrders() {
    localStorage.setItem(
        "comfyteriaProcessedOrders",
        JSON.stringify(processedOrders)
    );
}

// Save stock history
function saveStockHistory() {
    localStorage.setItem(
        "comfyteriaStockHistory",
        JSON.stringify(stockHistory)
    );
}
// DISPLAY STOCK USAGE HISTORY

function displayStockHistory() {

    const historyList = document.getElementById("stock-history-list");

    if (!historyList) return;

    historyList.innerHTML = "";

    if (stockHistory.length === 0) {

        historyList.innerHTML = `
            <tr>
                <td colspan="6">No stock history recorded yet.</td>
            </tr>
        `;

        return;
    }
    

    [...stockHistory].reverse().forEach(function(record) {

        const row = document.createElement("tr");

        const values = [
            record.type === "Used"
                ? "#" + record.orderId
                : record.type || "Manual Adjustment",

            record.ingredient,

            (record.type === "Added" ? "+" :
             record.type === "Used" ? "-" : "") +
            Number(record.quantityUsed).toFixed(4) + " " + record.unit,

            record.previousQuantity + " " + record.unit,

            record.remainingQuantity + " " + record.unit,

            record.date ? new Date(record.date).toLocaleString() : "—"
        ];

        values.forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        historyList.appendChild(row);

    });
}
// Add stock to existing inventory

const stockAddForm = document.getElementById("stock-add-form");

if (stockAddForm) {

    stockAddForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const itemId = document.getElementById("stock-item-select").value;

        const quantityToAdd = Number(
            document.getElementById("stock-add-quantity").value
        );

        const item = inventoryItems.find(
            item => String(item.id) === String(itemId)
        );

        if (!item) {
            alert("Please select an inventory item.");
            return;
        }

        if (!Number.isFinite(quantityToAdd) || quantityToAdd <= 0) {
            alert("Please enter a valid quantity.");
            return;
        }

        const previousQuantity = Number(item.quantity);

        item.quantity = Number(
            (previousQuantity + quantityToAdd).toFixed(4)
        );

        stockHistory.push({

            orderId: "Purchase",
            ingredient: item.name,
            quantityUsed: quantityToAdd,
            unit: item.unit,
            previousQuantity: previousQuantity,
            remainingQuantity: item.quantity,
            date: new Date().toISOString(),
            type: "Added"

        });

        saveInventory();
        saveStockHistory();

        displayInventory();
        displayStockHistory();

        this.reset();
        this.style.display = "none";

        alert("Stock added successfully!");

    });

}


function prepareOrderStockDeduction(orderRow) {

    let orderItems;

    try {
        orderItems = JSON.parse(orderRow.dataset.items || "[]");
    } catch (error) {
        return {
            success: false,
            message: "Invalid order item information."
        };
    }

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
        return {
            success: false,
            message: "This order has no item information."
        };
    }

    let deductions = [];

    for (const orderedItem of orderItems) {

        const menuItem = menuItems.find(function (item) {
            return item.name.trim().toLowerCase() ===
                String(orderedItem.name).trim().toLowerCase();
        });

        if (!menuItem) {
            return {
                success: false,
                message: orderedItem.name + " is not found in the menu."
            };
        }

        const recipe = recipes[menuItem.id];

        if (!recipe || recipe.length === 0) {
            return {
                success: false,
                message: "Please add a recipe for " + menuItem.name + " first."
            };
        }

        const orderedQuantity = Number(orderedItem.quantity);

        if (!Number.isFinite(orderedQuantity) || orderedQuantity <= 0) {
            return {
                success: false,
                message: "Invalid quantity for " + menuItem.name + "."
            };
        }

        for (const ingredient of recipe) {

            const inventoryItem = inventoryItems.find(function (item) {
                return item.name.trim().toLowerCase() ===
                    ingredient.name.trim().toLowerCase();
            });

            if (!inventoryItem) {
                return {
                    success: false,
                    message: ingredient.name + " is missing from inventory."
                };
            }

            const requiredQuantity = convertRecipeQuantity(
                {
                    quantity: Number(ingredient.quantity) * orderedQuantity,
                    unit: ingredient.unit
                },
                inventoryItem
            );

            if (
                requiredQuantity === null ||
                !Number.isFinite(requiredQuantity) ||
                requiredQuantity <= 0
            ) {
                return {
                    success: false,
                    message: "Invalid quantity or unit for " + ingredient.name + "."
                };
            }

            const existingDeduction = deductions.find(function (item) {
                return item.inventoryId === inventoryItem.id;
            });

            if (existingDeduction) {
                existingDeduction.quantity += requiredQuantity;
            } else {
                deductions.push({
                    inventoryId: inventoryItem.id,
                    name: inventoryItem.name,
                    quantity: requiredQuantity
                });
            }
        }
    }

    for (const deduction of deductions) {

        const inventoryItem = inventoryItems.find(function (item) {
            return item.id === deduction.inventoryId;
        });

        if (deduction.quantity > Number(inventoryItem.quantity) + 0.0000001) {
            return {
                success: false,
                message: "Not enough " + deduction.name + " in stock."
            };
        }
    }

    return {
        success: true,
        deductions: deductions
    };
}

function deductOrderStock(orderRow, orderId) {

    // Prevent duplicate deductions
    if (processedOrders.includes(String(orderId))) {
        return {
            success: true,
            message: "Stock was already deducted for this order."
        };
    }

    // Validate all ingredients before changing stock
    const result = prepareOrderStockDeduction(orderRow);

    if (!result.success) {
        return result;
    }

    // Deduct the ingredients
    result.deductions.forEach(function (deduction) {

        const inventoryItem = inventoryItems.find(function (item) {
            return item.id === deduction.inventoryId;
        });

        const previousQuantity = Number(inventoryItem.quantity);

        inventoryItem.quantity = Number(
            (previousQuantity - deduction.quantity).toFixed(4)
        );

        // Record the stock usage
        stockHistory.push({
            orderId: String(orderId),
            ingredient: inventoryItem.name,
            quantityUsed: deduction.quantity,
            unit: inventoryItem.unit,
            previousQuantity: previousQuantity,
            remainingQuantity: inventoryItem.quantity,
            date: new Date().toISOString(),
            type: "Used"
        });

    });

    // Remember this order so it cannot deduct stock twice
    processedOrders.push(String(orderId));

    // Save everything
    saveInventory();
    saveStockHistory();
    saveProcessedOrders();
    displayInventory();
    displayStockHistory();

    return {
        success: true,
        message: "Inventory successfully updated!"
    };
}


// Save inventory

function saveInventory() {

    localStorage.setItem(
        "comfyteriaInventory",
        JSON.stringify(inventoryItems)
    );

}


// Show inventory form

function showInventoryForm() {

    inventoryForm.style.display = "flex";

}

// Show stock addition form

function showStockAdditionForm() {

    const stockAddForm = document.getElementById("stock-add-form");

    const stockItemSelect = document.getElementById("stock-item-select");

    stockItemSelect.innerHTML = `
        <option value="">Select Inventory Item</option>
    `;

    inventoryItems.forEach(item => {

        stockItemSelect.innerHTML += `
            <option value="${item.id}">
                ${item.name} (${item.quantity} ${item.unit})
            </option>
        `;

    });

    stockAddForm.style.display = "flex";

}


// Hide stock addition form

function hideStockAdditionForm() {

    document.getElementById("stock-add-form").style.display = "none";

}


// Display inventory items

function displayInventory() {

    const list = document.getElementById("inventory-list");

    list.innerHTML = "";
        // Get filter elements
    const searchInput = document.getElementById("inventory-search");
    const categoryFilter = document.getElementById("inventory-category-filter");
    const statusFilter = document.getElementById("inventory-status-filter");

    const searchText = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const selectedCategory = categoryFilter ? categoryFilter.value : "";
    const selectedStatus = statusFilter ? statusFilter.value : "";

    // Load available categories
    if (categoryFilter) {

        const categories = [...new Set(
            inventoryItems.map(item => item.category).filter(Boolean)
        )].sort();

        categoryFilter.innerHTML = `
            <option value="">All Categories</option>
        `;

        categories.forEach(category => {
            categoryFilter.innerHTML += `
                <option value="${category}">${category}</option>
            `;
        });

        categoryFilter.value = selectedCategory;
    }

    // Apply search and filters
    const filteredItems = inventoryItems.filter(function(item) {

        let status = "In Stock";

        if (Number(item.quantity) === 0) {
            status = "Out of Stock";
        } else if (Number(item.quantity) <= Number(item.minimum)) {
            status = "Low Stock";
        }

        const matchesSearch =
            item.name.toLowerCase().includes(searchText);

        const matchesCategory =
            !selectedCategory || item.category === selectedCategory;

        const matchesStatus =
            !selectedStatus || status === selectedStatus;

        return matchesSearch && matchesCategory && matchesStatus;

    });

    filteredItems.forEach(function (item) {

        let status = "In Stock";

        if (item.quantity === 0) {

            status = "Out of Stock";

        } else if (item.quantity <= item.minimum) {

            status = "Low Stock";

        }


        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>${item.quantity} ${item.unit}</td>
            <td>${item.minimum} ${item.unit}</td>
            <td>${status}</td>
            <td>
                <button onclick="editInventoryItem(${item.id})">
                    ✏️ Edit
                </button>

                <button onclick="deleteInventoryItem(${item.id})">
                    🗑️ Delete
                </button>
            </td>
        `;

        list.appendChild(row);

    });


    // Update inventory statistics

    document.getElementById("inventory-total").textContent =
        inventoryItems.length;

    document.getElementById("inventory-in-stock").textContent =
        inventoryItems.filter(
            item => item.quantity > item.minimum
        ).length;

    document.getElementById("inventory-low-stock").textContent =
        inventoryItems.filter(
            item =>
                item.quantity > 0 &&
                item.quantity <= item.minimum
        ).length;

    document.getElementById("inventory-out-stock").textContent =
        inventoryItems.filter(
            item => item.quantity === 0
        ).length;

            displayLowStockAlerts();

}
// INVENTORY SEARCH AND FILTER EVENTS

document.getElementById("inventory-search").addEventListener(
    "input",
    displayInventory
);

document.getElementById("inventory-category-filter").addEventListener(
    "change",
    displayInventory
);

document.getElementById("inventory-status-filter").addEventListener(
    "change",
    displayInventory
);
// DISPLAY LOW STOCK ALERTS
function displayLowStockAlerts() {

    const lowStockList = document.getElementById("low-stock-list");

    if (!lowStockList) return;

    lowStockList.innerHTML = "";

    const lowItems = inventoryItems.filter(function(item) {
        return Number(item.quantity) <= Number(item.minimum);
    });

    if (lowItems.length === 0) {

        lowStockList.innerHTML = `
            <tr>
                <td colspan="4">
                    All ingredients are sufficiently stocked.
                </td>
            </tr>
        `;

        return;
    }

    lowItems.forEach(function(item) {

        const row = document.createElement("tr");

        const values = [
            item.name,
            item.quantity + " " + item.unit,
            item.minimum + " " + item.unit,
            Number(item.quantity) === 0 ? "Out of Stock" : "Low Stock"
        ];

        values.forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        lowStockList.appendChild(row);

    });
}

// Add new inventory item
let editingInventoryId = null;

inventoryForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const item = {

        name: document.getElementById("inventory-name").value.trim(),

        category: document.getElementById("inventory-category").value.trim(),

        quantity: Number(
            document.getElementById("inventory-quantity").value
        ),

        unit: document.getElementById("inventory-unit").value,

        minimum: Number(
            document.getElementById("inventory-minimum").value
        )

    };

    if (
        !item.name ||
        !item.category ||
        !item.unit ||
        !Number.isFinite(item.quantity) ||
        item.quantity < 0 ||
        !Number.isFinite(item.minimum) ||
        item.minimum < 0
    ) {

        alert("Please enter valid inventory details.");
        return;

    }

    if (editingInventoryId !== null) {

        const existingItem = inventoryItems.find(
            existing => existing.id === editingInventoryId
        );

        if (!existingItem) {
            alert("Inventory item not found.");
            return;
        }

        const previousQuantity = Number(existingItem.quantity);
const previousUnit = existingItem.unit;

Object.assign(existingItem, item);

if (
    previousQuantity !== item.quantity ||
    previousUnit !== item.unit
) {

    stockHistory.push({

        orderId: "Manual",
        ingredient: item.name,
        quantityUsed: previousUnit === item.unit
            ? Math.abs(item.quantity - previousQuantity)
            : null,

        unit: item.unit,
        previousUnit: previousUnit,
        previousQuantity: previousQuantity,
        remainingQuantity: item.quantity,
        date: new Date().toISOString(),
        type: "Adjusted"

    });

    saveStockHistory();

}

        editingInventoryId = null;

        alert("Inventory updated successfully!");

    } else {

        item.id = Date.now();

        inventoryItems.push(item);

        alert("Inventory item added successfully!");

    }

    saveInventory();

    displayInventory();

    inventoryForm.reset();

    inventoryForm.style.display = "none";

});


// Edit inventory item
function editInventoryItem(id) {

    const item = inventoryItems.find(
        item => item.id === id
    );

    if (!item) return;

    editingInventoryId = id;

    inventoryForm.style.display = "block";

    inventoryForm.scrollIntoView({
    behavior: "smooth",
    block: "center"
});

    document.getElementById("inventory-name").value = item.name;

    document.getElementById("inventory-category").value = item.category;

    document.getElementById("inventory-quantity").value = item.quantity;

    document.getElementById("inventory-unit").value = item.unit;

    document.getElementById("inventory-minimum").value = item.minimum;

}


// Delete inventory item

function deleteInventoryItem(id) {

    if (!confirm("Are you sure you want to delete this item?")) {
        return;
    }

    inventoryItems = inventoryItems.filter(
        item => item.id !== id
    );

    saveInventory();

    displayInventory();

    alert("Inventory item deleted successfully!");

}


// Save and display inventory

saveInventory();
displayInventory();
displayStockHistory();


// ===================================
// RESERVATION CHECK IN / CHECK OUT
// ===================================

function checkInReservation(button) {

    const row = button.closest("tr");

    const statusSelect = row.querySelector("select");

    statusSelect.value = "Seated";

    statusSelect.dispatchEvent(
        new Event("change")
    );

    alert("Customer checked in successfully!");

}


function checkOutReservation(button) {

    const row = button.closest("tr");

    const statusSelect = row.querySelector("select");

    statusSelect.value = "Completed";

    statusSelect.dispatchEvent(
        new Event("change")
    );

    alert("Customer checked out successfully!");

}


// ===================================
// AUTOMATIC TABLE AVAILABILITY
// ===================================

function updateTableStatuses() {

    const selectedDate =
        document.getElementById("reservation-date").value;

    document.querySelectorAll(".cafe-table").forEach(
        function (table) {

            const tableNumber = Number(table.dataset.table);

            let status = "available";

            reservationList.querySelectorAll("tr").forEach(
                function (row) {

                    const cells = row.querySelectorAll("td");

                    if (cells.length < 7) return;

                    const date = cells[1].textContent.trim();

                    const bookedTable = Number(
                        cells[4].textContent
                    );

                    const select = row.querySelector("select");

                    if (!select) return;

                    if (
                        date === selectedDate &&
                        bookedTable === tableNumber
                    ) {

                        if (select.value === "Seated") {

                            status = "occupied";

                        } else if (
                            select.value === "Pending" ||
                            select.value === "Confirmed"
                        ) {

                            if (status !== "occupied") {
                                status = "reserved";
                            }

                        }

                    }

                }
            );

            table.className = "cafe-table " + status;

            table.disabled = status !== "available";

        }
    );

}


// ===================================
// TABLE CLICK
// ===================================

document.querySelectorAll(".cafe-table").forEach(
    function (table) {

        table.addEventListener("click", function () {

            if (this.disabled) return;

            const number = this.dataset.table;

            document.getElementById("table-number").value = number;

            document.getElementById("selected-table-label").textContent =
                "Selected: Table " + String(number).padStart(2, "0");

            closeTablePicker();

        });

    }
);


// ===================================
// DATE CHANGE
// ===================================

document.getElementById("reservation-date").addEventListener(
    "change",
    updateTableStatuses
);


// ===================================
// OPEN TABLE POPUP
// ===================================

function openTablePicker() {

    const picker = document.getElementById("table-picker");

    const dateInput =
        document.getElementById("reservation-date");

    if (!picker) {

        alert("Table picker HTML is missing!");

        return;

    }

    if (!dateInput.value) {

        alert("Please select a reservation date first!");

        return;

    }

    picker.style.display = "flex";

    updateTableStatuses();

}


// ===================================
// CLOSE TABLE POPUP
// ===================================

function closeTablePicker() {

    document.getElementById("table-picker").style.display =
        "none";

}


// ===================================
// INITIAL TABLE STATUS
// ===================================

updateTableStatuses();

// ===================================
// RECIPE UNIT CONVERSION
// ===================================

function convertRecipeQuantity(ingredient, inventoryItem) {

    // Standardize different names for the same unit
    function normalizeUnit(unit) {

        if (!unit) return null;

        const value = unit.toLowerCase().trim();

        const units = {

            // Weight
            "g": { type: "weight", factor: 1 },
            "gram": { type: "weight", factor: 1 },
            "grams": { type: "weight", factor: 1 },
            "grams (g)": { type: "weight", factor: 1 },
            "kg": { type: "weight", factor: 1000 },
            "kilogram": { type: "weight", factor: 1000 },
            "kilograms": { type: "weight", factor: 1000 },

            // Volume
            "ml": { type: "volume", factor: 1 },
            "millilitres": { type: "volume", factor: 1 },
            "litre": { type: "volume", factor: 1000 },
            "litres": { type: "volume", factor: 1000 },
            "liter": { type: "volume", factor: 1000 },
            "liters": { type: "volume", factor: 1000 },

            // Pieces
            "piece": { type: "count", factor: 1 },
            "pieces": { type: "count", factor: 1 },
            "pcs": { type: "count", factor: 1 },
            "pc": { type: "count", factor: 1 },

            // Packets
            "packet": { type: "packets", factor: 1 },
            "packets": { type: "packets", factor: 1 },
            "pack": { type: "packets", factor: 1 },

            // Other
            "box": { type: "boxes", factor: 1 },
            "boxes": { type: "boxes", factor: 1 }
        };

        return units[value] || null;
    }

    const recipeUnit = normalizeUnit(ingredient.unit);
    const stockUnit = normalizeUnit(inventoryItem.unit);

    if (!recipeUnit || !stockUnit) {
        return null;
    }

    // Units must belong to the same category
    if (recipeUnit.type !== stockUnit.type) {
        return null;
    }
 
    return (
        Number(ingredient.quantity) *
        recipeUnit.factor /
        stockUnit.factor
    );
}
// ===================================
// STAFF MANAGEMENT
// ===================================

// Load saved staff details
let staffMembers = JSON.parse(
    localStorage.getItem("comfyteriaStaff")
) || [];

const staffForm = document.getElementById("staff-form");


// Save staff details
function saveStaff() {

    localStorage.setItem(
        "comfyteriaStaff",
        JSON.stringify(staffMembers)
    );

}


// Show staff form
function showStaffForm() {

    staffForm.reset();

    document.getElementById("staff-form-title").textContent =
    "Add New Staff";

    document.getElementById("staff-edit-id").value = "";

    

    staffForm.style.display = "flex";

}


// Hide staff form
function hideStaffForm() {

    staffForm.reset();

    document.getElementById("staff-edit-id").value = "";

    staffForm.style.display = "none";

}


// Display staff members
function displayStaff() {

    const staffList = document.getElementById("staff-list");

    staffList.innerHTML = "";

    staffMembers.forEach(function(staff) {

        const row = document.createElement("tr");

      row.innerHTML = `
    <td>${staff.name}</td>
    <td>${staff.email}</td>
    <td>${staff.phone}</td>
    <td>₹${staff.salary || 0}</td>
    <td>${staff.role}</td>
    <td>${staff.status}</td>

    <td>
        <button onclick="editStaff(${staff.id})">
            ✏️ Edit
        </button>

        <button onclick="deleteStaff(${staff.id})">
            🗑️ Delete
        </button>
    </td>
`;

        staffList.appendChild(row);

    });


    // Update staff statistics
    document.getElementById("total-staff").textContent =
        staffMembers.length;

    document.getElementById("active-staff").textContent =
        staffMembers.filter(function(staff) {
            return staff.status === "Active";
        }).length;

}


// Add or update staff
staffForm.addEventListener("submit", function(event) {

    event.preventDefault();
     const id = document.getElementById("staff-edit-id").value;

    const staff = {

    name: document.getElementById("staff-name").value.trim(),

    email: document.getElementById("staff-email").value.trim(),

    phone: document.getElementById("staff-phone").value.trim(),

    salary: Number(document.getElementById("staff-salary").value),

    role: document.getElementById("staff-role").value,

    status: document.getElementById("staff-status").value

};


    if (
        !staff.name ||
        !staff.email ||
        !staff.phone ||
        !staff.role
    ) {
        if (!staff.salary || staff.salary <= 0) {
    alert("Please enter a valid monthly salary.");
    return;
}

        alert("Please fill in all staff details.");

        return;

    }


    if (id) {

        const existingStaff = staffMembers.find(function(item) {
            return item.id === Number(id);
        });

        if (!existingStaff) return;

        Object.assign(existingStaff, staff);

        alert("Staff details updated successfully!");

    } else {

        staff.id = Date.now();

        staffMembers.push(staff);

        alert("Staff member added successfully!");

    }


    saveStaff();

    displayStaff();

    hideStaffForm();

});


// Edit staff
function editStaff(id) {

    const staff = staffMembers.find(function(item) {
        return item.id === id;
    });

    if (!staff) return;

    document.getElementById("staff-edit-id").value = staff.id;

    document.getElementById("staff-name").value = staff.name;

    document.getElementById("staff-email").value = staff.email;

    document.getElementById("staff-phone").value = staff.phone;

    document.getElementById("staff-salary").value = staff.salary || "";

    document.getElementById("staff-role").value = staff.role;

    document.getElementById("staff-status").value = staff.status;

    document.getElementById("staff-form-title").textContent =
        "Edit Staff";

    staffForm.style.display = "flex";

}


// Delete staff
function deleteStaff(id) {

    if (!confirm("Are you sure you want to delete this staff member?")) {
        return;
    }

    staffMembers = staffMembers.filter(function(staff) {
        return staff.id !== id;
    });

    saveStaff();

    displayStaff();

    alert("Staff member deleted successfully!");

}


// Display staff on page load
displayStaff();
// ===================================
// CAFÉ SETTINGS MANAGEMENT
// ===================================

const settingsForm = document.getElementById("settings-form");

// Load saved settings
function loadCafeSettings() {

    const savedSettings = JSON.parse(
        localStorage.getItem("comfyteriaSettings")
    );

    if (!savedSettings) return;

    document.getElementById("settings-cafe-name").value =
        savedSettings.name || "Comfyteria";

    document.getElementById("settings-cafe-email").value =
        savedSettings.email || "";

    document.getElementById("settings-cafe-phone").value =
        savedSettings.phone || "";

    document.getElementById("settings-cafe-address").value =
        savedSettings.address || "";

    document.getElementById("settings-opening-time").value =
        savedSettings.openingTime || "09:00";

    document.getElementById("settings-closing-time").value =
        savedSettings.closingTime || "00:00";

    document.getElementById("settings-days-open").value =
        savedSettings.daysOpen || "Monday - Sunday";

    // Restore payment methods
    const paymentMethods = savedSettings.paymentMethods || [
        "UPI", "Cards", "Cash"
    ];

    document.getElementById("payment-upi").checked =
        paymentMethods.includes("UPI");

    document.getElementById("payment-card").checked =
        paymentMethods.includes("Cards");

    document.getElementById("payment-cash").checked =
        paymentMethods.includes("Cash");

    // Restore delivery settings
    document.getElementById("settings-delivery-enabled").checked =
        savedSettings.deliveryEnabled ?? true;

    document.getElementById("settings-delivery-charge").value =
        savedSettings.deliveryCharge ?? 30;

    document.getElementById("settings-minimum-order").value =
        savedSettings.minimumOrder ?? 100;

    document.getElementById("settings-delivery-time").value =
        savedSettings.deliveryTime ?? 30;

}


// Save settings
settingsForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const cafeSettings = {

        name: document.getElementById("settings-cafe-name").value.trim(),

        email: document.getElementById("settings-cafe-email").value.trim(),

        phone: document.getElementById("settings-cafe-phone").value.trim(),

        address: document.getElementById("settings-cafe-address").value.trim(),

        openingTime: document.getElementById("settings-opening-time").value,

        closingTime: document.getElementById("settings-closing-time").value,

        daysOpen: document.getElementById("settings-days-open").value.trim(),

        paymentMethods: [
            ...(document.getElementById("payment-upi").checked ? ["UPI"] : []),
            ...(document.getElementById("payment-card").checked ? ["Cards"] : []),
            ...(document.getElementById("payment-cash").checked ? ["Cash"] : [])
        ],

        deliveryEnabled: document.getElementById("settings-delivery-enabled").checked,

        deliveryCharge: Number(
            document.getElementById("settings-delivery-charge").value
        ),

        minimumOrder: Number(
            document.getElementById("settings-minimum-order").value
        ),

        deliveryTime: Number(
            document.getElementById("settings-delivery-time").value
        )

    };

    localStorage.setItem(
        "comfyteriaSettings",
        JSON.stringify(cafeSettings)
    );

    alert("Café settings saved successfully!");

});


// Load settings when dashboard opens
loadCafeSettings();