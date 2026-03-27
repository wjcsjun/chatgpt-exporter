function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("无法读取 Blob"));
    reader.readAsDataURL(blob);
  });
}

async function downloadContent({ filename, mimeType, content, saveAs = false }) {
  const blob = new Blob([content], {
    type: mimeType || "text/plain;charset=utf-8"
  });
  const url = await blobToDataUrl(blob);

  return new Promise((resolve) => {
    chrome.downloads.download(
      {
        url,
        filename,
        saveAs
      },
      (downloadId) => {
        const err = chrome.runtime.lastError;
        if (err) {
          resolve({ ok: false, error: err.message });
          return;
        }
        resolve({ ok: true, downloadId });
      }
    );
  });
}

async function saveMhtml(tabId, filenameHint) {
  const blob = await new Promise((resolve, reject) => {
    chrome.pageCapture.saveAsMHTML({ tabId }, (blob) => {
      const err = chrome.runtime.lastError;
      if (err) {
        reject(new Error(err.message));
        return;
      }
      if (!blob) {
        reject(new Error("未能生成 MHTML Blob"));
        return;
      }
      resolve(blob);
    });
  });

  const url = await blobToDataUrl(blob);
  const filename = filenameHint || `chatgpt-${Date.now()}.mhtml`;

  return await new Promise((resolve) => {
    chrome.downloads.download(
      {
        url,
        filename,
        saveAs: false
      },
      (downloadId) => {
        const err = chrome.runtime.lastError;
        if (err) {
          resolve({ ok: false, error: err.message });
          return;
        }
        resolve({ ok: true, downloadId, filename });
      }
    );
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "DOWNLOAD_FILE") {
    downloadContent(msg)
      .then(sendResponse)
      .catch((err) => sendResponse({ ok: false, error: err.message || String(err) }));
    return true;
  }

  if (msg.type === "SAVE_MHTML") {
    saveMhtml(msg.tabId, msg.filenameHint)
      .then(sendResponse)
      .catch((err) => sendResponse({ ok: false, error: err.message || String(err) }));
    return true;
  }
});
