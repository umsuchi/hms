// room-types.js
// Load, add, and delete Room Types.
// Depends on: config.js (API), auth.js (authHeaders), nav.js (emptyRow)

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
