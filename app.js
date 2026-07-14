const profiles = [
  {
    id: "mia",
    name: "Mia",
    avatar: "🦊",
    online: true,
    typing: false,
    unread: 2,
    color: "var(--peach)",
    messages: [
      { sender: "child", text: "Hi Jamie! I gave Clover fresh water.", time: "9:12 AM" },
      { sender: "owner", text: "Wonderful, Mia. Thank you for taking such good care of her.", time: "9:14 AM" },
      { sender: "child", text: "She also ate all of her breakfast!", time: "9:16 AM" },
    ],
  },
  {
    id: "theo",
    name: "Theo",
    avatar: "🐢",
    online: true,
    typing: true,
    unread: 0,
    color: "var(--moss)",
    messages: [
      { sender: "owner", text: "How is Pebble doing today?", time: "10:02 AM" },
      { sender: "child", text: "Pebble is resting under the warm light.", time: "10:05 AM" },
    ],
  },
  {
    id: "avery",
    name: "Avery",
    avatar: "🐰",
    online: false,
    typing: false,
    unread: 0,
    color: "var(--lavender)",
    messages: [
      { sender: "child", text: "I brushed Juniper very gently today.", time: "8:45 AM" },
      { sender: "owner", text: "That sounds perfect. Juniper loves gentle brushing.", time: "8:51 AM" },
    ],
  },
  {
    id: "noah",
    name: "Noah",
    avatar: "🐻",
    online: true,
    typing: false,
    unread: 1,
    color: "var(--sky)",
    messages: [
      { sender: "child", text: "Can you help me remember which snack is safe?", time: "11:20 AM" },
    ],
  },
];

const state = {
  mode: "owner",
  selectedProfileId: "mia",
  toastTimer: null,
};

const blockedPhrases = [
  /\bidiot\b/i,
  /\bstupid\b/i,
  /\bshut up\b/i,
  /\bi hate you\b/i,
  /\bdamn\b/i,
];

const profileList = document.querySelector("#profileList");
const ownerChatPerson = document.querySelector("#ownerChatPerson");
const ownerMessages = document.querySelector("#ownerMessages");
const childMessages = document.querySelector("#childMessages");
const ownerTyping = document.querySelector("#ownerTyping");
const typingAvatar = document.querySelector("#typingAvatar");
const ownerView = document.querySelector("#ownerView");
const childView = document.querySelector("#childView");
const ownerMessage = document.querySelector("#ownerMessage");
const childMessage = document.querySelector("#childMessage");
const ownerMessageError = document.querySelector("#ownerMessageError");
const childMessageError = document.querySelector("#childMessageError");
const toast = document.querySelector("#toast");
const inviteDialog = document.querySelector("#inviteDialog");
const reportDialog = document.querySelector("#reportDialog");

function selectedProfile() {
  return profiles.find((profile) => profile.id === state.selectedProfileId) ?? profiles[0];
}

function createStatus(profile) {
  const status = document.createElement("span");
  status.className = "profile-status";

  if (profile.typing) {
    const label = document.createElement("span");
    label.textContent = "Typing";
    const dots = document.createElement("span");
    dots.className = "typing-dots";
    dots.setAttribute("aria-hidden", "true");
    dots.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));
    status.append(label, dots);
    return status;
  }

  const dot = document.createElement("i");
  dot.className = `status-dot${profile.online ? "" : " offline"}`;
  dot.setAttribute("aria-hidden", "true");
  const label = document.createElement("span");
  label.textContent = profile.online ? "Online" : "Offline";
  status.append(dot, label);
  return status;
}

function renderProfiles() {
  profileList.replaceChildren();

  profiles.forEach((profile, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `profile-card${profile.id === state.selectedProfileId ? " is-selected" : ""}`;
    card.style.setProperty("--profile-bg", profile.color);
    card.style.setProperty("--i", index);
    card.setAttribute("role", "listitem");
    card.setAttribute("aria-pressed", profile.id === state.selectedProfileId ? "true" : "false");
    card.setAttribute("aria-label", `Open private conversation with ${profile.name}`);

    const avatar = document.createElement("span");
    avatar.className = "profile-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = profile.avatar;

    const info = document.createElement("span");
    info.className = "profile-info";
    const name = document.createElement("strong");
    name.textContent = profile.name;
    info.append(name, createStatus(profile));

    card.append(avatar, info);

    if (profile.unread > 0) {
      const unread = document.createElement("span");
      unread.className = "unread-badge";
      unread.textContent = String(profile.unread);
      unread.setAttribute("aria-label", `${profile.unread} unread messages`);
      card.append(unread);
    }

    card.addEventListener("click", () => {
      state.selectedProfileId = profile.id;
      profile.unread = 0;
      renderProfiles();
      renderOwnerConversation();
    });

    profileList.append(card);
  });
}

function createMessage(message) {
  const item = document.createElement("article");
  item.className = `message ${message.sender === "owner" ? "is-owner" : "is-child"}`;

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = message.text;

  const time = document.createElement("time");
  time.className = "message-time";
  time.textContent = message.time;

  item.append(bubble, time);
  return item;
}

function renderMessageList(container, messages) {
  container.replaceChildren(...messages.map(createMessage));
  requestAnimationFrame(() => {
    container.scrollTop = container.scrollHeight;
  });
}

function renderOwnerConversation() {
  const profile = selectedProfile();

  const avatar = document.createElement("span");
  avatar.className = "profile-avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = profile.avatar;

  const detail = document.createElement("span");
  const name = document.createElement("strong");
  name.textContent = profile.name;
  const status = document.createElement("small");
  status.textContent = profile.typing ? "Typing…" : profile.online ? "Online" : "Offline";
  detail.append(name, status);

  ownerChatPerson.replaceChildren(avatar, detail);
  renderMessageList(ownerMessages, profile.messages);

  ownerTyping.hidden = !profile.typing;
  typingAvatar.textContent = profile.avatar;
}

function renderChildConversation() {
  const child = profiles[0];
  renderMessageList(childMessages, child.messages);
}

function setMode(mode) {
  state.mode = mode;
  const isOwner = mode === "owner";
  ownerView.hidden = !isOwner;
  childView.hidden = isOwner;

  document.querySelectorAll(".preview-option").forEach((button) => {
    const active = button.dataset.mode === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });

  if (isOwner) {
    renderProfiles();
    renderOwnerConversation();
  } else {
    renderChildConversation();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function messageTime() {
  return new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).format(new Date());
}

function hasBlockedLanguage(text) {
  return blockedPhrases.some((phrase) => phrase.test(text));
}

function sendMessage({ textArea, errorElement, sender, profile }) {
  const text = textArea.value.trim();
  errorElement.textContent = "";

  if (!text) {
    errorElement.textContent = "Please write a message first.";
    textArea.focus();
    return;
  }

  if (hasBlockedLanguage(text)) {
    errorElement.textContent = "That message could not be sent. Please choose kinder words.";
    textArea.focus();
    return;
  }

  profile.messages.push({ sender, text, time: messageTime() });
  profile.typing = false;
  textArea.value = "";

  if (sender === "child") {
    profile.unread += 1;
    renderChildConversation();
    showToast("Your message was sent privately to Jamie.");
  } else {
    renderOwnerConversation();
    showToast(`Message sent to ${profile.name}.`);
  }
}

function showToast(message) {
  window.clearTimeout(state.toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  state.toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function generateInviteCode() {
  const first = ["MOSS", "SUNNY", "CLOVER", "MAPLE", "RIVER"];
  const second = ["FOX", "OTTER", "BUNNY", "TURTLE", "BEAR"];
  const randomIndex = (items) => crypto.getRandomValues(new Uint32Array(1))[0] % items.length;
  const number = 10 + (crypto.getRandomValues(new Uint32Array(1))[0] % 90);
  return `${first[randomIndex(first)]}-${second[randomIndex(second)]}-${number}`;
}

document.querySelectorAll(".preview-option").forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

document.querySelector("#ownerMessageForm").addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage({
    textArea: ownerMessage,
    errorElement: ownerMessageError,
    sender: "owner",
    profile: selectedProfile(),
  });
});

document.querySelector("#childMessageForm").addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage({
    textArea: childMessage,
    errorElement: childMessageError,
    sender: "child",
    profile: profiles[0],
  });
});

childMessage.addEventListener("input", () => {
  profiles[0].typing = childMessage.value.trim().length > 0;
  childMessageError.textContent = "";
});

childMessage.addEventListener("blur", () => {
  profiles[0].typing = false;
});

ownerMessage.addEventListener("input", () => {
  ownerMessageError.textContent = "";
});

document.querySelectorAll("[data-reply]").forEach((button) => {
  button.addEventListener("click", () => {
    ownerMessage.value = button.dataset.reply;
    ownerMessage.focus();
  });
});

document.querySelectorAll("[data-child-reply]").forEach((button) => {
  button.addEventListener("click", () => {
    childMessage.value = button.dataset.childReply;
    profiles[0].typing = true;
    childMessage.focus();
  });
});

document.querySelectorAll("[data-child-emoji]").forEach((button) => {
  button.addEventListener("click", () => {
    childMessage.value = `${childMessage.value}${childMessage.value ? " " : ""}${button.dataset.childEmoji}`;
    profiles[0].typing = true;
    childMessage.focus();
  });
});

document.querySelector("[data-emoji-target]").addEventListener("click", () => {
  ownerMessage.value = `${ownerMessage.value}${ownerMessage.value ? " " : ""}♡`;
  ownerMessage.focus();
});

document.querySelector("#openInvite").addEventListener("click", () => {
  document.querySelector("#inviteCode").textContent = generateInviteCode();
  inviteDialog.showModal();
});

document.querySelector("#copyInvite").addEventListener("click", async () => {
  const code = document.querySelector("#inviteCode").textContent;
  try {
    await navigator.clipboard.writeText(code);
    showToast("Invite code copied.");
  } catch {
    showToast(`Invite code: ${code}`);
  }
});

function openReportDialog() {
  document.querySelector("#reportError").textContent = "";
  reportDialog.showModal();
}

document.querySelector("#openReport").addEventListener("click", openReportDialog);
document.querySelector(".child-report").addEventListener("click", openReportDialog);
document.querySelector("#openSafety").addEventListener("click", openReportDialog);

function closeReportDialog() {
  reportDialog.close();
}

document.querySelector("#closeReport").addEventListener("click", closeReportDialog);
document.querySelector("#keepUsingApp").addEventListener("click", closeReportDialog);

document.querySelector("#reportForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const type = document.querySelector("#problemType");
  const details = document.querySelector("#problemDetails");
  const error = document.querySelector("#reportError");

  if (!type.value) {
    error.textContent = "Please choose what happened.";
    type.focus();
    return;
  }

  const subject = encodeURIComponent(`CritterCare report: ${type.value}`);
  const body = encodeURIComponent(`${details.value.trim() || "No extra details were provided."}\n\nSent from the CritterCare report form.`);
  reportDialog.close();
  showToast("Opening your email app for help@crittercare.cc.");
  window.location.href = `mailto:help@crittercare.cc?subject=${subject}&body=${body}`;
});

document.querySelector("#conversationInfo").addEventListener("click", () => {
  showToast("Only Jamie and this child can read sent messages in this thread.");
});

renderProfiles();
renderOwnerConversation();
renderChildConversation();
