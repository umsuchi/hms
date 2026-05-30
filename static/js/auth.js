// auth.js
// Auth helpers, login / logout, and app initialisation.
// Depends on: config.js (API)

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
