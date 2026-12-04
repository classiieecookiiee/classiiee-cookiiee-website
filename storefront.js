
const cartKey = "cc-demo-vendor-guide";
const bundleKey = "cc-demo-worksheet-bundle";
function renderCart() {
  const items = [];
  if (sessionStorage.getItem(cartKey) === "1") items.push("Ultimate Vendor Master Guide - $199");
  if (sessionStorage.getItem(bundleKey) === "1") items.push("Worksheets & Templates Bundle (6 toolkits) - $74.99");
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
