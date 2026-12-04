
const cartKey = "cc-demo-vendor-guide";
function renderCart() {
  const hasGuide = sessionStorage.getItem(cartKey) === "1";
  document.getElementById("count").textContent = hasGuide ? "1" : "0";
  const cartText = document.getElementById("cartText");
  if (cartText) cartText.textContent = hasGuide ? "Ultimate Vendor Master Guide - $149.99" : "Your cart is empty.";
}
window.addEventListener("pageshow", renderCart);
function openAura(){
document.getElementById('aura').hidden=false;
}
function closeAura(){
document.getElementById('aura').hidden=true;
}
function addCart() {
  sessionStorage.setItem(cartKey, "1");
  location.assign("/cart/");
}
function clearCart() {
  sessionStorage.removeItem(cartKey);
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
