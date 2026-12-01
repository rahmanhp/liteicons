"use client";

import { useEffect, useId, useState } from "react";
import { Glyph } from "./glyph";
import { Tooltip } from "./tooltip";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  const tipId = useId();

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

  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  // Tooltip like the version chip's: on hover and keyboard focus (pointer devices). On touch, a tap just switches.
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-describedby={tipId}
        className="grid size-9 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-muted hover:text-fg"
      >
        <Glyph name={theme === "dark" ? "sun" : "moon"} size={18} />
      </button>
      <Tooltip id={tipId}>{theme === "dark" ? "Light mode" : "Dark mode"}</Tooltip>
    </span>
  );
}
