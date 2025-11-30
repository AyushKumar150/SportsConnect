/* ============================================================
   MY GROUPS PAGE — FULL FUNCTIONALITY SCRIPT
   Renders groups, join/leave, user header
============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  initMyGroupsPage();
});

/* ----------------------------------------------------------
   1. Sample groups (edited for your green sports theme)
----------------------------------------------------------- */
const SAMPLE_GROUPS = [
  {
    id: "grp101",
    name: "Delhi Football Legends",
    sport: "Football",
    location: "New Delhi",
    cover: "Gemini_Generated_Image_cqtusxcqtusxcqtu.png",
    members: 24,
    description: "Weekly football matches and weekend training.",
  },
  {
    id: "grp102",
    name: "Rohini Cricket Warriors",
    sport: "Cricket",
    location: "Rohini Sector 9",
    cover: "Gemini_Generated_Image_rmz1igrmz1igrmz1.png",
    members: 31,
    description: "Casual cricket league every Sunday.",
  },
  {
    id: "grp103",
    name: "Metro Badminton Club",
    sport: "Badminton",
    location: "Noida Sector 62",
    cover: "Gemini_Generated_Image_lohpntlohpntlohp.png",
    members: 18,
    description: "Indoor doubles league & training.",
  },
  {
    id: "grp104",
    name: "Gurugram Fitness & Turf",
    sport: "Fitness",
    location: "DLF Phase 3",
    cover: "Gemini_Generated_Image_uidjhiuidjhiuidj.png",
    members: 40,
    description: "Fitness bootcamps and turf sessions.",
  },
];

/* ----------------------------------------------------------
   2. Initialize Page
----------------------------------------------------------- */
function initMyGroupsPage() {
  const container = document.getElementById("group-content");

  const joinedGroups = JSON.parse(
    localStorage.getItem("joined_groups") || "[]"
  );

  container.innerHTML = `
    ${renderUserHeader(joinedGroups)}

    <div class="group-search-bar">
        <input type="text" id="groupSearchInput" placeholder="Search groups by name, sport or location...">
    </div>

    <div class="group-grid">
      ${SAMPLE_GROUPS.map((g) => renderGroupCard(g, joinedGroups)).join("")}
    </div>
  `;

  setupButtons();
  setupGroupSearch(SAMPLE_GROUPS);
}

/* ----------------------------------------------------------
   3. Render user header
----------------------------------------------------------- */
function renderUserHeader(joined) {
  const userName = localStorage.getItem("loggedUser") || "Player";

  return `
    <div class="user-header">
      <h3>Welcome, ${userName} 👋</h3>
      <p>You have joined <strong>${joined.length}</strong> groups</p>
      <button class="logout-btn" onclick="logoutUser()">Logout</button>
    </div>
  `;
}

/* ----------------------------------------------------------
   4. Render each group card
----------------------------------------------------------- */
function renderGroupCard(g, joined) {
  const isJoined = joined.includes(g.id);

  return `
    <div class="group-card">
      <img src="${g.cover}" alt="">
      <div class="gmeta">
        <h4>${g.name}</h4>
        <div>
          <span class="chip">${g.sport}</span>
          <span class="chip">${g.location}</span>
        </div>
        <p>${g.description}</p>

        <div class="actions">
          ${
            isJoined
              ? `<button class="btn-leave" data-id="${g.id}">Leave</button>`
              : `<button class="btn-join" data-id="${g.id}">Join</button>`
          }
          <button class="btn-secondary" onclick="viewGroupDetails('${
            g.id
          }')">View</button>
        </div>
      </div>
    </div>
  `;
}

/* ----------------------------------------------------------
   5. Join / Leave group buttons
----------------------------------------------------------- */
function setupButtons() {
  document.querySelectorAll(".btn-join").forEach((btn) => {
    btn.onclick = () => joinGroup(btn.dataset.id);
  });

  document.querySelectorAll(".btn-leave").forEach((btn) => {
    btn.onclick = () => leaveGroup(btn.dataset.id);
  });
}

function joinGroup(id) {
  let joined = JSON.parse(localStorage.getItem("joined_groups") || "[]");
  if (!joined.includes(id)) joined.push(id);

  localStorage.setItem("joined_groups", JSON.stringify(joined));
  initMyGroupsPage();
}

function leaveGroup(id) {
  let joined = JSON.parse(localStorage.getItem("joined_groups") || "[]");
  joined = joined.filter((x) => x !== id);

  localStorage.setItem("joined_groups", JSON.stringify(joined));
  initMyGroupsPage();
}

/* ----------------------------------------------------------
   6. “View” button functionality (optional)
----------------------------------------------------------- */
function viewGroupDetails(id) {
  const group = SAMPLE_GROUPS.find((g) => g.id === id);
  localStorage.setItem("viewGroup", JSON.stringify(group));
  window.location.href = "group-details.html";
}
/* ----------------------------------------------------------
   7. Logout button
----------------------------------------------------------- */
function logoutUser() {
  localStorage.removeItem("loggedUser");
  window.location.href = "login.html";
}
/* ----------------------------------------------------------
   SEARCH GROUPS
----------------------------------------------------------- */
function setupGroupSearch(allGroups) {
  const searchInput = document.getElementById("groupSearchInput");

  searchInput.oninput = () => {
    const q = searchInput.value.trim().toLowerCase();

    const joinedGroups = JSON.parse(
      localStorage.getItem("joined_groups") || "[]"
    );

    const filtered = allGroups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.sport.toLowerCase().includes(q) ||
        g.location.toLowerCase().includes(q) ||
        (g.description && g.description.toLowerCase().includes(q))
    );

    document.querySelector(".group-grid").innerHTML = filtered
      .map((g) => renderGroupCard(g, joinedGroups))
      .join("");

    setupButtons();
  };
}
