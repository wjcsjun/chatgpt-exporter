const statusEl = document.getElementById("status");
const exportAllBtn = document.getElementById("exportAll");
const exportPdfBtn = document.getElementById("exportPdf");
const saveMhtmlBtn = document.getElementById("saveMhtml");
const autoScrollEl = document.getElementById("autoScroll");
const cleanMathEl = document.getElementById("cleanMath");
const includeMetadataEl = document.getElementById("includeMetadata");

function setStatus(text) {
  statusEl.textContent = text || "";
}

function setBusy(isBusy) {
  exportAllBtn.disabled = isBusy;
  exportPdfBtn.disabled = isBusy;
  saveMhtmlBtn.disabled = isBusy;
}

async function getActiveChatTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    throw new Error("找不到当前标签页");
  }

  const url = tab.url || "";
  if (
    !url.startsWith("https://chatgpt.com/") &&
    !url.startsWith("https://chat.openai.com/")
  ) {
    throw new Error("当前页面不是 ChatGPT");
  }

  return tab;
}

async function ensureContentScript(tabId) {
  try {
    const pong = await chrome.tabs.sendMessage(tabId, { type: "PING" });
    if (pong && pong.ok) {
      return;
    }
  } catch (err) {
    // ignore
  }

  await chrome.scripting.executeScript({
    target: { tabId },
    files: ["content.js"]
  });

  const pong = await chrome.tabs.sendMessage(tabId, { type: "PING" });
  if (!pong || !pong.ok) {
    throw new Error("content script 注入失败");
  }
}

async function exportAll() {
  try {
    setBusy(true);
    setStatus("正在抓取当前聊天...");

    const tab = await getActiveChatTab();
    await ensureContentScript(tab.id);

    const response = await chrome.tabs.sendMessage(tab.id, {
      type: "EXPORT_CHAT_BUNDLE",
      options: {
        autoScroll: autoScrollEl.checked,
        cleanMath: cleanMathEl.checked,
        includeMetadata: includeMetadataEl.checked
      }
    });

    if (!response || !response.ok) {
      throw new Error(response?.error || "导出失败");
    }

    const files = response.files || [];
    if (!files.length) {
      throw new Error("没有可导出的文件");
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setStatus(`正在保存文件 ${i + 1}/${files.length}：${file.filename}`);

      const result = await chrome.runtime.sendMessage({
        type: "DOWNLOAD_FILE",
        filename: file.filename,
        mimeType: file.mimeType,
        content: file.content,
        saveAs: false
      });

      if (!result || !result.ok) {
        throw new Error(result?.error || `下载失败：${file.filename}`);
      }
    }

    setStatus(`已导出 ${files.length} 个文件`);
  } catch (err) {
    setStatus(`错误：${err.message || String(err)}`);
  } finally {
    setBusy(false);
  }
}

async function exportPdf() {
  try {
    setBusy(true);
    setStatus("正在准备当前页面打印...");

    const tab = await getActiveChatTab();
    await ensureContentScript(tab.id);

    const response = await chrome.tabs.sendMessage(tab.id, {
      type: "PRINT_CURRENT_PAGE",
      options: {
        autoScroll: autoScrollEl.checked
      }
    });

    if (!response || !response.ok) {
      throw new Error(response?.error || "打印失败");
    }

    setStatus("已打开打印对话框，请选择 Save as PDF。");
  } catch (err) {
    setStatus(`错误：${err.message || String(err)}`);
  } finally {
    setBusy(false);
  }
}

async function saveMhtml() {
  try {
    setBusy(true);
    setStatus("正在保存当前页面为 MHTML...");

    const tab = await getActiveChatTab();

    const title = (tab.title || "chatgpt-chat")
      .replace(/[\\/:*?"<>|]/g, "_")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120);

    const result = await chrome.runtime.sendMessage({
      type: "SAVE_MHTML",
      tabId: tab.id,
      filenameHint: `${title}.mhtml`
    });

    if (!result || !result.ok) {
      throw new Error(result?.error || "保存 MHTML 失败");
    }

    setStatus(`已保存：${result.filename}`);
  } catch (err) {
    setStatus(`错误：${err.message || String(err)}`);
  } finally {
    setBusy(false);
  }
}


exportAllBtn.addEventListener("click", exportAll);
exportPdfBtn.addEventListener("click", exportPdf);
saveMhtmlBtn.addEventListener("click", saveMhtml);
