// bookings.js
// Load, add, and delete Bookings.
// Depends on: config.js (API), auth.js (authHeaders), nav.js (emptyRow)

// ========== BOOKINGS ==========

async function populateBookingDropdowns() {
  const [guestsRes, roomsRes, usersRes] = await Promise.all([
    fetch(`${API}/guests`, { headers: authHeaders() }),
    fetch(`${API}/rooms`,  { headers: authHeaders() }),
    fetch(`${API}/users`,  { headers: authHeaders() }),
  ]);
  const [guests, rooms, users] = await Promise.all([
    guestsRes.json(), roomsRes.json(), usersRes.json(),
  ]);

  const fill = (id, items, labelFn) => {
    const sel = document.getElementById(id);
    const cur = sel.value;
    sel.innerHTML = `<option value="">-- ${sel.options[0].text.replace("--","").trim()} --</option>`;
    items.forEach(item => {
      const opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = labelFn(item);
      sel.appendChild(opt);
    });
    if (cur) sel.value = cur;
  };

  fill("b-guestid", guests, g => `${g.full_name} (${g.phone || g.email || "#"+g.id})`);
  fill("b-roomid",  rooms,  r => `Room ${r.room_number} — Floor ${r.floor || "?"}  [${r.status}]`);
  fill("b-userid",  users,  u => `${u.full_name} (${u.role})`);

  return { guests, rooms, users };
}

async function loadBookings() {
  const { guests, rooms } = await populateBookingDropdowns();

  const res  = await fetch(`${API}/bookings`, { headers: authHeaders() });
  const data = await res.json();
  const tbody = document.getElementById("bookings-table");

  if (!data.length) { tbody.innerHTML = emptyRow(8); return; }

  const guestMap = Object.fromEntries(guests.map(g => [g.id, g.full_name]));
  const roomMap  = Object.fromEntries(rooms.map(r  => [r.id, `Room ${r.room_number}`]));

  tbody.innerHTML = data.map(b => `
    <tr>
      <td>${b.id}</td>
      <td>${b.check_in_date}</td>
      <td>${b.check_out_date}</td>
      <td>${b.total_amount || "-"}</td>
      <td><span class="badge badge-${b.booking_status}">${b.booking_status}</span></td>
      <td>${guestMap[b.guest_id] ?? b.guest_id}</td>
      <td>${roomMap[b.room_id]   ?? b.room_id}</td>
      <td><button class="btn-delete" onclick="deleteBooking(${b.id})">Delete</button></td>
    </tr>
  `).join("");
}

async function addBooking() {
  const guestId = parseInt(document.getElementById("b-guestid").value);
  const roomId  = parseInt(document.getElementById("b-roomid").value);
  const userId  = parseInt(document.getElementById("b-userid").value);

  if (!guestId) { alert("Please select a Guest.");        return; }
  if (!roomId)  { alert("Please select a Room.");         return; }
  if (!userId)  { alert("Please select a Staff member."); return; }

  const body = {
    check_in_date:  document.getElementById("b-checkin").value,
    check_out_date: document.getElementById("b-checkout").value,
    total_amount:   parseFloat(document.getElementById("b-amount").value) || null,
    booking_status: document.getElementById("b-status").value,
    guest_id: guestId,
    room_id:  roomId,
    user_id:  userId,
  };

  const res = await fetch(`${API}/bookings`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });

  if (res.ok) {
    document.getElementById("b-checkin").value  = "";
    document.getElementById("b-checkout").value = "";
    document.getElementById("b-amount").value   = "";
    document.getElementById("b-guestid").value  = "";
    document.getElementById("b-roomid").value   = "";
    document.getElementById("b-userid").value   = "";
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
