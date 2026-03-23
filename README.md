# ⛵ AI Chat Navigator

A dynamic, React-based Chrome extension engineered for LLM platforms (ChatGPT, Gemini) to solve the problem of lost context in long conversations. It injects a draggable, responsive sidebar that extracts and indexes conversation history in real-time, allowing users to bookmark and instantly navigate to specific prompts.

## ✨ Key Features
* **One-Click Auto-Scrolling:** Navigate complex, multi-turn chats instantly without manual scrolling.
* **Starred Prompts:** Bookmark important context via Chrome Local Storage for strict client-side persistence, eliminating backend database latency.
* **High-Performance Rendering:** Sustains 60 FPS during high-frequency token streaming by utilizing a custom DOM cache and a throttled `MutationObserver` to prevent layout thrashing.
* **100% State Mapping:** Utilizes a custom multi-stage waterfall ID generation system (prioritizing native DOM attributes with a bitwise string hashing fallback) to guarantee reliable UI tracking.
* **Custom UI/UX:** Features drag-and-drop repositioning, responsive window resizing, and dynamic tab filtering.

## 🛠️ Tech Stack
* **Frontend:** React.js, Tailwind CSS, JavaScript (ES6+)
* **Browser APIs:** Chrome Storage API, DOM Element API, MutationObserver

## 🚀 How to Install Locally
1. Clone this repository to your local machine.
2. Run `npm install` to install dependencies.
3. Run `npm run build` to generate the production build.
4. Open Google Chrome and navigate to `chrome://extensions/`.
5. Enable **Developer mode** in the top right corner.
6. Click **Load unpacked** and select the `build` (or `dist`) folder generated in step 3.
7. Open ChatGPT or Gemini to see the navigator in action!

---
[cite_start]*Built by Aniket Gupta[cite: 1].*