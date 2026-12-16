"use client";

import { useEffect } from "react";
import type { ProcessStep } from "@/lib/api";

export function Process({ steps }: { steps: ProcessStep[] }) {
  useEffect(() => {
    const el = document.getElementById("steps");
    if (!el) return;
    const observer = new IntersectionObserver(
      ([e], o) => {
        if (e.isIntersecting) {
          el.classList.add("visible");
          o.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="process">
      <div className="container">
        <div className="section-head reveal">
          <div className="eyebrow">Process</div>
          <h2 className="section-title">
            From blueprint to go-live, without the drama.
          </h2>
        </div>
        <div className="steps reveal" id="steps">
          <div className="steps-line" />
          {steps.map((step) => (
            <div className="step" key={step.id}>
              <div className="step-num">
                {String(step.step_number).padStart(2, "0")}
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              <div className="deliv">{step.deliverable}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
