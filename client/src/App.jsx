import { useEffect, useState } from "react";

// Vite env variable (client/.env.local ya Amplify Environment Variables mein VITE_API_URL set karein). Khali = demo mode.
const API = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const SHELTER = "Night Shelter", CLOTHES = "Clothing Donation";

const c = (name, location, region, type = CLOTHES) => ({ centerId: name, name, location, region, type });
const SEED = [
  c("G.A Family Foundation", "Bhagwanpur Chauthar, Chaksundarpur, UP", "Uttar Pradesh"),
  c("Vastra Daan Foundation", "BHU Rd, Susuwahi, Varanasi, UP", "Uttar Pradesh"),
  c("Kashvi & Blessing Hand NGO", "Pandeypur & Mahamadpur, Varanasi, UP", "Uttar Pradesh"),
  c("Bhadohi Rain Basera", "Railway Station & Nagar Palika, Bhadohi", "Uttar Pradesh", SHELTER),
  c("Gyanpur & Gopiganj Shelters", "Purani Bazar & Nagar Palika, UP", "Uttar Pradesh", SHELTER),
  c("Goonj Circularity Hub", "Mohan Co-op Estate, Badarpur, New Delhi", "Delhi NCR"),
  c("Uday Foundation", "Adchini, Sri Aurobindo Marg, New Delhi", "Delhi NCR"),
  c("Clothes Box Foundation", "Gwal Pahari, Gurugram, Haryana", "Delhi NCR"),
  c("DUSIB Rain Baseras", "Urban night shelters across Delhi", "Delhi NCR", SHELTER),
  c("Goonj Mumbai Centre", "Mira Co-op Estate, Mira Road East, Thane", "West"),
  c("Worli Drop-off Hub", "69 Worli Hill Road, Mumbai", "West"),
  c("Navi Mumbai Point", "Sector 16-A, Sanpada, Navi Mumbai", "West"),
  c("BMC Urban Shelters", "Municipal homeless relief centres, Mumbai", "West", SHELTER),
  c("Goonj & Share At Door Step", "Kudlu Gate, Hosur Main Rd, Bengaluru", "South"),
  c("Goonj Relief Office", "Suncity Phase-2, Radha Nagar, Hyderabad", "South"),
  c("Goonj Circularity Hub, Chennai", "Siva Parvathy Mandapam, Chennai", "South"),
  c("Goonj & Salt Lake Hubs", "36 D/2 Topsia Rd & Sector V, Kolkata", "East"),
  c("Tollygunge Drop-off & KMC Shelters", "Deshpran Sasmal Rd, Kolkata", "East"),
];

// Numbers looked up on 18 Dec 2026. Demo se pehle numbers zaroor call/verify kar lein.
const G = "https://goonj.org/our-offices/";
const PHONES = {
  "Goonj Circularity Hub": ["011-41401216", G],
  "Goonj Mumbai Centre": ["18002029012", G],
  "Worli Drop-off Hub": ["18002029012", G],
  "Navi Mumbai Point": ["18002029012", G],
  "Goonj & Share At Door Step": ["18002029012", G],
  "Goonj Relief Office": ["18002029012", G],
  "Goonj Circularity Hub, Chennai": ["18002029012", G],
  "Goonj & Salt Lake Hubs": ["18002029012", G],
  "Tollygunge Drop-off & KMC Shelters": ["18002029012", G],
  "Uday Foundation": ["011-26561333", "https://www.udayfoundation.org/donate-a-blanket-save-a-life"],
  "DUSIB Rain Baseras": ["14461", "https://delhishelterboard.in/main/"],
  "Clothes Box Foundation": ["+917838371356", "https://lbb.in/places/Clothes-Box-Foundation-gurgaon-d1efe6", true],
  "BMC Urban Shelters": ["1916", "https://mcgm.gov.in/irj/go/km/docs/documents/HomePage%20Data/BMC%20Diary/English%20Diary%202026.pdf"],
  "Bhadohi Rain Basera": ["054141077", "https://rahat.up.nic.in/faqs.aspx", false, "District control room, not the shelter"],
  "Gyanpur & Gopiganj Shelters": ["054141077", "https://rahat.up.nic.in/faqs.aspx", false, "District control room, not the shelter"],
};
const VERIFIED = [
  "Goonj Circularity Hub",
  "Goonj Circularity Hub, Chennai",
  "Worli Drop-off Hub",
  "Navi Mumbai Point",
  "Goonj & Share At Door Step",
  "Goonj & Salt Lake Hubs",
  "Uday Foundation",
  "DUSIB Rain Baseras",
  "BMC Urban Shelters",
];
["Worli Drop-off Hub", "Navi Mumbai Point"].forEach(n => { PHONES[n][1] = "https://goonj.org/dropping-centres/"; });
const GOVT = ["DUSIB Rain Baseras", "BMC Urban Shelters"];
const FIXED = {
  "Goonj & Share At Door Step": "Survey No. 25 & 26, 37/1, 6th Main, AECS Layout, Singasandra, Bengaluru",
  "Uday Foundation": "D-233, Sarvodaya Enclave, New Delhi",
  "Goonj Circularity Hub, Chennai": "Siva Parvathy Kalyana Mandapam, Kovilambakkam, Chennai",
};
SEED.forEach(x => {
  const p = PHONES[x.name];
  if (p) [x.phone, x.source, x.thirdParty, x.phoneNote] = p;
  x.govt = GOVT.includes(x.name);
  x.verified = VERIFIED.includes(x.name);
  x.location = FIXED[x.name] ?? x.location;
});

const REGIONS = ["All India", "Uttar Pradesh", "Delhi NCR", "West", "South", "East"];
const STEPS = [
  ["Open the site", "No app to install. It runs in any phone browser."],
  ["Find a centre", "Search by city and pick shelter or clothing."],
  ["Add a camp", "Seen a new drive or shelter? Publish it."],
  ["Deliver aid", "Take clothes there, or guide someone to safety."],
];
const USERS = [
  ["Municipal councils", "Manage rain basera occupancy."],
  ["NGO coalitions", "Run clothing collection together."],
  ["Company CSR teams", "Organise employee donation drives."],
  ["District control rooms", "Announce blanket distribution zones."],
  ["Transit stations", "Point stranded passengers to shelter."],
];

// City-level approximations, used only to sort by "Near me"
const CITY = [
  ["Varanasi", 25.32, 82.99], ["Bhadohi", 25.39, 82.57], ["Gyanpur", 25.33, 82.47],
  ["Gurugram", 28.46, 77.03], ["Delhi", 28.61, 77.21], ["Navi Mumbai", 19.03, 73.02],
  ["Thane", 19.28, 72.87], ["Mumbai", 19.08, 72.88], ["Bengaluru", 12.97, 77.59],
  ["Hyderabad", 17.39, 78.49], ["Chennai", 13.08, 80.27], ["Kolkata", 22.57, 88.36],
];
function distance(x, me) {
  const city = CITY.find(k => `${x.name} ${x.location}`.includes(k[0]));
  const lat = x.lat ?? city?.[1], lng = x.lng ?? city?.[2];
  if (lat == null) return Infinity;
  const r = Math.PI / 180;
  const a = Math.sin((lat - me.lat) * r / 2) ** 2 + Math.cos(lat * r) * Math.cos(me.lat * r) * Math.sin((lng - me.lng) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}
const STATUS = ["Status unknown", "Beds available", "Filling up", "Full"];

// Built-in Hindi pack for the site's instant offline language toggle
const HI = Object.fromEntries(`Winter Relief Finder|विंटर रिलीफ़ फ़ाइंडर
Find|खोजें
Add a centre|केंद्र जोड़ें
Alerts|अलर्ट
No one should be lost in the cold.|ठंड में कोई बेसहारा न रहे।
Find night shelters and warm clothing drop-off points across India.|भारत भर में रैन बसेरे और गर्म कपड़े दान केंद्र खोजें।
Find a night shelter|रैन बसेरा खोजें
Donate warm clothes|गर्म कपड़े दान करें
Relief directory|राहत निर्देशिका
Call or check before you travel. Timings and space can change.|जाने से पहले फ़ोन करें। समय और जगह बदल सकती है।
Search by city, area or NGO|शहर, इलाक़ा या संस्था खोजें
All India|पूरा भारत
Uttar Pradesh|उत्तर प्रदेश
Delhi NCR|दिल्ली एनसीआर
West|पश्चिम
South|दक्षिण
East|पूर्व
All|सभी
Night Shelter|रैन बसेरा
Clothing Donation|कपड़ा दान
Near me|मेरे पास
Finding your location…|आपका स्थान खोजा जा रहा है…
Location found.|स्थान मिल गया।
Allow location access and try again.|स्थान की अनुमति दें और दोबारा कोशिश करें।
Sorted by approximate distance.|अनुमानित दूरी के अनुसार।
✓ Govt-run|✓ सरकारी
✓ Verified|✓ सत्यापित
Not yet verified|अभी सत्यापित नहीं
Source|स्रोत
Beds:|बिस्तर:
Not reported|जानकारी नहीं
Status unknown|स्थिति अज्ञात
Beds available|बिस्तर उपलब्ध
Filling up|भर रहा है
Full|भरा हुआ
Clothes donations:|कपड़ा दान:
Not confirmed, call first|पुष्टि नहीं, पहले फ़ोन करें
Pending verification|सत्यापन बाकी
No public number found|सार्वजनिक नंबर नहीं मिला
District control room, not the shelter|ज़िला कंट्रोल रूम, रैन बसेरा नहीं
Share on WhatsApp|व्हाट्सऐप पर भेजें
Directions|रास्ता देखें
No centres match. Try another city, or|कोई केंद्र नहीं मिला। दूसरा शहर आज़माएँ, या
add one you know|अपना जाना हुआ केंद्र जोड़ें
Add a relief centre|राहत केंद्र जोड़ें
Shelter or NGO name|बसेरा या संस्था का नाम
Address, city and state|पता, शहर और राज्य
Phone (optional)|फ़ोन (वैकल्पिक)
Use my current location for this centre|इस केंद्र के लिए मेरा वर्तमान स्थान लें
Location added ✓|स्थान जुड़ गया ✓
Publish centre|केंद्र प्रकाशित करें
Publishing…|प्रकाशित हो रहा है…
Notifications|सूचनाएँ
Volunteers receive only help requests from seekers.|स्वयंसेवकों को केवल ज़रूरतमंदों के मदद अनुरोध मिलते हैं।
Seekers receive only updates from volunteers.|ज़रूरतमंदों को केवल स्वयंसेवकों की जानकारी मिलती है।
Volunteer|स्वयंसेवक
Seeker|ज़रूरतमंद
10-digit mobile number|10 अंकों का मोबाइल नंबर
on|चालू
off|बंद
Your area and city|आपका इलाक़ा और शहर
Shelter tonight|आज रात रहने की जगह
Blanket or warm clothes|कंबल या गर्म कपड़े
Send help request (shares my number)|मदद का अनुरोध भेजें (मेरा नंबर साझा होगा)
How it works|यह कैसे काम करता है
Open the site|साइट खोलें
No app to install. It runs in any phone browser.|कोई ऐप नहीं चाहिए। किसी भी फ़ोन ब्राउज़र में चलता है।
Find a centre|केंद्र खोजें
Search by city and pick shelter or clothing.|शहर से खोजें और बसेरा या कपड़ा केंद्र चुनें।
Add a camp|कैंप जोड़ें
Seen a new drive or shelter? Publish it.|नया अभियान या बसेरा दिखा? जोड़ें।
Deliver aid|मदद पहुँचाएँ
Take clothes there, or guide someone to safety.|कपड़े पहुँचाएँ या किसी को सुरक्षित जगह ले जाएँ।
Who it serves|किसके लिए
Municipal councils|नगर पालिकाएँ
Manage rain basera occupancy.|रैन बसेरों की क्षमता का प्रबंधन।
NGO coalitions|संस्था समूह
Run clothing collection together.|मिलकर कपड़े इकट्ठा करें।
Company CSR teams|कंपनी सीएसआर टीम
Organise employee donation drives.|कर्मचारी दान अभियान।
District control rooms|ज़िला कंट्रोल रूम
Announce blanket distribution zones.|कंबल वितरण क्षेत्र बताएँ।
Transit stations|स्टेशन
Point stranded passengers to shelter.|फँसे यात्रियों को बसेरा बताएँ।
Winter Relief Finder. Built on AWS for winter safety across India.|विंटर रिलीफ़ फ़ाइंडर। भारत में सर्दी से सुरक्षा के लिए AWS पर निर्मित।
Ask Saarthi|सारथी से पूछें
Ask Saarthi…|सारथी से पूछें…
Close|बंद करें
Send|भेजें
Typing…|लिख रहा है…
Namaste 🙏 I'm Saarthi. How can I help you today? Choose an option or type your question.|नमस्ते 🙏 मैं सारथी हूँ। आज कैसे मदद करूँ? विकल्प चुनें या सवाल लिखें।
Hello! Pick an option below.|नमस्ते! नीचे से विकल्प चुनें।
Find a shelter|बसेरा खोजें
Donate clothes|कपड़े दान करें
I need help|मुझे मदद चाहिए
Website problem|वेबसाइट की समस्या
Type your city, for example Delhi or Varanasi.|अपना शहर लिखें, जैसे Delhi या Varanasi।
Type your city and I'll list places to give warm clothes.|अपना शहर लिखें, मैं कपड़े देने की जगहें बताऊँगा।
If someone is in danger from cold, call 112 now. To alert volunteers, open Notifications, choose Seeker and send a help request.|ठंड से जान को खतरा हो तो तुरंत 112 पर कॉल करें। स्वयंसेवकों के लिए सूचनाएँ खोलें, ज़रूरतमंद चुनें और अनुरोध भेजें।
Go to 'Add a centre', enter the name and address, then press Publish. It shows as pending until verified.|'केंद्र जोड़ें' में नाम और पता भरें, फिर प्रकाशित करें। सत्यापन तक यह बाकी दिखेगा।
Go to Notifications, choose Volunteer or Seeker, enter your mobile number and switch alerts on.|सूचनाएँ में भूमिका चुनें, मोबाइल नंबर भरें और अलर्ट चालू करें।
What's wrong? Type: search, location, language or alerts.|क्या समस्या है? लिखें: search, location, language या alerts।
I couldn't answer that. Try a city name or an option below. In an emergency, call 112.|मैं इसका जवाब नहीं दे पाया। शहर का नाम लिखें या विकल्प चुनें। आपात स्थिति में 112 पर कॉल करें।
Enter a 10-digit mobile number first.|पहले 10 अंकों का मोबाइल नंबर भरें।
Demo mode: no SMS is sent yet.|डेमो: अभी कोई SMS नहीं भेजा जाता।
Demo mode: no volunteer was contacted. In an emergency, call 112.|डेमो: किसी स्वयंसेवक को सूचना नहीं गई। आपात स्थिति में 112 पर कॉल करें।
Enter your mobile number and area.|मोबाइल नंबर और इलाक़ा भरें।
Alerts off.|अलर्ट बंद।
Enter both a name and an address.|नाम और पता दोनों भरें।
Use the Language menu at the top to switch between English and Hindi.|ऊपर भाषा मेनू से अंग्रेज़ी या हिन्दी चुनें।
Centre published live.|केंद्र लाइव प्रकाशित हो गया।
Centre added (demo mode, not saved).|केंद्र जुड़ गया (डेमो, सेव नहीं हुआ)।`.split("\n").map(line => line.split("|")));

const originals = new WeakMap();
const NAMES = { bn: "বাংলা", te: "తెలుగు", mr: "मराठी", ta: "தமிழ்", ur: "اردو", gu: "ગુજરાતી", kn: "ಕನ್ನಡ", ml: "മലയാളം", or: "ଓଡ଼ିଆ", pa: "ਪੰਜਾਬੀ", as: "অসমীয়া", mai: "मैथिली", sat: "ᱥᱟᱱᱛᱟᱲᱤ", ks: "کٲشُر", ne: "नेपाली", kok: "कोंकणी", sd: "سنڌي", doi: "डोगरी", mni: "ꯃꯩꯇꯩꯂꯣꯟ", brx: "बड़ो", sa: "संस्कृतम्" };
const PACKS = { hi: HI };

function swap(node, key, value, write, lang) {
  const saved = originals.get(node) || {};
  const src = saved[key] && saved[key].out === value ? saved[key].src : value;
  const word = PACKS[lang]?.[src.trim()];
  const out = word ? src.replace(src.trim(), word) : src;
  originals.set(node, { ...saved, [key]: { src, out } });
  if (out !== value) write(out);
}

function useLanguage(lang) {
  useEffect(() => {
    const root = document.querySelector(".wrf");
    if (!root) return;
    const run = () => {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        const p = n.parentElement;
        if (!p || p.closest("style, [translate=no]")) continue;
        if (p.tagName === "OPTION" && !p.hasAttribute("value")) p.setAttribute("value", n.nodeValue);
        swap(n, "text", n.nodeValue, v => { n.nodeValue = v; }, lang);
      }
      root.querySelectorAll("[placeholder]").forEach(el => swap(el, "ph", el.placeholder, v => { el.placeholder = v; }, lang));
    };
    root.dir = ["ur", "ks", "sd"].includes(lang) ? "rtl" : "ltr";
    run();
    const watch = new MutationObserver(run);
    watch.observe(root, { childList: true, subtree: true, characterData: true });
    return () => watch.disconnect();
  }, [lang]);
}

const MENU = ["Find a shelter", "Donate clothes", "I need help", "Add a centre", "Alerts", "Website problem"];
const ANSWERS = {
  "find a shelter": "Type your city, for example Delhi or Varanasi.",
  "donate clothes": "Type your city and I'll list places to give warm clothes.",
  "i need help": "If someone is in danger from cold, call 112 now. To alert volunteers, open Notifications, choose Seeker and send a help request.",
  "add a centre": "Go to 'Add a centre', enter the name and address, then press Publish. It shows as pending until verified.",
  "alerts": "Go to Notifications, choose Volunteer or Seeker, enter your mobile number and switch alerts on.",
  "website problem": "What's wrong? Type: search, location, language or alerts.",
  "search": "Clear the search box and set the filters to 'All India' and 'All'.",
  "location": "Allow location access in your browser settings, then press 'Near me' again.",
  "language": "Use the Language menu at the top to switch between English and Hindi.",
};

function Saarthi({ centers }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [wait, setWait] = useState(false);
  const [want, setWant] = useState("");
  const [chat, setChat] = useState([{ role: "assistant", content: "Namaste 🙏 I'm Saarthi. How can I help you today? Choose an option or type your question." }]);

  async function ask(q) {
    q = q.trim();
    if (!q || wait) return;
    const history = [...chat, { role: "user", content: q }];
    setChat(history); setText(""); setWait(true);
    const low = q.toLowerCase();
    const type = /donat|cloth/.test(low) ? CLOTHES : /shelter|basera/.test(low) ? SHELTER : "";
    if (type) setWant(type);
    let reply = /^(hi|hii|hello|hey|namaste)\b/.test(low) ? "Hello! Pick an option below." : ANSWERS[low];
    if (!reply) {
      const words = low.split(/\W+/).filter(w => w.length > 3);
      const hits = centers
        .filter(x => (!(type || want) || x.type === (type || want)) && words.some(w => `${x.name} ${x.location}`.toLowerCase().includes(w)))
        .slice(0, 4);
      if (hits.length) reply = hits.map(x => `${x.name}, ${x.location}. ${x.phone || "No public number"}`).join("\n\n");
    }
    if (!reply && API) {
      try {
        const r = await fetch(`${API}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.slice(1) }),
        });
        if (r.ok) reply = (await r.json()).reply;
      } catch { /* fallback below */ }
    }
    setChat([...history, { role: "assistant", content: reply || "I couldn't answer that. Try a city name or an option below. In an emergency, call 112." }]);
    setWait(false);
  }

  return (
    <div className="bot">
      {open && (
        <div className="panel">
          <div className="msgs" aria-live="polite">
            {chat.map((m, i) => <p key={i} className={m.role}>{m.content}</p>)}
            {wait && <p>Typing…</p>}
          </div>
          <div className="chips">{MENU.map(m => <button key={m} type="button" onClick={() => ask(m)}>{m}</button>)}</div>
          <form onSubmit={e => { e.preventDefault(); ask(text); }}>
            <input aria-label="Message Saarthi" placeholder="Ask Saarthi…" value={text} onChange={e => setText(e.target.value)} />
            <button className="btn">Send</button>
          </form>
        </div>
      )}
      <button className="btn" onClick={() => setOpen(!open)}>{open ? "Close" : "Ask Saarthi"}</button>
    </div>
  );
}

function Alerts() {
  const [on, setOn] = useState(false);
  const [role, setRole] = useState("volunteer");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [need, setNeed] = useState("Shelter tonight");
  const [note, setNote] = useState("");
  const valid = /^[6-9]\d{9}$/.test(phone);

  async function call(path, method, body) {
    if (!API) return;
    const r = await fetch(API + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error();
  }

  async function toggle(e) {
    const next = e.target.checked;
    if (!valid) return setNote("Enter a 10-digit mobile number first.");
    try {
      await call("/subscribe", next ? "POST" : "DELETE", { phone: "+91" + phone, role });
      setOn(next);
      setNote(!next ? "Alerts off." : !API ? "Demo mode: no SMS is sent yet." : role === "volunteer" ? "Registered. Seeker requests reach you once an admin approves you." : "You'll get volunteer updates by SMS.");
    } catch { setNote("Could not update alerts. Try again."); }
  }

  async function request(e) {
    e.preventDefault();
    if (!valid || !area.trim()) return setNote("Enter your mobile number and area.");
    if (!API) return setNote("Demo mode: no volunteer was contacted. In an emergency, call 112.");
    try {
      await call("/requests", "POST", { phone: "+91" + phone, area, need });
      setNote("Request sent. Help is not guaranteed, so call 112 if it's urgent.");
    } catch { setNote("Request failed. Call 112 if it's urgent."); }
  }

  return (
    <section id="alerts">
      <h2>Notifications</h2>
      <p>{role === "volunteer" ? "Volunteers receive only help requests from seekers." : "Seekers receive only updates from volunteers."}</p>
      <div className="filters">
        <select aria-label="I am a" value={role} disabled={on} onChange={e => { setRole(e.target.value); setNote(""); }}>
          <option value="volunteer">Volunteer</option>
          <option value="seeker">Seeker</option>
        </select>
        <input type="tel" aria-label="Mobile number" placeholder="10-digit mobile number" value={phone} disabled={on} onChange={e => setPhone(e.target.value)} />
        <label className="switch-label">
          <input type="checkbox" role="switch" checked={on} onChange={toggle} /> Alerts {on ? "on" : "off"}
        </label>
      </div>
      {role === "seeker" && (
        <form onSubmit={request}>
          <input aria-label="Area" placeholder="Your area and city" value={area} onChange={e => setArea(e.target.value)} />
          <select aria-label="Need" value={need} onChange={e => setNeed(e.target.value)}>
            <option>Shelter tonight</option>
            <option>Blanket or warm clothes</option>
          </select>
          <button className="btn">Send help request (shares my number)</button>
        </form>
      )}
      <p role="status">{note}</p>
    </section>
  );
}

function FoggyRoad() {
  const trees = [[40, 1], [190, .75], [300, .5], [390, .3], [810, .3], [900, .5], [1010, .75], [1160, 1]];
  return (
    <svg className="scene" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><radialGradient id="lamp"><stop offset="0" stopColor="#ffc56b" /><stop offset="1" stopColor="#ffc56b" stopOpacity="0" /></radialGradient></defs>
      <circle cx="600" cy="440" r="260" fill="url(#lamp)" />
      {trees.map(([x, s]) => (
        <g key={x} transform={`translate(${x} ${440 + 260 * s}) scale(${s})`} opacity={.25 + s * .65} stroke="#0d1a22" fill="none" strokeLinecap="round">
          <path d="M0 0 Q8 -300 -4 -680" strokeWidth="24" />
          <path d="M2 -360 Q60 -430 130 -470 M0 -480 Q-70 -540 -120 -620 M0 -560 Q50 -620 110 -640" strokeWidth="9" />
        </g>
      ))}
      <path d="M580 440 L620 440 L1050 700 L150 700 Z" fill="#101a22" />
      <path className="lane" d="M600 448 L600 700" stroke="#ffd595" strokeWidth="6" strokeDasharray="30 26" />
    </svg>
  );
}

export default function App() {
  const [centers, setCenters] = useState(SEED);
  const [q, setQ] = useState("");
  const [region, setRegion] = useState(REGIONS[0]);
  const [type, setType] = useState("All");
  const [form, setForm] = useState({ name: "", location: "", region: "Uttar Pradesh", type: SHELTER, phone: "", status: STATUS[0] });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [me, setMe] = useState(null);
  const [geo, setGeo] = useState("");

  function locate(done) {
    if (!navigator.geolocation) return setGeo("Location is not supported on this device.");
    setGeo("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      p => { done({ lat: p.coords.latitude, lng: p.coords.longitude }); setGeo("Location found."); },
      () => setGeo("Allow location access and try again.")
    );
  }

  const [lang, setLang] = useState("en");
  useLanguage(lang);
  const [langs, setLangs] = useState(["hi"]);
  useEffect(() => {
    fetch("/translations.json")
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (data) {
          Object.assign(PACKS, data);
          setLangs(Object.keys(PACKS));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!API) return;
    fetch(`${API}/centers`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => {
        if (Array.isArray(data) && data.length) {
          const ids = new Set(data.map(x => String(x.centerId)));
          setCenters([...data, ...SEED.filter(x => !ids.has(String(x.centerId)))]);
        }
      })
      .catch(() => setMsg("Live list unavailable. Showing the saved directory."));
  }, []);

  const shown = centers.filter(x =>
    (region === REGIONS[0] || x.region === region) &&
    (type === "All" || x.type === type) &&
    `${x.name} ${x.location}`.toLowerCase().includes(q.toLowerCase())
  );
  if (me) shown.sort((a, b) => distance(a, me) - distance(b, me));

  const set = key => e => setForm({ ...form, [key]: e.target.value });

  async function publish(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.location.trim()) return setMsg("Enter both a name and an address.");
    const item = { ...form, centerId: String(Date.now()), pending: true };
    setBusy(true);
    try {
      if (API) {
        const r = await fetch(`${API}/centers`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        if (!r.ok) throw new Error();
      }
      setCenters(list => [item, ...list]);
      setForm({ ...form, name: "", location: "", phone: "", lat: undefined, lng: undefined, status: STATUS[0] });
      setMsg(API ? "Centre published live." : "Centre added (demo mode, not saved).");
    } catch {
      setMsg("Could not publish. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <div className="wrf">
      <div className="snow" aria-hidden="true">
        {Array.from({ length: 35 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `-${(i * 13) % 17}s`, animationDuration: `${11 + (i % 7)}s` }} />
        ))}
      </div>
      <style>{CSS}</style>
      <header className="hero">
        <FoggyRoad />
        <div className="fog" />
        <nav>
          <b>Winter Relief Finder</b>
          <span>
            <a href="#find">Find</a>
            <a href="#add">Add a centre</a>
            <a href="#alerts">Alerts</a>
            <select aria-label="Language" translate="no" value={lang} onChange={e => setLang(e.target.value)}>
              <option value="en">English</option>
              {langs.map(k => <option key={k} value={k}>{k === "hi" ? "हिन्दी" : NAMES[k]}</option>)}
            </select>
          </span>
        </nav>
        <div className="intro">
          <h1>No one should be lost in the cold.</h1>
          <p className="tagline">Find night shelters and warm clothing drop-off points across India.</p>
          <div className="cta-row">
            <a className="btn" href="#find" onClick={() => setType(SHELTER)}>Find a night shelter</a>
            <a className="btn ghost" href="#find" onClick={() => setType(CLOTHES)}>Donate warm clothes</a>
          </div>
        </div>
      </header>

      <main>
        <section id="find">
          <h2>Relief directory</h2>
          <p>Call or check before you travel. Timings and space can change.</p>
          <div className="filters">
            <input aria-label="Search" placeholder="Search by city, area or NGO" value={q} onChange={e => setQ(e.target.value)} />
            <select aria-label="Region" value={region} onChange={e => setRegion(e.target.value)}>{REGIONS.map(r => <option key={r}>{r}</option>)}</select>
            <select aria-label="Type" value={type} onChange={e => setType(e.target.value)}>{["All", SHELTER, CLOTHES].map(t => <option key={t}>{t}</option>)}</select>
          </div>
          <p><button className="btn" onClick={() => locate(setMe)}>Near me</button> <span role="status">{geo}</span>{me && " Sorted by approximate distance."}</p>
          <ul className="list">
            {shown.map(x => (
              <li key={x.centerId} className={x.type === SHELTER ? "night" : ""}>
                <div>
                  <h3>{x.name}</h3>
                  {x.govt && <mark className="govt">✓ Govt-run</mark>}
                  <p>{x.location}</p>
                  <small>{x.type}{me && distance(x, me) < Infinity && `, about ${Math.round(distance(x, me))} km`}</small>
                  {x.type === SHELTER ? (
                    <p className="meta"><strong>Beds: </strong>{x.beds != null ? `${x.beds} free` : x.status && x.status !== STATUS[0] ? x.status : "Not reported"}</p>
                  ) : (
                    <p className="meta"><strong>Clothes donations: </strong>{x.accepting || "Not confirmed, call first"}</p>
                  )}
                  <p className="meta">
                    {x.pending && <mark>Pending verification</mark>}
                    {x.verified || x.pending === false ? <mark className="govt">✓ Verified</mark> : "Not yet verified"}
                    {x.source && <> · <a target="_blank" rel="noreferrer" href={x.source}>Source</a></>}
                  </p>
                  <p className="meta">
                    {x.phone ? <a href={`tel:${x.phone}`}>Call {x.phone}</a> : "No public number found"}
                    {x.phoneNote && ` (${x.phoneNote})`} · <a target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${x.name}, ${x.location} (${x.type}). Please confirm before visiting.`)}`}>Share on WhatsApp</a>
                  </p>
                </div>
                <a className="dir-link" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name + " " + x.location)}`}>Directions</a>
              </li>
            ))}
          </ul>
          {!shown.length && <p>No centres match. Try another city, or <a href="#add">add one you know</a>.</p>}
        </section>

        <Alerts />

        <section id="add" className="dark">
          <h2>Add a relief centre</h2>
          <form onSubmit={publish}>
            <input aria-label="Centre name" placeholder="Shelter or NGO name" value={form.name} onChange={set("name")} />
            <input aria-label="Address" placeholder="Address, city and state" value={form.location} onChange={set("location")} />
            <select aria-label="Region" value={form.region} onChange={set("region")}>{REGIONS.slice(1).map(r => <option key={r}>{r}</option>)}</select>
            <select aria-label="Type" value={form.type} onChange={set("type")}><option>{SHELTER}</option><option>{CLOTHES}</option></select>
            <input type="tel" aria-label="Phone" placeholder="Phone (optional)" value={form.phone} onChange={set("phone")} />
            {form.type === SHELTER && <select aria-label="Shelter status" value={form.status} onChange={set("status")}>{STATUS.map(t => <option key={t}>{t}</option>)}</select>}
            <button type="button" className="btn" onClick={() => locate(p => setForm(f => ({ ...f, ...p })))}>{form.lat ? "Location added ✓" : "Use my current location for this centre"}</button>
            <button className="btn" disabled={busy}>{busy ? "Publishing…" : "Publish centre"}</button>
          </form>
          <p role="status">{msg}</p>
        </section>

        <section>
          <h2>How it works</h2>
          <ol className="grid">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </section>

        <section>
          <h2>Who it serves</h2>
          <ul className="grid">{USERS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
        </section>
      </main>

      <Saarthi centers={centers} />
      <footer>Winter Relief Finder. Built on AWS for winter safety across India.</footer>
    </div>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;600&display=swap');
.wrf{--ink:#13212b;--fog:#e6ecee;--mist:#a9bbc3;--lamp:#ffb54a;font:16px/1.6 Figtree,sans-serif;color:#dbe4e8;background:#0e151b}
html{scroll-behavior:smooth} body{margin:0;background:#0e151b}
.wrf *{box-sizing:border-box}
.wrf h1,.wrf h2,.wrf h3,.wrf b{font-family:'Bricolage Grotesque',sans-serif;line-height:1.1;margin:0 0 .4em}
.wrf h1{font-size:clamp(2.1rem,5.2vw,3.9rem);max-width:14ch;margin-inline:auto;color:#ffffff;text-shadow:0 4px 20px rgba(0,0,0,.45)}
.wrf h2{font-size:2rem} .wrf p{margin:0 0 1em}
.hero{position:relative;min-height:min(100vh,760px);display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(#111a22,#56656f 62%,#151d24);text-align:center}
.scene{position:absolute;inset:0;width:100%;height:100%}
.fog{position:absolute;inset:40% -30% 25%;background:radial-gradient(closest-side,#9aa8b077,transparent);animation:drift 18s ease-in-out infinite alternate;pointer-events:none}
@keyframes drift{from{transform:translateX(-10%)}to{transform:translateX(10%)}}
.wrf nav{position:relative;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:18px 6%}
.wrf nav span{display:flex;flex-wrap:wrap;align-items:center;gap:16px}
.wrf nav a{color:#ffd595;font-weight:600;text-decoration:none}
.wrf nav select{padding:6px 10px}
.intro{position:relative;padding:clamp(24px,5vh,52px) 20px 44px;margin:auto 0}
.cta-row{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:8px}
.wrf .btn{display:inline-block;margin:4px;padding:12px 24px;border:2px solid var(--lamp);border-radius:40px;background:var(--lamp);color:var(--ink);font:600 1rem Figtree,sans-serif;text-decoration:none;cursor:pointer}
.wrf .ghost{background:#0e151bcc;color:#fff;border-color:#fff}
.wrf section{padding:58px max(6%,calc(50% - 550px))}
.wrf input,.wrf select{padding:13px 14px;border:1px solid var(--mist);border-radius:10px;font:inherit;background:#fff;color:var(--ink);min-width:0}
.filters,.wrf form{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}
.filters{margin-bottom:24px}
.filters .switch-label{display:flex;align-items:center;gap:10px;align-self:center;min-height:48px;cursor:pointer;font-weight:600}
.filters input[type="checkbox"]{width:18px;height:18px;accent-color:var(--lamp);flex-shrink:0;padding:0;margin:0}
.wrf ul,.wrf ol{list-style:none;padding:0;margin:0}
.list,.grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))}
.list li{display:flex;justify-content:space-between;gap:12px;padding:20px;background:#18232c;border-radius:14px;border-left:6px solid var(--mist)}
.list li.night{border-left-color:var(--lamp)}
.list a,.meta a{font-weight:600;color:#ffd595}
.dir-link{align-self:flex-end;white-space:nowrap;flex-shrink:0}
.wrf .dark{background:#070c10;color:var(--fog)}
.grid li{border-top:3px solid #56656f;padding-top:14px}
.wrf ol{counter-reset:s}
.wrf ol li::before{counter-increment:s;content:counter(s);font:800 2.4rem 'Bricolage Grotesque';color:#a7bcc6;display:block;margin-bottom:4px}
.wrf :focus-visible{outline:3px solid #d98200;outline-offset:2px}
.wrf footer{padding:32px 6% 96px;background:#0d1a22;color:var(--mist);text-align:center}
.wrf .tagline{display:inline-block;max-width:100%;background:var(--ink);color:#ffb54a;font-weight:600;padding:10px 20px;border-radius:14px;margin:0 auto 14px}
.wrf .meta{font-size:.85rem;margin:6px 0 0}
mark{display:inline-block;font-size:.78rem;padding:2px 8px;border-radius:6px;margin-right:6px;margin-bottom:4px;background:#ffd595;color:#13212b;font-weight:600}
mark.govt{background:#8fe0a8;color:#0d2a16}
.snow{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:5}
.snow i{position:absolute;top:-10px;width:4px;height:4px;border-radius:50%;background:#fff;opacity:.55;animation:fall linear infinite}
@keyframes fall{to{transform:translate(30px,105vh)}}
.bot{position:fixed;right:16px;bottom:16px;z-index:10;text-align:right}
.bot .btn{box-shadow:0 8px 24px rgba(0,0,0,.45)}
.panel{width:min(340px,calc(100vw - 32px));background:#18232c;border:1px solid #56656f;border-radius:16px;padding:12px;text-align:left;margin-bottom:8px}
.msgs{height:min(240px,35vh);overflow-y:auto;white-space:pre-wrap}
.msgs .user{color:#ffd595;text-align:right}
.wrf .panel form{grid-template-columns:1fr auto}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.chips button{background:none;border:1px solid #ffd595;color:#ffd595;border-radius:20px;padding:4px 10px;cursor:pointer}
@media (prefers-reduced-motion:reduce){.snow{display:none}.fog{animation:none}html{scroll-behavior:auto}}
`;
