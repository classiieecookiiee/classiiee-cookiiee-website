
const cartKey = "cc-demo-vendor-guide";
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
  if (sessionStorage.getItem(cartKey) === "1") items.push("Ultimate Vendor Master Guide - $199");
  if (sessionStorage.getItem(bundleKey) === "1") items.push("Worksheets & Templates Bundle - $74.99. Selected worksheets: " + selection.join(", "));
  document.getElementById("count").textContent = String(items.length);
  const cartText = document.getElementById("cartText");
  if (cartText) cartText.textContent = items.length ? items.join(" · ") : "Your cart is empty.";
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
