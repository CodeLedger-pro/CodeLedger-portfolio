"use client";

import { useState } from "react";
import type { Project } from "@/lib/api";

const FILTERS = [
  { id: "all", label: "all" },
  { id: "erp", label: "odoo/erp" },
  { id: "fullstack", label: "full-stack" },
  { id: "integration", label: "integration" },
];

export function Work({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("all");

  return (
    <section id="work">
      <div className="container">
        <div className="work-head">
          <div className="section-head reveal">
            <div className="eyebrow">Selected work</div>
            <h2 className="section-title">
              Systems that quietly do the heavy lifting.
            </h2>
          </div>
          <div className="filters reveal" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter${filter === f.id ? " active" : ""}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="projects-grid">
          {projects.map((project, index) => {
            const show =
              filter === "all" || project.categories.includes(filter);
            return (
              <article
                key={project.id}
                className={`project reveal${show ? "" : " hide"}`}
                data-delay={index % 3 === 0 ? undefined : String(index % 3)}
                data-cat={project.categories.join(" ")}
              >
                <div className="project-img">
                  {project.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      loading="lazy"
                      src={project.image_url}
                      alt={project.image_alt || project.title}
                    />
                  ) : null}
                  <span className="project-type">{project.project_type}</span>
                </div>
                <div className="project-body">
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <div className="stack">
                    {project.stack.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
