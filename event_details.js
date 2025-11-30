/* =======================================================================
   event_details.js  (Fresh Clean Version)
   Loads event details from localStorage and renders on event_details.html
   ======================================================================= */

document.addEventListener("DOMContentLoaded", () => {
  // ----------------------------
  // 1. Read event from storage
  // ----------------------------
  const eventData = loadEventData();

  if (!eventData) {
    alert("Event details not found. Redirecting...");
    window.location.href = "events.html";
    return;
  }

  // ----------------------------
  // 2. Render event content
  // ----------------------------
  renderHero(eventData);
  renderDetails(eventData);

  // ----------------------------
  // 3. Attach action listeners
  // ----------------------------
  setupJoinButton(eventData);
  setupShareButton(eventData);
});

/* ============================================================
   Load event from localStorage
============================================================ */
function loadEventData() {
  try {
    const raw = localStorage.getItem("viewEvent");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error parsing event data:", e);
    return null;
  }
}

/* ============================================================
   Populate Hero Banner
============================================================ */
function renderHero(ev) {
  const cover = document.getElementById("eventCover");
  const title = document.getElementById("eventTitle");
  const location = document.getElementById("eventLocation");

  cover.src = ev.cover || "images/default-event.jpg";
  title.textContent = ev.title || "Untitled Event";
  location.textContent = ev.location || "Location not provided";
}

/* ============================================================
   Populate Main Event Details
============================================================ */
function renderDetails(ev) {
  document.getElementById("eventLocation2").textContent =
    ev.location || "Unknown";
  document.getElementById("eventDescription").textContent =
    ev.description || "No description available.";
  document.getElementById("eventDate").textContent =
    ev.date || "Date not specified";
}

/* ============================================================
   Handle Join Event Button
============================================================ */
function setupJoinButton(ev) {
  const joinBtn = document.getElementById("joinBtn");

  joinBtn.addEventListener("click", () => {
    // Track joined events
    let joined = JSON.parse(localStorage.getItem("joinedEvents") || "[]");

    // Avoid duplicate joins
    if (!joined.some((e) => e.title === ev.title)) {
      joined.push(ev);
      localStorage.setItem("joinedEvents", JSON.stringify(joined));
    }

    alert(`You have joined: ${ev.title}`);
  });
}

/* ============================================================
   Optional: Share Event Button (if added later)
============================================================ */
function setupShareButton(ev) {
  const shareBtn = document.getElementById("shareBtn");
  if (!shareBtn) return;

  shareBtn.addEventListener("click", () => {
    const shareText =
      `Event: ${ev.title}\n` +
      `Location: ${ev.location}\n` +
      `Date: ${ev.date}\n\n` +
      `Join me on SportsConnect!`;

    navigator.clipboard
      .writeText(shareText)
      .then(() => alert("Event details copied to clipboard!"))
      .catch(() => alert("Failed to copy event info."));
  });
}
function renderDetails(ev) {
  document.getElementById("eventLocation2").textContent = ev.location;
  document.getElementById("eventDescription").textContent = ev.description;
  document.getElementById("eventDate").textContent = ev.date;

  document.getElementById("eventCategory").textContent = ev.category || "—";
  document.getElementById("eventSkill").textContent = ev.skill || "—";
  document.getElementById("eventFee").textContent = ev.fee || "—";
  document.getElementById("eventContact").textContent = ev.contact || "—";

  fillList("eventRules", ev.rules);
  fillList("eventHighlights", ev.highlights);
  fillList("eventBring", ev.bring);
}

function fillList(id, arr) {
  const ul = document.getElementById(id);
  ul.innerHTML = "";
  if (!arr || !Array.isArray(arr)) return;
  arr.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    ul.appendChild(li);
  });
}
