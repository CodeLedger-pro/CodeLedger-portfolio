const TECH = [
  "Odoo",
  "Python",
  "PostgreSQL",
  "OWL",
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "REST & XML-RPC",
  "Docker",
  "Linux",
  "Git",
];

export function Marquee() {
  return (
    <div className="marquee" aria-label="Technologies we work with">
      <div className="marquee-track">
        {TECH.map((t) => (
          <span key={t}>{t}</span>
        ))}
        {TECH.map((t) => (
          <span key={`dup-${t}`} aria-hidden>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
