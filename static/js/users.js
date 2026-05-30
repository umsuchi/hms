// users.js
// Load, add, and delete Users (hotel staff).
// Depends on: config.js (API), auth.js (authHeaders), nav.js (emptyRow)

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
