
const cartKey = "cc-demo-vendor-guide";
const albumKey = "cc-roots-royalty-album";
const bundleKey = "cc-demo-worksheet-bundle";
const additionalProducts = [["cc-real-estate","Own the Ground",19900],["cc-finance","Finance, Investment & Wealth Management",19900],["cc-manifest","Manifest Different",9900],["cc-ownership","The Business Ownership Structures Guide",9900],["cc-millionaire","Millionaire by Design",9900]];
const worksheetNames = ["Purchase criteria","Product specification","Income inventory","Audience research","Business concept","Family mission"];
const selectionKey = "cc-demo-bundle-selection";
function savedSelection() {
  const stored = sessionStorage.getItem(selectionKey);
  if (stored === null) return worksheetNames;
  return worksheetNames.filter(name => stored.split("|").includes(name));
}
function updateSelectionControls() {
  const fields = document.querySelectorAll('input[name="worksheet"]');
  if (!fields.length) return;
  const selected = Array.from(fields).filter(field => field.checked);
  document.getElementById("selection-status").textContent = selected.length ? selected.length + " of 6 selected." : "Select at least one worksheet to add the bundle.";
  for (const button of document.querySelectorAll("[data-bundle-button]")) button.disabled = !selected.length;
}
function addWorksheetBundle() {
  const selected = Array.from(document.querySelectorAll('input[name="worksheet"]:checked'), field => field.value);
  if (!selected.length) return;
  sessionStorage.setItem(selectionKey, selected.join("|"));
  addCart(bundleKey);
}
document.addEventListener("change", event => {
  if (event.target.name === "worksheet") updateSelectionControls();
});
function renderCart() {
  const selection = savedSelection();
  for (const field of document.querySelectorAll('input[name="worksheet"]')) field.checked = selection.includes(field.value);
  updateSelectionControls();
  const items = [];
  if (sessionStorage.getItem(albumKey) === "1") items.push({label: "Roots & Royalty · Full digital album", cents: 4999});
  if (sessionStorage.getItem(cartKey) === "1") items.push({label: "Ultimate Vendor Master Guide", cents: 19900});
  for (const [key,label,cents] of additionalProducts) if (sessionStorage.getItem(key) === "1") items.push({label,cents});
  if (sessionStorage.getItem(bundleKey) === "1") items.push({label: "Worksheets & Templates Bundle", cents: 7499, selection});
  document.getElementById("count").textContent = String(items.length);
  const cartText = document.getElementById("cartText");
  if (cartText) cartText.textContent = items.length ? items.map(describeItem).join(" · ") : "Your Royal Bag is empty.";
  const link = document.getElementById("payment-link");
  if (link) link.hidden = items.length === 0;
  if (document.getElementById("payment-review")) renderPayment(items);
}
function dollars(cents) {
  return "$" + (cents / 100).toFixed(2);
}
function describeItem(item) {
  const details = item.selection ? ". Selected worksheets: " + item.selection.join(", ") : "";
  return item.label + " - " + dollars(item.cents) + details;
}
function renderPayment(items) {
  document.getElementById("payment-empty").hidden = items.length > 0;
  document.getElementById("payment-review").hidden = !items.length;
  const list = document.getElementById("payment-items");
  list.replaceChildren();
  let subtotal = 0;
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = describeItem(item);
    list.appendChild(row);
    subtotal += item.cents;
  }
  document.getElementById("payment-subtotal").textContent = dollars(subtotal);
  document.getElementById("payment-total").textContent = dollars(subtotal);
}
window.addEventListener("pageshow", renderCart);
let auraOpener;
function openAura() {
  auraOpener = document.activeElement;
  document.getElementById("aura").hidden = false;
  document.getElementById("message").focus();
}
function closeAura() {
  document.getElementById("aura").hidden = true;
  auraOpener?.focus();
}
document.getElementById("aura")?.addEventListener("keydown", event => {
  if (event.key === "Escape") closeAura();
});
function addCart(key = cartKey) {
  sessionStorage.setItem(key, "1");
  location.assign("/cart/");
}
function clearCart() {
  sessionStorage.removeItem(albumKey);
  sessionStorage.removeItem(cartKey);
  sessionStorage.removeItem(bundleKey);
  for (const [key] of additionalProducts) sessionStorage.removeItem(key);
  sessionStorage.removeItem(selectionKey);
  renderCart();
}
const auraTopics = [
  [/vendor|sourcing|wholesale/, "The Ultimate Vendor Master Guide covers Black-owned and Black-founded luxury vendors and wholesale planning. It is $199.", "/built-different/#guide", "Explore the vendor guide"],
  [/real estate|own the ground|property/, "Own the Ground is a $199 manual on comparing markets, evaluating properties, and planning development. It includes practice materials and templates.", "/built-different/#real-estate", "Explore Own the Ground"],
  [/finance|investment|wealth management/, "Finance, Investment & Wealth Management is a $199 manual on financial planning, investment evaluation, and capital allocation. The 22-page printable companion workbook is included at no additional charge at launch.", "/built-different/#finance", "Explore the finance manual"],
  [/manifest different|law of attraction/, "Manifest Different is a $99 ebook on turning goals into measurable habits, with planning and review templates.", "/built-different/#ebooks", "Browse ebooks"],
  [/ownership structures|business structures|entity comparison/, "The Business Ownership Structures Guide is a $99 ebook comparing U.S. business structures, with selection and formation exercises.", "/built-different/#ebooks", "Browse ebooks"],
  [/millionaire by design/, "Millionaire by Design is a $99 ebook on earning and retaining profit and building lasting wealth, with worksheets and action plans.", "/built-different/#ebooks", "Browse ebooks"],
  [/roots\s*(?:&|and)\s*royalty|music|album|tracklist|songs?|chorus|listen/, "Roots & Royalty is a 13-track digital album priced at $49.99. You can find the tracklist and available previews on the Music page. Full downloads are intended for purchasers when checkout opens.", "/music/", "Explore Roots & Royalty"],
  [/fashion|boutique|clothing|retail/, "Classiiee Cookiiee's luxury fashion collection is planned for a future release. Visit the shop for updates.", "/shop/", "Visit the shop"],
  [/vip|subscribe|newsletter|email list/, "VIP registration is complimentary. Submit your email and follow the confirmation instructions to complete signup.", "https://manage.kmail-lists.com/subscriptions/subscribe?a=XEMjRK&g=WAXvhw", "Join the VIP list"],
  [/launch|release date/, "The official website launch is scheduled for January 28, 2027.", "/", "Visit the homepage"],
  [/who (?:are|is)|(?:your|the) (?:brand|company|business)|founder|mission|about (?:you|us)/, "Classiiee Cookiiee brings together business education, independent music, and a future luxury lifestyle collection. Built Different is our slogan for education and merchandise.", "/about/", "Meet Classiiee Cookiiee"]
];

function auraAnswers(message) {
  const question = message.toLowerCase();
  const answers = auraTopics.filter(([pattern]) => pattern.test(question));
  if (/\b(?:refunds?|returns?|policy|charged|billing|receipt|order|orders|account|download|downloads|human|representative|support|escalate)\b/.test(question)) {
    answers.push([null, "For help with an order, payment, account, download, or policy question, the support team can review your request. Include your order number if you have one.", "/support/#contact-support", "Contact customer support"]);
  }
  if (/checkout|payment|royal bag|how (?:do|can) i (?:buy|purchase|pay)/.test(question)) {
    answers.push([null, "The Royal Bag lets you review your selections. This storefront is in prelaunch preview and live checkout is currently unavailable.", "/cart/", "Visit The Royal Bag"]);
  }
  const asksCatalog = /\b(?:prices?|pricing|cost|how much|products|catalog|what do you sell|built different)\b/.test(question);
  const asksCategories = /\b(?:manuals?|e-?books?|worksheets?|templates?|bundles?)\b/.test(question);
  if ((asksCatalog && !answers.length) || (asksCategories && (!answers.length || /included|bundle|compare|difference/.test(question)))) {
    answers.push([null, "Built Different manuals are $199 each and ebooks are $99 each, with matching worksheets and templates included at launch. The standalone worksheets and templates collection is $74.99. Roots & Royalty is $49.99.", "/built-different/", "Browse Built Different resources"]);
  }
  return answers.length ? answers : [[null, "I don’t have a confirmed answer to that question. Our customer support team can help you with the details.", "/support/#contact-support", "Contact customer support"]];
}

function sendMessage(event) {
  event.preventDefault();
  const input = document.getElementById("message");
  const message = input.value.trim();
  if (!message) return;
  const messages = document.getElementById("messages");
  const user = document.createElement("p");
  user.textContent = "You: " + message;
  messages.append(user);
  for (const [, reply, href, label] of auraAnswers(message)) {
    const response = document.createElement("p");
    response.textContent = "AURA: " + reply + " ";
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    response.append(link);
    messages.append(response);
  }
  input.value = "";
  messages.scrollTop = messages.scrollHeight;
}

const auraForm = document.querySelector(".chatform");
if (auraForm) {
  const handoff = document.createElement("a");
  handoff.href = "/support/#contact-support";
  handoff.textContent = "Contact customer support";
  const footer = document.createElement("p");
  footer.className = "aura-support";
  footer.append(handoff);
  auraForm.after(footer);
}

/* Site-wide VIP invitation; registration is handled by the existing hosted form. */
(function vipInvitation(){
  if (/^\/(payment|checkout|cart)(\/|$)/i.test(location.pathname)) return;
  const seenKey = "cc-vip-invitation-seen";
  const hasSeen = () => {
    try { if (localStorage.getItem(seenKey) === "1") return true; } catch {}
    try { if (sessionStorage.getItem(seenKey) === "1") return true; } catch {}
    return document.cookie.split(";").some(value => value.trim() === seenKey + "=1");
  };
  const rememberSeen = () => {
    try { localStorage.setItem(seenKey, "1"); } catch {}
    try { sessionStorage.setItem(seenKey, "1"); } catch {}
    document.cookie = seenKey + "=1; Path=/; Max-Age=31536000; SameSite=Lax; Secure";
  };
  if (hasSeen()) return;
  if(typeof HTMLDialogElement==="undefined") return;
  const dialog=document.createElement("dialog");
  dialog.setAttribute("aria-labelledby","vip-title");
  dialog.style.cssText="width:min(92vw,460px);max-height:85vh;overflow:auto;border:1px solid #B76E79;border-radius:16px;padding:28px;background:#fff;color:#280137;text-align:center;box-shadow:0 20px 70px #28013744";
  dialog.innerHTML=`<button type="button" data-vip-close aria-label="Close VIP invitation" style="float:right;background:transparent;color:#280137;border:0;font-size:26px;cursor:pointer">×</button><p style="clear:both;color:#8b4653;letter-spacing:2px;font-size:12px">CLASSIIEE COOKIIEE · VIP</p><h2 id="vip-title" style="font-family:Georgia,serif;color:#280137">Your Next Chapter Begins Here.</h2><hr style="border:0;border-top:2px solid #FFBC00;width:80px"><p>You deserve a life filled with purpose, prosperity, confidence, and luxury.</p><p>Join our exclusive VIP community and be among the first to discover new ebooks and manuals, business and generational wealth insights, exclusive offers, music releases, and future luxury fashion collections.</p><a href="https://manage.kmail-lists.com/subscriptions/subscribe?a=XEMjRK&amp;g=WAXvhw" style="display:block;background:#033BF1;color:white;padding:14px;border-radius:8px;text-decoration:none;font-weight:bold">Subscribe to Our Email List</a><button type="button" data-vip-close style="background:transparent;color:#280137;border:0;text-decoration:underline;padding:14px;cursor:pointer">Maybe later — continue exploring</button><p style="font-size:12px">Complimentary membership. Unsubscribe anytime.</p><p style="font-family:Georgia,serif;font-style:italic">Built Different. Live Classiiee. Leave a Legacy.</p>`;
  const style=document.createElement("style");style.textContent="dialog[aria-labelledby=vip-title]::backdrop{background:rgba(40,1,55,.55)}";document.head.append(style);
  document.body.append(dialog);
  dialog.querySelectorAll("[data-vip-close]").forEach(b=>b.addEventListener("click",()=>dialog.close()));
  dialog.querySelector("a").addEventListener("click",()=>dialog.close());
  let shown = false;
  const show = () => {
    if (shown || hasSeen() || dialog.open) return;
    dialog.showModal();
    shown = true;
    rememberSeen();
  };
  if (document.readyState === "complete") show();
  else window.addEventListener("pageshow", show, { once: true });
})();
