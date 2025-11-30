/* ============================================================
   GROUP DETAILS PAGE — FULL FUNCTIONALITY
============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  const data = JSON.parse(localStorage.getItem("viewGroup"));

  if (!data) {
    alert("Group not found!");
    window.location.href = "mygroups.html";
    return;
  }

  // Fill hero
  document.getElementById("groupImage").src = data.cover;
  document.getElementById("groupName").innerText = data.name;
  document.getElementById("groupLocation").innerText = data.location;

  // Fill details
  document.getElementById("groupDescription").innerText =
    data.description || "No description available.";

  document.getElementById("groupSport").innerText = data.sport;
  document.getElementById("groupMembers").innerText = data.members || 0;

  document.getElementById("groupSchedule").innerText =
    data.schedule || "This group meets weekly for sessions.";

  document.getElementById("groupContact").innerText =
    data.contact || "Not provided.";

  // Join/Leave Behavior
  const joinBtn = document.getElementById("joinBtn");
  let joined = JSON.parse(localStorage.getItem("joined_groups") || "[]");

  function updateButton() {
    if (joined.includes(data.id)) {
      joinBtn.innerText = "Leave Group";
      joinBtn.style.background = "#d9534f";
    } else {
      joinBtn.innerText = "Join Group";
      joinBtn.style.background = "linear-gradient(135deg,#00c06b,#009a55)";
    }
  }

  joinBtn.onclick = () => {
    if (joined.includes(data.id)) {
      joined = joined.filter((id) => id !== data.id);
    } else {
      joined.push(data.id);
    }
    localStorage.setItem("joined_groups", JSON.stringify(joined));
    updateButton();
  };

  updateButton();
  /* ============================================================
   GROUP CHAT FEATURE
============================================================ */

  function loadChatMessages(groupId) {
    const box = document.getElementById("chatMessages");
    const chatData = JSON.parse(
      localStorage.getItem("group_chats_" + groupId) || "[]"
    );

    box.innerHTML = "";

    chatData.forEach((msg) => {
      const div = document.createElement("div");
      div.className = "chat-msg";
      div.innerHTML = `
            <div class="chat-msg-user">${msg.user}</div>
            <div>${msg.text}</div>
            <div class="chat-msg-time">${msg.time}</div>
        `;
      box.appendChild(div);
    });

    box.scrollTop = box.scrollHeight;
  }

  function sendChatMessage(groupId) {
    const input = document.getElementById("chatText");
    const text = input.value.trim();
    if (!text) return;

    const user = localStorage.getItem("loggedUser") || "User";
    const now = new Date();
    const time = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const chatData = JSON.parse(
      localStorage.getItem("group_chats_" + groupId) || "[]"
    );

    chatData.push({
      user,
      text,
      time,
    });

    localStorage.setItem("group_chats_" + groupId, JSON.stringify(chatData));

    input.value = "";
    loadChatMessages(groupId);
  }

  /* Initialize Chat */
  const groupId = data.id;

  loadChatMessages(groupId);

  document.getElementById("sendMsgBtn").onclick = () => {
    sendChatMessage(groupId);
  };

  document.getElementById("chatText").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      sendChatMessage(groupId);
    }
  });
});
