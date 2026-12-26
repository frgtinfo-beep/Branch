// Websites powered by Branch whose visits are measured in the portal's
// Analytics section. Each site loads https://branch.nu/site-analytics.js with
// data-site="<id>"; the collector drops events for ids not listed here.
//
// To add a site: add an entry below, then put this before </body> on each
// public page of that site:
//   <script src="https://branch.nu/site-analytics.js" data-site="<id>" defer></script>
// Sites with a Content-Security-Policy also need https://branch.nu in
// script-src and connect-src.
const SITES = [
  { id: "branch", name: "Branch", url: "https://branch.nu" },
  { id: "okure", name: "Okuré Zorggroep & Solutions", url: "https://okure.nl", serverForms: true }, // forms via routes/clientForms.js
  { id: "primecuts", name: "PrimeCuts", url: "https://primecutsnl.com" },
  { id: "freshfadez", name: "Fresh Fadez", url: "https://freshfadezstudios.nl" },
  { id: "brivaro", name: "Brivaro Bemiddeling", url: "https://brivarobemiddeling.nl" },
  { id: "niceshowcase", name: "The N.I.C.E. Showcase", url: "https://theniceshowcase.com" },
  { id: "thommyfranklin", name: "Thommy Franklin", url: "" },
  { id: "branchesbibleclub", name: "Branches Bible Club", url: "https://anth-05.github.io/branchesbibleclub/" },
  { id: "immanuel", name: "Immanuel Akomoeje", url: "https://anth-05.github.io/ImmanuelPortefolio/" },
  { id: "blessing", name: "Blessing Basil", url: "" },
];

const SITE_IDS = new Set(SITES.map((s) => s.id));

module.exports = { SITES, SITE_IDS };
