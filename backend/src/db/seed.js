import { pool } from "./pool.js";

async function seed() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(`
      TRUNCATE projects, process_steps, blueprint_items RESTART IDENTITY CASCADE
    `);

    await client.query(
      `
      INSERT INTO projects
        (slug, title, summary, project_type, categories, stack, image_url, image_alt, sort_order)
      VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,1),
        ($9,$10,$11,$12,$13,$14,$15,$16,2),
        ($17,$18,$19,$20,$21,$22,$23,$24,3),
        ($25,$26,$27,$28,$29,$30,$31,$32,4),
        ($33,$34,$35,$36,$37,$38,$39,$40,5),
        ($41,$42,$43,$44,$45,$46,$47,$48,6)
      `,
      [
        "orbital-finance",
        "Orbital Finance",
        "An investor dashboard in React with a Python API, reading live from Odoo Accounting so finance and product finally see the same numbers.",
        "Full-stack",
        ["fullstack", "integration"],
        ["React", "Python API", "Odoo Accounting"],
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80",
        "Analytics dashboard on a laptop",
        "kindred-coffee",
        "Kindred Coffee",
        "Odoo POS, eCommerce and Inventory working as one, so the café counter, the webshop and the roastery share a single stock count.",
        "Odoo ERP",
        ["erp"],
        ["Odoo POS", "eCommerce", "Inventory"],
        "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1000&q=80",
        "Team planning on a desk",
        "atlas-health",
        "Atlas Health",
        "A patient booking portal on top of an Odoo backend that handles scheduling, invoicing and clinic inventory behind the scenes.",
        "Full-stack + ERP",
        ["fullstack", "erp"],
        ["Patient portal", "Odoo", "Custom modules"],
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80",
        "Laptop showing a modern product interface",
        "ironleaf-works",
        "Ironleaf Works",
        "Odoo Manufacturing with custom BoM costing and shop-floor tablet screens, replacing a tangle of spreadsheets and whiteboards.",
        "Odoo ERP",
        ["erp"],
        ["MRP", "Costing", "Shop-floor UI"],
        "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=80",
        "Modern workspace with natural light",
        "meridian-freight",
        "Meridian Freight",
        "Carrier, marketplace and bank feeds piped into Odoo through a queued integration layer that retries instead of failing silently.",
        "Integration",
        ["integration", "erp"],
        ["APIs", "Job queue", "Odoo Inventory"],
        "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1000&q=80",
        "Team collaborating around a table",
        "solace-spaces",
        "Solace Spaces",
        "A booking web app where every reservation, payment and invoice lands in Odoo automatically, so nobody re-types anything.",
        "Full-stack",
        ["fullstack", "integration"],
        ["Web app", "Payments", "Odoo Invoicing"],
        "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1000&q=80",
        "Professionals planning a digital project",
      ]
    );

    await client.query(
      `
      INSERT INTO process_steps (step_number, title, description, deliverable)
      VALUES
        (1, 'Discover', 'We sit with your teams and map how orders, stock and money really move today.', '→ process map'),
        (2, 'Blueprint', 'We decide what runs on standard Odoo, what needs custom code, and what plugs in from outside.', '→ scoped plan'),
        (3, 'Build', 'We configure, code and integrate in short sprints with demos you can click through.', '→ working system'),
        (4, 'Migrate & train', 'We move your data over cleanly and train every team on the screens they''ll use.', '→ confident users'),
        (5, 'Go-live & care', 'We launch with you and stay on to support, tune and grow the system.', '→ long-term partner')
      `
    );

    const blueprint = [
      ["accounting", "Accounting", "Core Odoo apps", "PHASE 1 · CORE", 3, 1],
      ["sales", "Sales", "Core Odoo apps", "PHASE 1 · CORE", 1, 2],
      ["crm", "CRM", "Core Odoo apps", "PHASE 1 · CORE", 1, 3],
      ["purchase", "Purchase", "Core Odoo apps", "PHASE 1 · CORE", 1, 4],
      ["inventory", "Inventory", "Operations", "PHASE 2 · OPERATIONS", 3, 5],
      ["mrp", "Manufacturing", "Operations", "PHASE 2 · OPERATIONS", 4, 6],
      ["pos", "Point of Sale", "Operations", "PHASE 2 · OPERATIONS", 2, 7],
      ["ecom", "Website & eCommerce", "Operations", "PHASE 2 · OPERATIONS", 2, 8],
      ["hr", "HR & Payroll", "Operations", "PHASE 2 · OPERATIONS", 2, 9],
      ["project", "Projects & Timesheets", "Operations", "PHASE 2 · OPERATIONS", 1, 10],
      ["modules", "Custom Odoo modules", "Beyond the box", "PHASE 3 · CUSTOM", 3, 11],
      ["webapp", "Custom web app / portal", "Beyond the box", "PHASE 3 · CUSTOM", 4, 12],
      ["mobile", "Mobile app", "Beyond the box", "PHASE 3 · CUSTOM", 4, 13],
      ["api", "Third-party integrations", "Beyond the box", "PHASE 3 · CUSTOM", 2, 14],
      ["migration", "Data migration", "Beyond the box", "PHASE 3 · CUSTOM", 2, 15],
    ];

    for (const row of blueprint) {
      await client.query(
        `
        INSERT INTO blueprint_items (item_key, name, group_name, phase, weeks, sort_order)
        VALUES ($1,$2,$3,$4,$5,$6)
        `,
        row
      );
    }

    await client.query("COMMIT");
    console.log("Seed complete.");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
