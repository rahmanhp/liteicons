"use client";

import { useCallback, useRef, useState } from "react";
import { Glyph } from "./glyph";

type ToastMessage = { text: string; tone: "success" | "error"; id: number };

export function useToast() {
  const [message, setMessage] = useState<ToastMessage | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((text: string, tone: ToastMessage["tone"] = "success") => {
    clearTimeout(timer.current);
    setMessage({ text, tone, id: Date.now() });
    timer.current = setTimeout(() => setMessage(null), 2200);
  }, []);
  return { message, show };
}

export function Toast({ message }: { message: ToastMessage | null }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      {message && (
        <div
          key={message.id}
          className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2.5 text-[13px] font-medium text-inverse shadow-pop motion-safe:animate-[toast-in_200ms_var(--ease-out-soft)]"
        >
          {message.tone === "success" && <Glyph name="check" size={16} />}
          {message.text}
        </div>
      )}
    </div>
  );
}
