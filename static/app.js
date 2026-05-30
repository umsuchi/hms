// app.js
// Frontend logic:
//   - Login / logout with JWT
//   - Tab switching
//   - Fetch data from the API and show in tables
//   - Create and delete records

const API = "http://localhost:8000/api";


// ========== AUTH HELPERS ==========
// We store the JWT token in localStorage so it survives page refresh.

function getToken() {
  return localStorage.getItem("token");
}

// Returns headers with the JWT token included.
// Every API call that needs auth should use this.
function authHeaders() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${getToken()}`,
  };
}


// ========== LOGIN / LOGOUT ==========

async function doLogin() {
  const email    = document.getElementById("l-email").value.trim();
  const password = document.getElementById("l-password").value;
  const errEl    = document.getElementById("login-error");
  const btn      = document.getElementById("login-btn");

  errEl.textContent = "";
  btn.disabled = true;
  btn.textContent = "Signing in…";

  const res = await fetch(`${API}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  btn.disabled = false;
  btn.textContent = "Sign In";

  if (!res.ok) {
    const err = await res.json();
    errEl.textContent = err.detail || "Login failed";
    return;
  }

  // Server returned { access_token, token_type, user }
  const data = await res.json();
  localStorage.setItem("token", data.access_token);
  localStorage.setItem("user",  JSON.stringify(data.user));

  showApp(data.user);
}

function doLogout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  document.getElementById("main-app").style.display = "none";
  document.getElementById("login-screen").style.display = "flex";
  document.getElementById("l-password").value = "";
}

// Show the main app after login
function showApp(user) {
  document.getElementById("login-screen").style.display = "none";
  document.getElementById("main-app").style.display = "block";
  document.getElementById("header-user").textContent =
    `${user.full_name}  (${user.role})`;
  loadUsers();  // load first tab
}

// On page load: if a token exists, skip login and go straight to the app
window.addEventListener("DOMContentLoaded", () => {
  const token = getToken();
  const user  = localStorage.getItem("user");
  if (token && user) {
    showApp(JSON.parse(user));
  }
});

// Allow pressing Enter in the password field to trigger login
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("l-password").addEventListener("keydown", e => {
    if (e.key === "Enter") doLogin();
  });
});


// ========== TAB SWITCHING ==========

function showSection(name) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll("nav button").forEach(b => b.classList.remove("active"));
  document.getElementById("section-" + name).classList.add("active");
  document.getElementById("tab-" + name).classList.add("active");
  loadSection(name);
}

function loadSection(name) {
  if (name === "users")      loadUsers();
  if (name === "guests")     loadGuests();
  if (name === "roomtypes")  loadRoomTypes();
  if (name === "rooms")      loadRooms();
  if (name === "bookings")   loadBookings();
  if (name === "payments")   loadPayments();
}


// ========== HELPER ==========

function emptyRow(cols) {
  return `<tr><td colspan="${cols}" class="empty-msg">No records found.</td></tr>`;
}


// ========== USERS ==========

async function loadUsers() {
  const res  = await fetch(`${API}/users`, { headers: authHeaders() });
  const data = await res.json();
  const tbody = document.getElementById("users-table");

  if (!data.length) { tbody.innerHTML = emptyRow(6); return; }

  tbody.innerHTML = data.map(u => `
    <tr>
      <td>${u.id}</td>
      <td>${u.full_name}</td>
      <td>${u.email}</td>
      <td><span class="badge badge-${u.role}">${u.role}</span></td>
      <td>${u.created_at ? u.created_at.slice(0,10) : "-"}</td>
      <td><button class="btn-delete" onclick="deleteUser(${u.id})">Delete</button></td>
    </tr>
  `).join("");
}

async function addUser() {
  const body = {
    full_name: document.getElementById("u-name").value,
    email:     document.getElementById("u-email").value,
    password:  document.getElementById("u-pass").value,
    role:      document.getElementById("u-role").value,
  };

  const res = await fetch(`${API}/users`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });

  if (res.ok) {
    document.getElementById("u-name").value = "";
    document.getElementById("u-email").value = "";
    document.getElementById("u-pass").value = "";
    loadUsers();
  } else {
    const err = await res.json();
    alert("Error: " + err.detail);
  }
}

async function deleteUser(id) {
  if (!confirm("Delete this user?")) return;
  await fetch(`${API}/users/${id}`, { method: "DELETE", headers: authHeaders() });
  loadUsers();
}


// ========== GUESTS ==========

async function loadGuests() {
  const res  = await fetch(`${API}/guests`, { headers: authHeaders() });
  const data = await res.json();
  const tbody = document.getElementById("guests-table");

  if (!data.length) { tbody.innerHTML = emptyRow(6); return; }

  tbody.innerHTML = data.map(g => `
    <tr>
      <td>${g.id}</td>
      <td>${g.full_name}</td>
      <td>${g.phone || "-"}</td>
      <td>${g.email || "-"}</td>
      <td>${g.nid_passport || "-"}</td>
      <td><button class="btn-delete" onclick="deleteGuest(${g.id})">Delete</button></td>
    </tr>
  `).join("");
}

async function addGuest() {
  const body = {
    full_name:    document.getElementById("g-name").value,
    phone:        document.getElementById("g-phone").value,
    email:        document.getElementById("g-email").value,
    address:      document.getElementById("g-addr").value,
    nid_passport: document.getElementById("g-nid").value,
  };

  const res = await fetch(`${API}/guests`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });

  if (res.ok) {
    loadGuests();
  } else {
    const err = await res.json();
    alert("Error: " + err.detail);
  }
}

async function deleteGuest(id) {
  if (!confirm("Delete this guest?")) return;
  await fetch(`${API}/guests/${id}`, { method: "DELETE", headers: authHeaders() });
  loadGuests();
}


// ========== ROOM TYPES ==========

async function loadRoomTypes() {
  const res  = await fetch(`${API}/room-types`, { headers: authHeaders() });
  const data = await res.json();
  const tbody = document.getElementById("roomtypes-table");

  if (!data.length) { tbody.innerHTML = emptyRow(5); return; }

  tbody.innerHTML = data.map(rt => `
    <tr>
      <td>${rt.id}</td>
      <td>${rt.name}</td>
      <td>${rt.price_per_night}</td>
      <td>${rt.max_capacity}</td>
      <td><button class="btn-delete" onclick="deleteRoomType(${rt.id})">Delete</button></td>
    </tr>
  `).join("");
}

async function addRoomType() {
  const body = {
    name:            document.getElementById("rt-name").value,
    price_per_night: parseFloat(document.getElementById("rt-price").value),
    max_capacity:    parseInt(document.getElementById("rt-cap").value),
  };

  const res = await fetch(`${API}/room-types`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });

  if (res.ok) {
    loadRoomTypes();
  } else {
    const err = await res.json();
    alert("Error: " + err.detail);
  }
}

async function deleteRoomType(id) {
  if (!confirm("Delete this room type?")) return;
  await fetch(`${API}/room-types/${id}`, { method: "DELETE", headers: authHeaders() });
  loadRoomTypes();
}


// ========== ROOMS ==========

async function loadRooms() {
  const res  = await fetch(`${API}/rooms`, { headers: authHeaders() });
  const data = await res.json();
  const tbody = document.getElementById("rooms-table");

  if (!data.length) { tbody.innerHTML = emptyRow(6); return; }

  tbody.innerHTML = data.map(r => `
    <tr>
      <td>${r.id}</td>
      <td>${r.room_number}</td>
      <td>${r.floor || "-"}</td>
      <td><span class="badge badge-${r.status}">${r.status}</span></td>
      <td>${r.room_type_id}</td>
      <td><button class="btn-delete" onclick="deleteRoom(${r.id})">Delete</button></td>
    </tr>
  `).join("");
}

async function addRoom() {
  const body = {
    room_number:  document.getElementById("r-number").value,
    floor:        parseInt(document.getElementById("r-floor").value) || null,
    status:       document.getElementById("r-status").value,
    room_type_id: parseInt(document.getElementById("r-typeid").value),
  };

  const res = await fetch(`${API}/rooms`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });

  if (res.ok) {
    loadRooms();
  } else {
    const err = await res.json();
    alert("Error: " + err.detail);
  }
}

async function deleteRoom(id) {
  if (!confirm("Delete this room?")) return;
  await fetch(`${API}/rooms/${id}`, { method: "DELETE", headers: authHeaders() });
  loadRooms();
}


// ========== BOOKINGS ==========

async function loadBookings() {
  const res  = await fetch(`${API}/bookings`, { headers: authHeaders() });
  const data = await res.json();
  const tbody = document.getElementById("bookings-table");

  if (!data.length) { tbody.innerHTML = emptyRow(8); return; }

  tbody.innerHTML = data.map(b => `
    <tr>
      <td>${b.id}</td>
      <td>${b.check_in_date}</td>
      <td>${b.check_out_date}</td>
      <td>${b.total_amount || "-"}</td>
      <td><span class="badge badge-${b.booking_status}">${b.booking_status}</span></td>
      <td>${b.guest_id}</td>
      <td>${b.room_id}</td>
      <td><button class="btn-delete" onclick="deleteBooking(${b.id})">Delete</button></td>
    </tr>
  `).join("");
}

async function addBooking() {
  const body = {
    check_in_date:  document.getElementById("b-checkin").value,
    check_out_date: document.getElementById("b-checkout").value,
    total_amount:   parseFloat(document.getElementById("b-amount").value) || null,
    booking_status: document.getElementById("b-status").value,
    guest_id:       parseInt(document.getElementById("b-guestid").value),
    room_id:        parseInt(document.getElementById("b-roomid").value),
    user_id:        parseInt(document.getElementById("b-userid").value),
  };

  const res = await fetch(`${API}/bookings`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });

  if (res.ok) {
    loadBookings();
  } else {
    const err = await res.json();
    alert("Error: " + err.detail);
  }
}

async function deleteBooking(id) {
  if (!confirm("Delete this booking?")) return;
  await fetch(`${API}/bookings/${id}`, { method: "DELETE", headers: authHeaders() });
  loadBookings();
}


// ========== PAYMENTS ==========

async function loadPayments() {
  const res  = await fetch(`${API}/payments`, { headers: authHeaders() });
  const data = await res.json();
  const tbody = document.getElementById("payments-table");

  if (!data.length) { tbody.innerHTML = emptyRow(7); return; }

  tbody.innerHTML = data.map(p => `
    <tr>
      <td>${p.id}</td>
      <td>${p.amount}</td>
      <td>${p.payment_method || "-"}</td>
      <td>${p.payment_date || "-"}</td>
      <td><span class="badge badge-${p.payment_status}">${p.payment_status}</span></td>
      <td>${p.booking_id}</td>
      <td><button class="btn-delete" onclick="deletePayment(${p.id})">Delete</button></td>
    </tr>
  `).join("");
}

async function addPayment() {
  const body = {
    amount:         parseFloat(document.getElementById("p-amount").value),
    payment_method: document.getElementById("p-method").value,
    payment_date:   document.getElementById("p-date").value || null,
    payment_status: document.getElementById("p-status").value,
    booking_id:     parseInt(document.getElementById("p-bookingid").value),
  };

  const res = await fetch(`${API}/payments`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });

  if (res.ok) {
    loadPayments();
  } else {
    const err = await res.json();
    alert("Error: " + err.detail);
  }
}

async function deletePayment(id) {
  if (!confirm("Delete this payment?")) return;
  await fetch(`${API}/payments/${id}`, { method: "DELETE", headers: authHeaders() });
  loadPayments();
}
