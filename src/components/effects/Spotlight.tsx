"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * A soft stage light that follows the mouse anywhere over its children. The light is fixed to the
 * viewport and sits behind the content, so it lights every section the cursor passes over.
 * Hidden on touch screens (no cursor to follow).
 */
export function Spotlight({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointerMove(e: PointerEvent) {
      if (e.pointerType !== "mouse" || !ref.current) return;
      ref.current.style.setProperty("--x", `${e.clientX}px`);
      ref.current.style.setProperty("--y", `${e.clientY}px`);
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  return (
    <div className={cn("relative isolate", className)}>
      <div
        ref={ref}
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 [@media(hover:none)]:hidden"
        style={{
          background:
            "radial-gradient(650px circle at var(--x, 50%) var(--y, 42%), rgb(255 255 255 / 0.13), transparent 60%)",
        }}
      />
      {children}
    </div>
  );
}
