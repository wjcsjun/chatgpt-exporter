function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sanitizeFilename(name) {
  return (name || "chatgpt-chat")
    .replace(/[\\/:*?"<>|]/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function nowIsoString() {
  return new Date().toISOString();
}

function getConversationTitle() {
  const candidates = [
    document.querySelector("main h1"),
    document.querySelector("header h1"),
    document.querySelector("title")
  ];

  for (const el of candidates) {
    const text = (el?.innerText || el?.textContent || "").trim();
    if (text) {
      return sanitizeFilename(text);
    }
  }

  return "chatgpt-chat";
}

function getPageUrl() {
  return window.location.href;
}

function normalizeMathDelimiters(text) {
  const lines = text.split("\n");
  const out = [];
  let inFence = false;

  for (let line of lines) {
    const trimmed = line.trim();

    if (/^```/.test(trimmed) || /^~~~/.test(trimmed)) {
      inFence = !inFence;
      out.push(line);
      continue;
    }

    if (!inFence) {
      if (
        trimmed === "[" ||
        trimmed === "]" ||
        trimmed === "\\[" ||
        trimmed === "\\]"
      ) {
        out.push("$$");
        continue;
      }

      line = line.replace(/^[ \t]*[•·][ \t]*/, "");
      line = line.replace(/[ \t]*↩[ \t]*$/g, "");
    }

    out.push(line);
  }

  return out.join("\n");
}

function collectMessageNodes() {
  let nodes = Array.from(document.querySelectorAll("article"));
  if (nodes.length > 0) {
    return nodes.filter((el) => (el.innerText || "").trim().length > 0);
  }

  nodes = Array.from(document.querySelectorAll("[data-message-author-role]"));
  if (nodes.length > 0) {
    return nodes.filter((el) => (el.innerText || "").trim().length > 0);
  }

  return [];
}

function isProbablyUserMessage(el) {
  const role = el.getAttribute("data-message-author-role");
  if (role === "user") return true;
  if (role === "assistant") return false;

  const roleContainer = el.querySelector("[data-message-author-role]");
  if (roleContainer) {
    const r = roleContainer.getAttribute("data-message-author-role");
    if (r === "user") return true;
    if (r === "assistant") return false;
  }

  const text = (el.innerText || "").trim();
  const firstLine = text.split("\n")[0] || "";
  if (/^(You|你|用户)\b/.test(firstLine)) return true;

  return false;
}

function uniqueMessages(messages) {
  const seen = new Set();
  const out = [];

  for (const msg of messages) {
    const key = `${msg.role}:::${msg.content}`;
    if (!msg.content.trim()) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(msg);
  }

  return out;
}

function textFromNode(node) {
  return (node.innerText || node.textContent || "").trim();
}

function extractMessages(options = {}) {
  const nodes = collectMessageNodes();
  const messages = [];

  for (const node of nodes) {
    let content = textFromNode(node);
    if (!content) continue;

    if (options.cleanMath) {
      content = normalizeMathDelimiters(content);
    }

    messages.push({
      role: isProbablyUserMessage(node) ? "user" : "assistant",
      content
    });
  }

  return uniqueMessages(messages);
}

function messagesToMarkdown(messages, title) {
  const parts = [];
  parts.push(`# ${title}`);
  parts.push("");

  for (const msg of messages) {
    parts.push(`## ${msg.role === "user" ? "用户" : "ChatGPT"}`);
    parts.push("");
    parts.push(msg.content);
    parts.push("");
  }

  return parts.join("\n");
}

function messagesToHtml(messages, title, metadata) {
  const cards = messages.map((msg) => {
    const heading = msg.role === "user" ? "用户" : "ChatGPT";
    return `
      <section class="msg ${msg.role}">
        <div class="role">${heading}</div>
        <pre class="plain">${escapeHtml(msg.content)}</pre>
      </section>
    `;
  }).join("\n");

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 960px;
      margin: 0 auto;
      padding: 24px;
      line-height: 1.6;
      color: #111;
      background: #fff;
    }
    h1 {
      margin-top: 0;
      font-size: 28px;
      border-bottom: 1px solid #ddd;
      padding-bottom: 12px;
    }
    .meta {
      color: #666;
      font-size: 13px;
      margin-bottom: 24px;
      line-height: 1.7;
    }
    .msg {
      border: 1px solid #ddd;
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
    }
    .msg.user {
      background: #fafafa;
    }
    .msg.assistant {
      background: #ffffff;
    }
    .role {
      font-size: 13px;
      font-weight: bold;
      margin-bottom: 10px;
      color: #444;
    }
    .plain {
      margin: 0;
      white-space: pre-wrap;
      word-break: break-word;
      font-family: inherit;
      background: transparent;
    }
    code, pre {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <div class="meta">
    <div>导出时间：${escapeHtml(metadata.exportedAt)}</div>
    <div>页面地址：${escapeHtml(metadata.url)}</div>
    <div>消息数量：${escapeHtml(String(metadata.messageCount))}</div>
  </div>
  ${cards}
</body>
</html>`;
}

function buildMetadata(title, messages) {
  return {
    title,
    url: getPageUrl(),
    exportedAt: nowIsoString(),
    messageCount: messages.length,
    roles: {
      user: messages.filter((m) => m.role === "user").length,
      assistant: messages.filter((m) => m.role === "assistant").length
    },
    userAgent: navigator.userAgent
  };
}

async function autoScrollToLoadAll() {
  let stableRounds = 0;
  let previousHeight = -1;
  let previousCount = -1;

  for (let i = 0; i < 50; i++) {
    window.scrollTo(0, 0);
    await sleep(250);

    const currentCount = collectMessageNodes().length;
    const currentHeight = document.documentElement.scrollHeight;

    window.scrollTo(0, document.documentElement.scrollHeight);
    await sleep(800);

    const newCount = collectMessageNodes().length;
    const newHeight = document.documentElement.scrollHeight;

    if (newCount === previousCount && newHeight === previousHeight) {
      stableRounds += 1;
    } else {
      stableRounds = 0;
    }

    previousCount = newCount || currentCount;
    previousHeight = newHeight || currentHeight;

    if (stableRounds >= 2) {
      break;
    }
  }

  window.scrollTo(0, 0);
  await sleep(150);
}

async function exportChatBundle(options = {}) {
  if (options.autoScroll) {
    await autoScrollToLoadAll();
  }

  const title = getConversationTitle();
  const baseName = sanitizeFilename(title);
  const messages = extractMessages(options);

  if (!messages.length) {
    throw new Error("没有找到聊天内容");
  }

  const metadata = buildMetadata(title, messages);

  const files = [
    {
      filename: `${baseName}.md`,
      mimeType: "text/markdown;charset=utf-8",
      content: messagesToMarkdown(messages, title)
    },
    {
      filename: `${baseName}.html`,
      mimeType: "text/html;charset=utf-8",
      content: messagesToHtml(messages, title, metadata)
    }
  ];

  if (options.includeMetadata) {
    files.push({
      filename: `${baseName}.metadata.json`,
      mimeType: "application/json;charset=utf-8",
      content: JSON.stringify(metadata, null, 2)
    });
  }

  return {
    ok: true,
    files
  };
}

function ensurePrintStyle() {
  let style = document.getElementById("chatgpt-exporter-print-style");
  if (style) return;

  style = document.createElement("style");
  style.id = "chatgpt-exporter-print-style";
  style.textContent = `
    @media print {
      nav, aside, header, footer {
        display: none !important;
      }

      form, textarea, button, [role="button"] {
        display: none !important;
      }

      [data-testid="composer-root"],
      .sticky,
      .fixed {
        display: none !important;
      }

      body {
        background: #fff !important;
      }

      main {
        width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        padding: 0 !important;
      }

      article {
        break-inside: avoid;
        page-break-inside: avoid;
      }
    }
  `;
  document.head.appendChild(style);
}

async function printCurrentPage(options = {}) {
  if (options.autoScroll) {
    await autoScrollToLoadAll();
  }

  ensurePrintStyle();
  await sleep(200);

  window.print();

  return { ok: true };
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "PING") {
    sendResponse({ ok: true });
    return;
  }

  if (msg.type === "EXPORT_CHAT_BUNDLE") {
    exportChatBundle(msg.options || {})
      .then((result) => sendResponse(result))
      .catch((err) => {
        sendResponse({ ok: false, error: err.message || String(err) });
      });
    return true;
  }

  if (msg.type === "PRINT_CURRENT_PAGE") {
    printCurrentPage(msg.options || {})
      .then((result) => sendResponse(result))
      .catch((err) => {
        sendResponse({ ok: false, error: err.message || String(err) });
      });
    return true;
  }
});
