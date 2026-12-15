"use client";

import { sitePath } from "./site-path";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const entries = [
  ["Home", "/"],
  ["About", "/about/"],
  ["Gemstones", "/#gemstones"],
  ["Gold", "/#gold"],
  ["Investor Relations", "/#investors"],
  ["Media", "/#media"],
  ["Contact", "#contact"],
];

export default function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button ref={toggle} className="menu-toggle" type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-controls="primary-navigation" aria-expanded={open}
        onClick={() => setOpen(!open)}>
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
      <nav id="primary-navigation" aria-label="Main navigation" data-open={open}>
        {entries.map(([label, href]) => (
          <a key={href} href={sitePath(href)} aria-current={href.replace(/\/$/, "") === pathname.replace(/\/$/, "") ? "page" : undefined}
            onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
    </>
  );
}
