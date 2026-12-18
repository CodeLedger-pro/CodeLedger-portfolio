"use client";

import { Fragment, useEffect, useState, type FormEvent } from "react";
import { submitContact } from "@/lib/api";
import {
  BLUEPRINT_EVENT,
  formatBlueprintMessage,
  type BlueprintDraft,
} from "@/lib/blueprint";
import { useToast } from "./Toast";

export function Contact() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [need, setNeed] = useState("Odoo / ERP");
  const [blueprint, setBlueprint] = useState<BlueprintDraft | null>(null);

  useEffect(() => {
    function applyDraft(draft: BlueprintDraft) {
      setBlueprint(draft);
      setNeed(draft.need);
      setMessage(formatBlueprintMessage(draft));
    }

    try {
      const cached = sessionStorage.getItem("codeledger_blueprint");
      if (cached) applyDraft(JSON.parse(cached) as BlueprintDraft);
    } catch {
      // ignore bad cache
    }

    function onBlueprint(event: Event) {
      const detail = (event as CustomEvent<BlueprintDraft>).detail;
      if (!detail) return;
      applyDraft(detail);
    }

    window.addEventListener(BLUEPRINT_EVENT, onBlueprint);
    return () => window.removeEventListener(BLUEPRINT_EVENT, onBlueprint);
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    try {
      await submitContact({
        name: data.name,
        email: data.email,
        need: data.need || need,
        message: data.message || message,
        blueprint: blueprint
          ? {
              draftNo: blueprint.draftNo,
              scopeLabel: blueprint.scopeLabel,
              weeksLow: blueprint.weeksLow,
              weeksHigh: blueprint.weeksHigh,
              totalModuleWeeks: blueprint.totalModuleWeeks,
              selectedKeys: blueprint.selectedKeys,
              selectedNames: blueprint.selectedNames,
              phases: blueprint.phases,
              need: blueprint.need,
            }
          : null,
      });
      toast(`Thanks, ${data.name.split(" ")[0]}. We'll be in touch soon.`);
      form.reset();
      setMessage("");
      setNeed("Odoo / ERP");
      setBlueprint(null);
      sessionStorage.removeItem("codeledger_blueprint");
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Something went wrong.",
        8000
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="contact">
      <div className="container contact-grid">
        <div className="reveal">
          <div className="eyebrow">Contact</div>
          <h2 className="section-title">
            Let&apos;s get your business on <span className="grad">one ledger</span>.
          </h2>
          <ol className="next-steps">
            <li>
              <span>
                <b>Tell us what&apos;s slowing you down.</b> A few lines is plenty.
              </span>
            </li>
            <li>
              <span>
                <b>We book a short discovery call</b> to understand your workflows.
              </span>
            </li>
            <li>
              <span>
                <b>You get a clear proposal</b> with scope, phases and next steps.
              </span>
            </li>
          </ol>
          <div className="direct">
            <a href="mailto:hello@codeledger.org" className="chip">
              hello@codeledger.org
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="chip"
            >
              GitHub ↗
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="chip"
            >
              LinkedIn ↗
            </a>
            <a
              href="https://upwork.com"
              target="_blank"
              rel="noopener noreferrer"
              className="chip"
            >
              Upwork ↗
            </a>
          </div>
        </div>

        <form className="contact-form reveal" data-delay="1" onSubmit={onSubmit}>
          {blueprint ? (
            <div
              className="chip"
              style={{ justifySelf: "start", color: "var(--accent)" }}
            >
              Blueprint attached
            </div>
          ) : null}
          <div className="row-2">
            <div className="form-group">
              <label htmlFor="name">Your name</label>
              <input
                type="text"
                id="name"
                name="name"
                required
                placeholder="Jane Smith"
                autoComplete="name"
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Work email</label>
              <input
                type="email"
                id="email"
                name="email"
                required
                placeholder="jane@company.com"
                autoComplete="email"
              />
            </div>
          </div>
          <fieldset className="form-group" style={{ border: "none" }}>
            <legend className="form-label" style={{ marginBottom: ".45rem" }}>
              What do you need?
            </legend>
            <div className="need-options">
              {(
                [
                  ["need-erp", "Odoo / ERP"],
                  ["need-app", "Custom app"],
                  ["need-int", "Integration"],
                  ["need-unsure", "Not sure yet"],
                ] as const
              ).map(([id, value]) => (
                <Fragment key={id}>
                  <input
                    type="radio"
                    id={id}
                    name="need"
                    value={value}
                    checked={need === value}
                    onChange={() => setNeed(value)}
                  />
                  <label htmlFor={id}>{value}</label>
                </Fragment>
              ))}
            </div>
          </fieldset>
          <div className="form-group">
            <label htmlFor="message">Tell us a little about it</label>
            <textarea
              id="message"
              name="message"
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What are you running today, and what's getting in the way?"
              style={{ minHeight: blueprint ? "280px" : undefined }}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Sending…" : "Send project inquiry"}{" "}
            <span className="arrow">→</span>
          </button>
        </form>
      </div>
    </section>
  );
}
