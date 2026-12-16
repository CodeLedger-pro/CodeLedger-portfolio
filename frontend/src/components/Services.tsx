"use client";

import { useEffect } from "react";

const MODULES = [
  "Sales",
  "CRM",
  "Inventory",
  "Accounting",
  "Purchase",
  "MRP",
  "HR",
  "POS",
  "Website",
];

export function Services() {
  useEffect(() => {
    const mods = Array.from(document.querySelectorAll("#moduleGrid .module"));
    const order = [3, 0, 2, 4, 1, 5, 8, 7, 6];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const grid = document.getElementById("moduleGrid");
    if (!grid) return;

    const observer = new IntersectionObserver(
      ([e], o) => {
        if (!e.isIntersecting) return;
        o.disconnect();
        order.forEach((idx, n) => {
          window.setTimeout(
            () => mods[idx]?.classList.add("lit"),
            reduceMotion ? 0 : n * 120
          );
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(grid);

    const cards = Array.from(document.querySelectorAll(".card"));
    const onMove = (card: Element) => (e: Event) => {
      const pe = e as PointerEvent;
      const r = (card as HTMLElement).getBoundingClientRect();
      (card as HTMLElement).style.setProperty("--x", `${pe.clientX - r.left}px`);
      (card as HTMLElement).style.setProperty("--y", `${pe.clientY - r.top}px`);
    };
    const handlers = cards.map((card) => {
      const handler = onMove(card);
      card.addEventListener("pointermove", handler);
      return { card, handler };
    });

    return () => {
      observer.disconnect();
      handlers.forEach(({ card, handler }) =>
        card.removeEventListener("pointermove", handler)
      );
    };
  }, []);

  return (
    <section id="services">
      <div className="container">
        <div className="section-head reveal">
          <div className="eyebrow">Services</div>
          <h2 className="section-title">
            Everything between your <span className="grad">first invoice</span>{" "}
            and your hundredth integration.
          </h2>
        </div>

        <div className="bento">
          <article className="card span-3 reveal">
            <div className="card-kicker">01 / ERP</div>
            <h3>Odoo implementation</h3>
            <p>
              We map how your business actually works, then configure Odoo
              around it: sales, stock, accounting and the shop floor in one
              place, with one source of truth.
            </p>
            <div className="modules" id="moduleGrid">
              {MODULES.map((m) => (
                <div className="module" key={m}>
                  <i />
                  {m}
                </div>
              ))}
            </div>
          </article>

          <article className="card span-3 reveal" data-delay="1">
            <div className="card-kicker">02 / Customization</div>
            <h3>Custom Odoo modules</h3>
            <p>
              When the standard flow doesn&apos;t fit, we write clean,
              upgrade-friendly modules instead of patching the core.
            </p>
            <div className="code">
              <div className="code-head">
                <span>models/reorder.py</span>
                <span>python</span>
              </div>
              <pre>
                <span className="tk-k">from</span> odoo{" "}
                <span className="tk-k">import</span> api, fields, models
                {"\n\n"}
                <span className="tk-k">class</span>{" "}
                <span className="tk-f">SmartReorder</span>(models.Model):
                {"\n"}
                {"    "}_name = <span className="tk-s">&quot;codeledger.reorder&quot;</span>
                {"\n"}
                {"    "}_description ={" "}
                <span className="tk-s">&quot;Demand-based reorder&quot;</span>
                {"\n\n"}
                {"    "}product_id = fields.Many2one(
                <span className="tk-s">&quot;product.product&quot;</span>)
                {"\n"}
                {"    "}daily_demand = fields.Float(compute=
                <span className="tk-s">&quot;_compute_demand&quot;</span>)
                {"\n\n"}
                {"    "}
                <span className="tk-d">@api.depends</span>(
                <span className="tk-s">&quot;product_id.stock_move_ids&quot;</span>)
                {"\n"}
                {"    "}
                <span className="tk-k">def</span>{" "}
                <span className="tk-f">_compute_demand</span>(self):
                {"\n"}
                {"        "}
                <span className="tk-k">for</span> rec{" "}
                <span className="tk-k">in</span> self:{"  "}
                <span className="tk-c"># last 30 days out</span>
                {"\n"}
                {"            "}rec.daily_demand = rec._avg_out(days=
                <span className="tk-d">30</span>)
              </pre>
            </div>
          </article>

          <article className="card span-2 reveal">
            <div className="card-kicker">03 / Full-stack</div>
            <h3>Web &amp; mobile apps</h3>
            <p>
              Customer portals, dashboards and internal tools, built on a modern
              stack and wired straight into your ERP data.
            </p>
            <div className="chips">
              {["React", "Node.js", "Python", "PostgreSQL", "REST APIs", "Mobile"].map(
                (c) => (
                  <span className="chip" key={c}>
                    {c}
                  </span>
                )
              )}
            </div>
          </article>

          <article className="card span-2 reveal" data-delay="1">
            <div className="card-kicker">04 / Integration</div>
            <h3>Connect everything</h3>
            <p>
              Payments, banks, marketplaces and shipping, flowing into Odoo
              automatically.
            </p>
            <div className="hub" aria-hidden>
              <svg viewBox="0 0 300 150">
                <path className="wire" d="M50 30 C 110 30, 110 75, 150 75" />
                <path className="flow" d="M50 30 C 110 30, 110 75, 150 75" />
                <path className="wire" d="M50 120 C 110 120, 110 75, 150 75" />
                <path className="flow b" d="M50 120 C 110 120, 110 75, 150 75" />
                <path className="wire" d="M250 30 C 190 30, 190 75, 150 75" />
                <path className="flow c" d="M250 30 C 190 30, 190 75, 150 75" />
                <path className="wire" d="M250 120 C 190 120, 190 75, 150 75" />
                <path className="flow b" d="M250 120 C 190 120, 190 75, 150 75" />
                <g className="node">
                  <rect x="8" y="16" width="84" height="28" rx="7" />
                  <text x="50" y="34" textAnchor="middle">
                    payments
                  </text>
                </g>
                <g className="node">
                  <rect x="8" y="106" width="84" height="28" rx="7" />
                  <text x="50" y="124" textAnchor="middle">
                    banks
                  </text>
                </g>
                <g className="node">
                  <rect x="208" y="16" width="84" height="28" rx="7" />
                  <text x="250" y="34" textAnchor="middle">
                    shop
                  </text>
                </g>
                <g className="node">
                  <rect x="208" y="106" width="84" height="28" rx="7" />
                  <text x="250" y="124" textAnchor="middle">
                    shipping
                  </text>
                </g>
                <g className="node core">
                  <rect x="118" y="60" width="64" height="30" rx="8" />
                  <text x="150" y="79" textAnchor="middle">
                    ERP
                  </text>
                </g>
              </svg>
            </div>
          </article>

          <article className="card span-2 reveal" data-delay="2">
            <div className="card-kicker">05 / Care</div>
            <h3>Migration, training &amp; support</h3>
            <p>Go-live is the start, not the finish line.</p>
            <ul className="checklist">
              <li>Clean data migration from legacy systems</li>
              <li>Hands-on training for every team</li>
              <li>Version upgrades &amp; performance tuning</li>
              <li>Ongoing support after launch</li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
