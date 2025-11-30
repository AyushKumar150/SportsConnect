/* ============================================================
   login_script.js
   Handles:
   - Signup
   - Login
   - Form validation
   - LocalStorage user database
   - Auto redirect after login
   ============================================================ */

/* ------------------------------------------------------------
   Helper functions
------------------------------------------------------------ */

function getUsers() {
  return JSON.parse(localStorage.getItem("sc_users") || "[]");
}

function saveUsers(users) {
  localStorage.setItem("sc_users", JSON.stringify(users));
}

function saveActiveUser(user) {
  localStorage.setItem("sc_active_user", JSON.stringify(user));
}

function getActiveUser() {
  return JSON.parse(localStorage.getItem("sc_active_user") || "null");
}

/* ------------------------------------------------------------
   SIGNUP FUNCTIONALITY
------------------------------------------------------------ */

function handleSignup() {
  const form = document.getElementById("signupForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value.trim();

    if (!name || !email || !password) {
      alert("Please fill in all fields.");
      return;
    }

    let users = getUsers();
    const exists = users.some(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (exists) {
      alert("An account with this email already exists.");
      return;
    }

    const newUser = { name, email, password };
    users.push(newUser);
    saveUsers(users);

    alert("Signup successful! You can now log in.");
    window.location.href = "login.html";
  });
}

/* ------------------------------------------------------------
   LOGIN FUNCTIONALITY
------------------------------------------------------------ */

function handleLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    const users = getUsers();
    const user = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      alert("Invalid email or password.");
      return;
    }

    saveActiveUser(user);

    alert("Login successful!");
    window.location.href = "index.html"; // Redirect to home page
  });
}

/* ------------------------------------------------------------
   CHECK LOGIN STATUS (optional usage)
------------------------------------------------------------ */
function isLoggedIn() {
  return getActiveUser() !== null;
}

/* ------------------------------------------------------------
   LOGOUT FUNCTION
------------------------------------------------------------ */
function handleLogout() {
  localStorage.removeItem("sc_active_user");
  window.location.href = "login.html";
}

/* ------------------------------------------------------------
   INITIALIZER (auto-runs depending on page)
------------------------------------------------------------ */

document.addEventListener("DOMContentLoaded", () => {
  handleSignup();
  handleLogin();
});
/* ============================================================
   password_script.js
   Handles:
   - Password Recovery (email check)
   - LocalStorage user validation
   ============================================================ */

function getUsers() {
  return JSON.parse(localStorage.getItem("sc_users") || "[]");
}

/* ------------------------------------------------------------
   PASSWORD RECOVERY
------------------------------------------------------------ */

function handlePasswordRecovery() {
  const form = document.getElementById("recoveryForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("recoveryEmail").value.trim();
    const users = getUsers();

    if (!email) {
      alert("Please enter your registered email.");
      return;
    }

    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!user) {
      alert("No account found with this email.");
      return;
    }

    // SIMULATED RECOVERY LINK (since no backend on static project)
    alert(
      "A password recovery link has been sent to:\n" +
        email
    );
    // Redirect back to login
    window.location.href = "login.html";
  });
}

/* ------------------------------------------------------------
   INITIALIZER
------------------------------------------------------------ */

document.addEventListener("DOMContentLoaded", () => {
  handlePasswordRecovery();
});
