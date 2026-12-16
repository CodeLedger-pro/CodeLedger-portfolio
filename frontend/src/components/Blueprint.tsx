"use client";

import { useMemo, useState } from "react";
import type { BlueprintItem } from "@/lib/api";
import { submitBlueprint } from "@/lib/api";
import {
  buildBlueprintDraft,
  dispatchBlueprint,
  formatBlueprintMessage,
} from "@/lib/blueprint";
import { useToast } from "./Toast";

export function Blueprint({ items }: { items: BlueprintItem[] }) {
  const { toast } = useToast();
  const [picked, setPicked] = useState<Set<string>>(new Set());

  const groups = useMemo(() => {
    const map = new Map<string, { phase: string; items: BlueprintItem[] }>();
    for (const item of items) {
      const existing = map.get(item.group_name);
      if (existing) existing.items.push(item);
      else map.set(item.group_name, { phase: item.phase, items: [item] });
    }
    return Array.from(map.entries()).map(([group, value]) => ({
      group,
      phase: value.phase,
      items: value.items,
    }));
  }, [items]);

  const selectedItems = useMemo(
    () => items.filter((it) => picked.has(it.item_key)),
    [items, picked]
  );

  const weeks = selectedItems.reduce((sum, it) => sum + it.weeks, 0);
  const has = selectedItems.length > 0;
  const lo = has ? 2 + weeks : 0;
  const hi = Math.round(lo * 1.4);
  const scope = !has ? "—" : weeks <= 5 ? "Lean" : weeks <= 12 ? "Growing" : "Full-scale";
  const bars = Math.min(10, Math.ceil(weeks / 2.5));
  const draftNo = String(1 + selectedItems.length * 37 + weeks).padStart(4, "0");

  function toggle(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function sendBlueprint() {
    const draft = buildBlueprintDraft(items, picked, {
      draftNo,
      scopeLabel: scope,
      weeksLow: lo,
      weeksHigh: hi,
      totalModuleWeeks: weeks,
    });

    try {
      await submitBlueprint({
        selectedKeys: draft.selectedKeys,
        selectedNames: draft.selectedNames,
        scopeLabel: draft.scopeLabel,
        weeksLow: draft.weeksLow,
        weeksHigh: draft.weeksHigh,
        draftNo: draft.draftNo,
      });
    } catch {
      // still continue into the contact form even if logging fails
    }

    // Fill inquiry form with a structured blueprint + business prompts
    dispatchBlueprint(draft);
    sessionStorage.setItem("codeledger_blueprint", JSON.stringify(draft));

    document.getElementById("contact")?.scrollIntoView();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        const msg = document.getElementById("message") as HTMLTextAreaElement | null;
        const marker = "=== About our business ===";
        const text = formatBlueprintMessage(draft);
        const focusAt = text.indexOf(marker);
        msg?.focus({ preventScroll: true });
        if (msg && focusAt >= 0) {
          const cursor = focusAt + marker.length + 1;
          msg.setSelectionRange(cursor, cursor);
        }
      },
      reduceMotion ? 0 : 700
    );
    toast("Structured blueprint added to your inquiry. Fill in the business details.");
  }

  return (
    <section id="blueprint">
      <div className="container">
        <div className="section-head reveal">
          <div className="eyebrow">Interactive</div>
          <h2 className="section-title">
            Sketch your system in <span className="grad">30 seconds</span>.
          </h2>
          <p className="section-sub">
            Pick what your business needs and we&apos;ll print a first-draft
            blueprint. When it looks right, send it over and we&apos;ll take it
            from there.
          </p>
        </div>

        <div className="bp-grid">
          <div className="reveal">
            {groups.map((g) => (
              <div className="bp-group" key={g.group}>
                <h4>{g.group}</h4>
                <div className="bp-options">
                  {g.items.map((it) => {
                    const on = picked.has(it.item_key);
                    return (
                      <button
                        type="button"
                        key={it.item_key}
                        className="bp-opt"
                        aria-pressed={on}
                        onClick={() => toggle(it.item_key)}
                      >
                        <span className="box">✓</span>
                        {it.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="receipt-wrap reveal" data-delay="2">
            <div className="receipt-paper">
              <div className="receipt" aria-live="polite">
                <h4>CODELEDGER</h4>
                <div className="sub">
                  PROJECT BLUEPRINT · DRAFT #<span>{draftNo}</span>
                </div>
                <hr className="rule" />
                <div>
                  {has ? (
                    groups.map((g) => {
                      const sel = g.items.filter((it) => picked.has(it.item_key));
                      if (!sel.length) return null;
                      return (
                        <div key={g.group}>
                          <div className="r-phase">{g.phase}</div>
                          {sel.map((it) => (
                            <div className="r-line" key={it.item_key}>
                              <span>{it.name}</span>
                              <span className="lead" />
                              <span>✓</span>
                            </div>
                          ))}
                        </div>
                      );
                    })
                  ) : (
                    <div className="r-empty">
                      Nothing on the ticket yet.
                      <br />
                      Pick a few pieces on the left →
                    </div>
                  )}
                </div>
                <hr className="rule" />
                <div className="r-line">
                  <span>Scope</span>
                  <span className="lead" />
                  <span>{scope}</span>
                </div>
                <div className="meter">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <i key={i} className={i < bars ? "on" : undefined} />
                  ))}
                </div>
                <div className="r-line r-total">
                  <span>Ballpark</span>
                  <span className="lead" />
                  <span>{has ? `${lo}–${hi} weeks` : "—"}</span>
                </div>
                <div className="barcode" />
                <div className="r-note">
                  Rough guide only. We refine it together in discovery.
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary bp-send"
              disabled={!has}
              onClick={sendBlueprint}
            >
              Send this blueprint <span className="arrow">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
