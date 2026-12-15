import "./Process.css";
import Step1 from "../../assets/images/step-1.png";
import Step2 from "../../assets/images/step-2.png";
import Step3 from "../../assets/images/step-3.png";
import Step4 from "../../assets/images/step-4.png";
import { useRef } from "react";
import { useEffect } from "react";
import { gsap, CustomEase, SplitText, useGSAP } from "../../lib/gsap";

CustomEase.create("paragraphEase", "0,0,0,1");

const Process = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const items = Array.from(
      section.querySelectorAll<HTMLElement>(".process-list__item"),
    );
    const n = items.length;

    const update = () => {
      const peek = parseFloat(
        getComputedStyle(section).getPropertyValue("--peek"),
      );
      const lastH = items[n - 1].offsetHeight;

      section.style.setProperty("--hold", `${(n - 1) * peek + lastH}px`);

      items.forEach((item, i) => {
        const hold = (n - 1 - i) * peek + lastH - item.offsetHeight;
        item.style.setProperty("--hold-item", `${hold}px`);
        items[i + 1]?.style.setProperty("--hold-prev", `${hold}px`);
      });
    };

    const ro = new ResizeObserver(update);
    items.forEach((item) => ro.observe(item));
    window.addEventListener("resize", update);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  useGSAP(() => {
    const items = gsap.utils.toArray<HTMLLIElement>(
      ".process-list__item",
      sectionRef.current,
    );

    items.forEach((item) => {
      const para = item.querySelector<HTMLParagraphElement>(
        ".process-list__content p",
      );

      if (!para) return;

      SplitText.create(para, {
        type: "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        onSplit(self) {
          gsap.set(para, { visibility: "visible" });

          return gsap.from(self.lines, {
            yPercent: 136,
            rotation: 1.5,
            opacity: 0.38,
            transformOrigin: "50% 50%",
            ease: "paragraphEase",
            duration: 1.2,
            stagger: 0.03,
            scrollTrigger: {
              trigger: item,
              start: "top 64%",
              toggleActions: "play none none none",
              // markers: true,
            },
          });
        },
      });
    });
  });

  const processSteps = [
    {
      title: "Discover",
      paragraph:
        "Before any design work begins, we dive deep into your brand identity, target users, and business goals. Through research, conversations, and competitive analysis, we uncover what makes your product unique — building a strategic foundation that guides every decision that follows.",
      image: Step1,
    },
    {
      title: "Design",
      paragraph:
        "We translate insights into concepts through rapid iteration and tight feedback loops. Wireframes evolve into polished visuals as we refine typography, layout, and interactions together — keeping the process collaborative and fast, so ideas are tested and improved before development ever starts.",
      image: Step2,
    },
    {
      title: "Build",
      paragraph:
        "Approved designs become production-ready reality, handled entirely in-house for full control over quality and consistency. We write clean, scalable code — optimized for performance, responsiveness, and maintainability — ensuring what you saw in design translates precisely into a fast, functional live product.",
      image: Step3,
    },
    {
      title: "Launch & Support",
      paragraph:
        "We handle deployment from start to finish, then stay engaged post-launch. Monitoring performance, fixing issues, and making refinements ensures your site keeps performing as intended — because a successful launch isn't the finish line, it's the start of an ongoing partnership.",
      image: Step4,
    },
  ];

  return (
    <section className="process-section" ref={sectionRef}>
      <h2 className="heading">Our process</h2>

      <ul className="process-list">
        {processSteps.map((step, idx) => (
          <li
            className="process-list__item"
            key={idx}
            style={{ "--i": idx } as React.CSSProperties}
          >
            <div className="process-list__info">
              <div className="process-list__header">
                <span className="process-list__number">{`(0${idx + 1})`}</span>
                <h3>{step.title}</h3>
              </div>

              <div className="process-list__content">
                <p>{step.paragraph}</p>
              </div>
            </div>

            <div className="process-list__image">
              <img src={step.image} alt="" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Process;
