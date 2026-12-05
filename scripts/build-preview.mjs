// Turns the static export (out/) into a single preview page plus its images,
// for publishing as a claude.ai Artifact. Usage:
//   STATIC_EXPORT=1 npx next build && node scripts/build-preview.mjs <outDir>
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("out");
const dest = path.resolve(process.argv[2] ?? "preview");
const rel = (s) => s.replaceAll(/(["'(\\]+)\/(images|icons)\//g, "$1$2/");
const readNext = (p) => fs.readFileSync(path.join(root, decodeURIComponent(p.replace(/^\//, ""))), "utf8");

// In the preview, pages are separate files. A capture-phase click handler turns
// site links into plain navigations between them (Next's client router would
// otherwise try to fetch /products/... from the Artifact host).
const linkShim = `<script>
function __oaklenFile(h) {
  var qi = h.indexOf("?");
  if (qi >= 0) { var base = __oaklenFile(h.slice(0, qi)); return base ? base + h.slice(qi) : null; }
  var hi = h.indexOf("#");
  if (hi > 1 && !/^\\/journal\\//.test(h)) { var b2 = __oaklenFile(h.slice(0, hi)); return b2 ? b2 + h.slice(hi) : null; }
  if (h === "/design") return "design.html";
  if (h === "/journal") return "journal.html";
  if (/^\\/journal\\//.test(h)) return "article.html?a=" + h.split("/")[2].split("#")[0] + (h.indexOf("#") >= 0 ? h.slice(h.indexOf("#")) : "");
  if (/^\\/products\\//.test(h)) return "product.html";
  if (h === "/shop") return "shop.html";
  if (h === "/bag") return "bag.html";
  if (h === "/wishlist") return "saved.html";
  if (h === "/checkout") return "checkout.html";
  if (h === "/help") return "help.html";
  if (h === "/account/orders") return "orders.html";
  if (h === "/account/tracking") return "tracking.html";
  if (h === "/account/details") return "details.html";
  if (h === "/account/emails") return "emails.html";
  if (h === "/account/social") return "social.html";
  if (h === "/account/password") return "password.html";
  if (h === "/account/returns") return "returns.html";
  if (h === "/account/addresses") return "addresses.html";
  if (h === "/account/payment") return "payment.html";
  if (h === "/account/reviews") return "reviews.html";
  if (h === "/account/wishlist") return "wishlist.html";
  if (h === "/account/help") return "account-help.html";
  if (h === "/account/settings") return "settings.html";
  if (h === "/account") return "account.html";
  if (h === "/") return "site.html";
  if (/^\\/#/.test(h)) return "site.html" + h.slice(1);
  return null;
}
window.__oaklenGo = function (h) { var to = __oaklenFile(h); if (to) location.href = to; return !!to; };
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  var to = __oaklenFile(a.getAttribute("href"));
  if (!to) return;
  e.preventDefault(); e.stopPropagation(); location.href = to;
}, true);
</script>`;

// Turns one exported page into a self-contained document: CSS (with fonts as
// data URIs, since the Artifact CSP blocks other hosts) and JS inlined.
function build(file) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  let css = [...html.matchAll(/<link rel="stylesheet" href="(\/[^"]+)"/g)].map((m) => readNext(m[1])).join("\n"); // external (Adobe Fonts) sheets are skipped: the Artifact CSP blocks them
  css = css.replaceAll(/url\((\/_next\/static\/media\/[^)]+\.woff2)\)/g, (_, p) => {
    const b64 = fs.readFileSync(path.join(root, p.slice(1))).toString("base64");
    return `url(data:font/woff2;base64,${b64})`;
  });
  css = rel(css);
  // next/font sets its variables on <html>; also put them on :root in case the host page swaps <html>.
  css = css.replaceAll(/\.__variable_[a-z0-9]+\{/g, ":root{");

  // JS: Next's chunks, webpack runtime first.
  const srcs = [...html.matchAll(/<script src="([^"]+)"([^>]*)><\/script>/g)]
    .filter((m) => !m[2].includes("noModule"))
    .map((m) => m[1]);
  srcs.sort((a, b) => (a.includes("/webpack-") ? -1 : b.includes("/webpack-") ? 1 : 0));
  const js = srcs.map((s) => `<script>${rel(readNext(s)).replaceAll("</script", "<\\/script")}</script>`).join("\n");

  // Keep Next's own document (React hydrates <html> and <head> too); swap the
  // /_next/ links and scripts for the inlined CSS and JS.
  return rel(html)
    .replaceAll(/<link[^>]+href="\/_next\/[^"]+"[^>]*\/?>/g, "")
    .replaceAll(/<script src="[^"]+"[^>]*><\/script>/g, "")
    .replace("</head>", () => `<style>${css}</style>${linkShim}</head>`)
    .replace(/<\/body>/, () => `${js}</body>`);
}

// The published page is a device switcher that frames these documents at the Figma breakpoints.
const site = build("index.html");
const product = build("products/danish-court-lounge.html");
const shop = build("shop.html");
const bagPage = build("bag.html");
const savedPage = build("wishlist.html");
const checkoutPage = build("checkout.html");
const helpPage = build("help.html");
const ordersPage = build("account/orders.html");
const accountPage = build("account.html");
const trackingPage = build("account/tracking.html");
const detailsPage = build("account/details.html");
const emailsPage = build("account/emails.html");
const socialPage = build("account/social.html");
const passwordPage = build("account/password.html");
const returnsPage = build("account/returns.html");
const addressesPage = build("account/addresses.html");
const paymentPage = build("account/payment.html");
const reviewsPage = build("account/reviews.html");
const wishlistPage = build("account/wishlist.html");
const accHelpPage = build("account/help.html");
const settingsPage = build("account/settings.html");
const designPage = build("design.html");
const journalPage = build("journal.html");
const articlePage = build("journal/small-living-room-that-feels-open.html");
const page = fs.readFileSync(path.resolve("scripts/preview-shell.html"), "utf8");

fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
fs.writeFileSync(path.join(dest, "oaklen-home.html"), page);
fs.writeFileSync(path.join(dest, "site.html"), site);
fs.writeFileSync(path.join(dest, "product.html"), product);
fs.writeFileSync(path.join(dest, "shop.html"), shop);
fs.writeFileSync(path.join(dest, "bag.html"), bagPage);
fs.writeFileSync(path.join(dest, "saved.html"), savedPage);
fs.writeFileSync(path.join(dest, "checkout.html"), checkoutPage);
fs.writeFileSync(path.join(dest, "help.html"), helpPage);
fs.writeFileSync(path.join(dest, "orders.html"), ordersPage);
fs.writeFileSync(path.join(dest, "account.html"), accountPage);
fs.writeFileSync(path.join(dest, "tracking.html"), trackingPage);
fs.writeFileSync(path.join(dest, "details.html"), detailsPage);
fs.writeFileSync(path.join(dest, "emails.html"), emailsPage);
fs.writeFileSync(path.join(dest, "social.html"), socialPage);
fs.writeFileSync(path.join(dest, "password.html"), passwordPage);
fs.writeFileSync(path.join(dest, "returns.html"), returnsPage);
fs.writeFileSync(path.join(dest, "addresses.html"), addressesPage);
fs.writeFileSync(path.join(dest, "payment.html"), paymentPage);
fs.writeFileSync(path.join(dest, "reviews.html"), reviewsPage);
fs.writeFileSync(path.join(dest, "wishlist.html"), wishlistPage);
fs.writeFileSync(path.join(dest, "account-help.html"), accHelpPage);
fs.writeFileSync(path.join(dest, "settings.html"), settingsPage);
fs.writeFileSync(path.join(dest, "design.html"), designPage);
fs.writeFileSync(path.join(dest, "journal.html"), journalPage);
fs.writeFileSync(path.join(dest, "article.html"), articlePage);
for (const dir of ["images", "icons"]) fs.cpSync(path.join(root, dir), path.join(dest, dir), { recursive: true });
console.log(`preview: home ${(site.length / 1024).toFixed(0)} KB, product ${(product.length / 1024).toFixed(0)} KB, shop ${(shop.length / 1024).toFixed(0)} KB -> ${dest}`);
