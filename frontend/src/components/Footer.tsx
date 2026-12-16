export function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-top">
          <p>© {new Date().getFullYear()} CodeLedger · ERP, Odoo &amp; full-stack development.</p>
          <div className="footer-links">
            <a href="#services">Services</a>
            <a href="#blueprint">Blueprint</a>
            <a href="#work">Work</a>
            <a href="#process">Process</a>
            <a href="#contact">Contact</a>
          </div>
        </div>
        <div className="wordmark" aria-hidden>
          CODELEDGER
        </div>
      </div>
    </footer>
  );
}
