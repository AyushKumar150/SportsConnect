/* ============================================================
   home_script.js (FINAL FIXED VERSION)
   Handles:
   ✔ Map Load
   ✔ GeoSearch
   ✔ View Details → Ground Page
   ✔ View Details → Event Page
   ============================================================ */
function $(id) {
  return document.getElementById(id);
}
/* ------------------------------------------------------------
   MAP INITIALIZATION
------------------------------------------------------------ */
let homeMap = null;
document.addEventListener("DOMContentLoaded", () => {
  const mapEl = $("map");
  if (!mapEl) return;

  homeMap = L.map("map").setView([20.5937, 78.9629], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(homeMap);
});

/* ------------------------------------------------------------
   MAP SEARCH FUNCTION (GeoSearch)
------------------------------------------------------------ */

function searchMap() {
  const query = $("mapSearch").value.trim();
  if (!query) {
    alert("Please enter a location.");
    return;
  }

  if (!window.GeoSearch || !window.GeoSearch.OpenStreetMapProvider) {
    alert("GeoSearch failed to load.");
    return;
  }

  const provider = new window.GeoSearch.OpenStreetMapProvider();

  provider.search({ query }).then((results) => {
    if (!results.length) {
      alert("No results found.");
      return;
    }

    const p = results[0];
    homeMap.setView([p.y, p.x], 13);

    L.marker([p.y, p.x])
      .addTo(homeMap)
      .bindPopup(`<strong>${p.label}</strong>`)
      .openPopup();
  });
}

/* ------------------------------------------------------------
   VIEW DETAILS — GROUNDS
   Saves data in localStorage → opens ground-details.html
------------------------------------------------------------ */

function openGroundFromHome(
  name,
  location,
  facilities,
  description,
  image,
  lat,
  lng
) {
  const groundObj = {
    name,
    location,
    facilities,
    description,
    cover: image,
    lat,
    lng,
  };

  localStorage.setItem("viewGround", JSON.stringify(groundObj));

  window.location.href = "ground_details.html";
}

/* ------------------------------------------------------------
   VIEW DETAILS — EVENTS
   Saves data in localStorage → opens event_details.html
------------------------------------------------------------ */

function openEventFromHome(title, location, date, extra, image) {

    const eventObj = {
        title,
        location,
        date,
        cover: image,
        // NEW fields
        category: extra.category,
        skill: extra.skill,
        fee: extra.fee,
        contact: extra.contact,
        rules: extra.rules,
        highlights: extra.highlights,
        bring: extra.bring,
        description: extra.description
    };

    localStorage.setItem("viewEvent", JSON.stringify(eventObj));
    window.location.href = "event_details.html";
}
/* ------------------------------------------------------------
   MAKE FUNCTIONS GLOBAL
------------------------------------------------------------ */
window.searchMap = searchMap;
window.openGroundFromHome = openGroundFromHome;
window.openEventFromHome = openEventFromHome;
