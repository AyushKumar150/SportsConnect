/* ============================================================
   PROFILE PAGE — FULL FUNCTIONALITY
   Loads, saves, displays & updates user profile
============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  loadProfile();
});

/* -----------------------------------------------------------
   LOAD PROFILE FROM STORAGE
----------------------------------------------------------- */
function loadProfile() {
  const profile = JSON.parse(localStorage.getItem("user_profile"));

  if (!profile) {
    // No profile yet → show empty view
    document.getElementById("profileView").innerHTML = `
        <p><strong>Name:</strong> Not set</p>
        <p><strong>Email:</strong> Not set</p>
        <p><strong>Preferred Sport:</strong> None selected</p>
        <p><strong>Bio:</strong> No bio added</p>
    `;
    return;
  }

  // Fill the view area
  document.getElementById("profileView").innerHTML = `
        <p><strong>Name:</strong> ${profile.name}</p>
        <p><strong>Email:</strong> ${profile.email}</p>
        <p><strong>Preferred Sport:</strong> ${profile.sport || "None"}</p>
        <p><strong>Bio:</strong> ${profile.bio || "No bio added"}</p>
    `;

  // Auto-fill form fields
  document.getElementById("profileName").value = profile.name;
  document.getElementById("profileEmail").value = profile.email;
  document.getElementById("profileSport").value = profile.sport;
  document.getElementById("profileBio").value = profile.bio;
}

/* -----------------------------------------------------------
   SAVE PROFILE ON FORM SUBMIT
----------------------------------------------------------- */
document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const profile = {
    name: document.getElementById("profileName").value.trim(),
    email: document.getElementById("profileEmail").value.trim(),
    sport: document.getElementById("profileSport").value.trim(),
    bio: document.getElementById("profileBio").value.trim(),
  };

  // Save to localStorage
  localStorage.setItem("user_profile", JSON.stringify(profile));

  // Also set username for other pages (my groups, chats etc.)
  localStorage.setItem("loggedUser", profile.name);

  alert("Profile updated successfully!");

  loadProfile(); // refresh view
});

/* -----------------------------------------------------------
   LOGOUT FUNCTION
----------------------------------------------------------- */
function handleLogout() {
  localStorage.removeItem("loggedUser");
  localStorage.removeItem("user_profile");

  alert("You have been logged out.");

  window.location.href = "login.html";
}
