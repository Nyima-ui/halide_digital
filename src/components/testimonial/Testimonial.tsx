import "./Testimonial.css";
import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { gsap, CustomEase, useGSAP, SplitText } from "../../lib/gsap";
import maraProject from "../../assets/images/Mara-project.png";
import devonProject from "../../assets/images/devon-work.png";
import priyaProject from "../../assets/images/work2.png";

import mara from "../../assets/images/avatars/Mara.png";
import devon from "../../assets/images/avatars/Devon.png";
import priya from "../../assets/images/avatars/Priya.png";

const testimonials = [
  {
    quote:
      "Halide didn't just redesign our site — they rebuilt how people understand our brand. Every screen feels intentional now, and the process itself was the smoothest rebrand we've ever gone through. We walked in with a vague idea and walked out with a whole visual language.",
    name: "Mara Ellison",
    role: "Creative Director, Novaform Studio",
    avatar: mara,
    projectPreview: maraProject,
  },
  {
    quote:
      "Fast, sharp, and refreshingly low-drama to work with. We've been burned by agencies that overpromise and underdeliver, but Halide moved quickly without ever cutting corners. Feedback loops were tight, revisions were painless, and the final product shipped ahead of schedule.",
    name: "Devon Ashcroft",
    role: "Founder, Fieldnote Collective",
    avatar: devon,
    projectPreview: devonProject,
  },
  {
    quote:
      "The kind of studio you hire once and never want to leave. Halide understood our aesthetic almost instantly and pushed it further than we expected. Two projects in, they feel less like a vendor and more like an extension of our own team.",
    name: "Priya Kothari",
    role: "Head of Brand, Lumen & Co.",
    avatar: priya,
    projectPreview: priyaProject,
  },
];

// When the new content starts coming in, in seconds after the click.
const IMAGE_IN = 0.35;
const TEXT_IN = 0.65;

const Testimonial = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const activeRef = useRef(0);
  const splitsRef = useRef<SplitText[]>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      // Easing curves taken from the Jitter file
      CustomEase.create("t-move", "0.5, 0, 0, 1");
      CustomEase.create("t-out", "1, 0, 1, 1");
      CustomEase.create("t-in", "0, 0, 0, 1");
      CustomEase.create("t-tilt-out", "0, 0.54, 0, 1");
      CustomEase.create("t-tilt-in", "0.7, 0, 1, 1");

      // Split each quote into lines. autoSplit re-splits when fonts load or the width changes.
      splitsRef.current = gsap.utils
        .toArray<HTMLElement>(".testimonial-quote")
        .map((quote) =>
          SplitText.create(quote, {
            type: "lines",
            mask: "lines",
            linesClass: "testimonial-line",
            autoSplit: true,
            // finish any running animation, because its lines are being replaced

            //come back to it later
            onSplit: () => {
              timelineRef.current?.progress(1);
            },
          }),
        );

      gsap.set(".testimonial-progress-fill", {
        scaleX: (activeRef.current + 1) / testimonials.length,
      });
    },
    { scope: sectionRef },
  );

  const goTo = contextSafe((direction: 1 | -1, button: HTMLButtonElement) => {
    // If the last animation is still running, jump to its end
    timelineRef.current?.progress(1);

    const current = activeRef.current;
    const next =
      (current + direction + testimonials.length) % testimonials.length;
    activeRef.current = next;

    const section = sectionRef.current!;
    const select = gsap.utils.selector(section);

    const slide = (part: string, index: number) =>
      select(`[data-part="${part}"]`)[index];

    const linesOf = (index: number) => splitsRef.current[index].lines;

    const outgoing = ["quote", "avatar", "info", "preview"].map((part) =>
      slide(part, current),
    );

    const incoming = ["quote", "avatar", "info", "preview"].map((part) =>
      slide(part, next),
    );

    // "next" moves everything up, "previous" moves everything down
    const d = direction;

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(outgoing, { visibility: "hidden" });
        gsap.set(
          [
            ...linesOf(current),
            ...linesOf(next),
            ...select(".testimonial-move"),
          ],
          { clearProps: "transform" },
        );
      },
    });

    timelineRef.current = tl;

    // button press
    tl.fromTo(
      button,
      { backgroundColor: "#50504f" },
      {
        backgroundColor: "#242423",
        duration: 0.3,
        ease: "power3.out",
        yoyo: true,
        repeat: 1,
        clearProps: "backgroundColor",
      },
      0,
    );

    tl.set(incoming, { visibility: "visible" }, 0);

    /* ---- old content leaves ---- */
    tl.to(
      linesOf(current),
      {
        // more than 100, so the tilted ends of long lines are fully hidden
        yPercent: -150 * d,
        rotation: -2 * d,
        duration: 0.5,
        ease: "t-out",
        stagger: 0.05,
      },
      0,
    );

    const moveOf = (part: string, index: number) =>
      slide(part, index).querySelectorAll(".testimonial-move");

    tl.to(
      [moveOf("avatar", current), moveOf("preview", current)],
      { yPercent: -106 * d, duration: 0.68, ease: "t-move" },
      0,
    )
      .to(
        [moveOf("avatar", current), moveOf("preview", current)],
        { rotation: -2 * d, duration: 0.68, ease: "t-tilt-out" },
        0,
      )
      .to(
        moveOf("info", current),
        {
          yPercent: -130 * d,
          rotation: -2 * d,
          duration: 0.65,
          ease: "t-out",
        },
        0,
      );

    /* ---- new content arrives ---- */
    tl.fromTo(
      [moveOf("avatar", next), moveOf("preview", next)],
      { yPercent: 106 * d },
      { yPercent: 0, duration: 0.65, ease: "t-move" },
      IMAGE_IN,
    )
      .fromTo(
        [moveOf("avatar", next), moveOf("preview", next)],
        { rotation: 2 * d },
        { rotation: 0, duration: 0.65, ease: "t-tilt-in" },
        IMAGE_IN,
      )
      .fromTo(
        linesOf(next),
        { yPercent: 150 * d, rotation: 2 * d },
        {
          yPercent: 0,
          rotation: 0,
          duration: 0.34,
          ease: "t-in",
          stagger: 0.103,
        },
        TEXT_IN,
      )
      .fromTo(
        moveOf("info", next),
        { yPercent: 130 * d, rotation: 2 * d },
        { yPercent: 0, rotation: 0, duration: 0.65, ease: "t-in" },
        TEXT_IN,
      );

    tl.to(
      select(".testimonial-progress-fill"),
      {
        scaleX: (next + 1) / testimonials.length,
        duration: 0.8,
        ease: "t-move",
      },
      0,
    );

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tl.progress(1);
    }
  });

  return (
    <section className="testimonial-section" ref={sectionRef}>
      <h2 className="testimonial-heading">From our client</h2>

      <div className="testimonial-quotes" aria-live="polite">
        {testimonials.map((item) => (
          <blockquote
            className="testimonial-slide"
            data-part="quote"
            key={item.name}
          >
            <p className="testimonial-quote">{item.quote}</p>
          </blockquote>
        ))}
      </div>

      <div className="testimonial-controls">
        <button
          type="button"
          className="testimonial-button"
          aria-label="Previous testimonial"
          onClick={(e) => goTo(-1, e.currentTarget)}
        >
          <ArrowLeft size={24} strokeWidth={1.7} />
        </button>
        <button
          type="button"
          className="testimonial-button"
          aria-label="Next testimonial"
          onClick={(e) => goTo(1, e.currentTarget)}
        >
          <ArrowRight size={24} strokeWidth={1.7} />
        </button>
      </div>

      <div className="testimonial-footer">
        <div className="testimonial-author">
          <div className="testimonial-avatars">
            {testimonials.map((item) => (
              <div
                className="testimonial-slide testimonial-mask"
                data-part="avatar"
                key={item.name}
              >
                <img className="testimonial-move" src={item.avatar} alt="" />
              </div>
            ))}
          </div>

          <div className="testimonial-infos">
            {testimonials.map((item) => (
              <div
                className="testimonial-slide"
                data-part="info"
                key={item.name}
                // style={{ border: "1px solid red" }}
              >
                <div className="testimonial-mask">
                  <p className="testimonial-move testimonial-name">
                    {item.name}
                  </p>
                </div>
                <div className="testimonial-mask">
                  <p className="testimonial-move testimonial-role">
                    {item.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="testimonial-project">
          <a className="testimonial-link" href="#">
            View project
          </a>
          <div className="testimonial-previews">
            {testimonials.map((item) => (
              <div
                className="testimonial-slide testimonial-mask"
                data-part="preview"
                key={item.name}
              >
                <img
                  className="testimonial-move"
                  src={item.projectPreview}
                  alt={`Project made for ${item.name}`}
                />
              </div>
            ))}
            <div className="testimonial-progress">
              <div className="testimonial-progress-fill" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonial;
