"use client";

import { useEffect, useState } from "react";

const FEED: [string, string, string, string, string][] = [
  ["SO/2026/0418", "Sales order confirmed", "Sales", "ok", "confirmed"],
  ["INV/2026/0213", "Customer invoice posted", "Accounting", "ok", "posted"],
  ["WH/OUT/00912", "Delivery validated", "Inventory", "ok", "done"],
  ["MO/00057", "Manufacturing order finished", "MRP", "ok", "done"],
  ["PO/00331", "RFQ sent to vendor", "Purchase", "pending", "waiting"],
  ["api/orders", "Webshop orders imported", "Integration", "sync", "synced"],
  ["git 4f2a1c9", "Module deployed to production", "Deploy", "ok", "live"],
  ["BNK/2026/088", "Bank statement reconciled", "Accounting", "ok", "matched"],
  ["HR/PAY/0012", "Payslip batch validated", "HR", "ok", "done"],
  ["POS/S/0091", "Session closed & posted", "POS", "ok", "posted"],
  ["CRM/LD/0774", "Lead moved to proposal", "CRM", "pending", "open"],
  ["api/shipping", "Tracking numbers pushed", "Integration", "sync", "synced"],
];

type Row = {
  key: number;
  time: string;
  ref: string;
  event: string;
  module: string;
  cls: string;
  label: string;
};

export function Hero() {
  const [rows, setRows] = useState<Row[]>([]);
  const [count, setCount] = useState(1204);

  useEffect(() => {
    let i = 0;
    let key = 0;
    let localCount = 1204;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const push = () => {
      const [ref, event, module, cls, label] = FEED[i++ % FEED.length];
      const next: Row = {
        key: key++,
        time: new Date().toTimeString().slice(0, 8),
        ref,
        event,
        module,
        cls,
        label,
      };
      localCount += 1 + Math.floor(Math.random() * 4);
      setCount(localCount);
      setRows((prev) => [next, ...prev].slice(0, 9));
    };

    for (let k = 0; k < 7; k++) push();
    const id = window.setInterval(push, reduceMotion ? 5000 : 2200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section id="hero">
      <div className="container hero-grid">
        <div>
          <h1 className="hero-title reveal">
            Run your business on one system, not{" "}
            <span className="strike">twelve spreadsheets</span>.
          </h1>
          <p className="hero-lede reveal" data-delay="2">
            CodeLedger is an ERP, Odoo and full-stack studio. We implement and
            customize Odoo, connect it to the tools you already use, and build
            the web apps around it. One team from blueprint to go-live.
          </p>
          <div className="terminal-line reveal" data-delay="2" aria-hidden>
            codeledger deploy --target{" "}
            <span className="target">your-business</span>
          </div>
          <div className="hero-buttons reveal" data-delay="3">
            <a href="#blueprint" className="btn btn-primary">
              Build your blueprint <span className="arrow">→</span>
            </a>
            <a href="#work" className="btn btn-ghost">
              See our work
            </a>
          </div>
          <div className="hero-proof reveal" data-delay="4">
            <span>Odoo implementation</span>
            <span>Custom modules</span>
            <span>Full-stack apps</span>
          </div>
        </div>

        <div className="reveal" data-delay="2">
          <div
            className="ledger"
            aria-label="Sample feed of business events flowing through a connected system"
          >
            <div className="ledger-head">
              <div className="dots">
                <i />
                <i />
                <i />
              </div>
              <div className="ledger-title">ledger.live — sample feed</div>
              <div className="ledger-live">
                <span className="pulse" />
                LIVE
              </div>
            </div>
            <div className="ledger-cols">
              <span>Time</span>
              <span className="c-ref">Ref</span>
              <span>Event</span>
              <span style={{ justifySelf: "end" }}>State</span>
            </div>
            <ul className="ledger-rows">
              {rows.map((row) => (
                <li key={row.key} className="ledger-row">
                  <span className="t">{row.time}</span>
                  <span className="ref">{row.ref}</span>
                  <span className="ev">
                    {row.event}
                    <small>{row.module}</small>
                  </span>
                  <span className={`badge ${row.cls}`}>{row.label}</span>
                </li>
              ))}
            </ul>
            <div className="ledger-foot">
              <span>
                entries today <b>{count.toLocaleString("en-US")}</b>
              </span>
              <span>
                modules in sync <b>9/9</b>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
