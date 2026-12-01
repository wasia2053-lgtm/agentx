/* Starline Auto Gallery demo assistant. API-backed widget.
   Sends the conversation to /api/demo-chat (a Vercel function that
   holds the key). The browser never sees any key. Conversation lives
   in memory only. Nothing is stored. Session cap: 10 user messages,
   enforced here and again on the server.
   Copy rule: short sentences, plain words, no em-dashes. */
(function () {
  "use strict";

  if (typeof document === "undefined") return;

  var PHONE = "(713) 555-0162";
  var HVAC_DEMO = "https://agentxwebsolutions.com/chatbot-demo";
  var LIMIT_MSG = "That is the end of this short demo. If you would like the full version for your own lot, book a free call with AgentX and we will map it out: https://calendly.com/wasia2053/30min";
  var SETUP_MSG = "The live AI part of this demo is not switched on yet, so I cannot chat properly right now. You can still reach the Starline team on " + PHONE + ". Or try the HVAC demo, which answers on the spot: " + HVAC_DEMO;
  var ERROR_MSG = "Sorry, something hiccuped on my side just now. Give it another try in a moment, or call the team on " + PHONE + ". The HVAC demo also answers on the spot: " + HVAC_DEMO;
  var GREETING = "Hi, welcome to Starline Auto Gallery. Ask me about the cars on the lot, financing, trade-ins, or booking a test drive. What are you looking for?";
  var STARTER_CHIPS = ["What cars do you have?", "How does financing work?", "Book a test drive"];
  var MAX_USER_MSGS = 10;

  var CSS = [
    ".slx{position:fixed;right:20px;bottom:20px;z-index:80;font-family:'Inter Tight','Helvetica Neue',Arial,sans-serif}",
    ".slx-launch{display:inline-flex;align-items:center;gap:10px;background:#111113;color:#f4f4f2;border:1px solid rgba(255,255,255,.22);border-radius:99px;padding:15px 22px;font:inherit;font-size:15.5px;font-weight:600;cursor:pointer;box-shadow:0 14px 34px rgba(0,0,0,.45);transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .3s,background .3s}",
    ".slx-launch svg{width:20px;height:20px;color:#e8b34b}",
    ".slx-launch:hover{transform:translateY(-2px);background:#1b1b1e}",
    ".slx.open .slx-launch{opacity:0;transform:scale(.85);pointer-events:none}",
    ".slx-panel{position:absolute;right:0;bottom:0;width:min(384px,calc(100vw - 32px));height:min(560px,calc(100dvh - 100px));background:#0b0b0d;border:1px solid rgba(255,255,255,.16);border-radius:22px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.6);opacity:0;transform:translateY(14px) scale(.97);transform-origin:bottom right;pointer-events:none;transition:opacity .45s cubic-bezier(.65,0,.15,1),transform .45s cubic-bezier(.65,0,.15,1)}",
    ".slx.open .slx-panel{opacity:1;transform:none;pointer-events:auto}",
    ".slx-head{display:flex;align-items:center;gap:11px;padding:15px 16px;background:#101013;border-bottom:1px solid rgba(255,255,255,.1);color:#f3f3f1}",
    ".slx-star{width:38px;height:38px;flex:none;background:#e8b34b;border-radius:11px;display:grid;place-items:center}",
    ".slx-star svg{width:20px;height:20px}",
    ".slx-ht b{display:block;font-size:15.5px;font-weight:650;line-height:1.2;color:#f3f3f1}",
    ".slx-ht i{font-style:normal;font-size:12px;color:#8c8c92}",
    ".slx-x{margin-left:auto;background:none;border:0;color:#8c8c92;cursor:pointer;padding:6px;display:grid;place-items:center}",
    ".slx-x:hover{color:#fff}",
    ".slx-x svg{width:16px;height:16px}",
    ".slx-msgs{flex:1;overflow-y:auto;padding:16px 14px 8px;display:flex;flex-direction:column;gap:9px;background:#070708;scrollbar-width:thin}",
    ".slx-msg{max-width:85%;padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.55;animation:slxin .35s cubic-bezier(.22,1,.36,1)}",
    ".slx-msg.bot{background:#17171a;border:1px solid rgba(255,255,255,.09);border-bottom-left-radius:5px;color:#f3f3f1;align-self:flex-start}",
    ".slx-msg.user{background:#e8b34b;color:#1a1206;border-bottom-right-radius:5px;align-self:flex-end;font-weight:550}",
    ".slx-msg a{color:#e8b34b;text-decoration:underline;text-underline-offset:2px;word-break:break-all}",
    ".slx-msg.user a{color:#1a1206}",
    "@keyframes slxin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}",
    ".slx-typing{display:inline-flex;gap:5px;padding:13px 15px}",
    ".slx-typing span{width:7px;height:7px;border-radius:50%;background:#8c8c92;animation:slxdot 1.1s infinite}",
    ".slx-typing span:nth-child(2){animation-delay:.15s}",
    ".slx-typing span:nth-child(3){animation-delay:.3s}",
    "@keyframes slxdot{0%,60%,100%{transform:none;opacity:.45}30%{transform:translateY(-4px);opacity:1}}",
    ".slx-chips{display:flex;flex-wrap:wrap;gap:7px;padding:8px 14px 6px;background:#070708}",
    ".slx-chips:empty{padding:0}",
    ".slx-chip{background:transparent;border:1px solid rgba(255,255,255,.25);color:#f3f3f1;border-radius:99px;padding:7px 13px;font:inherit;font-size:13px;font-weight:550;cursor:pointer;transition:background .25s,color .25s,border-color .25s}",
    ".slx-chip:hover{background:#f3f3f1;color:#050506;border-color:transparent}",
    ".slx-bar{display:flex;gap:9px;padding:11px 12px;border-top:1px solid rgba(255,255,255,.1);background:#0b0b0d}",
    ".slx-in{flex:1;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);border-radius:99px;padding:11px 15px;font:inherit;font-size:14.5px;color:#f3f3f1;outline:none}",
    ".slx-in:focus{border-color:#e8b34b}",
    ".slx-in::placeholder{color:#71717a}",
    ".slx-send{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:#e8b34b;color:#1a1206;display:grid;place-items:center;cursor:pointer}",
    ".slx-send svg{width:18px;height:18px}"
  ].join("\n");
  var style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  var BUBBLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
  var SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>';
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24" fill="#1a1206" aria-hidden="true"><path d="M12 2.5 14.3 8l5.7.5-4.3 3.8 1.3 5.6L12 15.2l-5 2.7 1.3-5.6L4 8.5 9.7 8z"/></svg>';

  var root = document.createElement("div");
  root.className = "slx";
  root.innerHTML =
    '<button class="slx-launch" aria-label="Open chat">' + BUBBLE + '<span>Chat with us</span></button>' +
    '<div class="slx-panel" role="dialog" aria-label="Starline Auto Gallery chat">' +
      '<div class="slx-head"><span class="slx-star">' + STAR + '</span>' +
        '<div class="slx-ht"><b>Starline Auto Gallery</b><i>Ask about cars, finance or trade-ins.</i></div>' +
        '<button class="slx-x" aria-label="Close chat">' + X + '</button></div>' +
      '<div class="slx-msgs"></div>' +
      '<div class="slx-chips"></div>' +
      '<form class="slx-bar"><input class="slx-in" type="text" placeholder="Type your message..." autocomplete="off" aria-label="Type your message">' +
        '<button class="slx-send" type="submit" aria-label="Send message">' + SEND + '</button></form>' +
    '</div>';
  document.body.appendChild(root);

  var launch = root.querySelector(".slx-launch"),
      msgs = root.querySelector(".slx-msgs"),
      chipsBox = root.querySelector(".slx-chips"),
      form = root.querySelector(".slx-bar"),
      input = root.querySelector(".slx-in"),
      opened = false, greeted = false, busy = false,
      history = [], userCount = 0, limitShown = false;

  function esc(t) {
    return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function linkify(t) {
    return esc(t)
      .replace(/(https?:\/\/[^\s<]+)/g, function (u) {
        var tail = "";
        if (/[.,;:!?\)]$/.test(u)) { tail = u.slice(-1); u = u.slice(0, -1); }
        return '<a href="' + u + '" target="_blank" rel="noopener">' + u.replace(/^https?:\/\//, "") + '</a>' + tail;
      })
      .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');
  }
  function scrollDown() { requestAnimationFrame(function () { msgs.scrollTo({ top: msgs.scrollHeight, behavior: "smooth" }); }); }

  function addMsg(text, who) {
    var d = document.createElement("div");
    d.className = "slx-msg " + who;
    d.innerHTML = linkify(text);
    msgs.appendChild(d);
    scrollDown();
    return d;
  }
  function typing() {
    var d = document.createElement("div");
    d.className = "slx-msg bot slx-typing";
    d.innerHTML = "<span></span><span></span><span></span>";
    msgs.appendChild(d);
    scrollDown();
    return d;
  }
  function setChips(list) {
    chipsBox.innerHTML = "";
    (list || []).forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "slx-chip"; b.textContent = c;
      b.addEventListener("click", function () { send(c); });
      chipsBox.appendChild(b);
    });
  }

  function send(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    addMsg(text, "user");
    setChips([]);
    input.value = "";
    userCount += 1;
    history.push({ role: "user", content: text });

    if (userCount > MAX_USER_MSGS) {
      if (!limitShown) { limitShown = true; addMsg(LIMIT_MSG, "bot"); }
      return;
    }

    busy = true;
    var t = typing();
    fetch("/api/demo-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-16), count: userCount })
    }).then(function (res) {
      if (!res.ok) throw new Error("bad status");
      return res.json();
    }).then(function (data) {
      t.remove();
      busy = false;
      if (data && data.reply) {
        history.push({ role: "assistant", content: data.reply });
        addMsg(data.reply, "bot");
      } else if (data && data.error === "not_configured") {
        addMsg(SETUP_MSG, "bot");
      } else {
        addMsg(ERROR_MSG, "bot");
      }
    }).catch(function () {
      t.remove();
      busy = false;
      addMsg(ERROR_MSG, "bot");
    });
  }

  function openChat() {
    opened = true;
    root.classList.add("open");
    if (!greeted) {
      greeted = true;
      history.push({ role: "assistant", content: GREETING });
      addMsg(GREETING, "bot");
      setChips(STARTER_CHIPS);
    }
    if (window.innerWidth > 900) setTimeout(function () { input.focus(); }, 350);
  }
  function closeChat() { opened = false; root.classList.remove("open"); }

  window.openStarlineChat = openChat;
  launch.addEventListener("click", function () { opened ? closeChat() : openChat(); });
  root.querySelector(".slx-x").addEventListener("click", closeChat);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && opened) closeChat(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });
})();
