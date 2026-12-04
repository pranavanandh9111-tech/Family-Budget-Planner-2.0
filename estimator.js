// Offline estimator: splits text into parts, finds an activity keyword (many languages), reads a number, multiplies by typical use.
const ITEMS=[
{e:"🧺",k:"water",per:60,re:/washing machine|laundry|clothes|துணி|कपड़े|బట్టలు|ಬಟ್ಟೆ|വസ്ത്ര|কাপড়|कपडे|કપડાં|ਕੱਪੜੇ|کپڑے|lavadora|ropa|lessive|linge|mesin cuci|غسالة/i},
{e:"🍽️",k:"water",per:15,re:/dishwasher|dishes|பாத்திர|டிஷ்|बर्तन|डिशवॉशर|గిన్నె|డిష్|ಪಾತ್ರೆ|ಡಿಶ್|പാത്ര|ഡിഷ്|বাসন|ডিশ|भांडी|डिशवॉशर|વાસણ|ડિશ|ਭਾਂਡੇ|ਡਿਸ਼|برتن|ڈش|lavavajillas|platos|vaisselle|lave-vaisselle|piring|الصحون/i},
{e:"🚿",k:"water",per:20,re:/shower|bath|bucket|குளி|நீராட|नहा|స్నాన|ಸ್ನಾನ|കുളി|স্নান|आंघोळ|સ્નાન|ਨਹਾ|نہا|ducha|baño|douche|bain|mandi|استحمام/i},
{e:"🍶",k:"water",per:1,re:/bottle|பாட்டில்|बोतल|బాటిల్|సీసా|ಬಾಟಲ್|ബോട്ടിൽ|বোতল|बाटली|બોટલ|ਬੋਤਲ|بوتل|botella|bouteille|botol|زجاجة|زجاجات/i},
{e:"🥛",k:"water",per:0.25,re:/glass|டம்ளர்|கிளாஸ்|गिलास|గ్లాస్|ಗ್ಲಾಸ್|ഗ്ലാസ്|গ্লাস|ग्लास|ગ્લાસ|ਗਲਾਸ|گلاس|vaso|verre|gelas|كوب|أكواب/i},
{e:"🚽",k:"water",per:6,re:/flush|toilet|கழிவறை|शौचालय|టాయిలెట్|ಶೌಚ|ടോയ്‌ലറ്റ്|টয়লেট|शौचालय|ટોયલેટ|ਪਖਾਨਾ|ٹوائلٹ|inodoro|chasse|toilette|toilet|مرحاض/i},
{e:"❄️",k:"kWh",per:1.5,re:/(^|\W)ac(\W|$)|aircon|ஏசி|एसी|ఏసీ|ಎಸಿ|എസി|এসি|એસી|ਏਸੀ|اے سی|aire|clim|مكيف/i},
{e:"🌀",k:"kWh",per:0.075,re:/fan|விசிறி|பேன்|पंखा|ఫ్యాన్|ಫ್ಯಾನ್|ഫാൻ|ফ্যান|पंखा|પંખો|ਪੱਖਾ|پنکھا|ventilador|ventilateur|kipas|مروحة/i},
{e:"♨️",k:"kWh",per:2,re:/geyser|heater|water heater|ஹீட்டர்|கீசர்|गीज़र|గీజర్|ಗೀಸರ್|ഗീസർ|গিজার|गीझर|ગીઝર|ਗੀਜ਼ਰ|گیزر|calentador|chauffe|pemanas|سخان/i},
{e:"📺",k:"kWh",per:0.1,re:/(^|\W)tv(\W|$)|television|டிவி|टीवी|టీవీ|ಟಿವಿ|ടിവി|টিভি|ટીવી|ਟੀਵੀ|ٹی وی|tele|télé|تلفاز/i},
{e:"🔥",k:"gas kg",per:0.2,re:/cook|gas|சமை|खाना|వంట|ಅಡುಗೆ|പാചക|রান্না|स्वयंपाक|રસોઈ|ਖਾਣਾ|کھانا|cocin|cuisin|masak|طبخ/i}];
const NUM={one:1,a:1,an:1,once:1,two:2,twice:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,half:.5,
uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,satu:1,dua:2,tiga:3,empat:4,lima:5};
const DIG={"০":0,"১":1,"২":2,"৩":3,"৪":4,"৫":5,"৬":6,"७":7,"०":0,"१":1,"२":2,"३":3,"४":4,"५":5,"६":6,"৭":7,"৮":8,"৯":9,"௧":1,"௨":2,"௩":3,"௪":4,"௫":5,"٠":0,"١":1,"٢":2,"٣":3,"٤":4,"٥":5,"٦":6,"٧":7,"٨":8,"٩":9};
function norm(s){return s.replace(/[০-৯०-९௧-௯٠-٩]/g,c=>DIG[c]??c)}
function findNum(seg){
 const m=norm(seg).match(/\d+(\.\d+)?/); if(m) return parseFloat(m[0]);
 for(const w of seg.toLowerCase().split(/\s+/)) if(NUM[w]!==undefined) return NUM[w];
 return 1}
function estimateLocal(text){
 const out=[];
 for(const seg of text.split(/[,;.\n&]|\band\b|\by\b|\bet\b|\bdan\b|और|மற்றும்|و/i)){
  const s=seg.trim(); if(!s) continue;
  const it=ITEMS.find(i=>i.re.test(s)); if(!it) continue;
  out.push({label:s,emoji:it.e,kind:it.k,amount:+(findNum(s)*it.per).toFixed(2)})}
 return out}
async function estimateAI(text,key,lang){
 const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
 body:JSON.stringify({model:"claude-sonnet-5-5",max_tokens:1000,messages:[{role:"user",content:
 "A family describes home usage in language code '"+lang+"'. Estimate each activity using typical household values (water in litres, electricity in kWh, cooking gas in kg). Reply ONLY with a JSON array of {\"label\":short text,\"emoji\":one emoji,\"kind\":\"water\"|\"kWh\"|\"gas kg\",\"amount\":number}. Text: "+text}]})});
 const d=await r.json(); const t=d.content.map(c=>c.text||"").join("").replace(/```json|```/g,"").trim();
 return JSON.parse(t)}
