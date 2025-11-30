/* ground-details.js
   - Loads ground object from localStorage.viewGround (fallback to sc_grounds demo)
   - Fetches live weather from Open-Meteo
   - Simulates crowd level using time-of-day + stored checkins
   - Renders other grounds for quick navigation
*/

(function () {
  // Demo fallback grounds (if user hasn't stored sc_grounds)
  /* ============================================================
   MASTER GROUNDS LIST — SAME AS HOME PAGE
============================================================ */
  const MASTER_GROUNDS = [
    {
      id: "g101",
      name: "Central Park Football Ground",
      sport: "Football",
      location: "Connaught Place, New Delhi",
      cover: "Screenshot 2025-11-22 234030.jpg",
      description:
        "A well-maintained football ground located at the heart of Delhi. Popular for evening matches and weekend tournaments.",
      amenities: ["Flood Lights", "Restroom", "Drinking Water", "Parking"],
      timing: "6:00 AM – 10:00 PM",
      lat: 28.6329,
      lng: 77.2197,
    },

    {
      id: "g102",
      name: "Rohini Cricket Ground",
      sport: "Cricket",
      location: "Rohini Sector 9, Delhi",
      cover: "Screenshot 2025-11-30 215823.jpg",
      description:
        "A large cricket ground with fresh green turf, perfect for league matches and cricket practice sessions.",
      amenities: ["Pitch Nets", "Water Facility", "Umpire Box", "Parking"],
      timing: "5:30 AM – 9:30 PM",
      lat: 28.7499,
      lng: 77.0565,
    },

    {
      id: "g103",
      name: "Noida Sports Turf",
      sport: "Football",
      location: "Noida Sector 62",
      cover: "Screenshot 2025-11-22 234030.jpg",
      description:
        "Premium turf ground suitable for 5v5 and 7v7 football matches. Synthetic grass with soft cushioning.",
      amenities: ["Synthetic Turf", "CCTV", "Café", "Drinking Water"],
      timing: "7:00 AM – 11:00 PM",
      lat: 28.63,
      lng: 77.373,
    },

    {
      id: "g104",
      name: "Indraprastha Badminton Arena",
      sport: "Badminton",
      location: "Indraprastha Extension, Delhi",
      cover: "Screenshot 2025-11-30 215630.jpg",
      description:
        "Indoor badminton arena with wooden courts and LED lighting. Excellent for coaching & tournaments.",
      amenities: ["AC Courts", "Changing Room", "Restroom"],
      timing: "6:00 AM – 10:00 PM",
      lat: 28.62,
      lng: 77.3,
    },
  ];
  const DEMO_GROUPS = [
    {
      id: "g1",
      name: "Delhi Football Club",
      sport: "Football",
      location: "New Delhi",
      cover: "Screenshot 2025-11-22 234030.jpg",
      lat: 28.6139,
      lng: 77.209,
      desc: "Large ground with floodlights and seating.",
      facilities: ["Washrooms", "Lights", "Water"],
    },
    {
      id: "g2",
      name: "Metro Badminton Court",
      sport: "Badminton",
      location: "Noida",
      cover: "Screenshot 2025-11-30 215630.jpg",
      lat: 28.5355,
      lng: 77.391,
      desc: "Indoor courts available for booking.",
      facilities: ["Courts", "Coaching", "Parking"],
    },
    {
      id: "g3",
      name: "Centurion Cricket Ground",
      sport: "Cricket",
      location: "Gurugram",
      cover: "Screenshot 2025-11-30 215823.jpg",
      lat: 28.4595,
      lng: 77.0266,
      desc: "Ground with a practice net and turf.",
      facilities: ["Turf", "Net Practice", "Canteen"],
    },
  ];

  // Helpers
  function $id(id) {
    return document.getElementById(id);
  }
  function safeParse(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (e) {
      return null;
    }
  }

  // Load ground from localStorage
  let ground = safeParse("viewGround") || null;

  // Load all grounds from user-created list OR fallback to MASTER_GROUNDS
  let all = safeParse("sc_grounds") || MASTER_GROUNDS;

  // Try matching localStorage ground with MASTER_GROUNDS if coordinates missing
  if (ground && (!ground.lat || !ground.lng)) {
    const match = MASTER_GROUNDS.find(
      (g) => g.id === ground.id || g.name === ground.name
    );
    if (match) {
      ground = { ...match, ...ground };
    }
  }

  // Absolute fallback if still missing → take from MASTER_GROUNDS
  if (!ground) {
    ground = MASTER_GROUNDS[0];
  }

  // Render hero + details
  function renderGround(g) {
    $id("heroImage").src = g.cover || "";
    $id("heroName").textContent = g.name || "Ground";
    $id("heroLocation").textContent = g.location || "";

    $id("groundDescription").textContent =
      g.desc || g.description || "No description available.";

    // facilities
    const fac = $id("facilitiesList");
    fac.innerHTML = "";
    (g.facilities || []).forEach((f) => {
      const el = document.createElement("div");
      el.className = "facility";
      el.textContent = f;
      fac.appendChild(el);
    });

    // coords text
    const lat = g.lat || "—",
      lng = g.lng || "—";
    $id("coordsText").textContent =
      (lat === "—" ? "—" : lat.toFixed ? lat.toFixed(5) : lat) +
      ", " +
      (lng === "—" ? "—" : lng.toFixed ? lng.toFixed(5) : lng);

    // contact / notes placeholder
    $id("contactText").textContent = g.contact || "No contact provided.";

    // set maps button behavior
    $id("openMapsBtn").onclick = () => {
      const url = `https://www.openstreetmap.org/?mlat=${
        g.lat || 28.6139
      }&mlon=${g.lng || 77.209}#map=17/${g.lat || 28.6139}/${g.lng || 77.209}`;
      window.open(url, "_blank");
    };

    // check-in button
    $id("checkinBtn").onclick = () => {
      const key = "sc_checkins_" + (g.id || g.name.replace(/\s+/g, "_"));
      const arr = JSON.parse(localStorage.getItem(key) || "[]");
      arr.push({ at: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(arr));
      alert("Checked in! Thanks for marking your presence.");
      updateCrowd(g);
    };

    // quick stats
    updateQuickStats(g);
    // weather
    fetchWeather(g);
    // crowd
    updateCrowd(g);

    // other grounds list
    renderOtherGrounds(all, g);
  }

  // Quick stats
  function updateQuickStats(g) {
    // last checkins
    const key = "sc_checkins_" + (g.id || g.name.replace(/\s+/g, "_"));
    const arr = JSON.parse(localStorage.getItem(key) || "[]");
    $id("lastCheckins").textContent = arr.length;

    // popularity simple metric: checkins + facility count
    const pop = Math.min(100, arr.length * 6 + (g.facilities || []).length * 8);
    $id("popularity").textContent = pop + "%";
    // peak hours (demo)
    $id("peakHours").textContent = "6-9AM, 5-8PM";
  }

  // Crowd estimator
  function estimateCrowd(g) {
    // base by current hour
    const hr = new Date().getHours();
    let base = 0;
    if (hr >= 6 && hr < 9) base = 0.7;
    else if (hr >= 17 && hr < 21) base = 0.8;
    else if (hr >= 9 && hr < 17) base = 0.4;
    else base = 0.2;

    // adjust by checkins
    const key = "sc_checkins_" + (g.id || g.name.replace(/\s+/g, "_"));
    const arr = JSON.parse(localStorage.getItem(key) || "[]");
    const checkFactor = Math.min(1, arr.length / 5); // 0..1

    // popularity/facilities bump
    const facFactor = Math.min(0.8, (g.facilities || []).length * 0.12);
    let score = base * 0.6 + checkFactor * 0.25 + facFactor * 0.15;
    // clamp
    score = Math.max(0, Math.min(1, score));

    // convert to label
    if (score >= 0.75)
      return {
        label: "Crowded",
        value: Math.round(score * 100),
        est: Math.round(20 + score * 80),
      };
    if (score >= 0.5)
      return {
        label: "Busy",
        value: Math.round(score * 100),
        est: Math.round(10 + score * 50),
      };
    if (score >= 0.25)
      return {
        label: "Moderate",
        value: Math.round(score * 100),
        est: Math.round(4 + score * 30),
      };
    return {
      label: "Light",
      value: Math.round(score * 100),
      est: Math.round(1 + score * 10),
    };
  }

  function updateCrowd(g) {
    const c = estimateCrowd(g);
    $id("crowdPill").textContent = `Crowd: ${c.label}`;
    $id("crowdText").textContent = `${c.label} — approx ${c.est} people`;
  }

  // Weather: use Open-Meteo (no API key)
  function fetchWeather(g) {
    const lat = g.lat || 28.6139,
      lon = g.lng || 77.209;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data && data.current_weather) {
          const w = data.current_weather;
          const label = `${w.temperature}°C • ${w.winddirection}° wind`;
          $id("weatherPill").textContent = `Weather: ${label}`;
        } else {
          $id("weatherPill").textContent = "Weather: N/A";
        }
      })
      .catch((err) => {
        console.warn("weather fetch failed", err);
        $id("weatherPill").textContent = "Weather: N/A";
      });
  }

  // Render 'other grounds' links
  function renderOtherGrounds(list, current) {
    const out = $id("otherGroundsList");
    out.innerHTML = "";
    list.forEach((g) => {
      if (g.name === current.name) return;
      const el = document.createElement("div");
      el.style.padding = "8px 0";
      el.style.borderBottom = "1px solid rgba(0,0,0,0.04)";
      el.innerHTML = `<strong style="display:block">${g.name}</strong><span style="color:#666">${g.location}</span>
        <div style="margin-top:6px"><button class="btn-ghost" style="padding:8px 10px" data-id="${g.id}">View</button></div>`;
      out.appendChild(el);
      el.querySelector("button").onclick = () => {
        // set viewGround then reload
        localStorage.setItem("viewGround", JSON.stringify(g));
        location.reload();
      };
    });
  }

  // Initialize
  document.addEventListener("DOMContentLoaded", () => {
    renderGround(ground);
    loadNotices(ground);

    document.getElementById("addNoticeBtn").onclick = () => {
      addNotice(ground);
    };
  });

  /* ============================================================
   NOTICE BOARD — PER GROUND
============================================================ */

  function loadNotices(ground) {
    const key =
      "ground_notices_" + (ground.id || ground.name.replace(/\s+/g, "_"));
    const list = JSON.parse(localStorage.getItem(key) || "[]");

    const box = document.getElementById("noticeList");
    box.innerHTML = "";

    list.forEach((n, index) => {
      const div = document.createElement("div");
      div.className = "notice-item";

      div.innerHTML = `
      <div class="notice-item-header">
        <span><strong>${n.user}</strong> • ${n.time}</span>
        <span class="notice-delete" data-index="${index}">✖</span>
      </div>
      <div>${n.text}</div>
    `;

      // delete handler
      div.querySelector(".notice-delete").onclick = () => {
        deleteNotice(ground, index);
      };

      box.appendChild(div);
    });
  }

  function addNotice(ground) {
    const input = document.getElementById("noticeInput");
    const text = input.value.trim();
    if (!text) return alert("Please write something to post.");

    const user = localStorage.getItem("loggedUser") || "User";
    const now = new Date();
    const timestamp = now.toLocaleString([], {
      hour: "2-digit",
      minute: "2-digit",
      year: "numeric",
      month: "short",
      day: "numeric",
    });

    const key =
      "ground_notices_" + (ground.id || ground.name.replace(/\s+/g, "_"));
    const list = JSON.parse(localStorage.getItem(key) || "[]");

    list.unshift({
      user,
      text,
      time: timestamp,
    });

    localStorage.setItem(key, JSON.stringify(list));

    input.value = "";
    loadNotices(ground);
  }

  function deleteNotice(ground, index) {
    const key =
      "ground_notices_" + (ground.id || ground.name.replace(/\s+/g, "_"));
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    list.splice(index, 1);
    localStorage.setItem(key, JSON.stringify(list));
    loadNotices(ground);
  }
})();
