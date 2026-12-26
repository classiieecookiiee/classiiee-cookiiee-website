(function(){
"use strict";
const LAUNCH=Date.parse("2027-01-28T00:00:00-07:00");
const routes={
 public:{catalog:"/built-different/",bag:"/cart/",music:"/music/",support:"/support/#contact-support",home:"/",vip:"https://manage.kmail-lists.com/subscriptions/subscribe?a=XEMjRK&g=WAXvhw",about:"/about/",shop:"/shop/",quiz:"/manual-quiz/"},
 preview:{catalog:"/products/index.html",bag:"/bag.html",music:"/music.html",support:"/help.html",home:"/",vip:"https://manage.kmail-lists.com/subscriptions/subscribe?a=XEMjRK&g=WAXvhw",about:"/",shop:"/#lifestyle",account:"/account.html",library:"/library.html"}
};
const products=[
 [/\b(?:vendors?|suppliers?|sourcing|wholesale)\b/,"Ultimate Vendors Guide",399,"Learn supplier sourcing, vendor due diligence and wholesale planning.","vendors","#guide"],
 [/\b(?:real estate|own the ground|property)\b/,"Own the Ground — Real Estate",299,"Compare real estate markets and explore ownership and development.","real-estate","#real-estate"],
 [/\b(?:finance|investment|wealth management)\b/,"Finance, Investment & Wealth Management",299,"Explore financial planning, investment evaluation and capital allocation.","finance","#finance"],
 [/\b(?:manifest different|law of attraction|manifestation)\b/,"Manifest Different",199,"Turn goals into intentional habits and disciplined action.","manifest-different","#ebooks"],
 [/\b(?:business toolkit|ownership structures toolkit|business ownership structures toolkit)\b/,"Business Ownership Structures Toolkit",99,"A separately sold resource for business ownership planning and reusable templates.","business-toolkit","#business-toolkit"],
 [/\b(?:ownership structures(?: guide)?|business structures|entity comparison)\b/,"Business Ownership Structures Guide",199,"Compare ownership structures, liability and continuity considerations.","ownership-structures","#ebooks"],
 [/\b(?:millionaire by design|millionaire)\b/,"Millionaire by Design",199,"Learn about building profitable businesses and managing income for lasting wealth.","millionaire-by-design","#ebooks"],
 [/\b(?:contract(?:s|ing)?|infrastructure|construction)\b/,"Build the Company That Wins the Contracts",299,"Explore contracting opportunities and business preparation.","contracts",null],
 [/\b(?:health ?care|healthcare blueprint)\b/,"Health Care Blueprint",299,"Explore healthcare entrepreneurship and ownership pathways.","healthcare",null],
 [/\b(?:counsel empire|legal sector|corporate governance)\b/,"The Counsel Empire",299,"Explore law-sector business planning and corporate governance.","counsel",null],
 [/\b(?:tech empire|technology|software ownership|cybersecurity)\b/,"The Tech Empire",299,"Explore technology entrepreneurship and software ownership.","tech",null],
 [/\b(?:roots\s*(?:&|and)\s*royalty|album|music|tracklist|songs?|chorus|listen)\b/,"Roots & Royalty",49,"Discover music celebrating faith, culture, confidence and legacy. Visit the music page for available previews.","roots-royalty-album","music"]
];
const priceSummary="Ebooks are $199 each; manuals are $299 each; the Ultimate Vendors Guide is $399; the Business Toolkit is $99; albums are $49. Each ebook, manual and the Vendors Guide includes one complete matching companion workbook PDF; workbooks are not sold separately. No automatic discounts apply.";
const reply=(text,href=null,label=null)=>({text,href,label});
function complimentReply(part){
 const line=part.replace(/[^a-z0-9' ]/g," ").trim().replace(/\s+/g," ")
   .replace(/^(?:(?:hi|hey|hello|thanks|thank you|cousin|wow|omg|just wanted to say|i just wanted to say) )+/,"")
   .replace(/(?: (?:cousin|thanks|thank you|so much|a lot|ever|today))+$/,"")
   .replace(/\b(?:really|so|very|absolutely|super|truly|just|incredibly) /g,"");
 if(/^(?:(?:you(?:'re| are| re|re| were|'ve been| have been)|ur|u r|this is|that was) )?(?:amazing|awesome|wonderful|sweet|kind|helpful|fantastic|incredible|great|excellent|beautiful|the best|a lifesaver|a blessing|a gem|good at (?:this|your job))$/.test(line)
   || /^(?:you (?:rock|are doing a great job|did a good job|are such a blessing|deserve a compliment|helped me|made my day|are appreciated|did (?:a )?(?:great|amazing)(?: job)?)|(?:i |we )?(?:love|appreciate) (?:you|your help|your kindness|your service|your energy|your personality)|(?:good|great|amazing|excellent|nice) (?:job|work|service|customer service)|keep up the (?:good|great) work|best (?:assistant|customer service))$/.test(line))
   return "Aw, thank you, Cousin! I appreciate you taking the time to say that. 💜";
 if(/^(?:(?:i |we )?(?:love|like|adore) (?:your |the |this |my )?(?:site|website|music|album|songs?|brand|products?|manuals?|ebooks?|roots (?:and )?royalty|classiiee cookiiee|customer service)|(?:your |the |this )?(?:site|website|music|album|songs?|brand|products?|manuals?|ebooks?|customer service) (?:looks?|is|are|sounds?) (?:beautiful|amazing|great|gorgeous|awesome|excellent|good))$/.test(line))
   return "Thank you, Cousin! It means a lot to hear what you love about Classiiee Cookiiee. 💜";
}

function answerQuestion(message,mode="public",state=null,now=Date.now()){
 const parts=message.toLowerCase().replace(/’/g,"'").replace(/\broots and royalty\b/g,"roots & royalty").split(/(?:[!.,;\n]+|[—–]|\s+(?:but|and)\s+|\s+(?=(?:how much|where can|can you|when does)\b))/).map(s=>s.trim()).filter(Boolean);
 let thanks;
 const remaining=parts.filter(part=>{
   if(part.includes("?"))return true;
   const praise=complimentReply(part.replace(/^(?:but|and)\s+/,""));
   if(!praise)return true;
   thanks=thanks||praise;
   return false;
 });
 if(!thanks)return answerRequest(message,mode,state,now);
 const request=remaining.filter(s=>!/^(?:hi|hey|hello|thanks|thank you|cousin|wow|omg|[^\w?]+)$/.test(s)).join(" ");
 return request?[reply(thanks),...answerRequest(request,mode,state,now)]:[reply(thanks)];
}

function answerRequest(message,mode="public",state=null,now=Date.now()){
 const r=routes[mode]||routes.public,q=message.toLowerCase().replace(/[’]/g,"'").trim(),answers=[];
 const help=()=>reply("For personal assistance, contact our customer care team. Please don't send passwords, payment-card details or verification codes in chat. I can't access individual orders, issue refunds, or create a support ticket here.",r.support,"Contact customer care");
 if(!q)return [reply("Ask me a question about our products, prices, launch or customer care.")];
 if(/\b(?:refunds?|returns?|chargeback|charged|receipts?|order number|existing order|where is my order|missing order|billing|payment failed|payment issue|payment problem|broken download|download issue|download problem|can't download|cannot download|failed download|download failed|human|representative|escalate|contact|support|help desk|customer care)\b/.test(q))return [help()];
 if(/\b(?:licen[cs]\w*|copyright|resell|transfer|redistribute|commercial use)\b/.test(q))return [reply("I can't confirm individual licensing, redistribution or transfer rights. Contact customer care before using content outside the applicable license.",r.support,"Ask customer care")];
 if(/\b(?:opening hours|business hours|support hours|response time|when can i contact)\b/.test(q))return [reply("I don’t have confirmed current support hours or response times. Find the available contact options on our customer care page.",r.support,"Customer care")];
 if(/\b(?:privacy|data collection|personal data|data stored|save chat|save conversation|chat history|delete data)\b/.test(q))return [reply("This concierge answers from approved site information. The chat is not sent to an AI service or stored as a customer transcript by this widget. Do not enter sensitive information. For privacy or data requests, contact customer care.",r.support,"Contact customer care")];
 if(/\b(?:discounts?|coupons?|promo(?:tion| code)?s?|referral|sale price)\b/.test(q))answers.push(reply("Full retail prices apply. No automatic VIP, referral or other standing discounts are applied. Only founder-approved, dated promotions are available when announced.",r.catalog,"Browse products"));
 const buying=/\b(?:buy|purchase|checkout|check out|pay|payment|pre[- ]?order|order now|available now)\b/.test(q)||/\b(?:can i get|can i order)\b/.test(q);
 const launch=/\b(?:launch|release date|opening|when.*open|when.*release)\b/.test(q);
 if(buying||launch){
   const actual=mode==="public"?false:state?.checkoutAvailable;
   const launchText=now<LAUNCH?" Official launch: January 28, 2027 at midnight Arizona time.":"";
   answers.push(reply(actual===true?"Checkout is reported available. Check the Royal Bag for current payment options.":actual===false?"Live checkout is currently closed. You can review items in the Royal Bag."+launchText:"I can't verify checkout availability right now. Please check the Royal Bag or contact customer care."+launchText,r.bag,"Open Royal Bag"));
 }
 if(/\b(?:vip|subscribe|newsletter|email list|waitlist|sign up for updates)\b/.test(q))answers.push(reply("VIP registration is complimentary. Use the secure signup form and confirm your email to receive launch news and releases.",r.vip,"Join Royal VIP"));
 if(/\b(?:account|sign in|log in|login|my library|downloads?|download access)\b/.test(q)){
   const library=/\b(?:library|download)\b/.test(q);
   if(mode==="preview")answers.push(reply(library?"The private customer library requires a verified account. Actual paid downloads are protected and are not unlocked by this chat.":"Use the account page to check available sign-in options. Never share your credentials with Cousin.",library?r.library:r.account,library?"Open My Library":"Open My Account"));
   else answers.push(reply("Customer accounts and paid downloads are not available during public prelaunch. If you need personal help, contact customer care.",r.support,"Customer care"));
 }
 if(/\b(?:royal bag|cart|basket)\b/.test(q)&&!buying&&!launch)answers.push(reply("The Royal Bag lets you review selected products and their full retail prices. Live payments are closed during prelaunch.",r.bag,"View Royal Bag"));
 const matched=products.filter(([pattern])=>pattern.test(q));
 const specificToolkit=matched.some(p=>p[4]==="business-toolkit");
 const specific=matched.filter(p=>!specificToolkit||p[4]!=="ownership-structures");
 for(const [,title,price,description,id,anchor] of specific.slice(0,5)){
   const album=id==="roots-royalty-album",toolkit=id==="business-toolkit";
   const href=album?r.music:mode==="preview"?"/products/"+id+".html":anchor?r.catalog+anchor:r.catalog;
   let words=title+" is $"+price+". "+description;
   if(!album&&!toolkit)words+=" One complete matching companion workbook PDF is included.";
   if(mode==="public"&&!anchor)words+=" This is planned for the wider education collection; it is not yet listed in the public catalog.";
   answers.push(reply(words,href,album?"Explore music":"View education collection"));
 }
 if(/\b(?:prices?|pricing|cost|how much|products|catalog|manuals?|e-?books?|worksheets?|workbooks?|templates?|bundles?)\b/.test(q)&&(!specific.length||/\b(?:all|compare|difference|included|workbooks?|worksheets?|bundles?)\b/.test(q)))answers.push(reply(priceSummary,r.catalog,"Browse the collection"));
 if(/\b(?:recommend|which manual|where do i start|not sure what|find my manual)\b/.test(q)&&!specific.length)answers.push(reply("Start with your goal: Millionaire by Design for business wealth, the Ownership Structures Guide for business formation, the Vendors Guide for sourcing, or Own the Ground for real estate.",r.quiz||r.catalog,r.quiz?"Find my manual":"Explore manuals and ebooks"));
 if(/\b(?:fashion|boutique|clothing|shoes|handbags|retail|shipping|delivery of physical)\b/.test(q))answers.push(reply("Classiiee Cookiiee luxury fashion and physical retail are planned for a future phase. Current educational and music products are digital.",r.shop,"Explore the shop"));
 if(/\b(?:company|brand|founder|mission|about us|built different|who are you|who is cousin)\b/.test(q)&&!specific.length)answers.push(reply("I'm Cousin, the Classiiee Cookiiee digital concierge. Classiiee Cookiiee is the brand and company; Built Different is our education and merchandise slogan.",r.about,"Meet Classiiee Cookiiee"));
 if(/\b(?:home|homepage|back to home)\b/.test(q))answers.push(reply("You can return to the Classiiee Cookiiee homepage here.",r.home,"Go home"));
 if(!answers.length&&/^(?:hi(?: cousin)?|hello(?: cousin)?|hey(?: cousin)?|good morning|good afternoon|good evening)[!.\s]*$/.test(q))answers.push(reply("Hey, Cousin! Welcome to Classiiee Cookiiee. Tell me what you're looking for — education, music, prices or help."));
 if(!answers.length&&/^(?:thank(?:s| you)|appreciate it)[!.\s]*$/.test(q))answers.push(reply("You're welcome! Keep building your legacy. I'm here when you need me."));
 return answers.length?answers.slice(0,7):[reply("I don't have a verified answer to that question. Let's get you to someone who can help.",r.support,"Contact customer care")];
}
async function getState(mode){
 if(mode!=="preview")return {checkoutAvailable:false};
 try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3500);try{const res=await fetch("/api/launch",{cache:"no-store",credentials:"same-origin",signal:controller.signal});return res.ok?await res.json():null;}finally{clearTimeout(timer);}}catch{return null;}
}
if(typeof document==="undefined"){if(typeof module!=="undefined")module.exports={answerQuestion};return;}
const mode=document.currentScript?.dataset.mode==="preview"?"preview":"public",r=routes[mode];
const root=document.createElement("div");root.id="cousin-widget";
root.innerHTML='<button id="cousin-launch" type="button" aria-label="Open Cousin chat" aria-controls="cousin-panel" aria-expanded="false">Chat with Cousin</button><aside id="cousin-panel" role="region" aria-labelledby="cousin-heading" hidden><div class="cousin-head"><strong id="cousin-heading">Cousin | Customer Concierge</strong><button id="cousin-close" type="button" aria-label="Close Cousin chat">×</button></div><div id="cousin-log" role="log" aria-live="polite" aria-relevant="additions"><p><strong>Cousin:</strong> Hey, Cousin! Welcome to Classiiee Cookiiee. Ask me about products, prices, our launch or how to get help.</p></div><div class="cousin-quick" aria-label="Popular questions"><button type="button" data-question="What are your prices?">Prices</button><button type="button" data-question="When do you launch?">Launch</button><button type="button" data-question="Customer care">Help</button></div><form id="cousin-form"><label class="cousin-sr" for="cousin-input">Your message to Cousin</label><input id="cousin-input" placeholder="Ask Cousin..." maxlength="500" autocomplete="off" required><button type="submit">Send</button></form><div class="cousin-foot"><a id="cousin-support">Customer care</a><button type="button" id="cousin-clear">Clear chat</button></div></aside>';
document.body.append(root);
const $=id=>document.getElementById(id),launch=$("cousin-launch"),panel=$("cousin-panel"),input=$("cousin-input"),log=$("cousin-log"),form=$("cousin-form"),send=form.querySelector("button"),initial=log.firstElementChild.cloneNode(true);
$("cousin-support").href=r.support;
let opener=launch,busy=false;
function open(){if(!panel.hidden){input.focus();return;}opener=document.activeElement;panel.hidden=false;launch.setAttribute("aria-expanded","true");input.focus();}
function close(){panel.hidden=true;launch.setAttribute("aria-expanded","false");(opener&&document.contains(opener)?opener:launch).focus();}
launch.addEventListener("click",()=>panel.hidden?open():close());$("cousin-close").addEventListener("click",close);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){e.preventDefault();close();}});
document.querySelectorAll("[data-cousin-open]").forEach(b=>b.addEventListener("click",open));
function add(who,text,href,label){const p=document.createElement("p"),strong=document.createElement("strong");strong.textContent=who+": ";p.append(strong,document.createTextNode(text));if(href){const link=document.createElement("a");link.href=href;link.textContent=label||"Learn more";p.append(document.createTextNode(" "),link);}log.append(p);while(log.children.length>60)log.firstElementChild.remove();log.scrollTop=log.scrollHeight;}
function setBusy(on){busy=on;send.disabled=on;root.querySelectorAll("[data-question]").forEach(b=>b.disabled=on);$("cousin-clear").disabled=on;}
async function ask(text){text=text.trim().slice(0,500);if(!text||busy)return;add("You",text);input.value="";setBusy(true);try{const state=/\b(?:checkout|buy|purchase|pay|payment|pre[- ]?order|order|launch|release|open|available)\b/i.test(text)?await getState(mode):null;for(const a of answerQuestion(text,mode,state))add("Cousin",a.text,a.href,a.label);}catch{add("Cousin","I'm having trouble answering right now. Please contact customer care.",r.support,"Customer care");}finally{setBusy(false);if(!panel.hidden)input.focus();}}
form.addEventListener("submit",e=>{e.preventDefault();ask(input.value);});
root.querySelectorAll("[data-question]").forEach(b=>b.addEventListener("click",()=>ask(b.dataset.question)));
$("cousin-clear").addEventListener("click",()=>{log.replaceChildren(initial.cloneNode(true));input.value="";input.focus();});
})();
