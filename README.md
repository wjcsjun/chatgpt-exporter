# ChatGPT Exporter

[English](#english) | [中文](#中文)

---

<h2 id="english">English</h2>

### 🚀 Introduction
ChatGPT Exporter is a Chrome extension that allows you to easily export your current ChatGPT conversation history into various local formats, including Markdown, HTML, PDF, and MHTML. 

### ⚠️ Important Notice for Business Users
- **No Official Export**: Currently, ChatGPT does not natively support bulk exporting chat history from the **Business workspace**.
- **Data Loss Risk**: Be highly aware that if your Business account expires, you will **completely lose access to all your chat history** inside that workspace. 
**Therefore, using this extension is crucial for backing up your important business conversations to your local machine before you lose access.**

### ✨ Features
- **Multiple Formats**: Export conversations as cleanly formatted `.md` (Markdown), stylized `.html`, or raw data `.metadata.json`.
- **MHTML / PDF Clean Printing**: Save an exact offline replica of the chat via MHTML, or let the extension clean up the webpage UI for a perfect PDF print.
- **Auto-scroll Fetching**: Automatically scrolls through the page to load the entire conversation before capturing content.
- **Math Formula Cleanup**: Converts specific MathJax block delimiters (e.g., `\[` and `\]`) to standard `$$` symbols to ensure perfect math rendering in ordinary Markdown viewers.

### 📖 Usage
1. Open the specific ChatGPT conversation you wish to back up.
2. Click on the **ChatGPT Exporter** extension popup icon in your browser toolbar.
3. Select your desired settings (Auto-scroll, Math cleanup, etc.) and click Export.
4. The extension will gather all messages and prompt downloading your backup files.

### 📜 License
This project is licensed under the [MIT License](LICENSE).

---

<h2 id="中文">中文</h2>

### 🚀 简介
ChatGPT Exporter是一款 Chrome 浏览器扩展。它可以帮助你轻松将当前的 ChatGPT 聊天记录导出为 Markdown、HTML、PDF 和 MHTML 等多种本地文件格式，方便阅读和归档。

### ⚠️ Business（企业版 / 团队版）用户重要提示
- **官方不支持导出**：目前，ChatGPT 的官方数据导出功能**不支持**导出位于 **Business 空间（工作区）** 内的聊天记录。
- **账号过期的致命风险**：一旦您的 Business 企业账号过期、降级或被停用，您将**彻底无法访问**该空间内的所有历史对话。
**因此，对于依赖 ChatGPT 工作的个人和团队，强烈建议使用此插件，定期将重要的工作记录备份到本地，避免无可挽回的业务数据损失。**

### ✨ 主要功能
- **全格式支持**：一键导出干净排版的 `.md` (Markdown)、带样式的 `.html` 对话卡片网页，以及附加统计的 `.metadata.json`。
- **原生 MHTML 与高清 PDF**：支持保存包含完整资源的离线网页副本 (MHTML)，以及在后台自动清理干扰元素（侧边栏、输入框）后调用系统的 PDF 打印页面。
- **自动滚动加载长对话**：在提取文字前，扩展会自动模拟向下滑动，确保捕获未完全加载的长篇历史记录。
- **数学公式渲染修复**：自动清洗并替换块级数学公式定界符（将 `\[` 转换为 `$$`），确保导出的 MD 文件在使用其他 Markdown 编辑器时也能完美渲染公式。

### 📖 使用方法
1. 在浏览器中打开你想要备份的 ChatGPT 对话记录页面。
2. 点击右上角扩展栏的 **ChatGPT Exporter** 插件图标。
3. 根据界面提示，勾选对应功能（如自动加载完整聊天）并点击对应的导出按钮。
4. 插件会自动进行页面滚动抓取，随后触发系统下载，将文件安全保存到您的电脑中。

### 📜 开源协议
本项目采用 [MIT 协议](LICENSE) 开源。
