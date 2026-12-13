const themes = [
['Prosperity',[
'I make room for work that pays fairly',
'I honor the progress I can see',
'I follow through on work that matters',
'I grow at a pace I can sustain',
'I give my best hours to my highest priorities',
'I build skills that open doors',
'I welcome opportunities that fit my values',
'I take the next step with confidence',
'I measure success by what I can sustain'
],[
'I finish one task that moves me forward.',
'I ask for what my work is worth.',
'I celebrate the progress I once prayed for.',
'I keep the promises I make to myself.',
'I spend time with people who encourage my growth.',
'I make a decision today that helps me tomorrow.',
'I set aside time to get better at what I do.',
'I ask a better question when I feel stuck.',
'I use what I learn to improve the work I deliver.'
]],
['Abundance',[
'I notice what is already good in my life',
'I trust that there is room for my gifts',
'I receive kindness with an open heart',
'I value the time and help people give me',
'I make room for joy in ordinary days',
'I give from what I can share',
'I welcome help when I need it',
'I see possibility in what I already have',
'I believe good things can grow from small beginnings'
],[
'I thank someone whose care has made my life richer.',
'I set aside time for a person I love.',
'I take a moment to enjoy what I worked for.',
'I share something that helped me this week.',
'I let myself ask for support.',
'I put an overlooked resource to good use.',
'I give with care and within my means.',
'I make space to enjoy a good moment fully.',
'I let gratitude guide how I use my time.'
]],
['Wealth',[
'I can learn to manage money with confidence',
'I treat every dollar as a choice',
'I am capable of building financial stability',
'I give my long-term goals a place in my budget',
'I can pause before I spend',
'I treat saving as a promise to my future',
'I pay attention to what I own and owe',
'I ask clear questions before I commit money',
'I make financial choices I can explain'
],[
'I look at the numbers with honesty and patience.',
'I make room for savings as my budget allows.',
'I learn a money term I can explain at home.',
'I give myself time to compare my options.',
'I choose one expense that deserves a closer look.',
'I write down the purpose behind a purchase.',
'I check whether my money is serving my priorities.',
'I keep records my future self can understand.',
'I take a practical step toward the stability I want.'
]],
['Legacy',[
'I am building a legacy through what I practice',
'I value the lessons my elders gave me',
'I can give my family tools they can use',
'I make time to record what our family remembers',
'I take responsibility for what my choices pass down',
'I make room for younger voices at the table',
'I honor the people whose work made mine possible',
'I show love through the habits I teach',
'I can change a pattern by practicing a better one'
],[
'I write down a lesson someone can use after me.',
'I invite someone younger to learn beside me.',
'I tell a family story while I can still ask about the details.',
'I pass along a skill that made my life easier.',
'I put important information where my family can find it.',
'I thank someone who taught me how to keep going.',
'I ask what the next generation needs from me.',
'I leave a clear record of how I made an important choice.',
'I make one decision I would be proud to explain to my family.'
]],
['God',[
'I trust God with what I cannot control',
'I thank God for the chance to begin again',
'I bring my decisions before God in prayer',
'I can be ambitious and humble before God',
'I receive God’s grace as I keep learning',
'I seek God’s wisdom when I feel uncertain',
'I honor God in the way I treat people',
'I welcome the peace God gives me',
'I see each responsibility as a chance to serve God'
],[
'I handle today’s responsibilities with care.',
'I make time for quiet prayer.',
'I practice patience with someone who needs it.',
'I give thanks for an ordinary blessing.',
'I bring honesty to a decision I have been avoiding.',
'I offer help where I can give it freely.',
'I let kindness shape the words I choose.',
'I take the next faithful step I know how to take.',
'I make room to listen before I act.'
]]
];
const arizonaDate = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Phoenix',year:'numeric',month:'2-digit',day:'2-digit'});
function todayInArizona(){
 const parts = Object.fromEntries(arizonaDate.formatToParts(new Date()).map(part => [part.type,part.value]));
 return [parts.year,parts.month,parts.day].join('-');
}
const featuredReadings = {'2026-12-13': ['God', "I thank God for what I have. I’m learning to grow it with care so my family has something to build on."]};
function reading(date){
 if (Object.hasOwn(featuredReadings,date)) return featuredReadings[date];
 const year = Number(date.slice(0,4));
 const start = new Date(date.slice(0,4)+'-01-01T00:00:00Z');
 const day = (new Date(date+'T00:00:00Z')-start)/86400000;
 const [theme,first,second] = themes[(day+year)%5];
 const pair = (Math.floor(day/5)*10+year*7)%81;
 return [theme,first[Math.floor(pair/9)]+'. '+second[pair%9]];
}
function refreshHomepage() {
  const date = todayInArizona();
  const quote = document.getElementById('affirmation');
  if (quote.dataset.date === date) return;

  const [theme, phrase] = reading(date);
  document.getElementById('theme').textContent = theme;
  document.getElementById('daily-title').textContent = 'Today’s affirmation';
  quote.textContent = phrase;
  quote.dataset.date = date;
  document.getElementById('launch').hidden = date >= '2027-01-30';
}

refreshHomepage();
window.setInterval(refreshHomepage, 30000);
window.addEventListener('pageshow', refreshHomepage);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshHomepage();
});
