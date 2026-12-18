import nodemailer from "nodemailer";

function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function buildInquiryContent({ name, email, need, message, blueprint }) {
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

  const subject = `Project inquiry from ${name}${need ? ` — ${need}` : ""}`;
  return { text, html, subject };
}

function createSmtpTransport() {
  const host = requireEnv("SMTP_HOST");
  const port = Number(process.env.SMTP_PORT || 587);
  const user = requireEnv("SMTP_USER");
  const pass = requireEnv("SMTP_PASS").replaceAll(" ", "");
  const secure =
    String(process.env.SMTP_SECURE || "").toLowerCase() === "true" ||
    port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 12_000,
    greetingTimeout: 12_000,
    socketTimeout: 20_000,
  });
}

async function sendViaResend({ to, from, replyTo, subject, text, html }) {
  const apiKey = requireEnv("RESEND_API_KEY");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "codeledger-api/1.0",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: replyTo,
      subject,
      text,
      html,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data?.message || data?.error || `Resend failed with status ${res.status}`
    );
  }
  return data;
}

async function sendViaSmtp({ to, fromName, fromAddress, replyTo, subject, text, html }) {
  const transport = createSmtpTransport();
  return transport.sendMail({
    from: { name: fromName, address: fromAddress },
    replyTo,
    to,
    subject,
    text,
    html,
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
  const { text, html, subject } = buildInquiryContent({
    name,
    email,
    need,
    message,
    blueprint,
  });

  const replyTo = { name, address: email };
  const resendKey = process.env.RESEND_API_KEY?.trim();

  // Prefer Resend on hosted platforms — outbound SMTP is often blocked (e.g. Render).
  if (resendKey) {
    const from =
      process.env.EMAIL_FROM?.trim() ||
      "CodeLedger <onboarding@resend.dev>";
    console.log(`Sending inquiry email via Resend → ${to}`);
    return sendViaResend({
      to,
      from,
      replyTo: email,
      subject,
      text,
      html,
    });
  }

  const smtpUser = requireEnv("SMTP_USER");
  const fromAddress = process.env.SMTP_FROM?.trim() || smtpUser;
  console.log(`Sending inquiry email via SMTP → ${to}`);
  return sendViaSmtp({
    to,
    fromName: `${name} via CodeLedger`,
    fromAddress,
    replyTo,
    subject,
    text,
    html,
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
