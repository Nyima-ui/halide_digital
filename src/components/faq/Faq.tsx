import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { gsap, useGSAP } from "../../lib/gsap"; // <- your registerPlugin file; adjust the path
import './Faq.css'

// Placeholder answers (only the first one comes from your video) — swap in your copy.
const FAQS = [
  {
    q: "How long does a typical project take?",
    a: "Most brand + web projects run 4–8 weeks depending on scope — we'll give you a real timeline before we start, not a guess.",
  },
  {
    q: "Do you work with startups or only established brands?",
    a: "Both. Early-stage teams get a lean, flexible process; established brands get a deeper discovery phase. The craft stays the same.",
  },
  {
    q: "What if we already have a brand and just need a website?",
    a: "That works. We'll build on your existing identity, extend it where the web needs more, and keep everything consistent.",
  },
  {
    q: "Do you offer ongoing support after launch?",
    a: "Yes. We offer a short post-launch support window and optional monthly retainers for updates, new pages and iteration.",
  },
  {
    q: "What's the investment for a typical project?",
    a: "Projects are scoped individually, so pricing depends on what you need. Reach out and we'll share a clear estimate after a short call.",
  },
  {
    q: "Do you work with clients remotely?",
    a: "Absolutely. We work with clients across time zones through shared boards, async updates and scheduled check-ins.",
  },
];

const EASE = "power3.out";
// How far (in %) the dark bar parks outside its button. >100 so no sub-pixel sliver peeks through.
const HIDDEN = 105;
const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

const duration = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.6;

/**
 * Wipes the dark background in/out from the top (-1) or bottom (1).
 * Idempotent: calling it with the state the button is already in does nothing,
 * so click + hover never restart the wipe from off-screen.
 */
function setActive(btn: HTMLElement, active: boolean, dir: 1 | -1 = 1) {
  if (btn.classList.contains("is-active") === active) return;
  btn.classList.toggle("is-active", active);

  const bg = btn.querySelector(".faq-bg");
  if (active) {
    if (!gsap.isTweening(bg)) gsap.set(bg, { yPercent: dir * HIDDEN });
    gsap.to(bg, {
      yPercent: 0,
      duration: duration(),
      ease: EASE,
      overwrite: true,
    });
  } else {
    gsap.to(bg, {
      yPercent: dir * HIDDEN,
      duration: duration(),
      ease: EASE,
      overwrite: true,
    });
  }
}

export default function Faq() {
  const rootRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const openRef = useRef<number | null>(null);
  const isFirstRun = useRef(true);

  openRef.current = open;

  // Park every background below its button before first paint.
  useGSAP(
    () => {
      gsap.set(".faq-bg", { y: 0, yPercent: HIDDEN });
    },
    { scope: rootRef },
  );

  // Hover: dark bar enters/leaves from the side the cursor used (mouse devices only).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(HOVER_QUERY, (context) => {
        // context.add(null, fn) wraps a handler so tweens it creates later stay tied to
        // this matchMedia (reverted when the query stops matching / on unmount).
        // It's the matchMedia equivalent of useGSAP's contextSafe.
        const safe = <T extends (...a: any[]) => any>(fn: T): T =>
          (context as any).add(null, fn);
        const buttons = gsap.utils.toArray<HTMLElement>(
          ".faq-button",
          rootRef.current,
        );

        const cleanups = buttons.map((btn, i) => {
          const side = (e: MouseEvent): 1 | -1 => {
            const r = btn.getBoundingClientRect();
            return e.clientY < r.top + r.height / 2 ? -1 : 1;
          };

          const enter = safe((e: MouseEvent) => setActive(btn, true, side(e)));
          const leave = safe((e: MouseEvent) => {
            if (openRef.current === i) return; // open row stays dark
            setActive(btn, false, side(e));
          });

          btn.addEventListener("mouseenter", enter);
          btn.addEventListener("mouseleave", leave);
          return () => {
            btn.removeEventListener("mouseenter", enter);
            btn.removeEventListener("mouseleave", leave);
          };
        });

        return () => cleanups.forEach((fn) => fn());
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  // Open / close: slide the answer and keep the open row dark.
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const buttons = gsap.utils.toArray<HTMLElement>(".faq-button", root);
      const panels = gsap.utils.toArray<HTMLElement>(".faq-panel", root);
      const canHover = window.matchMedia(HOVER_QUERY).matches;
      const d = isFirstRun.current ? 0 : duration();
      isFirstRun.current = false;

      buttons.forEach((btn, i) => {
        const isOpen = open === i;

        if (isOpen) {
          setActive(btn, true, -1);
        } else if (!(canHover && btn.matches(":hover"))) {
          setActive(btn, false, 1);
        }

        gsap.to(panels[i], {
          height: isOpen ? "auto" : 0,
          autoAlpha: isOpen ? 1 : 0,
          duration: d,
          ease: EASE,
          overwrite: true,
        });
      });
    },
    { scope: rootRef, dependencies: [open] },
  );

  return (
    <section ref={rootRef} className="faq" aria-labelledby="faq-title">
      <div className="faq-head">
        <h2 id="faq-title" className="faq-title">
          FAQ
        </h2>
        <p className="faq-subtitle">
          What people
          <br />
          usually ask.
        </p>
      </div>

      <ul className="faq-list">
        {FAQS.map(({ q, a }, i) => {
          const isOpen = open === i;
          return (
            <li key={q} className="faq-item">
              <h3 className="faq-heading">
                <button
                  type="button"
                  id={`faq-q-${i}`}
                  className="faq-button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span className="faq-bg" aria-hidden="true" />
                  <span className="faq-label">{q}</span>
                  <span className="faq-icon" aria-hidden="true">
                    <Plus size={16} strokeWidth={1.25} />
                  </span>
                </button>
              </h3>

              <div
                id={`faq-a-${i}`}
                className="faq-panel"
                role="region"
                aria-labelledby={`faq-q-${i}`}
              >
                <p className="faq-answer">{a}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
