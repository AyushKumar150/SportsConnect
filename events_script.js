/* events_script.js — Advanced Events system (isolated) */
/* ---------- Sample events (use localStorage sc_events to persist) ---------- */
function escapeHtml(str) {
  if (!str) return "";
  return str.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c])
  );
}
const SAMPLE_EVENTS = [
  {
    id: "e1",
    title: "Sunday Cricket League",
    image: "Screenshot 2025-11-22 234532.jpg",
    groundId: "g5",
    date: "2025-11-16",
    time: "16:00",
    location: "",
  },
  {
    id: "e2",
    title: "Morning Yoga in the Park",
    image: "Screenshot 2025-11-22 233347.jpg",
    groundId: "g4",
    date: "2025-11-18",
    time: "07:00",
    location: "",
  },
  {
    id: "e3",
    title: "Intercity Badminton Meet",
    image: "Screenshot 2025-11-22 234256.jpg",
    groundId: "g7",
    date: "2025-11-28",
    time: "19:00",
    location: "",
  },
];

/* ---------- Utilities ---------- */
function $e(id) {
  return document.getElementById(id);
}
function fmtDate(d) {
  if (!d) return "";
  const dt = new Date(d);
  return dt.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function sortUpcoming(arr) {
  return arr.slice().sort((a, b) => {
    const ta = new Date(a.date + "T" + a.time).getTime();
    const tb = new Date(b.date + "T" + b.time).getTime();
    return ta - tb;
  });
}
/* ---------- Persisted events ---------- */
function loadEvents() {
  const raw = localStorage.getItem("sc_events");
  if (!raw) {
    localStorage.setItem("sc_events", JSON.stringify(SAMPLE_EVENTS));
    return SAMPLE_EVENTS.slice();
  }
  return JSON.parse(raw);
}
function saveEvents(arr) {
  localStorage.setItem("sc_events", JSON.stringify(arr));
}
/* ---------- Find ground helper ---------- */
function getGroundById(id) {
  const stored =
    JSON.parse(localStorage.getItem("sc_grounds") || "null") || null;
  const catalog =
    stored && Array.isArray(stored) ? stored : window.DEMO_GROUPS || [];
  return catalog.find((g) => g.id === id) || null;
}

/* ---------- Render event card ---------- */
function renderEvents() {
  const grid = $e("eventsGrid");
  grid.innerHTML = "";

  const events = sortUpcoming(loadEvents());
  if (!events.length) {
    grid.innerHTML = `<p class="small-muted">No events yet — create one!</p>`;
    return;
  }

  events.forEach((ev) => {
    const ground = ev.groundId ? getGroundById(ev.groundId) : null;
    const image = ev.image || (ground ? ground.cover : "");
    const dateLabel = fmtDate(ev.date) + (ev.time ? " • " + ev.time : "");

    // RSVP count
    const rsvpKey = "event_rsvp_" + ev.id;
    const rsvps = JSON.parse(localStorage.getItem(rsvpKey) || "[]");
    const joined = rsvps.includes("me"); // simple single-user demo

    const card = document.createElement("div");
    card.className = "event-card";

    card.innerHTML = `
      <div class="event-thumb" style="background-image:url('${
        image || ""
      }')"></div>
      <div class="event-body">
        <h3>${ev.title}</h3>
        <p class="small-muted">${dateLabel}</p>
        <p>${
          ground
            ? `<strong>Ground:</strong> <a href="#" data-ground="${ground.id}" class="link-ground">${ground.name}</a>`
            : escapeHtml(ev.location || "Location not specified")
        }</p>
        <div style="display:flex;gap:8px;align-items:center;margin-top:8px;">
    <button class="btn-primary btn-join">${joined ? "Leave" : "Join"}</button>
    <button class="btn-secondary btn-map">View on map</button>
    <button class="btn-secondary btn-details">View Details</button>
    <div class="small-muted" style="margin-left:auto;">${
      rsvps.length
    } going</div>
</div>
    `;

    // join button
    card.querySelector(".btn-join").onclick = () => {
      const arr = JSON.parse(localStorage.getItem(rsvpKey) || "[]");
      if (!arr.includes("me")) {
        arr.push("me");
      } else {
        const idx = arr.indexOf("me");
        arr.splice(idx, 1);
      }
      localStorage.setItem(rsvpKey, JSON.stringify(arr));
      renderEvents();
    };

    // map preview
    card.querySelector(".btn-map").onclick = () => {
      openMapPreview(ev, ground);
    };
    // NEW: View Details button
card.querySelector(".btn-details").onclick = () => {
    const eventObj = {
        id: ev.id,
        title: ev.title,
        cover: image,
        date: ev.date,
        time: ev.time,
        location: ground ? ground.location : ev.location,
        groundName: ground ? ground.name : "",
        description: ev.description || "No description available."
    };

    localStorage.setItem("viewEvent", JSON.stringify(eventObj));
    window.location.href = "event_details.html";
};
    // ground link -> open ground details
    const gLink = card.querySelector(".link-ground");
    if (gLink) {
      gLink.onclick = (e) => {
        e.preventDefault();
        const gid = e.target.dataset.ground;
        if (window.openGroundDetails) openGroundDetails(gid);
      };
    }

    grid.appendChild(card);
  });
}

/* ---------- Modal: Map Preview ---------- */
let mapPreview = null;
function openMapPreview(ev, ground) {
  const modal = $e("mapPreviewModal");
  const container = $e("mapPreviewContainer");
  $e("mapPreviewTitle").textContent = ev.title;
  modal.style.display = "flex";
  modal.setAttribute("aria-hidden", "false");

  // determine coords
  const lat = ground ? ground.lat : ev._lat || null;
  const lng = ground ? ground.lng : ev._lng || null;

  // create a new map each time to avoid conflicts
  setTimeout(() => {
    container.innerHTML = "";
    const mapEl = document.createElement("div");
    mapEl.style.height = "100%";
    container.appendChild(mapEl);

    mapPreview = L.map(mapEl).setView(
      [lat || 28.6139, lng || 77.209],
      lat ? 14 : 12
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(
      mapPreview
    );
    if (lat && lng) {
      L.marker([lat, lng]).addTo(mapPreview);
    }
  }, 10);
}

/* ---------- Modal: Create Event ---------- */
function populateGroundSelect() {
  const sel = $e("ev_ground_select");
  sel.innerHTML = `<option value="">— Link to an existing ground (optional) —</option>`;
  const stored =
    JSON.parse(localStorage.getItem("sc_grounds") || "null") || null;
  const catalog =
    stored && Array.isArray(stored) ? stored : window.DEMO_GROUPS || [];
  catalog.forEach((g) => {
    const opt = document.createElement("option");
    opt.value = g.id;
    opt.textContent = `${g.name} — ${g.location}`;
    sel.appendChild(opt);
  });
}

function setupCreateEventModal() {
  const modal = $e("createEventModal");
  const openBtn = $e("openCreateEvent");
  const closeBtn = $e("createEventClose");
  const cancelBtn = $e("createEventCancel");
  const form = $e("createEventForm");

  if (!modal || !openBtn || !closeBtn || !cancelBtn || !form) return;

  openBtn.onclick = () => {
    populateGroundSelect();
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
  };
  closeBtn.onclick = cancelBtn.onclick = () => {
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
  };

  form.onsubmit = (e) => {
    e.preventDefault();
    const title = $e("ev_title").value.trim();
    const image = $e("ev_image").value.trim();
    const groundId = $e("ev_ground_select").value;
    const date = $e("ev_date").value;
    const time = $e("ev_time").value;
    const location = $e("ev_location").value.trim();

    if (!title || !date || !time)
      return alert("Please fill event title, date and time.");

    // if ground selected, we use its coords; else geocode the location (if provided) or leave empty
    const createAndSave = (coords) => {
      const events = loadEvents();
      const id = "e" + Date.now();
      const ev = {
        id,
        title,
        image,
        groundId: groundId || "",
        date,
        time,
        location,
      };
      if (coords) {
        ev._lat = coords.lat;
        ev._lng = coords.lng;
      }
      events.push(ev);
      saveEvents(events);
      modal.style.display = "none";
      renderEvents();
    };

    if (!groundId && location) {
      // geocode location using OpenStreetMap provider (leaflet-geosearch if available)
      if (window.GeoSearch && window.GeoSearch.OpenStreetMapProvider) {
        const provider = new window.GeoSearch.OpenStreetMapProvider();
        provider
          .search({ query: location })
          .then((res) => {
            const p = res && res[0];
            if (p) return createAndSave({ lat: p.y, lng: p.x });
            createAndSave(null);
          })
          .catch(() => createAndSave(null));
      } else {
        createAndSave(null);
      }
    } else {
      createAndSave(null);
    }
  };
}

/* ---------- Map Preview modal close ---------- */
function setupMapPreviewClose() {
  const closeBtn = $e("mapPreviewClose");
  if (!closeBtn) return;
  closeBtn.onclick = () => {
    const modal = $e("mapPreviewModal");
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
    if (mapPreview) {
      try {
        mapPreview.remove();
      } catch (e) {}
      mapPreview = null;
    }
    $e("mapPreviewContainer").innerHTML = "";
  };
}

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderEvents();
  setupCreateEventModal();
  setupMapPreviewClose();

  // Wire ground detail links created by renderEvents (delegated in renderEvents)
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[data-ground]");
    if (a) {
      e.preventDefault();
      const gid = a.dataset.ground;
      if (window.openGroundDetails) openGroundDetails(gid);
    }
  });
});
