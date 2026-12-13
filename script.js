const STORAGE_KEY = "onlineComplaintSystemData";
const form = document.getElementById("complaintForm");
const table = document.getElementById("complaintTable");

function getComplaints() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveComplaints(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
function nextId(items) {
  const highest = items.reduce((max, item) => Math.max(max, Number(item.id.replace("OC", "")) || 1000), 1000);
  return "OC" + (highest + 1);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function render() {
  const items = getComplaints();
  document.getElementById("totalCount").textContent = items.length;
  document.getElementById("pendingCount").textContent = items.filter(x => x.status !== "Resolved").length;
  document.getElementById("resolvedCount").textContent = items.filter(x => x.status === "Resolved").length;
  const query = document.getElementById("searchInput").value.toLowerCase();
  const filter = document.getElementById("statusFilter").value;
  const filtered = items.filter(x => {
    const matches = [x.id,x.name,x.category,x.subject].some(v => v.toLowerCase().includes(query));
    return matches && (filter === "All" || x.status === filter);
  });
  if (!filtered.length) {
    table.innerHTML = '<tr class="empty-row"><td colspan="7">No matching complaints found.</td></tr>';
    return;
  }
  table.innerHTML = filtered.map(x => {
    const cls = x.status === "Resolved" ? "resolved" : x.status === "In Progress" ? "in-progress" : "";
    return `<tr>
      <td><b>${escapeHTML(x.id)}</b></td><td>${escapeHTML(x.name)}</td>
      <td>${escapeHTML(x.category)}</td><td>${escapeHTML(x.subject)}</td>
      <td>${escapeHTML(x.date)}</td><td><span class="status ${cls}">${escapeHTML(x.status)}</span></td>
      <td><select class="table-select" data-id="${escapeHTML(x.id)}" aria-label="Update status for ${escapeHTML(x.id)}">
        ${["Submitted","In Progress","Resolved"].map(s => `<option ${x.status===s?"selected":""}>${s}</option>`).join("")}
      </select></td></tr>`;
  }).join("");
}
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const items = getComplaints();
  const complaint = {
    id: nextId(items),
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    category: document.getElementById("category").value,
    subject: document.getElementById("subject").value.trim(),
    description: document.getElementById("description").value.trim(),
    date: new Date().toLocaleDateString(),
    status: "Submitted"
  };
  items.unshift(complaint);
  saveComplaints(items);
  const message = document.getElementById("successMessage");
  message.hidden = false;
  message.innerHTML = `Complaint submitted successfully! Your complaint ID is <strong>${escapeHTML(complaint.id)}</strong>. Please save this ID to track your complaint.`;
  form.reset();
  render();
});
document.getElementById("trackForm").addEventListener("submit", event => {
  event.preventDefault();
  const id = document.getElementById("trackId").value.trim().toUpperCase();
  const item = getComplaints().find(x => x.id.toUpperCase() === id);
  const result = document.getElementById("trackResult");
  result.innerHTML = item
    ? `<div class="result-card"><strong>${escapeHTML(item.id)}</strong><br>${escapeHTML(item.subject)}<br>Category: ${escapeHTML(item.category)}<br>Status: <b>${escapeHTML(item.status)}</b><br>Submitted: ${escapeHTML(item.date)}</div>`
    : '<span style="color:#b34b4b">Complaint ID not found. Please check the ID and try again.</span>';
});
table.addEventListener("change", event => {
  if (!event.target.matches("select[data-id]")) return;
  const items = getComplaints();
  const item = items.find(x => x.id === event.target.dataset.id);
  if (item) { item.status = event.target.value; saveComplaints(items); render(); }
});
document.getElementById("searchInput").addEventListener("input", render);
document.getElementById("statusFilter").addEventListener("change", render);
render();
