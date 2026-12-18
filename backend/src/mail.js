import nodemailer from "nodemailer";

function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export function createTransport() {
  const host = requireEnv("SMTP_HOST");
  const port = Number(process.env.SMTP_PORT || 587);
  const user = requireEnv("SMTP_USER");
  // Gmail app passwords are often copied with spaces — strip them.
  const pass = requireEnv("SMTP_PASS").replaceAll(" ", "");
  const secure =
    String(process.env.SMTP_SECURE || "").toLowerCase() === "true" ||
    port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    // Prevent hanging forever when hosts block outbound SMTP (common on PaaS).
    connectionTimeout: 12_000,
    greetingTimeout: 12_000,
    socketTimeout: 20_000,
  });
}

export async function sendProjectInquiry({
  name,
  email,
  need,
  message,
  blueprint,
}) {
  const to = requireEnv("INQUIRY_TO_EMAIL");
  const smtpUser = requireEnv("SMTP_USER");
  const fromAddress = process.env.SMTP_FROM?.trim() || smtpUser;

  const transport = createTransport();

  const blueprintBlock = blueprint
    ? [
        "",
        "—— Blueprint (structured) ——",
        `Draft #: ${blueprint.draftNo ?? "—"}`,
        `Scope: ${blueprint.scopeLabel ?? "—"}`,
        `Timeline: ${blueprint.weeksLow ?? "—"}–${blueprint.weeksHigh ?? "—"} weeks`,
        `Modules: ${(blueprint.selectedNames || []).join(", ") || "—"}`,
      ].join("\n")
    : "";

  const text = [
    "New CodeLedger project inquiry",
    "",
    `Name: ${name}`,
    `Client email: ${email}`,
    `Need: ${need || "—"}`,
    "",
    "—— Message ——",
    message,
    blueprintBlock,
    "",
    "Reply to this email to respond directly to the client.",
  ].join("\n");

  const html = `
    <div style="font-family:Segoe UI,Helvetica,Arial,sans-serif;line-height:1.5;color:#14161c">
      <h2 style="margin:0 0 12px">New CodeLedger project inquiry</h2>
      <p style="margin:0 0 8px"><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p style="margin:0 0 8px"><strong>Client email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
      <p style="margin:0 0 16px"><strong>Need:</strong> ${escapeHtml(need || "—")}</p>
      <h3 style="margin:0 0 8px">Message</h3>
      <pre style="white-space:pre-wrap;background:#f6f5f1;border:1px solid #dedcd3;border-radius:10px;padding:14px;font-family:ui-monospace,monospace;font-size:13px">${escapeHtml(message)}</pre>
      ${
        blueprint
          ? `<h3 style="margin:18px 0 8px">Blueprint</h3>
             <ul>
               <li><strong>Draft #:</strong> ${escapeHtml(String(blueprint.draftNo ?? "—"))}</li>
               <li><strong>Scope:</strong> ${escapeHtml(String(blueprint.scopeLabel ?? "—"))}</li>
               <li><strong>Timeline:</strong> ${escapeHtml(String(blueprint.weeksLow ?? "—"))}–${escapeHtml(String(blueprint.weeksHigh ?? "—"))} weeks</li>
               <li><strong>Modules:</strong> ${escapeHtml((blueprint.selectedNames || []).join(", ") || "—")}</li>
             </ul>`
          : ""
      }
      <p style="margin-top:18px;color:#5c6274;font-size:13px">Reply to this email to respond directly to the client.</p>
    </div>
  `;

  const info = await transport.sendMail({
    from: {
      name: `${name} via CodeLedger`,
      address: fromAddress,
    },
    // Client address as Reply-To so replies go to them.
    // True "From: client" spoofing is blocked by most providers (incl. Gmail).
    replyTo: {
      name,
      address: email,
    },
    to,
    subject: `Project inquiry from ${name}${need ? ` — ${need}` : ""}`,
    text,
    html,
  });

  return info;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
