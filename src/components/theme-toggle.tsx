"use client";

import { useEffect, useState } from "react";
import { Glyph } from "./glyph";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    // Switch instantly: without this, every element's color transition runs at once and the page flickers.
    // Off-screen sections use content-visibility:auto and would only restyle (and animate) later, while
    // scrolling, so they are made visible for the switch too.
    const freeze = document.createElement("style");
    freeze.textContent = "*,*::before,*::after{transition:none!important;content-visibility:visible!important}";
    document.head.appendChild(freeze);
    document.documentElement.dataset.theme = next;
    void document.body.offsetHeight; // apply the new colors while transitions are off
    requestAnimationFrame(() => requestAnimationFrame(() => freeze.remove()));
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      className="grid size-9 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-muted hover:text-fg"
    >
      <Glyph name={theme === "dark" ? "sun" : "moon"} size={18} />
    </button>
  );
}
