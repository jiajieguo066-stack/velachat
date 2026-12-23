(function () {
  if (window.__VELA_WIDGET__) return;
  window.__VELA_WIDGET__ = true;

  var current = document.currentScript;
  if (!current) {
    var scripts = document.querySelectorAll('script[data-agent-id]');
    current = scripts[scripts.length - 1];
  }
  if (!current) return;

  var agentId = current.getAttribute("data-agent-id");
  if (!agentId) return;
  var origin = new URL(current.src, window.location.href).origin;
  var locale = (navigator.language || "en").slice(0, 2);

  var style = document.createElement("style");
  style.textContent = [
    ".vela-bubble{position:fixed;z-index:2147483000;width:58px;height:58px;border:0;border-radius:999px;cursor:pointer;box-shadow:0 16px 40px rgba(20,24,32,.22);display:flex;align-items:center;justify-content:center;color:#fff;transition:transform .18s ease}",
    ".vela-bubble:hover{transform:translateY(-2px)}",
    ".vela-frame{position:fixed;z-index:2147483000;width:min(392px,calc(100vw - 24px));height:min(640px,calc(100vh - 108px));border:0;border-radius:22px;overflow:hidden;box-shadow:0 24px 80px rgba(20,24,32,.28);background:#fff}",
    "@media (max-width:640px){.vela-frame{right:12px!important;left:12px!important;width:auto;bottom:84px;height:min(72vh,640px)}}"
  ].join("");
  document.head.appendChild(style);

  var bubble = document.createElement("button");
  bubble.className = "vela-bubble";
  bubble.setAttribute("aria-label", "Open chat");
  bubble.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7A2.5 2.5 0 0 1 16.5 16H10l-4.2 3.2A.6.6 0 0 1 5 18.7V6.5Z"/></svg>';

  var frame = document.createElement("iframe");
  frame.className = "vela-frame";
  frame.title = "Chat";
  frame.src = origin + "/embed/" + encodeURIComponent(agentId) + "?lang=" + encodeURIComponent(locale);
  frame.style.display = "none";

  function place(position) {
    var right = position !== "left";
    bubble.style.bottom = "22px";
    frame.style.bottom = "92px";
    bubble.style.right = right ? "22px" : "auto";
    bubble.style.left = right ? "auto" : "22px";
    frame.style.right = right ? "22px" : "auto";
    frame.style.left = right ? "auto" : "22px";
  }

  place("right");
  bubble.style.background = "#1F6FEB";

  fetch(origin + "/api/widget/" + encodeURIComponent(agentId))
    .then(function (r) { return r.json(); })
    .then(function (cfg) {
      if (cfg && cfg.widget) {
        bubble.style.background = cfg.widget.primary_color || "#1F6FEB";
        place(cfg.widget.position || "right");
      }
    })
    .catch(function () {});

  var open = false;
  bubble.addEventListener("click", function () {
    open = !open;
    frame.style.display = open ? "block" : "none";
    bubble.setAttribute("aria-label", open ? "Close chat" : "Open chat");
  });

  document.body.appendChild(frame);
  document.body.appendChild(bubble);
})();
