// guests.js
// Load, add, and delete Guests.
// Depends on: config.js (API), auth.js (authHeaders), nav.js (emptyRow)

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
