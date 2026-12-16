import type { BlueprintItem } from "./api";

export const BLUEPRINT_EVENT = "codeledger:blueprint";

export type BlueprintPhaseGroup = {
  group: string;
  phase: string;
  items: Array<{
    key: string;
    name: string;
    weeks: number;
  }>;
};

export type BlueprintDraft = {
  draftNo: string;
  scopeLabel: string;
  weeksLow: number;
  weeksHigh: number;
  totalModuleWeeks: number;
  selectedKeys: string[];
  selectedNames: string[];
  phases: BlueprintPhaseGroup[];
  need: "Odoo / ERP" | "Custom app" | "Integration" | "Not sure yet";
  needRadioId: "need-erp" | "need-app" | "need-int" | "need-unsure";
};

export function buildBlueprintDraft(
  items: BlueprintItem[],
  picked: Set<string>,
  meta: {
    draftNo: string;
    scopeLabel: string;
    weeksLow: number;
    weeksHigh: number;
    totalModuleWeeks: number;
  }
): BlueprintDraft {
  const selectedItems = items.filter((it) => picked.has(it.item_key));
  const phaseMap = new Map<string, BlueprintPhaseGroup>();

  for (const item of selectedItems) {
    const existing = phaseMap.get(item.phase);
    const entry = {
      key: item.item_key,
      name: item.name,
      weeks: item.weeks,
    };
    if (existing) {
      existing.items.push(entry);
    } else {
      phaseMap.set(item.phase, {
        group: item.group_name,
        phase: item.phase,
        items: [entry],
      });
    }
  }

  // Preserve original phase order from the full catalog
  const phaseOrder: string[] = [];
  for (const item of items) {
    if (!phaseOrder.includes(item.phase)) phaseOrder.push(item.phase);
  }
  const phases = phaseOrder
    .map((phase) => phaseMap.get(phase))
    .filter((g): g is BlueprintPhaseGroup => Boolean(g));

  const keys = selectedItems.map((it) => it.item_key);
  const coreOps = new Set(
    items
      .filter(
        (it) =>
          it.group_name === "Core Odoo apps" || it.group_name === "Operations"
      )
      .map((it) => it.item_key)
  );
  const odoo = keys.some((k) => coreOps.has(k));
  const custom = ["modules", "webapp", "mobile", "api"].some((id) =>
    picked.has(id)
  );

  let need: BlueprintDraft["need"] = "Not sure yet";
  let needRadioId: BlueprintDraft["needRadioId"] = "need-unsure";
  if (odoo) {
    need = "Odoo / ERP";
    needRadioId = "need-erp";
  } else if (picked.has("api")) {
    need = "Integration";
    needRadioId = "need-int";
  } else if (custom) {
    need = "Custom app";
    needRadioId = "need-app";
  }

  return {
    draftNo: meta.draftNo,
    scopeLabel: meta.scopeLabel,
    weeksLow: meta.weeksLow,
    weeksHigh: meta.weeksHigh,
    totalModuleWeeks: meta.totalModuleWeeks,
    selectedKeys: keys,
    selectedNames: selectedItems.map((it) => it.name),
    phases,
    need,
    needRadioId,
  };
}

export function formatBlueprintMessage(draft: BlueprintDraft): string {
  const lines: string[] = [
    "=== CodeLedger Project Blueprint ===",
    `Draft #: ${draft.draftNo}`,
    `Scope: ${draft.scopeLabel}`,
    `Ballpark timeline: ${draft.weeksLow}–${draft.weeksHigh} weeks`,
    `Suggested need: ${draft.need}`,
    "",
    "Selected modules / work:",
  ];

  for (const phase of draft.phases) {
    lines.push("");
    lines.push(`${phase.phase} (${phase.group})`);
    for (const item of phase.items) {
      lines.push(`  - ${item.name} (~${item.weeks} wk)`);
    }
  }

  lines.push("");
  lines.push("Notes:");
  lines.push(
    "- Timeline is a rough guide only and includes discovery + go-live buffer."
  );
  lines.push("- We refine scope together before a fixed proposal.");
  lines.push("");
  lines.push("=== About our business ===");
  lines.push("What we run today:");
  lines.push("");
  lines.push("Main pain points:");
  lines.push("");
  lines.push("Team size / users:");
  lines.push("");
  lines.push("Target go-live / urgency:");
  lines.push("");

  return lines.join("\n");
}

export function dispatchBlueprint(draft: BlueprintDraft) {
  window.dispatchEvent(
    new CustomEvent(BLUEPRINT_EVENT, {
      detail: draft,
    })
  );
}
