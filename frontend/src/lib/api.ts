const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function getJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      console.warn(`API ${path} returned ${res.status}; using fallback`);
      return fallback;
    }
    return (await res.json()) as T;
  } catch (error) {
    // Build/runtime without a reachable API (e.g. Vercel prerender) must not fail.
    console.warn(`API ${path} unreachable; using fallback`, error);
    return fallback;
  }
}

export type Project = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  project_type: string;
  categories: string[];
  stack: string[];
  image_url: string | null;
  image_alt: string | null;
  sort_order: number;
};

export type ProcessStep = {
  id: number;
  step_number: number;
  title: string;
  description: string;
  deliverable: string;
};

export type BlueprintItem = {
  id: number;
  item_key: string;
  name: string;
  group_name: string;
  phase: string;
  weeks: number;
  sort_order: number;
};

export function getProjects() {
  return getJson<Project[]>("/api/projects", []);
}

export function getProcess() {
  return getJson<ProcessStep[]>("/api/process", []);
}

export function getBlueprintItems() {
  return getJson<BlueprintItem[]>("/api/blueprint-items", []);
}

export async function submitContact(payload: {
  name: string;
  email: string;
  need?: string;
  message: string;
  blueprint?: Record<string, unknown> | null;
}) {
  const res = await fetch(`${API_URL}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to send message");
  return data;
}

export async function submitBlueprint(payload: {
  selectedKeys: string[];
  selectedNames: string[];
  scopeLabel: string;
  weeksLow: number;
  weeksHigh: number;
  draftNo: string;
}) {
  const res = await fetch(`${API_URL}/api/blueprint`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to save blueprint");
  return data;
}
