// import React from "react";
import { createRoot } from "react-dom/client";
import Sidebar from "./components/Sidebar";
import "./index.css";

console.log("AI Chat Navigator content script loaded");

function injectSidebar() {
  if (document.getElementById("ai-chat-navigator-root")) return;

  const container = document.createElement("div");
  container.id = "ai-chat-navigator-root";

  container.style.position = "fixed";
  container.style.top = "0";
  container.style.right = "0";
  container.style.zIndex = "999999";

  document.body.appendChild(container);

  const root = createRoot(container);
  root.render(<Sidebar />);

  console.log("Sidebar injected");
}

const observer = new MutationObserver(() => {
  if (document.body && !document.getElementById("ai-chat-navigator-root")) {
    injectSidebar();
  }
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true
});