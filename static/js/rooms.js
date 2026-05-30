// rooms.js
// Load, add, and delete Rooms.
// Depends on: config.js (API), auth.js (authHeaders), nav.js (emptyRow)

// ========== ROOMS ==========

async function populateRoomTypeDropdown() {
  const res  = await fetch(`${API}/room-types`, { headers: authHeaders() });
  const data = await res.json();
  const select = document.getElementById("r-typeid");
  const current = select.value;

  select.innerHTML = '<option value="">-- Select Room Type --</option>';
  data.forEach(rt => {
    const opt = document.createElement("option");
    opt.value = rt.id;
    opt.textContent = `${rt.name} (৳${rt.price_per_night}/night)`;
    select.appendChild(opt);
  });

  if (current) select.value = current;
}

async function loadRooms() {
  await populateRoomTypeDropdown();

  const [roomsRes, typesRes] = await Promise.all([
    fetch(`${API}/rooms`,      { headers: authHeaders() }),
    fetch(`${API}/room-types`, { headers: authHeaders() }),
  ]);
  const data  = await roomsRes.json();
  const types = await typesRes.json();

  const typeMap = Object.fromEntries(types.map(rt => [rt.id, rt.name]));

  const tbody = document.getElementById("rooms-table");
  if (!data.length) { tbody.innerHTML = emptyRow(6); return; }

  tbody.innerHTML = data.map(r => `
    <tr>
      <td>${r.id}</td>
      <td>${r.room_number}</td>
      <td>${r.floor || "-"}</td>
      <td><span class="badge badge-${r.status}">${r.status}</span></td>
      <td>${typeMap[r.room_type_id] ?? r.room_type_id}</td>
      <td><button class="btn-delete" onclick="deleteRoom(${r.id})">Delete</button></td>
    </tr>
  `).join("");
}

async function addRoom() {
  const typeId = parseInt(document.getElementById("r-typeid").value);
  if (!typeId) { alert("Please select a Room Type."); return; }

  const body = {
    room_number:  document.getElementById("r-number").value,
    floor:        parseInt(document.getElementById("r-floor").value) || null,
    status:       document.getElementById("r-status").value,
    room_type_id: typeId,
  };

  const res = await fetch(`${API}/rooms`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });

  if (res.ok) {
    document.getElementById("r-number").value = "";
    document.getElementById("r-floor").value  = "";
    document.getElementById("r-typeid").value = "";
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
