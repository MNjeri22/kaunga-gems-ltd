"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { investmentLinks, navigationLinks } from "./opportunities";
import { sitePath } from "./site-path";

export default function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [investmentsOpen, setInvestmentsOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const investmentsToggle = useRef<HTMLButtonElement>(null);
  const investments = useRef<HTMLDivElement>(null);

  function isCurrent(href: string) {
    return pathname.replace(/\/$/, "") === href.replace(/\/$/, "");
  }

  function closeNavigation() {
    setInvestmentsOpen(false);
    setOpen(false);
  }

  useEffect(() => {
    if (!open && !investmentsOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (investmentsOpen) {
        setInvestmentsOpen(false);
        investmentsToggle.current?.focus();
      } else {
        setOpen(false);
        toggle.current?.focus();
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (investmentsOpen && event.target instanceof Node && !investments.current?.contains(event.target)) {
        setInvestmentsOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, investmentsOpen]);

  return (
    <>
      <button ref={toggle} className="menu-toggle" type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-controls="primary-navigation" aria-expanded={open}
        onClick={() => open ? closeNavigation() : setOpen(true)}>
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
      <nav id="primary-navigation" aria-label="Main navigation" data-open={open}>
        {navigationLinks.map(([label, href]) => href === "/investment-opportunities/" ? (
          <div className="investment-navigation" key={href} ref={investments}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setInvestmentsOpen(false);
            }}>
            <button ref={investmentsToggle} className="investment-toggle" type="button"
              aria-expanded={investmentsOpen} aria-controls="investment-links"
              data-current={investmentLinks.some((link) => isCurrent(link.href))}
              onClick={() => setInvestmentsOpen(!investmentsOpen)}>
              {label}<span className="investment-chevron" aria-hidden="true" />
            </button>
            <ul id="investment-links" className="investment-links" hidden={!investmentsOpen}>
              {investmentLinks.map((link) => (
                <li key={link.href}>
                  <a href={sitePath(link.href)} aria-current={isCurrent(link.href) ? "page" : undefined} onClick={closeNavigation}>
                    <strong>{link.label}</strong>
                    <span>{link.summary}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <a key={href} href={sitePath(href)} aria-current={isCurrent(href) ? "page" : undefined}
            onClick={closeNavigation}>{label}</a>
        ))}
      </nav>
    </>
  );
}
