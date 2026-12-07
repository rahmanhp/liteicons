"use client";

import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import {
  DEFAULT_PACKAGE_MANAGER,
  PACKAGE_MANAGERS,
  PACKAGE_MANAGER_STORAGE_KEY,
  installCommand,
  isPackageManager,
  type PackageManager,
} from "@/lib/package-managers";
import { Glyph } from "./glyph";

// One pick for every install command: switching a tab switches them all, in other tabs of the browser too.
const CHANGE = "lite-icons:package-manager";

function readPackageManager(): PackageManager {
  try {
    const saved = localStorage.getItem(PACKAGE_MANAGER_STORAGE_KEY);
    return isPackageManager(saved) ? saved : DEFAULT_PACKAGE_MANAGER;
  } catch {
    return DEFAULT_PACKAGE_MANAGER;
  }
}

function subscribePackageManager(onChange: () => void) {
  const onStorage = (e: StorageEvent) => e.key === PACKAGE_MANAGER_STORAGE_KEY && onChange();
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function savePackageManager(pm: PackageManager) {
  try {
    localStorage.setItem(PACKAGE_MANAGER_STORAGE_KEY, pm);
  } catch {}
  window.dispatchEvent(new Event(CHANGE));
}

/**
 * An install command with npm / yarn / pnpm / bun tabs and a copy button. `packages` lists every package to
 * install, peer dependencies included. Tabs follow the WAI-ARIA tabs pattern: arrow keys, Home and End move
 * between them and select at once; only the selected tab is in the Tab order.
 */
export function InstallCommand({ packages, className = "" }: { packages: readonly string[]; className?: string }) {
  const pm = useSyncExternalStore(subscribePackageManager, readPackageManager, () => DEFAULT_PACKAGE_MANAGER);
  const command = installCommand(pm, packages);
  const [copied, setCopied] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const tabId = (p: PackageManager) => `${id}-${p}`;
  const panelId = `${id}-panel`;

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = PACKAGE_MANAGERS.indexOf(pm);
    const last = PACKAGE_MANAGERS.length - 1;
    const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    savePackageManager(PACKAGE_MANAGERS[next]);
    tabs.current[next]?.focus();
  };

  return (
    <div data-install-command className={`overflow-hidden rounded-lg border border-line bg-surface ${className}`}>
      <div className="flex items-center justify-between gap-2 border-b border-line py-1 pl-1.5 pr-1">
        <div role="tablist" aria-label="Package manager" className="flex gap-0.5">
          {PACKAGE_MANAGERS.map((p, i) => (
            <button
              key={p}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={tabId(p)}
              type="button"
              role="tab"
              aria-selected={p === pm}
              aria-controls={panelId}
              tabIndex={p === pm ? 0 : -1}
              onClick={() => savePackageManager(p)}
              onKeyDown={onKeyDown}
              className="h-7 rounded-md px-2.5 font-mono text-[12px] font-medium text-fg-muted transition-[background-color,color,box-shadow] duration-150 hover:text-fg aria-selected:bg-bg aria-selected:text-fg aria-selected:shadow-[0_0_0_1px_var(--line-strong)]"
            >
              {p}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(command);
              setCopied(true);
              setTimeout(() => setCopied(false), 1400);
            } catch {}
          }}
          aria-label={copied ? "Copied" : `Copy “${command}”`}
          className="grid size-8 shrink-0 place-items-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg"
        >
          <Glyph name={copied ? "check" : "copy"} size={16} />
        </button>
      </div>
      <div role="tabpanel" id={panelId} aria-labelledby={tabId(pm)} tabIndex={0} className="rounded-b-lg px-3 py-2.5">
        <code className="block font-mono text-[12.5px] leading-relaxed text-fg [overflow-wrap:anywhere]">{command}</code>
      </div>
    </div>
  );
}
