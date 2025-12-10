/* --------------------------
      ADMIN LOGIN
---------------------------*/
function login() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;

    if (user === "admin" && pass === "admin") {
        window.location.href = "dashboard.html";
    } else if (user === "user" && pass === "user") {
        window.location.href = "user.html";
    } else {
        alert("Invalid Login!");
    }
}

/* --------------------------
      DASHBOARD SECTIONS
---------------------------*/
function showSection(id) {
    document.querySelectorAll(".section")
    .forEach(sec => sec.classList.remove("active"));
    document.getElementById(id).classList.add("active");

    if (id === 'itemList') loadItems();
    if (id === 'orders') loadOrders();
}

/* --------------------------
      ADMIN - ITEM HANDLING
---------------------------*/
function addItem() {
    let items = JSON.parse(localStorage.getItem("items")) || [];
    let name = document.getElementById("addName").value;
    let price = document.getElementById("addPrice").value;

    if (!name || !price) return alert("Enter all details!");

    items.push({ id: items.length + 1, name, price });
    localStorage.setItem("items", JSON.stringify(items));
    alert("Item added!");
}

function loadItems() {
    let items = JSON.parse(localStorage.getItem("items")) || [];
    let table = document.getElementById("itemTable");
    table.innerHTML = "<tr><th>ID</th><th>Name</th><th>Price</th></tr>";

    items.forEach(i => {
        table.innerHTML += `<tr>
            <td>${i.id}</td>
            <td>${i.name}</td>
            <td>${i.price}</td>
        </tr>`;
    });
}

function editItem() {
    let items = JSON.parse(localStorage.getItem("items")) || [];
    let id = document.getElementById("editId").value;
    let newName = document.getElementById("editName").value;
    let newPrice = document.getElementById("editPrice").value;

    let item = items.find(i => i.id == id);
    if (!item) return alert("Item not found!");

    item.name = newName;
    item.price = newPrice;

    localStorage.setItem("items", JSON.stringify(items));
    alert("Item updated!");
}

function deleteItem() {
    let items = JSON.parse(localStorage.getItem("items")) || [];
    let id = document.getElementById("deleteId").value;

    items = items.filter(i => i.id != id);
    localStorage.setItem("items", JSON.stringify(items));

    alert("Item deleted!");
}

/* --------------------------
       USER SIDE: MENU
---------------------------*/
function loadMenu() {
    let items = JSON.parse(localStorage.getItem("items")) || [];
    let container = document.getElementById("menuContainer");

    if (!container) return;

    container.innerHTML = "";

    items.forEach(i => {
        container.innerHTML += `
            <div class="card">
                <h3>${i.name}</h3>
                <p>Price: ₹${i.price}</p>
                <input type="number" id="qty${i.id}" placeholder="Qty" min="1" value="1">
                <button onclick="addToCart(${i.id}, '${i.name}', ${i.price})">Add</button>
            </div>
        `;
    });
}

/* --------------------------
       USER SIDE: CART
---------------------------*/
function addToCart(id, name, price) {
    let qty = document.getElementById("qty" + id).value;
    if (qty <= 0) return alert("Invalid quantity!");

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    cart.push({ id, name, price, qty });

    localStorage.setItem("cart", JSON.stringify(cart));

    alert("Added to cart!");
    loadCart();
}

function loadCart() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let container = document.getElementById("cartContainer");

    if (!container) return;

    container.innerHTML = "";

    cart.forEach((c, index) => {
        container.innerHTML += `
            <p>${c.name} (₹${c.price}) × ${c.qty}
            <button onclick="removeCart(${index})">Remove</button></p>
        `;
    });
}

function removeCart(index) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    loadCart();
}

/* --------------------------
       USER PLACES ORDER
---------------------------*/
function placeOrder() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (cart.length === 0) return alert("Cart empty!");

    let orders = JSON.parse(localStorage.getItem("orders")) || [];

    let orderId = orders.length + 1;
    let token = "ORDER" + Math.random().toString(36).substring(2, 10);

    orders.push({
        id: orderId,
        items: cart,
        token: token,
        date: new Date().toLocaleString()
    });

    localStorage.setItem("orders", JSON.stringify(orders));
    localStorage.removeItem("cart");

    window.location.href = "order_view.html?token=" + token;
}

/* --------------------------
    USER + ADMIN ORDER VIEW
---------------------------*/
function loadOrderDetails() {
    let params = new URLSearchParams(window.location.search);
    let token = params.get("token");

    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    let order = orders.find(o => o.token === token);

    let container = document.getElementById("orderDetails");

    if (!order) {
        container.innerHTML = "<h2>Order not found</h2>";
        return;
    }

    container.innerHTML = `
        <h2>Order ID: ${order.id}</h2>
        <p>Date: ${order.date}</p>
        <h3>Items:</h3>
    `;

    order.items.forEach(i => {
        container.innerHTML += `<p>${i.name} × ${i.qty} = ₹${i.price * i.qty}</p>`;
    });

    container.innerHTML += `<hr><h3>Share this link with Admin:</h3>
    <p>order_view.html?token=${token}</p>`;
}

/* --------------------------
      ADMIN: VIEW ORDERS
---------------------------*/
function loadOrders() {
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    let area = document.querySelector("#orders");

    let listHTML = "<h2>Orders</h2>";

    orders.forEach(o => {
        listHTML += `
            <p>
                Order ID: ${o.id} <br>
                Date: ${o.date} <br>
                <a href="order_view.html?token=${o.token}" target="_blank">View Order</a>
            </p><hr>
        `;
    });

    area.innerHTML = listHTML;
}

/* Auto load content if page requires it */
window.onload = () => {
    loadMenu();
    loadCart();
    loadOrderDetails();
};