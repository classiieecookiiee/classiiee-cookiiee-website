
const cartKey = "cc-demo-vendor-guide";
const albumKey = "cc-roots-royalty-album";
const bundleKey = "cc-demo-worksheet-bundle";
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
  const discount = Math.round(subtotal * 5 / 100);
  document.getElementById("payment-subtotal").textContent = dollars(subtotal);
  document.getElementById("payment-discount").textContent = "−" + dollars(discount);
  document.getElementById("payment-total").textContent = dollars(subtotal - discount);
}
window.addEventListener("pageshow", renderCart);
function openAura(){
document.getElementById('aura').hidden=false;
}
function closeAura(){
document.getElementById('aura').hidden=true;
}
function addCart(key = cartKey) {
  sessionStorage.setItem(key, "1");
  location.assign("/cart/");
}
function clearCart() {
  sessionStorage.removeItem(albumKey);
  sessionStorage.removeItem(cartKey);
  sessionStorage.removeItem(bundleKey);
  sessionStorage.removeItem(selectionKey);
  renderCart();
}
function sendMessage(event){
event.preventDefault();
const input=document.getElementById('message');
const message=input.value.trim();
if(!message)return;
const messages=document.getElementById('messages');
const user=document.createElement('p');
user.textContent='You: '+message;
messages.appendChild(user);
let reply='Our website is currently in preview. Additional services will be available at launch.';
if(/vendor|guide/i.test(message)){
reply='Explore the Built Different collection for vendor guides and business resources.';
}else if(/price|payment|buy/i.test(message)){
reply='Product prices are for demonstration. Live checkout is not enabled.';
}else if(/fashion|style/i.test(message)){
reply='Our luxury fashion collection is coming soon.';
}
const response=document.createElement('p');
response.textContent='AURA: '+reply;
messages.appendChild(response);
input.value='';
messages.scrollTop=messages.scrollHeight;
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
