"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useToast } from "./Toast";

type Command = {
  label: string;
  hint: string;
  run: () => void;
};

export function SiteChrome({
  children,
  onToggleTheme,
}: {
  children: ReactNode;
  onToggleTheme: () => void;
}) {
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("#services");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [cmdSel, setCmdSel] = useState(0);
  const [topVisible, setTopVisible] = useState(false);
  const [bottomVisible, setBottomVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMac, setIsMac] = useState(true);
  const cmdInputRef = useRef<HTMLInputElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);

  const go = useCallback((id: string) => {
    document.querySelector(id)?.scrollIntoView();
  }, []);

  const commands: Command[] = useMemo(
    () => [
      { label: "Go to Services", hint: "section", run: () => go("#services") },
      { label: "Build your blueprint", hint: "section", run: () => go("#blueprint") },
      { label: "See selected work", hint: "section", run: () => go("#work") },
      { label: "How we work", hint: "section", run: () => go("#process") },
      {
        label: "Start a project",
        hint: "section",
        run: () => {
          go("#contact");
          window.setTimeout(() => {
            document.getElementById("name")?.focus({ preventScroll: true });
          }, 600);
        },
      },
      { label: "Toggle light / dark theme", hint: "action", run: onToggleTheme },
      {
        label: "Copy email address",
        hint: "action",
        run: () => {
          void navigator.clipboard
            ?.writeText("hello@codeledger.org")
            .then(() => toast("Email copied to clipboard."));
        },
      },
      { label: "Back to top", hint: "action", run: () => window.scrollTo({ top: 0 }) },
      {
        label: "sudo make me an ERP",
        hint: "easter egg",
        run: () => {
          go("#blueprint");
          toast("Permission granted. Start picking modules.");
        },
      },
    ],
    [go, onToggleTheme, toast]
  );

  const filtered = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    return commands.filter((c) => c.label.toLowerCase().includes(q));
  }, [commands, cmdQuery]);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
  }, []);

  useEffect(() => {
    document.documentElement.classList.add("js");

    const revealer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            revealer.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => revealer.observe(el));

    const sectionObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          setActive(`#${e.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("main section").forEach((s) => sectionObs.observe(s));

    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? y / max : 0;
      setScrolled(y > 20);
      setProgress(p);
      setTopVisible(y > 500);
      setBottomVisible(max - y > 900);
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(144.5 * (1 - p));
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
      const glow = document.querySelector(".bg-glow") as HTMLElement | null;
      const onMove = (e: PointerEvent) => {
        glow?.style.setProperty("--mx", `${e.clientX}px`);
        glow?.style.setProperty("--my", `${e.clientY}px`);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => {
        revealer.disconnect();
        sectionObs.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("pointermove", onMove);
      };
    }

    return () => {
      revealer.disconnect();
      sectionObs.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape" && cmdOpen) {
        setCmdOpen(false);
      } else if (
        e.key === "/" &&
        !cmdOpen &&
        !/input|textarea/i.test((e.target as HTMLElement)?.tagName || "")
      ) {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cmdOpen]);

  useEffect(() => {
    if (cmdOpen) {
      setCmdQuery("");
      setCmdSel(0);
      window.setTimeout(() => cmdInputRef.current?.focus(), 0);
    }
  }, [cmdOpen]);

  useEffect(() => {
    setCmdSel((s) => Math.min(s, Math.max(0, filtered.length - 1)));
  }, [filtered.length]);

  const navLinks = [
    { href: "#services", label: "Services" },
    { href: "#blueprint", label: "Blueprint" },
    { href: "#work", label: "Work" },
    { href: "#process", label: "Process" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <>
      <div className="bg-grid" />
      <div className="bg-glow" aria-hidden />
      <div className="progress" aria-hidden style={{ transform: `scaleX(${progress})` }} />

      <nav className={scrolled ? "scrolled" : undefined}>
        <div className="container">
          <a href="#hero" className="logo" aria-label="CodeLedger home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="logo-img logo-img-light"
              src="/codeledger-logo.png"
              alt="CodeLedger"
              height={32}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="logo-img logo-img-dark"
              src="/codeledger-logo-dark.png"
              alt="CodeLedger"
              height={32}
            />
          </a>
          <ul className={`nav-links${menuOpen ? " active" : ""}`}>
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={active === link.href ? "active" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn cmdk-trigger"
              aria-label="Open command menu"
              onClick={() => setCmdOpen(true)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <kbd>{isMac ? "⌘K" : "Ctrl K"}</kbd>
            </button>
            <button
              type="button"
              className="icon-btn theme-toggle"
              aria-label="Toggle theme"
              onClick={onToggleTheme}
            >
              <ThemeIcons />
            </button>
            <button
              type="button"
              className="icon-btn mobile-menu-toggle"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {children}

      <div className="scroll-dock">
        <button
          type="button"
          className={`scroll-btn scroll-top${topVisible ? " visible" : ""}`}
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0 })}
        >
          <svg className="ring" viewBox="0 0 48 48" aria-hidden>
            <circle ref={ringRef} cx="24" cy="24" r="23" />
          </svg>
          ↑
        </button>
        <button
          type="button"
          className={`scroll-btn scroll-bottom${bottomVisible ? " visible" : ""}`}
          aria-label="Scroll to bottom"
          onClick={() =>
            window.scrollTo({ top: document.documentElement.scrollHeight })
          }
        >
          ↓
        </button>
      </div>

      <div className="cmdk" hidden={!cmdOpen}>
        <div className="cmdk-backdrop" data-close onClick={() => setCmdOpen(false)} />
        <div className="cmdk-panel" role="dialog" aria-modal="true" aria-label="Command menu">
          <div className="cmdk-input-wrap">
            <span>&gt;</span>
            <input
              ref={cmdInputRef}
              value={cmdQuery}
              onChange={(e) => {
                setCmdQuery(e.target.value);
                setCmdSel(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setCmdSel((s) => (s + 1) % Math.max(1, filtered.length));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setCmdSel(
                    (s) => (s - 1 + filtered.length) % Math.max(1, filtered.length)
                  );
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  const c = filtered[cmdSel];
                  if (!c) return;
                  setCmdOpen(false);
                  c.run();
                }
              }}
              placeholder="Jump to a section or run a command…"
              autoComplete="off"
              aria-controls="cmdkList"
            />
          </div>
          <ul id="cmdkList" role="listbox">
            {filtered.length ? (
              filtered.map((c, i) => (
                <li
                  key={c.label}
                  role="option"
                  className={i === cmdSel ? "sel" : undefined}
                  aria-selected={i === cmdSel}
                  onClick={() => {
                    setCmdOpen(false);
                    c.run();
                  }}
                  onPointerMove={() => {
                    if (i !== cmdSel) setCmdSel(i);
                  }}
                >
                  {c.label}
                  <small>{c.hint}</small>
                </li>
              ))
            ) : (
              <li className="empty">No matching command</li>
            )}
          </ul>
          <div className="cmdk-foot">
            <span>↑↓ navigate</span>
            <span>↵ select</span>
            <span>esc close</span>
          </div>
        </div>
      </div>
    </>
  );
}

function ThemeIcons() {
  return (
    <>
      <svg className="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <svg
        className="i-sun"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        style={{ display: "none" }}
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </>
  );
}
