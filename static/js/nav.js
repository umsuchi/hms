// nav.js
// Tab switching and shared table helper.
// Depends on: config.js, auth.js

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
