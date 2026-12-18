import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { pool } from "./db/pool.js";
import { sendProjectInquiry } from "./mail.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 4000;
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
const corsOrigins = [
  frontendUrl,
  "http://127.0.0.1:3000",
  "http://localhost:3000",
  ...(process.env.CORS_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || corsOrigins.includes(origin) || /\.vercel\.app$/.test(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
  })
);
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, service: "codeledger-api" });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.get("/api/projects", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM projects ORDER BY sort_order ASC, id ASC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/process", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM process_steps ORDER BY step_number ASC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/blueprint-items", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM blueprint_items ORDER BY sort_order ASC, id ASC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, need, message, blueprint } = req.body ?? {};
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res
        .status(400)
        .json({ error: "Name, email, and message are required." });
    }

    const blueprintJson =
      blueprint && typeof blueprint === "object" ? blueprint : null;

    const { rows } = await pool.query(
      `
      INSERT INTO contact_messages (name, email, need, message, blueprint_json)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, created_at
      `,
      [
        name.trim(),
        email.trim(),
        need?.trim() || null,
        message.trim(),
        blueprintJson,
      ]
    );

    // Keep a dedicated blueprint log when the inquiry came from the builder
    if (blueprintJson?.selectedKeys?.length) {
      await pool.query(
        `
        INSERT INTO blueprint_submissions
          (selected_keys, selected_names, scope_label, weeks_low, weeks_high, draft_no)
        VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          blueprintJson.selectedKeys,
          blueprintJson.selectedNames || [],
          blueprintJson.scopeLabel || null,
          blueprintJson.weeksLow ?? null,
          blueprintJson.weeksHigh ?? null,
          blueprintJson.draftNo || null,
        ]
      );
    }

    // Respond immediately so the Vercel form never hangs on SMTP.
    // Email is best-effort in the background (Render often stalls outbound SMTP).
    res.status(201).json({
      ok: true,
      id: rows[0].id,
      createdAt: rows[0].created_at,
      emailQueued: true,
    });

    const mailPayload = {
      name: name.trim(),
      email: email.trim(),
      need: need?.trim() || null,
      message: message.trim(),
      blueprint: blueprintJson,
    };

    setImmediate(() => {
      Promise.race([
        sendProjectInquiry(mailPayload),
        new Promise((_, reject) =>
          setTimeout(
            () =>
              reject(
                new Error(
                  "SMTP timed out — Render may block outbound SMTP; check logs / use an HTTP email API."
                )
              ),
            20_000
          )
        ),
      ]).catch((mailError) => {
        console.error(
          `Failed to send inquiry email for #${rows[0].id}:`,
          mailError.message
        );
      });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/blueprint", async (req, res) => {
  try {
    const {
      selectedKeys = [],
      selectedNames = [],
      scopeLabel,
      weeksLow,
      weeksHigh,
      draftNo,
    } = req.body ?? {};

    if (!Array.isArray(selectedKeys) || selectedKeys.length === 0) {
      return res.status(400).json({ error: "Select at least one blueprint item." });
    }

    const { rows } = await pool.query(
      `
      INSERT INTO blueprint_submissions
        (selected_keys, selected_names, scope_label, weeks_low, weeks_high, draft_no)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, created_at
      `,
      [
        selectedKeys,
        selectedNames,
        scopeLabel || null,
        weeksLow ?? null,
        weeksHigh ?? null,
        draftNo || null,
      ]
    );

    res.status(201).json({ ok: true, id: rows[0].id, createdAt: rows[0].created_at });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`CodeLedger API listening on http://localhost:${port}`);
});
