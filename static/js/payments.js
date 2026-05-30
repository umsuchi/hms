// payments.js
// Load, add, and delete Payments.
// Depends on: config.js (API), auth.js (authHeaders), nav.js (emptyRow)

// ========== PAYMENTS ==========

async function populatePaymentDropdowns() {
  const [bookingsRes, guestsRes] = await Promise.all([
    fetch(`${API}/bookings`, { headers: authHeaders() }),
    fetch(`${API}/guests`,   { headers: authHeaders() }),
  ]);
  const [bookings, guests] = await Promise.all([
    bookingsRes.json(), guestsRes.json(),
  ]);

  const guestMap = Object.fromEntries(guests.map(g => [g.id, g.full_name]));

  const sel = document.getElementById("p-bookingid");
  const cur = sel.value;
  sel.innerHTML = '<option value="">-- Select Booking --</option>';
  bookings.forEach(b => {
    const opt = document.createElement("option");
    opt.value = b.id;
    opt.textContent = `#${b.id} · ${guestMap[b.guest_id] ?? "Guest "+b.guest_id} · ${b.check_in_date} → ${b.check_out_date}`;
    sel.appendChild(opt);
  });
  if (cur) sel.value = cur;

  return { bookings, guestMap };
}

async function loadPayments() {
  const { bookings, guestMap } = await populatePaymentDropdowns();

  const res  = await fetch(`${API}/payments`, { headers: authHeaders() });
  const data = await res.json();
  const tbody = document.getElementById("payments-table");

  if (!data.length) { tbody.innerHTML = emptyRow(7); return; }

  const bookingMap = Object.fromEntries(
    bookings.map(b => [b.id, `#${b.id} · ${guestMap[b.guest_id] ?? "Guest "+b.guest_id}`])
  );

  tbody.innerHTML = data.map(p => `
    <tr>
      <td>${p.id}</td>
      <td>${p.amount}</td>
      <td>${p.payment_method || "-"}</td>
      <td>${p.payment_date || "-"}</td>
      <td><span class="badge badge-${p.payment_status}">${p.payment_status}</span></td>
      <td>${bookingMap[p.booking_id] ?? p.booking_id}</td>
      <td><button class="btn-delete" onclick="deletePayment(${p.id})">Delete</button></td>
    </tr>
  `).join("");
}

async function addPayment() {
  const bookingId = parseInt(document.getElementById("p-bookingid").value);
  if (!bookingId) { alert("Please select a Booking."); return; }

  const body = {
    amount:         parseFloat(document.getElementById("p-amount").value),
    payment_method: document.getElementById("p-method").value,
    payment_date:   document.getElementById("p-date").value || null,
    payment_status: document.getElementById("p-status").value,
    booking_id:     bookingId,
  };

  const res = await fetch(`${API}/payments`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
  });

  if (res.ok) {
    document.getElementById("p-amount").value    = "";
    document.getElementById("p-date").value      = "";
    document.getElementById("p-bookingid").value = "";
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
