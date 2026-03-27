function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function render(data) {
  const app = document.getElementById("app");
  const msgs = (data.messages || []).map((msg) => `
    <section class="msg">
      <div class="role">${msg.role === "user" ? "用户" : "ChatGPT"}</div>
      <div class="content">${escapeHtml(msg.content)}</div>
    </section>
  `).join("");

  app.innerHTML = `
    <h1>${escapeHtml(data.title || "Chat Export")}</h1>
    <div class="meta">
      导出时间：${escapeHtml(data.exportedAt || "")}<br>
      页面地址：${escapeHtml(data.url || "")}
    </div>
    ${msgs}
  `;

  setTimeout(() => window.print(), 300);
}

chrome.storage.local.get(["printPayload"], (res) => {
  render(res.printPayload || {});
});
