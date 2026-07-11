(() => {
  "use strict";

  const CONTACTS = [
    { id: "buddy", name: "Buddy", avatar: "🐶", vibe: ["🐾", "🦴", "🐕", "🎾", "😄", "❤️"] },
    { id: "momo", name: "Momo", avatar: "🐱", vibe: ["🐟", "🧶", "😻", "💤", "🐾", "✨"] },
    { id: "sparkle", name: "Sparkle", avatar: "🦄", vibe: ["🌈", "✨", "💖", "🌟", "🍭", "🎠"] },
    { id: "robo", name: "Robo", avatar: "🤖", vibe: ["🔧", "⚡️", "💾", "🔋", "🛠️", "📡"] },
    { id: "rex", name: "Rex", avatar: "🦕", vibe: ["🌿", "🦖", "🥚", "🌋", "🍃", "💥"] },
    { id: "zorp", name: "Zorp", avatar: "👽", vibe: ["🛸", "🌌", "⭐️", "🪐", "👾", "🔭"] },
  ];

  const GENERAL_REACTIONS = ["😂", "❤️", "👍", "🎉", "😮", "🤔", "😊", "🙌", "👋", "😴", "🥳", "😅"];

  const EMOJI_CATEGORIES = {
    "😀": [
      "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🥰", "😍", "😘",
      "😋", "😜", "🤪", "😎", "🤩", "😴", "😢", "😭", "😡", "😱",
      "🤔", "🙄", "😬", "😇", "🥳", "😴", "🤗", "😊", "🙃", "😉",
      "🤩", "🥹", "😏", "😒",
    ],
    "🐶": [
      "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯",
      "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🦄", "🐝",
      "🦋", "🐢", "🐙", "🦕", "🦖", "🐠", "🐳", "🦩", "🐿️", "🦔",
    ],
    "🍕": [
      "🍕", "🍔", "🌭", "🍟", "🌮", "🍦", "🍩", "🍪", "🎂", "🍭",
      "🍫", "🍿", "🍉", "🍓", "🍇", "🍌", "🍎", "🥕", "🧁", "🍰",
      "🥞", "🧀", "🍜", "🍦",
    ],
    "⚽️": [
      "⚽️", "🏀", "🎈", "🎮", "🎲", "🎨", "🎸", "🚀", "🚗", "🚲",
      "🛸", "⭐️", "🌈", "☀️", "🌙", "⛄️", "🎁", "🎉", "🎪", "🪁",
      "🧩", "🪀", "📚", "✏️",
    ],
    "❤️": [
      "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "💕", "💞",
      "💓", "💗", "💖", "💘", "💝", "✨", "⭐️", "🌟", "💫", "🔥",
      "👍", "👎", "👏", "🙌", "🤝", "✌️", "🤞", "👋",
    ],
  };

  const STORAGE_PREFIX = "emojichat_history_";

  const el = {
    home: document.getElementById("home-screen"),
    contactsGrid: document.getElementById("contacts-grid"),
    chatScreen: document.getElementById("chat-screen"),
    backBtn: document.getElementById("back-btn"),
    chatAvatar: document.getElementById("chat-avatar"),
    chatName: document.getElementById("chat-name"),
    messages: document.getElementById("messages"),
    typingIndicator: document.getElementById("typing-indicator"),
    typingAvatar: document.getElementById("typing-avatar"),
    draftInput: document.getElementById("draft-input"),
    backspaceBtn: document.getElementById("backspace-btn"),
    sendBtn: document.getElementById("send-btn"),
    keyboardTabs: document.getElementById("keyboard-tabs"),
    keyboardGrid: document.getElementById("keyboard-grid"),
  };

  let currentContact = null;
  let draftTokens = [];
  let typingTimeoutId = null;

  function loadHistory(contactId) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + contactId);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(contactId, history) {
    localStorage.setItem(STORAGE_PREFIX + contactId, JSON.stringify(history));
  }

  function renderContacts() {
    el.contactsGrid.innerHTML = "";
    CONTACTS.forEach((contact) => {
      const history = loadHistory(contact.id);
      const last = history[history.length - 1];

      const btn = document.createElement("button");
      btn.className = "contact-bubble";
      btn.setAttribute("aria-label", "Chat with " + contact.name);

      const avatar = document.createElement("div");
      avatar.className = "contact-avatar";
      avatar.textContent = contact.avatar;
      avatar.setAttribute("aria-hidden", "true");

      const name = document.createElement("div");
      name.className = "contact-name";
      name.textContent = contact.name;

      btn.appendChild(avatar);
      btn.appendChild(name);

      if (last) {
        const preview = document.createElement("div");
        preview.className = "contact-preview";
        preview.textContent = last.text;
        btn.appendChild(preview);
      }

      btn.addEventListener("click", () => openChat(contact));
      el.contactsGrid.appendChild(btn);
    });
  }

  function openChat(contact) {
    currentContact = contact;
    draftTokens = [];
    updateDraftDisplay();

    el.chatAvatar.textContent = contact.avatar;
    el.chatName.textContent = contact.name;
    el.typingAvatar.textContent = contact.avatar;
    el.typingIndicator.hidden = true;

    if (typingTimeoutId) {
      clearTimeout(typingTimeoutId);
      typingTimeoutId = null;
    }

    renderMessages(loadHistory(contact.id));

    el.chatScreen.classList.add("open");
    el.chatScreen.setAttribute("aria-hidden", "false");
  }

  function closeChat() {
    el.chatScreen.classList.remove("open");
    el.chatScreen.setAttribute("aria-hidden", "true");
    currentContact = null;
    if (typingTimeoutId) {
      clearTimeout(typingTimeoutId);
      typingTimeoutId = null;
    }
    renderContacts();
  }

  function renderMessages(history) {
    el.messages.innerHTML = "";
    history.forEach((msg) => appendMessageBubble(msg));
    scrollMessagesToBottom();
  }

  function appendMessageBubble(msg) {
    const bubble = document.createElement("div");
    bubble.className = "msg " + (msg.sender === "me" ? "mine" : "theirs");
    bubble.textContent = msg.text;
    el.messages.appendChild(bubble);
  }

  function scrollMessagesToBottom() {
    el.messages.scrollTop = el.messages.scrollHeight;
  }

  function addMessage(sender, text) {
    if (!currentContact) return;
    const history = loadHistory(currentContact.id);
    const msg = { sender, text, ts: Date.now() };
    history.push(msg);
    saveHistory(currentContact.id, history);
    appendMessageBubble(msg);
    scrollMessagesToBottom();
  }

  function updateDraftDisplay() {
    el.draftInput.value = draftTokens.join("");
  }

  function appendEmoji(emoji) {
    draftTokens.push(emoji);
    updateDraftDisplay();
  }

  function backspaceEmoji() {
    draftTokens.pop();
    updateDraftDisplay();
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generateReply(contact) {
    const pool = contact.vibe.concat(GENERAL_REACTIONS);
    const length = 1 + Math.floor(Math.random() * 4); // 1-4 emojis
    const parts = [];
    for (let i = 0; i < length; i++) {
      parts.push(pickRandom(pool));
    }
    return parts.join(" ");
  }

  function sendMessage() {
    if (!currentContact || draftTokens.length === 0) return;
    const text = draftTokens.join(" ");
    draftTokens = [];
    updateDraftDisplay();

    addMessage("me", text);

    const contact = currentContact;
    el.typingIndicator.hidden = false;
    scrollMessagesToBottom();

    const delay = 700 + Math.floor(Math.random() * 1100);
    typingTimeoutId = setTimeout(() => {
      typingTimeoutId = null;
      el.typingIndicator.hidden = true;
      if (currentContact === contact) {
        addMessage("them", generateReply(contact));
      }
    }, delay);
  }

  function renderKeyboard() {
    const categoryKeys = Object.keys(EMOJI_CATEGORIES);
    let activeCategory = categoryKeys[0];

    function renderGrid() {
      el.keyboardGrid.innerHTML = "";
      EMOJI_CATEGORIES[activeCategory].forEach((emoji) => {
        const btn = document.createElement("button");
        btn.className = "emoji-key";
        btn.type = "button";
        btn.textContent = emoji;
        btn.addEventListener("click", () => appendEmoji(emoji));
        el.keyboardGrid.appendChild(btn);
      });
    }

    el.keyboardTabs.innerHTML = "";
    categoryKeys.forEach((key) => {
      const tab = document.createElement("button");
      tab.className = "keyboard-tab" + (key === activeCategory ? " active" : "");
      tab.type = "button";
      tab.textContent = key;
      tab.addEventListener("click", () => {
        activeCategory = key;
        [...el.keyboardTabs.children].forEach((t) =>
          t.classList.toggle("active", t === tab)
        );
        renderGrid();
      });
      el.keyboardTabs.appendChild(tab);
    });

    renderGrid();
  }

  el.backBtn.addEventListener("click", closeChat);
  el.sendBtn.addEventListener("click", sendMessage);
  el.backspaceBtn.addEventListener("click", backspaceEmoji);
  el.draftInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  });

  renderKeyboard();
  renderContacts();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
