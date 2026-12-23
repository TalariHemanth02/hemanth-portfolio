   "use client";
   import * as u from "react";
   import * as t from "react/jsx-runtime";
   import { useSyncExternalStore as useYearStore } from "react";

const subscribeYear = () => () => {};

function useCurrentYear() {
  return useYearStore(
    subscribeYear,
    () => new Date().getFullYear(), // in the browser
    () => 2026                      // during prerender and hydration
  );
}
const xt = {
    cobalt: { label: "Cobalt", ink: "#2238c4", paper: "#f7f4ec" },
    indigo: { label: "Indigo", ink: "#2e2b72", paper: "#efe9de" },
    delft: { label: "Delft", ink: "#1b4d9e", paper: "#f3f4f5" },
    oxblood: { label: "Oxblood", ink: "#7a1d2b", paper: "#f4ede2" },
  },
  oe = ["cobalt", "indigo", "delft", "oxblood"],
  Rt = [0.42, 0.86, 1.34, 2.3],
  de = ["waxing crescent", "first quarter", "waxing gibbous", "full moon"];
function $(e, a, s) {
  return Math.min(s, Math.max(a, e));
}
function at(e) {
  let a = e >>> 0;
  return () => {
    a = (a + 1831565813) >>> 0;
    let s = a;
    return (
      (s = Math.imul(s ^ (s >>> 15), s | 1)),
      (s ^= s + Math.imul(s ^ (s >>> 7), s | 61)),
      ((s ^ (s >>> 14)) >>> 0) / 4294967296
    );
  };
}
function pe(e) {
  let a = 2166136261;
  for (let s = 0; s < e.length; s++)
    ((a ^= e.charCodeAt(s)), (a = Math.imul(a, 16777619)));
  return a >>> 0;
}
function o(e) {
  return String(Math.round(e * 10) / 10);
}
function jt(e, a, s, r, l) {
  const c = Math.cos(s),
    n = Math.sin(s),
    i = (d, x) =>
      o(e + c * d * r - n * x * l) + " " + o(a + n * d * r + c * x * l);
  return {
    o:
      "M" +
      i(0, 0) +
      "C" +
      i(0.3, 1) +
      " " +
      i(0.72, 1) +
      " " +
      i(1, 0) +
      "C" +
      i(0.72, -1) +
      " " +
      i(0.3, -1) +
      " " +
      i(0, 0) +
      "Z",
    s:
      "M" +
      i(0, 0) +
      "L" +
      i(1, 0) +
      "C" +
      i(0.72, -1) +
      " " +
      i(0.3, -1) +
      " " +
      i(0, 0) +
      "Z",
  };
}
function he(e, a, s, r, l, c, n) {
  const i = at(e),
    d = [];
  for (let x = 0; x < c; x++) {
    const m = i() * Math.PI * 2,
      h = Math.sqrt(i()),
      p = n * (0.72 + i() * 0.56);
    d.push({
      r: h,
      x: a + Math.cos(m) * h * r,
      y: s + Math.sin(m) * h * l,
      a: m + (i() - 0.5) * 1.8 + 0.25,
      L: p,
    });
  }
  return (
    d.sort((x, m) => m.r - x.r),
    d.map((x) => jt(x.x, x.y, x.a, x.L, x.L * 0.36))
  );
}
function Ct(e, a, s, r, l) {
  const c = [];
  for (let n = 0; n < r; n++)
    c.push(jt(e, a, l + (n * Math.PI * 2) / r, s, s * 0.58));
  return c;
}
function vt(e, a, s, r, l, c) {
  const n = at(e),
    i = [];
  for (let d = 0; d < a; d++) {
    const x = n();
    i.push({
      x: Math.round((s + n() * l) * 10) / 10,
      y: Math.round((r + n() * n() * c) * 10) / 10,
      r: 0.5 + x * x * 1.4,
      sparkle: x > 0.93,
    });
  }
  return i;
}
function _(e, a, s) {
  const r = o(e) + " " + o(a);
  return (
    "M" +
    o(e) +
    " " +
    o(a - s) +
    "Q" +
    r +
    " " +
    o(e + s) +
    " " +
    o(a) +
    "Q" +
    r +
    " " +
    o(e) +
    " " +
    o(a + s) +
    "Q" +
    r +
    " " +
    o(e - s) +
    " " +
    o(a) +
    "Q" +
    r +
    " " +
    o(e) +
    " " +
    o(a - s) +
    "Z"
  );
}
function K(e) {
  const a = [
    [1e3, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let s = "",
    r = Math.max(0, Math.floor(e));
  for (const [l, c] of a) for (; r >= l; ) ((s += c), (r -= l));
  return s;
}
function xe(e) {
  const a = [],
    s = /\*([^*]+)\*/g;
  let r = 0,
    l = s.exec(e);
  for (; l; )
    (l.index > r && a.push({ text: e.slice(r, l.index), em: !1 }),
      a.push({ text: l[1], em: !0 }),
      (r = l.index + l[0].length),
      (l = s.exec(e)));
  return (r < e.length && a.push({ text: e.slice(r), em: !1 }), a);
}
function me(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
}
function fe(e) {
  const a = $(e, 0, 1);
  return 1 - Math.pow(1 - a, 3);
}
function Lt(e) {
  return Math.round(e).toLocaleString("en-US");
}
function ue(e) {
  const a = [];
  for (const s of e)
    s.category && !a.includes(s.category) && a.push(s.category);
  return a;
}
function ge(e, a) {
  return a ? e.filter((s) => s.category === a) : e;
}
function je(e) {
  let a = e.trim().split(/\s+/).filter(Boolean);
  return (
    a.length > 2 && /^the$/i.test(a[0]) && (a = a.slice(1)),
    a.length < 2
      ? { mono: (a[0] || "?").charAt(0).toUpperCase(), top: "", bottom: "" }
      : {
          mono: "",
          top: a[0].toUpperCase(),
          bottom: a.slice(1).join(" ").toUpperCase(),
        }
  );
}
function Ht(e, a, s) {
  const r = xt[e] || xt.cobalt;
  return { ink: a || r.ink, paper: s || r.paper };
}
function ve(e, a, s) {
  return s <= 0
    ? null
    : a === "ArrowRight" || a === "ArrowDown"
      ? (e + 1) % s
      : a === "ArrowLeft" || a === "ArrowUp"
        ? (e - 1 + s) % s
        : a === "Home"
          ? 0
          : a === "End"
            ? s - 1
            : null;
}
const be = [
    { label: "About", href: "#about" },
    { label: "Solutions", href: "#solutions" },
    { label: "Services", href: "#services" },
    { label: "Insights", href: "#insights" },
  ],
  ye = {
    title: `Timeless Thinking
Built for Tomorrow`,
    subtitle:
      "We partner with forward-thinking organisations to solve complex challenges and build lasting impact.",
    action: { label: "Explore solutions", href: "#solutions" },
    est: "Est. MCMXII",
    edition: "Vol. I — Nº 01",
  },
  ke = [
    "The Halden Trust",
    "Corvina Bank",
    "Museo Aurelio",
    "Northwind Rail",
    "Atlas Mutual",
    "Verity Labs",
    "Ostra Foods",
    "Kestrel Grid",
  ],
  we = {
    kicker: "About the house",
    statement:
      "We bring the patience of the old masters to the *problems of the new century* — and leave every organisation sturdier than we found it.",
    body: "Founded as a counting-house advisory in 1912, we now work with public institutions, family companies and founders on strategy, systems and the long work of change. Our teams stay small, our advice stays plain and our commitments run long.",
    stats: [
      { value: 112, label: "Years of practice" },
      { value: 640, suffix: "+", label: "Engagements delivered" },
      { value: 28, label: "Countries advised" },
    ],
    seal: "Timeless thinking · Built for tomorrow · ",
  },
  Me = {
    kicker: "Solutions",
    title: "Four practices, *one long view*",
    intro:
      "Pull a bookmark from the shelf. Each is a practice we have kept for decades and sharpened for this one.",
  },
  Ne = [
    {
      kicker: "Strategy",
      title: "Strategy & Narrative",
      quote: "The plan that survives is the one people can retell without you.",
      body: "We help leadership teams decide what matters, write it down plainly and carry it through an organisation — from the boardroom to the shop floor.",
      points: [
        "Long-range strategy",
        "Board & investor narrative",
        "Operating principles",
      ],
      art: "typewriter",
      tone: "paper",
    },
    {
      kicker: "Growth",
      title: "Markets & Expansion",
      quote: "New waters reward the patient navigator, not the fastest boat.",
      body: "Entering a new region, segment or category with the homework done: demand, partners, regulation and the order to do things in.",
      points: ["Market entry", "Partnership design", "Pricing & positioning"],
      art: "steamer",
      tone: "ink",
    },
    {
      kicker: "Identity",
      title: "Brand & Reputation",
      quote: "A name is a promise made in advance. We help you keep it.",
      body: "Naming, voice and the quiet systems behind a reputation: how you speak, what you will not do and how both survive a crisis.",
      points: ["Naming & architecture", "Voice & editorial", "Reputation risk"],
      art: "monogram",
      tone: "paper",
    },
    {
      kicker: "Systems",
      title: "Infrastructure & Operations",
      quote: "Build the foundations first. Every storey after is cheaper.",
      body: "Operating models, data and the unglamorous plumbing that lets an organisation grow without cracking at the seams.",
      points: ["Operating model", "Data & platforms", "Process redesign"],
      art: "tower",
      tone: "ink",
    },
  ],
  Ce = {
    kicker: "Services",
    title: "A ledger of *what we do*",
    intro:
      "Engagements are fixed in scope and led by a partner from first meeting to final report.",
  },
  Le = [
    {
      title: "Strategic Advisory",
      summary: "Board-level counsel for decisions that outlast a quarter.",
      details:
        "A standing partnership with your leadership team: we sit in on the hard meetings, pressure-test the options and write the memo everyone else will quote.",
      deliverables: ["Decision memos", "Scenario models", "Board sessions"],
      duration: "Ongoing",
    },
    {
      title: "Organisational Design",
      summary: "Structures that let good people do their best work.",
      details:
        "We map how work actually flows, then redraw teams, roles and rituals around it — with the people who will live inside the new shape.",
      deliverables: ["Operating model", "Role charters", "Transition plan"],
      duration: "10–14 weeks",
    },
    {
      title: "Digital Transformation",
      summary: "Modern systems, adopted rather than installed.",
      details:
        "From platform choice to the last training session. We measure success by what people still use a year after we leave.",
      deliverables: [
        "Platform roadmap",
        "Vendor selection",
        "Adoption programme",
      ],
      duration: "4–9 months",
    },
    {
      title: "Research & Foresight",
      summary: "Evidence first, then a view of the decade ahead.",
      details:
        "Primary research, expert panels and scenario work that turn uncertainty into a short list of bets worth making.",
      deliverables: ["Field research", "Scenario atlas", "Signals briefing"],
      duration: "6–8 weeks",
    },
    {
      title: "Capital & Partnerships",
      summary: "The right money and the right allies, on the right terms.",
      details:
        "Preparing for investment, joint ventures and acquisitions, and staying in the room through diligence and integration.",
      deliverables: [
        "Investment case",
        "Partner shortlist",
        "Integration plan",
      ],
      duration: "8–16 weeks",
    },
  ],
  He = { kicker: "Insights", title: "Latest Press", intro: "" },
  We = [
    {
      title: "A framework for century-scale planning, explained",
      source: "Strategy Digest",
      date: "November 14, 2026",
      category: "Feature",
    },
    {
      title:
        "How three family firms rebuilt themselves for the next generation",
      source: "The Ledger Review",
      date: "November 13, 2026",
      category: "Interview",
    },
    {
      title:
        "One size does not fit all, and it is time big business stopped pretending",
      source: "Rostrum",
      date: "November 12, 2026",
      category: "Opinion",
    },
    {
      title: "Northwind Rail opens its first carbon-neutral depot",
      source: "Local Gazette",
      date: "October 24, 2026",
      category: "News",
    },
    {
      title: "Why the oldest institutions are quietly the most inventive",
      source: "Meridian Weekly",
      date: "October 16, 2026",
      category: "Feature",
    },
    {
      title: "Named advisory house of the year for the second time",
      source: "Consult Quarterly",
      date: "September 30, 2026",
      category: "News",
    },
    {
      title: "On patience as a competitive advantage",
      source: "Almanac",
      date: "September 2, 2026",
      category: "Opinion",
    },
  ],
  Ae = [
    {
      title: "Institutions",
      body: "Museums, universities and civic bodies have trusted us with their next century since 1912.",
    },
    {
      title: "Governance",
      body: "Boards that balance the scales: clear duties, honest risk registers and decisions on the record.",
    },
    {
      title: "Foresight",
      body: "Signals from orbit to the high street, gathered into scenarios you can plan against.",
    },
    {
      title: "Infrastructure",
      body: "Power, rail and data networks: the long-lived assets that need long-lived advice.",
    },
  ],
  Ze = {
    title: "Let us build something *lasting*.",
    body: "Tell us about the challenge. A partner — never a salesperson — replies within two working days.",
    action: { label: "Book a conversation", href: "mailto:hello@example.com" },
    secondary: { label: "Read the Almanac", href: "#insights" },
  },
  ze = {
    email: "hello@example.com",
    phone: "+44 20 0000 0000",
    location: "London · Lisbon · Bengaluru",
  },
  Ve = [
    {
      title: "The house",
      links: [
        { label: "Our story", href: "#about" },
        { label: "Leadership", href: "#" },
        { label: "Careers", href: "#" },
        { label: "Press", href: "#insights" },
      ],
    },
    {
      title: "Practice",
      links: [
        { label: "Strategy", href: "#solutions" },
        { label: "Organisation", href: "#services" },
        { label: "Transformation", href: "#services" },
        { label: "Foresight", href: "#services" },
      ],
    },
    {
      title: "Help",
      links: [
        { label: "FAQs", href: "#" },
        { label: "Offices", href: "#" },
        { label: "Accessibility", href: "#" },
        { label: "Contact us", href: "#contact" },
      ],
    },
  ],
  Ee = {
    title: "The Almanac",
    body: "A quarterly letter on long-term thinking. Four issues a year, no noise, ever.",
    placeholder: "Enter your email",
    success: "Sealed. The next Almanac will find you.",
  },
  Se = [
    { kind: "facebook", href: "#" },
    { kind: "x", href: "#" },
    { kind: "instagram", href: "#" },
    { kind: "linkedin", href: "#" },
  ],
  Te = [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Cookie Policy", href: "#" },
  ],
  Wt = ["typewriter", "steamer", "monogram", "tower"],
  Re = `
@property --ctl-r{syntax:"<percentage>";inherits:false;initial-value:0%}
.ctl-root{--ctl-paper:var(--ctl-pb);--ctl-ink:var(--ctl-ib);--ctl-deep:var(--ctl-ib);--ctl-ondeep:var(--ctl-pb);--ctl-text:color-mix(in oklab,var(--ctl-ib) 42%,#0b0b14);--ctl-soft:color-mix(in oklab,var(--ctl-text) 74%,var(--ctl-pb));--ctl-line:color-mix(in oklab,var(--ctl-ib) 24%,var(--ctl-pb));--ctl-wash:color-mix(in oklab,var(--ctl-ib) 6%,var(--ctl-pb));--ctl-night:color-mix(in oklab,var(--ctl-ib) 15%,#05060b);--ctl-onnight:color-mix(in oklab,var(--ctl-pb) 94%,var(--ctl-ib));--ctl-serif:"Iowan Old Style","Baskerville","Libre Baskerville","Palatino Linotype",Palatino,"Book Antiqua",Georgia,"Times New Roman",serif;--ctl-sans:ui-sans-serif,system-ui,-apple-system,"Segoe UI","Helvetica Neue",Arial,sans-serif;position:relative;isolation:isolate;overflow-x:clip;background:var(--ctl-paper);color:var(--ctl-text);font-family:var(--ctl-sans);line-height:1.5;-webkit-font-smoothing:antialiased;transition:background-color .6s ease,color .6s ease}
.ctl-root[data-theme="dark"],.dark .ctl-root[data-theme="auto"]{--ctl-paper:color-mix(in oklab,var(--ctl-ib) 14%,#07080e);--ctl-ink:color-mix(in oklab,var(--ctl-ib) 38%,var(--ctl-pb));--ctl-deep:color-mix(in oklab,var(--ctl-ib) 66%,#05060b);--ctl-ondeep:color-mix(in oklab,var(--ctl-pb) 92%,var(--ctl-ib));--ctl-text:color-mix(in oklab,var(--ctl-pb) 90%,var(--ctl-ib));--ctl-line:color-mix(in oklab,var(--ctl-ib) 34%,#1a1b26);--ctl-wash:color-mix(in oklab,var(--ctl-ib) 22%,#08090f);--ctl-night:color-mix(in oklab,var(--ctl-ib) 10%,#030407)}
.ctl-root :where(h1,h2,h3,h4,p,ul,ol,li,figure,blockquote,dl,dd){margin:0;padding:0}
.ctl-root :where(ul,ol){list-style:none}
.ctl-root :where(a){color:inherit;text-decoration:none}
.ctl-root :where(button,input){font:inherit;color:inherit;background:none;border:0;margin:0;padding:0;border-radius:0}
.ctl-root :where(button){cursor:pointer;text-align:inherit}
.ctl-root :where(a,button,input,[tabindex]):focus-visible{outline:2px solid var(--ctl-ink);outline-offset:3px}
.ctl-svg{display:block;max-width:none;overflow:visible}
.ctl-si{stroke:var(--ctl-ink)}.ctl-sp{stroke:var(--ctl-ondeep)}
.ctl-bi{fill:var(--ctl-paper)}.ctl-bp{fill:var(--ctl-deep)}
.ctl-fi{fill:var(--ctl-ink)}.ctl-fp{fill:var(--ctl-ondeep)}
.ctl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.ctl-wrap{width:100%;max-width:1320px;margin:0 auto;padding:0 clamp(16px,4vw,44px);box-sizing:border-box}
.ctl-kicker{display:inline-flex;align-items:center;gap:12px;font:600 11px/1.2 var(--ctl-sans);letter-spacing:.24em;text-transform:uppercase;color:var(--ctl-ink)}
.ctl-kicker::before{content:"";width:30px;height:1px;background:currentColor}
.ctl-h2{font-family:var(--ctl-serif);font-weight:400;font-size:clamp(36px,5.4vw,70px);line-height:1;letter-spacing:-.018em;color:var(--ctl-text);text-wrap:balance}
.ctl-h2 em,.ctl-statement em,.ctl-ctat em{font-style:italic;color:var(--ctl-ink)}
.ctl-lede{font-size:16px;line-height:1.6;color:var(--ctl-soft);max-width:34em;text-wrap:pretty}
.ctl-sec{position:relative;padding:clamp(76px,10vw,144px) 0;scroll-margin-top:64px}
.ctl-pre{opacity:0;transform:translateY(26px)}
.ctl-rv{transition:opacity 1s cubic-bezier(.2,.7,.2,1),transform 1s cubic-bezier(.2,.7,.2,1)}

.ctl-nav{position:sticky;top:0;z-index:40;background:color-mix(in oklab,var(--ctl-paper) 95%,transparent);-webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2);border-bottom:1px solid transparent;transition:border-color .35s,background-color .35s}
.ctl-nav[data-scrolled="true"]{border-color:var(--ctl-line)}
.ctl-navin{display:flex;align-items:center;gap:30px;height:64px}
.ctl-brand{display:inline-flex;align-items:center;gap:10px;color:var(--ctl-ink);font-family:var(--ctl-serif);font-size:19px;letter-spacing:.005em;white-space:nowrap}
.ctl-brand svg{transition:transform .6s cubic-bezier(.3,1.5,.5,1)}
.ctl-brand:hover svg{transform:rotate(-8deg) scale(1.08)}
.ctl-links{display:flex;gap:30px;margin-left:10px}
.ctl-link{position:relative;padding:8px 0;font:600 11.5px/1 var(--ctl-sans);letter-spacing:.18em;text-transform:uppercase;color:var(--ctl-text);transition:color .2s}
.ctl-link::after{content:"";position:absolute;left:0;right:0;bottom:2px;height:1px;background:var(--ctl-ink);transform:scaleX(0);transform-origin:right;transition:transform .4s cubic-bezier(.2,.7,.2,1)}
.ctl-link:hover,.ctl-link[aria-current="true"]{color:var(--ctl-ink)}
.ctl-link:hover::after,.ctl-link[aria-current="true"]::after{transform:scaleX(1);transform-origin:left}
.ctl-navcta{margin-left:auto}
.ctl-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:10px;height:42px;padding:0 20px;background:var(--ctl-deep);color:var(--ctl-ondeep);font:600 12.5px/1 var(--ctl-sans);letter-spacing:.05em;border-radius:2px;overflow:hidden;white-space:nowrap;transition:transform .25s ease,box-shadow .3s ease}
.ctl-btn::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(-45deg,transparent 0 3px,color-mix(in oklab,var(--ctl-ondeep) 22%,transparent) 3px 4px);transform:translateX(-101%);transition:transform .55s cubic-bezier(.2,.7,.2,1)}
.ctl-btn:hover{transform:translateY(-1px);box-shadow:0 10px 24px -14px var(--ctl-deep)}
.ctl-btn:hover::before{transform:none}
.ctl-btn>*{position:relative}
.ctl-btn svg{transition:transform .35s cubic-bezier(.2,.7,.2,1)}
.ctl-btn:hover svg{transform:translateX(3px)}
.ctl-btn-paper{background:var(--ctl-ondeep);color:var(--ctl-deep)}
.ctl-btn-paper::before{background:repeating-linear-gradient(-45deg,transparent 0 3px,color-mix(in oklab,var(--ctl-deep) 14%,transparent) 3px 4px)}
.ctl-btn-ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 1px currentColor}
.ctl-burger{display:none;width:42px;height:42px;margin-left:auto;align-items:center;justify-content:center;color:var(--ctl-ink);box-shadow:inset 0 0 0 1px var(--ctl-line);border-radius:2px}
.ctl-menu{position:absolute;left:0;right:0;top:100%;background:var(--ctl-paper);border-bottom:1px solid var(--ctl-line);padding:12px 0 24px;box-shadow:0 24px 40px -28px rgba(0,0,0,.4);animation:ctl-drop .35s cubic-bezier(.2,.7,.2,1) both}
.ctl-menu a{display:flex;align-items:baseline;gap:14px;padding:12px 0;border-top:1px solid var(--ctl-line);font-family:var(--ctl-serif);font-size:28px;color:var(--ctl-text)}
.ctl-menu a small{font:italic 14px var(--ctl-serif);color:var(--ctl-ink)}
@keyframes ctl-drop{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@media (max-width:860px){.ctl-links,.ctl-navcta{display:none}.ctl-burger{display:inline-flex}}

.ctl-hero{padding:6px clamp(8px,1.6vw,20px) 0}
.ctl-stage{--ctl-sh:clamp(560px,52vw,880px);position:relative;height:var(--ctl-sh);max-width:1640px;margin:0 auto;overflow:hidden;background:var(--ctl-deep);color:var(--ctl-ondeep);touch-action:pan-y}
.ctl-cover{position:absolute;left:50%;top:0;height:100%;width:calc(var(--ctl-sh) * 1.6667);transform:translateX(-50%);container-type:inline-size}
.ctl-layer{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;will-change:transform}
.ctl-copy{position:absolute;left:34.4%;width:31.2%;top:22.5%;bottom:33%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,1.25cqw,20px);text-align:center;color:var(--ctl-ink);will-change:transform}
.ctl-h1{font-family:var(--ctl-serif);font-weight:400;font-size:clamp(25px,3.2cqw,60px);line-height:1.05;letter-spacing:-.012em;color:var(--ctl-text)}
.ctl-h1 span{display:block}
.ctl-sub{font-size:clamp(12px,1.06cqw,17px);line-height:1.5;color:var(--ctl-soft);max-width:25em;text-wrap:balance}
.ctl-copy .ctl-btn{height:clamp(34px,2.9cqw,46px);padding:0 clamp(14px,1.5cqw,22px);font-size:clamp(11px,.95cqw,13px)}
.ctl-frame{position:absolute;inset:12px;z-index:4;border:1px solid color-mix(in oklab,var(--ctl-ondeep) 42%,transparent);pointer-events:none}
.ctl-frame::after{content:"";position:absolute;inset:5px;border:1px solid color-mix(in oklab,var(--ctl-ondeep) 18%,transparent)}
.ctl-corner{position:absolute;z-index:5;padding:3px 8px;background:var(--ctl-deep);font:600 9.5px/1 var(--ctl-sans);letter-spacing:.26em;text-transform:uppercase;color:color-mix(in oklab,var(--ctl-ondeep) 82%,transparent);pointer-events:none}
.ctl-cue{position:absolute;z-index:5;left:50%;bottom:26px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;font:600 9.5px/1 var(--ctl-sans);letter-spacing:.26em;text-transform:uppercase;color:var(--ctl-ondeep)}
.ctl-cue i{width:1px;height:30px;background:linear-gradient(currentColor,transparent);animation:ctl-cue 2.2s ease-in-out infinite;transform-origin:top}
@keyframes ctl-cue{0%{transform:scaleY(0)}50%{transform:scaleY(1)}100%{transform:scaleY(1);opacity:0}}
.ctl-tw0{animation:ctl-tw 3.4s ease-in-out infinite}
.ctl-tw1{animation:ctl-tw 4.6s ease-in-out -1.7s infinite}
.ctl-tw2{animation:ctl-tw 5.8s ease-in-out -3.1s infinite}
@keyframes ctl-tw{0%,100%{opacity:1}50%{opacity:.25}}
.ctl-moon{pointer-events:auto;cursor:pointer;outline:none}
.ctl-moon .ctl-moonring{opacity:0;transition:opacity .25s}
.ctl-moon:hover .ctl-moonring,.ctl-moon:focus-visible .ctl-moonring{opacity:1}
.ctl-shade{transition:transform 1.1s cubic-bezier(.5,0,.2,1)}
.ctl-shoot{position:absolute;z-index:1;left:12%;top:9%;width:130px;height:1.5px;background:linear-gradient(90deg,transparent,var(--ctl-ondeep));transform:rotate(18deg);opacity:0;pointer-events:none;animation:ctl-shoot 13s linear 4s infinite}
@keyframes ctl-shoot{0%,86%{opacity:0;translate:0 0}88%{opacity:1}95%{opacity:0;translate:260px 84px}100%{opacity:0;translate:260px 84px}}
.ctl-veil{position:absolute;inset:0;z-index:6;pointer-events:none;background:radial-gradient(circle at 50% 58%,transparent var(--ctl-r),color-mix(in oklab,var(--ctl-ondeep) 70%,transparent) calc(var(--ctl-r) + .6%),var(--ctl-deep) calc(var(--ctl-r) + 7%));opacity:0}
.ctl-intro .ctl-veil{animation:ctl-etch 2.3s cubic-bezier(.65,.05,.25,1) .1s both}
@keyframes ctl-etch{0%{--ctl-r:0%;opacity:1}88%{opacity:1}100%{--ctl-r:110%;opacity:0}}
.ctl-intro .ctl-settle{animation:ctl-settle 2.4s cubic-bezier(.2,.7,.2,1) both}
@keyframes ctl-settle{from{scale:1.07}to{scale:1}}
.ctl-intro .ctl-rise{animation:ctl-rise 1.1s cubic-bezier(.2,.7,.2,1) both}
@keyframes ctl-rise{from{opacity:0;translate:0 16px}to{opacity:1;translate:0 0}}

.ctl-ticker{display:flex;align-items:center;gap:28px;padding:22px 0;border-bottom:1px solid var(--ctl-line)}
.ctl-ticklabel{flex:none;font:600 10.5px/1.3 var(--ctl-sans);letter-spacing:.22em;text-transform:uppercase;color:var(--ctl-soft);max-width:11em}
.ctl-tickview{flex:1;min-width:0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.ctl-track{display:flex;width:max-content;animation:ctl-marquee 46s linear infinite}
.ctl-ticker:hover .ctl-track{animation-play-state:paused}
.ctl-tick{display:flex;align-items:center;gap:28px;padding-right:28px;font:italic 400 clamp(19px,2vw,25px)/1 var(--ctl-serif);color:var(--ctl-ink);white-space:nowrap}
.ctl-tick svg{flex:none}
@keyframes ctl-marquee{to{transform:translateX(-50%)}}
.ctl-still .ctl-track{animation:none;flex-wrap:wrap;width:auto;row-gap:12px}

.ctl-about{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:clamp(36px,6vw,100px);align-items:start}
.ctl-statement{margin-top:28px;font-family:var(--ctl-serif);font-weight:400;font-size:clamp(27px,3.4vw,46px);line-height:1.17;letter-spacing:-.01em;color:var(--ctl-text);text-wrap:pretty}
.ctl-aside{display:flex;flex-direction:column;gap:28px;padding-top:8px}
.ctl-seal{width:clamp(150px,15vw,196px);height:auto;color:var(--ctl-ink);will-change:transform}
.ctl-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:clamp(48px,7vw,88px);border-top:1px solid var(--ctl-line)}
.ctl-stat{padding:24px 20px 0 0;border-right:1px solid var(--ctl-line);margin-right:20px}
.ctl-stat:last-child{border-right:0}
.ctl-statv{display:block;font-family:var(--ctl-serif);font-size:clamp(44px,6vw,86px);line-height:1;letter-spacing:-.03em;color:var(--ctl-ink);font-variant-numeric:tabular-nums}
.ctl-statl{display:block;margin-top:10px;font:600 10.5px/1.3 var(--ctl-sans);letter-spacing:.2em;text-transform:uppercase;color:var(--ctl-soft)}
@media (max-width:860px){.ctl-about{grid-template-columns:1fr}.ctl-aside{flex-direction:row;align-items:center}.ctl-stat{padding-right:10px;margin-right:10px}}

.ctl-sol{background:var(--ctl-night);color:var(--ctl-onnight)}
.ctl-sol .ctl-kicker{color:var(--ctl-onnight)}
.ctl-sol .ctl-h2{color:var(--ctl-onnight)}
.ctl-sol .ctl-h2 em{color:color-mix(in oklab,var(--ctl-ib) 45%,var(--ctl-pb))}
.ctl-sol .ctl-lede{color:color-mix(in oklab,var(--ctl-onnight) 70%,transparent)}
.ctl-solgrid{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:clamp(32px,5vw,80px);align-items:center;margin-top:clamp(40px,6vw,72px)}
.ctl-marks{display:flex;align-items:flex-start;gap:clamp(12px,2.2vw,30px);padding:44px 4px 12px}
.ctl-markcol{display:flex;flex-direction:column;align-items:center;gap:18px;flex:none}
.ctl-mark{--y:0px;--r:0deg;position:relative;width:clamp(120px,12.6vw,186px);aspect-ratio:200/600;flex:none;container-type:inline-size;transform:translateY(var(--y)) rotate(var(--r));filter:drop-shadow(0 22px 26px rgba(0,0,0,.5)) brightness(.8) saturate(.85);transition:transform .6s cubic-bezier(.2,.8,.2,1),filter .5s ease}
.ctl-mark:hover{transform:translateY(calc(var(--y) - 14px)) rotate(calc(var(--r) * -.4));filter:drop-shadow(0 30px 30px rgba(0,0,0,.55)) brightness(.95)}
.ctl-mark[aria-selected="true"]{transform:translateY(calc(var(--y) - 32px)) rotate(0deg);filter:drop-shadow(0 36px 34px rgba(0,0,0,.6))}
.ctl-mark:focus-visible{outline-color:var(--ctl-onnight);outline-offset:6px}
.ctl-mark>svg{width:100%;height:auto}
.ctl-quote{position:absolute;display:flex;align-items:center;font-family:var(--ctl-serif);font-style:italic;line-height:1.3;overflow:hidden;pointer-events:none;text-wrap:balance}
.ctl-quote[data-v="true"]{writing-mode:vertical-rl;transform:rotate(180deg);justify-content:center;text-align:center}
.ctl-marklabel{font:600 10px/1 var(--ctl-sans);letter-spacing:.22em;text-transform:uppercase;color:color-mix(in oklab,var(--ctl-onnight) 45%,transparent);transition:color .3s}
.ctl-marklabel[data-on="true"]{color:var(--ctl-onnight)}
.ctl-panel{max-width:460px}
.ctl-panelin{animation:ctl-panel .6s cubic-bezier(.2,.7,.2,1) both}
@keyframes ctl-panel{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.ctl-panelnum{font:italic 400 20px/1 var(--ctl-serif);color:color-mix(in oklab,var(--ctl-ib) 45%,var(--ctl-pb))}
.ctl-panel h3{margin:14px 0 16px;font-family:var(--ctl-serif);font-weight:400;font-size:clamp(30px,3.4vw,46px);line-height:1.04;letter-spacing:-.01em}
.ctl-panel p{font-size:15.5px;line-height:1.65;color:color-mix(in oklab,var(--ctl-onnight) 74%,transparent)}
.ctl-points{margin:26px 0 30px}
.ctl-points li{display:flex;align-items:center;gap:14px;padding:13px 0;border-top:1px solid color-mix(in oklab,var(--ctl-onnight) 16%,transparent);font-family:var(--ctl-serif);font-size:18px}
.ctl-points li:last-child{border-bottom:1px solid color-mix(in oklab,var(--ctl-onnight) 16%,transparent)}
@media (max-width:1060px){.ctl-solgrid{grid-template-columns:1fr}.ctl-panel{max-width:none;order:2}.ctl-marks{order:1;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 calc(-1 * clamp(16px,4vw,44px));padding:56px clamp(16px,4vw,44px) 18px;scrollbar-width:none}.ctl-marks::-webkit-scrollbar{display:none}.ctl-markcol{scroll-snap-align:center}.ctl-mark{width:150px}}

.ctl-sechead{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:28px 60px;align-items:end;margin-bottom:clamp(36px,5vw,64px)}
.ctl-sechead .ctl-h2{margin-top:22px}
@media (max-width:860px){.ctl-sechead{grid-template-columns:1fr}}
.ctl-ledger{border-bottom:1px solid var(--ctl-line)}
.ctl-row{border-top:1px solid var(--ctl-line);transition:background-color .4s}
.ctl-row[data-open="true"]{background:var(--ctl-wash)}
.ctl-rowbtn{display:grid;grid-template-columns:76px minmax(0,1.1fr) minmax(0,1fr) auto;gap:24px;align-items:center;width:100%;padding:26px 12px;box-sizing:border-box}
.ctl-num{font:italic 400 22px/1 var(--ctl-serif);color:var(--ctl-ink)}
.ctl-rowt{display:block;font-family:var(--ctl-serif);font-size:clamp(23px,2.7vw,36px);line-height:1.08;color:var(--ctl-text);transition:color .25s,transform .45s cubic-bezier(.2,.7,.2,1)}
.ctl-rowbtn:hover .ctl-rowt{color:var(--ctl-ink);transform:translateX(8px)}
.ctl-rows{font-size:14.5px;line-height:1.5;color:var(--ctl-soft)}
.ctl-plus{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;box-shadow:inset 0 0 0 1px var(--ctl-line);color:var(--ctl-ink);transition:transform .5s cubic-bezier(.3,1.4,.5,1),background-color .3s,color .3s}
.ctl-row[data-open="true"] .ctl-plus{transform:rotate(45deg);background:var(--ctl-deep);color:var(--ctl-ondeep);box-shadow:none}
.ctl-fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows .6s cubic-bezier(.2,.7,.2,1)}
.ctl-row[data-open="true"] .ctl-fold{grid-template-rows:1fr}
.ctl-fold>div{min-height:0;overflow:hidden}
.ctl-foldin{display:grid;grid-template-columns:76px minmax(0,1.1fr) minmax(0,1fr) 42px;gap:24px;padding:0 12px 34px;box-sizing:border-box}
.ctl-foldin p{font-size:15.5px;line-height:1.65;color:var(--ctl-text);max-width:32em}
.ctl-dl{display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start}
.ctl-dl li{padding:7px 12px;border:1px solid var(--ctl-line);border-radius:999px;font-size:12.5px;color:var(--ctl-ink);background:var(--ctl-paper)}
.ctl-dur{margin-top:16px;font:600 10.5px/1 var(--ctl-sans);letter-spacing:.2em;text-transform:uppercase;color:var(--ctl-soft)}
@media (max-width:760px){.ctl-rowbtn{grid-template-columns:40px minmax(0,1fr) auto;gap:14px;padding:22px 4px}.ctl-rowbtn .ctl-rows{display:none}.ctl-foldin{grid-template-columns:1fr;padding:0 4px 28px 58px;gap:18px}.ctl-foldin>.ctl-gap{display:none}}

.ctl-presshead{display:flex;align-items:flex-end;justify-content:space-between;gap:24px 40px;flex-wrap:wrap;margin-bottom:clamp(30px,4vw,48px)}
.ctl-pressh{display:flex;align-items:flex-start;gap:12px;margin-top:20px;font-family:var(--ctl-serif);font-weight:400;font-size:clamp(42px,7vw,96px);line-height:.92;letter-spacing:-.025em;text-transform:uppercase;color:var(--ctl-text)}
.ctl-pressh svg{margin-top:.12em;width:.42em;height:.42em;color:var(--ctl-text)}
.ctl-chips{display:flex;flex-wrap:wrap;gap:8px}
.ctl-chip{height:34px;padding:0 15px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--ctl-line);font-size:12.5px;color:var(--ctl-text);transition:background-color .25s,color .25s,box-shadow .25s}
.ctl-chip:hover{box-shadow:inset 0 0 0 1px var(--ctl-ink);color:var(--ctl-ink)}
.ctl-chip[aria-pressed="true"]{background:var(--ctl-deep);color:var(--ctl-ondeep);box-shadow:none}
.ctl-chip sup{margin-left:4px;font-size:9.5px;opacity:.7}
.ctl-press{border-bottom:1px solid var(--ctl-line)}
.ctl-pr{position:relative;display:grid;grid-template-columns:150px minmax(0,1fr) 40px;gap:28px;align-items:start;padding:24px 0 22px;border-top:1px solid var(--ctl-line);animation:ctl-panel .55s cubic-bezier(.2,.7,.2,1) both}
.ctl-pr::before{content:"";position:absolute;left:0;right:0;top:-1px;height:1px;background:var(--ctl-ink);transform:scaleX(0);transform-origin:left;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.ctl-pr:hover::before,.ctl-pr:focus-visible::before{transform:none}
.ctl-pr:focus-visible{outline-offset:-2px}
.ctl-prt{display:block;max-width:28em;font-family:var(--ctl-serif);font-size:clamp(21px,2.5vw,33px);line-height:1.12;letter-spacing:-.008em;color:var(--ctl-text);transition:color .25s}
.ctl-pr:hover .ctl-prt{color:var(--ctl-ink)}
.ctl-prm{display:flex;align-items:center;gap:12px;margin-top:12px;font-size:11.5px;color:var(--ctl-ink)}
.ctl-prm i{display:block;width:52px;height:1px;background:currentColor;transition:width .5s cubic-bezier(.2,.7,.2,1)}
.ctl-pr:hover .ctl-prm i{width:84px}
.ctl-prarrow{justify-self:end;color:var(--ctl-text);transition:transform .5s cubic-bezier(.3,1.4,.5,1),color .25s}
.ctl-pr:hover .ctl-prarrow{transform:rotate(45deg);color:var(--ctl-ink)}
.ctl-wm{display:inline-flex;flex-direction:column;padding-top:6px;color:var(--ctl-text)}
.ctl-wm b{font:italic 800 17px/1 var(--ctl-serif);letter-spacing:-.02em}
.ctl-wm small{margin-top:3px;font:700 6.5px/1 var(--ctl-sans);letter-spacing:.32em}
.ctl-mono{display:grid;place-items:center;width:30px;height:30px;margin-top:4px;border-radius:7px;background:var(--ctl-text);color:var(--ctl-paper);font:italic 700 18px/1 var(--ctl-serif)}
.ctl-more{display:flex;justify-content:center;margin-top:30px}
.ctl-preview{position:fixed;left:0;top:0;z-index:60;width:236px;pointer-events:none;background:var(--ctl-paper);border:1px solid var(--ctl-ink);box-shadow:0 26px 50px -24px rgba(0,0,0,.45);opacity:0;scale:.9;transition:opacity .25s ease,scale .35s cubic-bezier(.2,.7,.2,1)}
.ctl-preview[data-on="true"]{opacity:1;scale:1}
.ctl-preview figcaption{display:flex;justify-content:space-between;gap:8px;padding:8px 10px;border-top:1px solid var(--ctl-ink);font:600 9px/1.2 var(--ctl-sans);letter-spacing:.16em;text-transform:uppercase;color:var(--ctl-ink)}
@media (max-width:720px){.ctl-pr{grid-template-columns:minmax(0,1fr) 28px;gap:12px 16px}.ctl-prlogo{grid-column:1/-1}}

.ctl-toile{--ctl-th:clamp(300px,40vw,620px);position:relative;height:var(--ctl-th);overflow:hidden;margin-top:clamp(20px,4vw,48px)}
.ctl-tcover{position:absolute;left:50%;bottom:0;width:max(100%,calc(var(--ctl-th) * 2.5));aspect-ratio:1400/560;transform:translateX(-50%)}
.ctl-hotwrap{position:absolute;z-index:3;will-change:transform}
.ctl-hot{position:relative;display:grid;place-items:center;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:var(--ctl-paper);color:var(--ctl-ink);box-shadow:inset 0 0 0 1px var(--ctl-ink),0 4px 12px -6px rgba(0,0,0,.4);font:italic 600 12px/1 var(--ctl-serif);transition:background-color .25s,color .25s,transform .3s}
.ctl-hot::before{content:"";position:absolute;inset:-6px;border-radius:50%;border:1px solid var(--ctl-ink);animation:ctl-ping 2.6s ease-out infinite}
.ctl-hot:hover,.ctl-hot[aria-expanded="true"]{background:var(--ctl-deep);color:var(--ctl-ondeep);transform:scale(1.08)}
@keyframes ctl-ping{0%{opacity:.8;transform:scale(.7)}80%,100%{opacity:0;transform:scale(1.6)}}
.ctl-pop{position:absolute;bottom:26px;left:0;width:248px;padding:14px 16px 16px;box-sizing:border-box;background:var(--ctl-paper);border:1px solid var(--ctl-ink);box-shadow:0 24px 40px -22px rgba(0,0,0,.45);text-align:left;animation:ctl-panel .35s cubic-bezier(.2,.7,.2,1) both}
.ctl-pop[data-side="mid"]{translate:-50% 0}
.ctl-pop[data-side="end"]{translate:-100% 0}
.ctl-pop b{display:block;margin-bottom:6px;font:400 21px/1.1 var(--ctl-serif);color:var(--ctl-ink)}
.ctl-pop p{font-size:13.5px;line-height:1.5;color:var(--ctl-text)}
.ctl-legend{display:none}
@media (max-width:700px){.ctl-hotwrap{display:none}.ctl-legend{display:grid;gap:14px;padding:26px 0 8px}.ctl-legend li{display:grid;grid-template-columns:30px 1fr;gap:12px;font-size:13.5px;line-height:1.45;color:var(--ctl-onnight)}.ctl-legend b{display:block;font:400 18px/1.2 var(--ctl-serif)}.ctl-legend span:first-child{font:italic 16px var(--ctl-serif);opacity:.7}}
.ctl-flap{transform-box:fill-box;transform-origin:center;animation:ctl-flap .9s ease-in-out infinite alternate}
@keyframes ctl-flap{to{transform:scaleY(.45)}}
.ctl-bob{animation:ctl-bob 4s ease-in-out infinite alternate}
@keyframes ctl-bob{to{translate:0 -9px}}
.ctl-orbit{transform-box:fill-box;transform-origin:center;animation:ctl-orbit 9s ease-in-out infinite alternate}
@keyframes ctl-orbit{from{rotate:-4deg}to{rotate:5deg}}

.ctl-cta{position:relative;margin-top:-1px;padding:clamp(40px,6vw,84px) 0 clamp(72px,9vw,128px);background:var(--ctl-deep);color:var(--ctl-ondeep);overflow:hidden}
.ctl-ctagrid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:36px 60px;align-items:end}
.ctl-cta .ctl-kicker{color:var(--ctl-ondeep)}
.ctl-ctat{margin-top:22px;font-family:var(--ctl-serif);font-weight:400;font-size:clamp(42px,7.4vw,108px);line-height:.96;letter-spacing:-.025em;text-wrap:balance}
.ctl-cta .ctl-ctat em{color:inherit}
.ctl-cta p{font-size:16px;line-height:1.6;color:color-mix(in oklab,var(--ctl-ondeep) 78%,transparent);max-width:30em}
.ctl-ctabtns{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.ctl-ctastars{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.7}
@media (max-width:860px){.ctl-ctagrid{grid-template-columns:1fr}}

.ctl-foot{position:relative;padding-top:clamp(60px,8vw,100px)}
.ctl-fgrid{display:grid;grid-template-columns:minmax(0,1.35fr) repeat(3,minmax(0,.75fr)) minmax(0,1.45fr);gap:clamp(28px,4vw,52px)}
.ctl-fbrand .ctl-brand{font-size:26px}
.ctl-fbrand p{margin:20px 0 22px;font-size:14.5px;line-height:1.6;color:var(--ctl-soft);max-width:22em}
.ctl-contact li{display:flex;align-items:center;gap:12px;padding:6px 0;font-size:14px;color:var(--ctl-text)}
.ctl-contact svg{color:var(--ctl-ink);flex:none}
.ctl-contact a:hover{color:var(--ctl-ink)}
.ctl-fh{margin:8px 0 22px;font:600 12.5px/1 var(--ctl-sans);letter-spacing:.08em;text-transform:uppercase;color:var(--ctl-ink)}
.ctl-flist li{padding:6px 0}
.ctl-flist a{position:relative;font-size:14.5px;color:var(--ctl-soft);transition:color .2s}
.ctl-flist a::after{content:"";position:absolute;left:0;right:0;bottom:-2px;height:1px;background:var(--ctl-ink);transform:scaleX(0);transform-origin:right;transition:transform .35s}
.ctl-flist a:hover{color:var(--ctl-ink)}
.ctl-flist a:hover::after{transform:scaleX(1);transform-origin:left}
.ctl-newsp{margin-bottom:20px;font-size:14.5px;line-height:1.6;color:var(--ctl-soft)}
.ctl-news{display:flex;height:50px;box-shadow:inset 0 0 0 1px var(--ctl-line);background:var(--ctl-paper);transition:box-shadow .25s}
.ctl-news:focus-within{box-shadow:inset 0 0 0 1px var(--ctl-ink)}
.ctl-news[data-err="true"]{box-shadow:inset 0 0 0 1px #b4322a;animation:ctl-shake .4s}
.ctl-news input{flex:1;min-width:0;padding:0 16px;font-size:14px;color:var(--ctl-text);outline:none}
.ctl-news input::placeholder{color:var(--ctl-soft);opacity:.8}
.ctl-news button{display:grid;place-items:center;width:52px;flex:none;background:var(--ctl-deep);color:var(--ctl-ondeep);transition:width .3s}
.ctl-news button:hover{width:60px}
@keyframes ctl-shake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.ctl-newsmsg{min-height:20px;margin-top:10px;font-size:12.5px;color:#b4322a}
.ctl-sealed{display:flex;align-items:center;gap:14px;padding:6px 0;font:italic 18px/1.3 var(--ctl-serif);color:var(--ctl-ink)}
.ctl-sealed svg{flex:none;animation:ctl-stamp .7s cubic-bezier(.3,1.6,.5,1) both}
@keyframes ctl-stamp{from{opacity:0;transform:scale(1.8) rotate(-30deg)}to{opacity:1;transform:none}}
.ctl-land{--ctl-lh:clamp(210px,27vw,420px);position:relative;height:var(--ctl-lh);overflow:hidden;margin-top:clamp(24px,4vw,44px)}
.ctl-lcover{position:absolute;left:50%;bottom:0;width:max(100%,calc(var(--ctl-lh) * 3.6842));aspect-ratio:1400/380;transform:translateX(-50%)}
.ctl-fbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:18px 28px;padding:20px 0 30px;border-top:1px solid var(--ctl-line);font-size:13px;color:var(--ctl-soft)}
.ctl-socials{display:flex;gap:6px}
.ctl-socials a{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;color:var(--ctl-soft);transition:color .2s,background-color .2s}
.ctl-socials a:hover{color:var(--ctl-ondeep);background:var(--ctl-deep)}
.ctl-legal{display:flex;flex-wrap:wrap;gap:6px 22px}
.ctl-legal a:hover,.ctl-top:hover{color:var(--ctl-ink)}
.ctl-swatches{display:flex;align-items:center;gap:10px;font:600 10px/1 var(--ctl-sans);letter-spacing:.2em;text-transform:uppercase}
.ctl-swatch{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 4px var(--ctl-paper),0 0 0 1px var(--ctl-line);transition:box-shadow .25s,transform .25s}
.ctl-swatch:hover{transform:scale(1.12)}
.ctl-swatch[aria-checked="true"]{box-shadow:inset 0 0 0 3px var(--ctl-paper),0 0 0 1.5px var(--ctl-ink)}
.ctl-top{display:inline-flex;align-items:center;gap:8px;transition:color .2s}
.ctl-top svg{transform:rotate(-90deg)}
@media (max-width:1060px){.ctl-fgrid{grid-template-columns:repeat(3,minmax(0,1fr))}.ctl-fbrand,.ctl-fnews{grid-column:1/-1}}
@media (max-width:560px){.ctl-fgrid{grid-template-columns:repeat(2,minmax(0,1fr))}.ctl-fbar{justify-content:flex-start}}
@media (prefers-reduced-motion:reduce){.ctl-track,.ctl-tw0,.ctl-tw1,.ctl-tw2,.ctl-shoot,.ctl-veil,.ctl-settle,.ctl-rise,.ctl-cue i,.ctl-hot::before,.ctl-flap,.ctl-bob,.ctl-orbit,.ctl-pr,.ctl-panelin,.ctl-pop,.ctl-menu,.ctl-sealed svg{animation:none!important}.ctl-rv,.ctl-mark,.ctl-fold,.ctl-shade,.ctl-btn,.ctl-btn::before,.ctl-rowt,.ctl-plus{transition:none!important}.ctl-pre{opacity:1;transform:none}}
`,
  I = u.createContext({ uid: "", reduced: !1 });
function H() {
  const { uid: e } = u.useContext(I);
  return (a, s) => "url(#" + e + "-" + a + s + ")";
}
const At = (e) => (e === "i" ? "p" : "i"),
  w = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" };
function Pe({ uid: e }) {
  return t.jsx("svg", {
    width: "0",
    height: "0",
    "aria-hidden": "true",
    focusable: "false",
    style: { position: "absolute", width: 0, height: 0, overflow: "hidden" },
    children: t.jsx("defs", {
      children: ["i", "p"].map((a) => {
        const s = "ctl-s" + a;
        return t.jsxs(
          u.Fragment,
          {
            children: [
              t.jsx("pattern", {
                id: e + "-h1" + a,
                width: "4",
                height: "4",
                patternUnits: "userSpaceOnUse",
                patternTransform: "rotate(-38)",
                children: t.jsx("line", {
                  x1: "2",
                  y1: "0",
                  x2: "2",
                  y2: "4",
                  className: s,
                  strokeWidth: "0.6",
                }),
              }),
              t.jsx("pattern", {
                id: e + "-h2" + a,
                width: "2.5",
                height: "4",
                patternUnits: "userSpaceOnUse",
                patternTransform: "rotate(-38)",
                children: t.jsx("line", {
                  x1: "1.25",
                  y1: "0",
                  x2: "1.25",
                  y2: "4",
                  className: s,
                  strokeWidth: "0.75",
                }),
              }),
              t.jsx("pattern", {
                id: e + "-x" + a,
                width: "3",
                height: "3",
                patternUnits: "userSpaceOnUse",
                patternTransform: "rotate(45)",
                children: t.jsx("path", {
                  d: "M1.5 0V3M0 1.5H3",
                  className: s,
                  strokeWidth: "0.6",
                }),
              }),
              t.jsx("pattern", {
                id: e + "-hz" + a,
                width: "8",
                height: "3.2",
                patternUnits: "userSpaceOnUse",
                children: t.jsx("line", {
                  x1: "0",
                  y1: "1.6",
                  x2: "8",
                  y2: "1.6",
                  className: s,
                  strokeWidth: "0.55",
                }),
              }),
              t.jsx("pattern", {
                id: e + "-v" + a,
                width: "3.2",
                height: "8",
                patternUnits: "userSpaceOnUse",
                children: t.jsx("line", {
                  x1: "1.6",
                  y1: "0",
                  x2: "1.6",
                  y2: "8",
                  className: s,
                  strokeWidth: "0.6",
                }),
              }),
              t.jsxs("pattern", {
                id: e + "-d" + a,
                width: "3.4",
                height: "3.4",
                patternUnits: "userSpaceOnUse",
                children: [
                  t.jsx("circle", {
                    cx: "0.85",
                    cy: "0.85",
                    r: "0.5",
                    className: "ctl-f" + a,
                  }),
                  t.jsx("circle", {
                    cx: "2.55",
                    cy: "2.55",
                    r: "0.5",
                    className: "ctl-f" + a,
                  }),
                ],
              }),
            ],
          },
          a,
        );
      }),
    }),
  });
}
function et({ leaves: e, t: a }) {
  const r = H()("h2", a);
  return t.jsx(t.Fragment, {
    children: e.map((l, c) =>
      t.jsxs(
        u.Fragment,
        {
          children: [
            t.jsx("path", { className: "ctl-b" + a, d: l.o }),
            t.jsx("path", { fill: r, d: l.s }),
          ],
        },
        c,
      ),
    ),
  });
}
function C({ x: e, y: a, R: s, t: r, petals: l = 7, rot: c = 0 }) {
  const n = H(),
    i = u.useMemo(() => Ct(e, a, s, l, c), [e, a, s, l, c]),
    d = u.useMemo(
      () => Ct(e, a, s * 0.62, l, c + Math.PI / l),
      [e, a, s, l, c],
    );
  return t.jsxs("g", {
    children: [
      t.jsx(et, { leaves: i, t: r }),
      t.jsx(et, { leaves: d, t: r }),
      t.jsx("circle", { cx: e, cy: a, r: s * 0.26, className: "ctl-b" + r }),
      t.jsx("circle", { cx: e, cy: a, r: s * 0.26, fill: n("d", r) }),
    ],
  });
}
function J({ x: e, y: a, r: s, t: r }) {
  const l = H();
  return t.jsxs("g", {
    children: [
      t.jsx("circle", { cx: e, cy: a, r: s, className: "ctl-b" + r }),
      t.jsx("path", {
        d:
          "M" +
          o(e + s * 0.2) +
          " " +
          o(a - s) +
          "A" +
          s +
          " " +
          s +
          " 0 0 1 " +
          o(e + s * 0.2) +
          " " +
          o(a + s) +
          "A" +
          s * 0.8 +
          " " +
          s +
          " 0 0 0 " +
          o(e + s * 0.2) +
          " " +
          o(a - s) +
          "Z",
        fill: l("h2", r),
        stroke: "none",
      }),
      t.jsx("path", {
        d:
          "M" +
          o(e - s * 0.3) +
          " " +
          o(a - s * 0.9) +
          "L" +
          o(e) +
          " " +
          o(a - s * 1.35) +
          "L" +
          o(e + s * 0.3) +
          " " +
          o(a - s * 0.9),
      }),
      t.jsx("circle", {
        cx: e - s * 0.35,
        cy: a - s * 0.3,
        r: s * 0.16,
        strokeWidth: "0.6",
      }),
    ],
  });
}
function q({ spec: e, t: a }) {
  const s = u.useMemo(() => he(e[0], e[1], e[2], e[3], e[4], e[5], e[6]), [e]);
  return t.jsx(et, { leaves: s, t: a });
}
function Pt(e, a, s) {
  return [e[0] + s, a - e[1], e[2], e[3], e[4], e[5], e[6]];
}
const A = {
    armBack:
      "M73 50 C81 56 85 74 84 96 C83 110 81 120 83 130 C80 134 75 133 74 127 C73 112 74 94 71 72 Z",
    body: "M45 47 C52 43 66 43 75 48 C79 62 78 80 76 94 C81 112 86 132 87 152 C89 192 93 232 99 266 C86 273 60 275 35 270 C34 248 36 226 39 204 C36 196 37 186 41 178 C40 150 40 116 44 94 C41 78 40 62 45 47 Z",
    mantle:
      "M41 104 C56 114 75 122 87 142 C89 150 87 158 82 162 C68 146 54 136 40 130 Z",
    mantleShade:
      "M40 124 C54 130 68 140 84 156 L82 162 C68 146 54 136 40 130 Z",
    tail: "M82 130 C88 150 92 190 94 236 C90 238 86 236 85 232 C84 196 82 160 80 138 Z",
    neck: "M54 34 C54 38 54 42 53 46 L65 46 C64 42 64 38 64 34 Z",
    hair: "M49 22 C48 11 57 7 64 9 C71 11 73 19 70 26 C67 20 61 17 53 20 C51 22 50 24 49 26 Z",
    upper: "M46 50 C40 60 35 76 35 90 C38 95 44 94 45 90 C46 78 49 64 52 54 Z",
    fore: "M36 90 C38 74 44 56 50 40 C52 36 57 37 56 42 C52 58 47 76 44 92 C42 96 37 95 36 90 Z",
    feet: "M44 272 C43 266 52 264 57 268 L57 273 L44 273 Z M78 272 C80 266 89 266 91 270 L91 273 L78 273 Z",
    shadeR: "M70 44 C80 80 82 150 88 272 L124 272 L124 40 Z",
    shadeHem: "M30 254 C60 262 86 260 104 250 L104 282 L30 282 Z",
    face: "M62 13 C70 17 71 30 64 37 L61 37 C66 30 66 19 60 13 Z",
    raise: "M70 50 C76 40 84 24 92 6 C94 1 100 2 99 8 C93 24 85 42 78 56 Z",
    hang: "M46 50 C40 62 38 80 38 100 C38 106 44 106 45 100 C46 84 48 66 52 54 Z",
    sword: "M39.5 104 L43 104.6 L33 214 L30 213 Z",
    blind: "M49 21 C55 23.5 63 23.5 69.5 20.5 L69.5 25 C63 28 55 28 49 25.5 Z",
  },
  Fe = (() => {
    const e = [
      "M49 58 C56 64 66 64 73 57",
      "M48 68 C57 76 68 76 75 67",
      "M47 80 C57 88 69 87 76 80",
      "M58 48 C59 62 61 76 62 94",
      "M42 182 C47 196 50 210 48 228",
      "M44 112 C58 120 72 128 84 146",
      "M43 121 C56 129 68 139 80 154",
      "M84 140 C87 170 89 200 90 232",
    ];
    for (let a = 0; a < 9; a++) {
      const s = 44 + a * 5.2,
        r = 38 + a * 7.4;
      e.push(
        "M" +
          s +
          " 164 C" +
          o(s + (a % 2 ? 3 : -2)) +
          " 200 " +
          o(r - (a % 2 ? 4 : -2)) +
          " 232 " +
          o(r) +
          " 268",
      );
    }
    return e;
  })();
function mt({ t: e, variant: a = "muse" }) {
  const s = H(),
    { uid: r } = u.useContext(I),
    l = "ctl-b" + e,
    c = r + "-st" + a + e;
  return t.jsxs("g", {
    className: "ctl-s" + e,
    ...w,
    strokeWidth: "0.9",
    children: [
      t.jsx("clipPath", { id: c, children: t.jsx("path", { d: A.body }) }),
      a === "muse" && t.jsx("path", { className: l, d: A.armBack }),
      a === "muse" &&
        t.jsx("path", { d: "M78 60 C81 76 81 92 79 108", strokeWidth: "0.6" }),
      t.jsx("path", { className: l, d: A.body }),
      t.jsxs("g", {
        clipPath: "url(#" + c + ")",
        stroke: "none",
        children: [
          t.jsx("path", { d: A.shadeR, fill: s("h2", e) }),
          t.jsx("path", { d: A.shadeHem, fill: s("h1", e) }),
        ],
      }),
      t.jsx("path", { className: l, d: A.mantle }),
      t.jsx("path", { d: A.mantleShade, fill: s("h2", e), stroke: "none" }),
      t.jsx("path", { className: l, d: A.tail }),
      t.jsx("path", {
        d: "M86 150 C89 180 91 205 92 232 L94 236 C92 200 90 170 84 140 Z",
        fill: s("h2", e),
        stroke: "none",
      }),
      t.jsx("g", {
        strokeWidth: "0.65",
        children: Fe.map((n, i) => t.jsx("path", { d: n }, i)),
      }),
      t.jsx("path", { className: l, d: A.feet }),
      t.jsx("path", { className: l, d: A.neck }),
      t.jsx("ellipse", {
        className: l,
        cx: "59",
        cy: "24",
        rx: "10",
        ry: "12.5",
      }),
      t.jsx("path", { d: A.face, fill: s("h2", e), stroke: "none" }),
      t.jsx("path", { className: l, d: A.hair }),
      t.jsx("path", {
        d: "M52 15 C57 12 64 12 69 16 M51 19 C57 15 64 15 70 20",
        strokeWidth: "0.55",
      }),
      t.jsx("circle", { className: l, cx: "70", cy: "15", r: "5.5" }),
      t.jsx("path", { d: "M67 12 C70 14 72 16 72 19", strokeWidth: "0.55" }),
      a === "muse"
        ? t.jsxs(t.Fragment, {
            children: [
              t.jsx("path", { className: l, d: A.upper }),
              t.jsx("path", {
                d: "M44 56 C42 66 40 76 40 88",
                fill: "none",
                strokeWidth: "0.55",
              }),
              t.jsx("path", { className: l, d: A.fore }),
              t.jsx("path", {
                d: "M48 48 C46 60 43 74 41 88",
                strokeWidth: "0.55",
              }),
              t.jsx("circle", { className: l, cx: "53", cy: "38", r: "4.2" }),
            ],
          })
        : t.jsxs(t.Fragment, {
            children: [
              t.jsx("path", {
                className: "ctl-f" + e,
                d: A.blind,
                stroke: "none",
              }),
              t.jsx("path", { className: l, d: A.hang }),
              t.jsx("path", { className: l, d: A.sword }),
              t.jsx("path", {
                d: "M33 101 L50 107.5 M41.5 103 L43 93",
                strokeWidth: "1.6",
              }),
              t.jsx("circle", {
                className: l,
                cx: "43.2",
                cy: "91.5",
                r: "2.4",
              }),
              t.jsx("path", { className: l, d: A.raise }),
              t.jsx("circle", { className: l, cx: "96.5", cy: "3.5", r: "4" }),
              t.jsx("path", {
                d: "M78 -1 L115 7 M78 -1 L70 30 M78 -1 L86 30 M115 7 L107 38 M115 7 L123 38 M96.5 1 L96.5 -8",
                strokeWidth: "0.7",
              }),
              t.jsx("path", { className: l, d: "M66 30 H90 Q78 42 66 30 Z" }),
              t.jsx("path", {
                className: l,
                d: "M103 38 H127 Q115 50 103 38 Z",
              }),
            ],
          }),
    ],
  });
}
function ft({ t: e }) {
  const a = H(),
    s = "ctl-b" + e;
  return t.jsxs("g", {
    className: "ctl-s" + e,
    ...w,
    strokeWidth: "0.9",
    children: [
      t.jsx("path", { className: s, d: "M16 15 H104 V80 H16 Z" }),
      t.jsx("path", { d: "M90 15 H104 V80 H90 Z", fill: a("h2", e) }),
      t.jsx("rect", { x: "24", y: "23", width: "62", height: "49" }),
      t.jsx("circle", { cx: "55", cy: "47.5", r: "13" }),
      t.jsx("circle", {
        cx: "55",
        cy: "47.5",
        r: "9",
        strokeDasharray: "1.6 2.2",
      }),
      t.jsx("path", { className: s, d: "M4 0 H116 V9 H4 Z" }),
      t.jsx("path", { d: "M10 9 H110 V15 H10 Z", fill: a("hz", e) }),
      t.jsx("path", { className: s, d: "M10 80 H110 V87 H10 Z" }),
      t.jsx("path", { className: s, d: "M4 87 H116 V96 H4 Z" }),
      t.jsx("path", { d: "M4 92 H116", strokeWidth: "0.5" }),
    ],
  });
}
function bt({ x: e, base: a, w: s, t: r }) {
  const l = H(),
    c = "ctl-b" + r,
    n = s * 0.36,
    i = a - 12 - n,
    d = 6,
    x = s * 0.052,
    m = s * 0.042,
    h = s * 0.036,
    p = i - 2.5 - m - h,
    f = p - 3,
    g = [];
  for (let j = 0; j < d; j++) g.push(e - s / 2 + 14 + (j * (s - 28)) / (d - 1));
  const v = [];
  for (let j = e - s / 2 + 10; j < e + s / 2 - 8; j += s / 14) v.push(j);
  return t.jsxs("g", {
    className: "ctl-s" + r,
    ...w,
    strokeWidth: "0.8",
    children: [
      t.jsx("rect", {
        x: e - s / 2 + 14,
        y: i,
        width: s - 28,
        height: n,
        fill: l("x", r),
      }),
      g.map((j, y) =>
        t.jsxs(
          "g",
          {
            children: [
              t.jsx("rect", {
                className: c,
                x: j - x / 2,
                y: i,
                width: x,
                height: n,
              }),
              t.jsx("rect", {
                x: j,
                y: i,
                width: x / 2,
                height: n,
                fill: l("h2", r),
                stroke: "none",
              }),
              t.jsx("line", {
                x1: j - x / 4,
                y1: i + 2,
                x2: j - x / 4,
                y2: i + n - 2,
                strokeWidth: "0.45",
              }),
              t.jsx("rect", {
                className: c,
                x: j - x * 0.8,
                y: i - 2.5,
                width: x * 1.6,
                height: "2.5",
              }),
            ],
          },
          y,
        ),
      ),
      t.jsx("rect", {
        className: c,
        x: e - s / 2 + 6,
        y: i - 2.5 - m,
        width: s - 12,
        height: m,
      }),
      t.jsx("rect", {
        className: c,
        x: e - s / 2 + 5,
        y: p,
        width: s - 10,
        height: h,
      }),
      v.map((j, y) =>
        t.jsx(
          "path",
          {
            d:
              "M" +
              o(j) +
              " " +
              o(p + 1) +
              "V" +
              o(p + h - 1) +
              "M" +
              o(j + 2) +
              " " +
              o(p + 1) +
              "V" +
              o(p + h - 1),
            strokeWidth: "0.5",
          },
          y,
        ),
      ),
      t.jsx("rect", {
        className: c,
        x: e - s / 2 + 2,
        y: f,
        width: s - 4,
        height: "3",
      }),
      t.jsx("path", {
        className: c,
        d:
          "M" +
          o(e - s / 2 + 2) +
          " " +
          o(f) +
          "L" +
          o(e) +
          " " +
          o(f - s * 0.15) +
          "L" +
          o(e + s / 2 - 2) +
          " " +
          o(f) +
          "Z",
      }),
      t.jsx("path", {
        d:
          "M" +
          o(e - s / 2 + 14) +
          " " +
          o(f - 2) +
          "L" +
          o(e) +
          " " +
          o(f - s * 0.15 + 5) +
          "L" +
          o(e + s / 2 - 14) +
          " " +
          o(f - 2) +
          "Z",
        fill: l("h1", r),
        strokeWidth: "0.5",
      }),
      t.jsx("rect", {
        className: c,
        x: e - s / 2 + 8,
        y: a - 12,
        width: s - 16,
        height: "4",
      }),
      t.jsx("rect", {
        className: c,
        x: e - s / 2 + 4,
        y: a - 8,
        width: s - 8,
        height: "4",
      }),
      t.jsx("rect", {
        className: c,
        x: e - s / 2,
        y: a - 4,
        width: s,
        height: "4",
      }),
    ],
  });
}
function Zt({ x1: e, x2: a, base: s, h: r, t: l }) {
  const c = H(),
    n = "ctl-b" + l,
    i = [];
  for (let d = e + 4; d <= a - 4; d += 11) i.push(d);
  return t.jsxs("g", {
    className: "ctl-s" + l,
    ...w,
    strokeWidth: "0.7",
    children: [
      t.jsx("rect", { className: n, x: e, y: s - r, width: a - e, height: r }),
      t.jsx("rect", {
        x: e + 2,
        y: s - r + 6,
        width: a - e - 4,
        height: r - 8,
        fill: c("x", l),
        stroke: "none",
      }),
      i.map((d, x) =>
        t.jsx(
          "rect",
          {
            className: n,
            x: d - 1.6,
            y: s - r + 6,
            width: "3.2",
            height: r - 8,
          },
          x,
        ),
      ),
      t.jsx("rect", {
        className: n,
        x: e - 3,
        y: s - r - 4,
        width: a - e + 6,
        height: "6",
      }),
      t.jsx("rect", {
        className: n,
        x: e - 2,
        y: s - 3,
        width: a - e + 4,
        height: "3",
      }),
    ],
  });
}
function G({ x: e, base: a, h: s, t: r }) {
  const l = H();
  return t.jsx("path", {
    className: "ctl-s" + r,
    d:
      "M" +
      e +
      " " +
      a +
      "C" +
      (e - 7) +
      " " +
      (a - s * 0.2) +
      " " +
      (e - 6) +
      " " +
      (a - s * 0.6) +
      " " +
      e +
      " " +
      (a - s) +
      "C" +
      (e + 6) +
      " " +
      (a - s * 0.6) +
      " " +
      (e + 7) +
      " " +
      (a - s * 0.2) +
      " " +
      e +
      " " +
      a +
      "Z",
    fill: l("h2", r),
    strokeWidth: "0.7",
  });
}
function rt({ list: e, t: a }) {
  return t.jsx("g", {
    className: "ctl-s" + a,
    ...w,
    strokeWidth: "1",
    children: e.map(([s, r, l], c) =>
      t.jsx(
        "path",
        {
          className: "ctl-flap",
          style: { animationDelay: -c * 0.37 + "s" },
          d:
            "M" +
            s +
            " " +
            r +
            "q" +
            6 * l +
            " " +
            -5 * l +
            " " +
            11 * l +
            " 0q" +
            5 * l +
            " " +
            -5 * l +
            " " +
            11 * l +
            " 0",
        },
        c,
      ),
    ),
  });
}
const Ft = 600,
  Ot = 342,
  P = (e, a) => [
    Ft + e * Math.cos((a * Math.PI) / 180),
    Ot + e * Math.sin((a * Math.PI) / 180),
  ],
  O = (e) => o(e[0]) + " " + o(e[1]),
  ht = [
    [16, -60, 380, 120, 300, 230, 22],
    [11, 205, 330, 150, 140, 300, 21],
    [12, 82, 205, 100, 104, 170, 19],
    [13, 318, 232, 74, 120, 140, 18],
    [14, 72, 470, 116, 130, 190, 22],
    [15, 326, 480, 64, 124, 120, 19],
  ],
  zt = [
    [33, -70, 640, 110, 90, 110, 24],
    [31, 40, 652, 128, 84, 150, 24],
    [32, 292, 676, 86, 48, 70, 19],
  ];
function Oe() {
  const e = H(),
    a = u.useMemo(() => vt(7, 280, -300, 0, 1800, 520), []);
  return t.jsxs("svg", {
    className: "ctl-svg ctl-layer",
    viewBox: "0 0 1200 720",
    preserveAspectRatio: "none",
    "aria-hidden": "true",
    children: [
      t.jsx("rect", {
        x: "-400",
        y: "0",
        width: "2000",
        height: "720",
        fill: e("hz", "p"),
        opacity: "0.13",
      }),
      [0, 1, 2].map((s) =>
        t.jsx(
          "g",
          {
            className: "ctl-fp ctl-tw" + s,
            children: a.map((r, l) =>
              l % 3 !== s
                ? null
                : r.sparkle
                  ? t.jsx("path", { d: _(r.x, r.y, r.r * 3.4) }, l)
                  : t.jsx("circle", { cx: r.x, cy: r.y, r: o(r.r) }, l),
            ),
          },
          s,
        ),
      ),
    ],
  });
}
function Vt({ x: e, y: a, r: s, side: r, phase: l, onCycle: c }) {
  const n = H(),
    { uid: i } = u.useContext(I),
    d = i + "-moon" + (r > 0 ? "l" : "r"),
    x = Rt[l] * s * r;
  return t.jsxs("g", {
    className: "ctl-moon",
    role: "button",
    tabIndex: 0,
    "aria-label": "Moon, " + de[l] + ". Press to change its phase",
    onClick: c,
    onKeyDown: (m) => {
      (m.key === "Enter" || m.key === " ") && (m.preventDefault(), c());
    },
    children: [
      t.jsx("circle", { cx: e, cy: a, r: s * 2.2, fill: "transparent" }),
      t.jsxs("g", {
        className: "ctl-sp",
        fill: "none",
        children: [
          t.jsx("circle", {
            cx: e,
            cy: a,
            r: s * 1.38,
            strokeWidth: "0.6",
            opacity: "0.4",
          }),
          t.jsx("circle", {
            cx: e,
            cy: a,
            r: s * 1.7,
            strokeWidth: "0.8",
            strokeDasharray: "0.5 4.5",
            opacity: "0.55",
          }),
          t.jsx("circle", {
            cx: e,
            cy: a,
            r: s * 2.05,
            strokeWidth: "0.5",
            opacity: "0.18",
          }),
          t.jsx("circle", {
            className: "ctl-moonring",
            cx: e,
            cy: a,
            r: s * 1.38,
            strokeWidth: "1.4",
          }),
        ],
      }),
      t.jsx("clipPath", {
        id: d,
        children: t.jsx("circle", { cx: e, cy: a, r: s }),
      }),
      t.jsx("circle", { cx: e, cy: a, r: s, className: "ctl-fp" }),
      t.jsxs("g", {
        clipPath: "url(#" + d + ")",
        children: [
          t.jsxs("g", {
            className: "ctl-si",
            fill: "none",
            strokeWidth: "0.7",
            opacity: "0.55",
            children: [
              t.jsx("circle", {
                cx: e - s * 0.38,
                cy: a - s * 0.2,
                r: s * 0.17,
              }),
              t.jsx("circle", {
                cx: e - s * 0.1,
                cy: a + s * 0.42,
                r: s * 0.11,
              }),
              t.jsx("circle", {
                cx: e + s * 0.32,
                cy: a - s * 0.38,
                r: s * 0.09,
              }),
              t.jsx("circle", {
                cx: e + s * 0.3,
                cy: a + s * 0.18,
                r: s * 0.14,
              }),
            ],
          }),
          t.jsx("circle", {
            cx: e,
            cy: a,
            r: s,
            fill: n("d", "i"),
            opacity: "0.35",
          }),
          t.jsxs("g", {
            className: "ctl-shade",
            style: { transform: "translateX(" + o(x) + "px)" },
            children: [
              t.jsx("circle", {
                cx: e,
                cy: a,
                r: s * 1.03,
                className: "ctl-bp",
              }),
              t.jsx("circle", {
                cx: e,
                cy: a,
                r: s * 1.03,
                fill: n("h1", "p"),
                opacity: "0.35",
              }),
            ],
          }),
        ],
      }),
      t.jsx("circle", {
        cx: e,
        cy: a,
        r: s,
        className: "ctl-sp",
        fill: "none",
        strokeWidth: "0.8",
      }),
    ],
  });
}
const qe = u.memo(function () {
    const a = u.useMemo(() => ht.map((r) => Pt(r, 1200, 40)), []),
      s = u.useMemo(() => {
        const r = at(99),
          l = [];
        for (const c of ht)
          for (let n = 0; n < 4; n++) {
            const i = r() * Math.PI * 2,
              d = Math.sqrt(r()) * 0.8,
              x = c[1] + Math.cos(i) * d * c[3],
              m = c[2] + Math.sin(i) * d * c[4],
              h = 8 + r() * 6,
              p = r() > 0.6;
            l.push(
              { x, y: m, R: h, fruit: p },
              {
                x: 1200 - x + (r() - 0.5) * 30,
                y: m + (r() - 0.5) * 30,
                R: h,
                fruit: !p,
              },
            );
          }
        return l;
      }, []);
    return t.jsxs("svg", {
      className: "ctl-svg ctl-layer",
      viewBox: "0 0 1200 720",
      preserveAspectRatio: "none",
      "aria-hidden": "true",
      children: [
        t.jsx("g", {
          className: "ctl-sp",
          ...w,
          strokeWidth: "2",
          children: t.jsx("path", {
            d: "M-60 700 C-54 600 -70 500 -44 280 M1260 700 C1254 600 1270 500 1244 280 M70 700 C76 600 60 500 86 300 M300 700 C306 600 330 420 318 260 M1130 700 C1124 600 1140 500 1114 300 M900 700 C894 600 870 420 882 260",
          }),
        }),
        t.jsxs("g", {
          className: "ctl-sp",
          ...w,
          strokeWidth: "0.75",
          children: [
            ht.map((r, l) => t.jsx(q, { spec: r, t: "p" }, "l" + l)),
            a.map((r, l) => t.jsx(q, { spec: r, t: "p" }, "r" + l)),
            s.map((r, l) =>
              r.fruit
                ? t.jsx(J, { x: r.x, y: r.y, r: r.R * 0.75, t: "p" }, l)
                : t.jsx(C, { x: r.x, y: r.y, R: r.R, t: "p", rot: l }, l),
            ),
          ],
        }),
      ],
    });
  }),
  Be = u.memo(function () {
    const a = H(),
      { uid: s } = u.useContext(I),
      r = s + "-view",
      l = "M410 660 V342 A190 190 0 0 1 790 342 V660 Z",
      c = u.useMemo(() => {
        const h = at(5),
          p = [];
        for (let f = 184; f <= 356; f += 3.1) {
          if (f > 263 && f < 277) continue;
          const g = (f * Math.PI) / 180,
            v = 256 + (h() - 0.5) * 9,
            j = Ft + Math.cos(g) * v,
            y = Ot + Math.sin(g) * v;
          for (let k = 0; k < 2; k++) {
            const L = 13 + h() * 9;
            p.push(jt(j, y, g + (h() - 0.5) * 2.6, L, L * 0.36));
          }
        }
        return p;
      }, []),
      n = [];
    for (let h = 1; h < 24; h++) h !== 12 && n.push(180 + h * 7.5);
    const i = [];
    for (let h = 1; h < 7; h++) i.push(354 + (52 * h) / 7);
    const d = [];
    for (let h = 410; h <= 790; h += 38) d.push(h);
    const x = [];
    for (let h = 0; h <= 28; h++) x.push(196 + h * 5.3);
    const m = t.jsxs("g", {
      children: [
        t.jsx("path", { className: "ctl-bi", d: "M354 366 H406 V628 H354 Z" }),
        t.jsx("path", { d: "M394 366 H406 V628 H394 Z", fill: a("h2", "i") }),
        i.map((h, p) =>
          t.jsx(
            "line",
            { x1: o(h), y1: "372", x2: o(h), y2: "622", strokeWidth: "0.55" },
            p,
          ),
        ),
        t.jsx("path", { className: "ctl-bi", d: "M342 342 H418 V356 H342 Z" }),
        t.jsx("path", { d: "M342 349 H418", strokeWidth: "0.5" }),
        t.jsx("path", { className: "ctl-bi", d: "M348 356 H412 V366 H348 Z" }),
        t.jsx("circle", {
          className: "ctl-bi",
          cx: "346",
          cy: "361",
          r: "6.5",
        }),
        t.jsx("circle", { cx: "346", cy: "361", r: "2.6" }),
        t.jsx("circle", {
          className: "ctl-bi",
          cx: "414",
          cy: "361",
          r: "6.5",
        }),
        t.jsx("circle", { cx: "414", cy: "361", r: "2.6" }),
        t.jsx("path", { className: "ctl-bi", d: "M346 628 H414 V642 H346 Z" }),
        t.jsx("path", { className: "ctl-bi", d: "M338 642 H422 V660 H338 Z" }),
        t.jsx("path", { d: "M338 651 H422", strokeWidth: "0.5" }),
      ],
    });
    return t.jsxs("svg", {
      className: "ctl-svg ctl-layer",
      viewBox: "0 0 1200 720",
      preserveAspectRatio: "none",
      "aria-hidden": "true",
      children: [
        t.jsx("clipPath", { id: r, children: t.jsx("path", { d: l }) }),
        t.jsx("path", { className: "ctl-bi", d: l }),
        t.jsxs("g", {
          clipPath: "url(#" + r + ")",
          className: "ctl-si",
          ...w,
          children: [
            t.jsx("rect", {
              x: "400",
              y: "140",
              width: "400",
              height: "520",
              fill: a("hz", "i"),
              opacity: "0.2",
              stroke: "none",
            }),
            t.jsx("g", {
              strokeWidth: "0.5",
              opacity: "0.18",
              children: x.map((h, p) => {
                const f = (h * Math.PI) / 180;
                return t.jsx(
                  "line",
                  {
                    x1: "600",
                    y1: "560",
                    x2: o(600 + Math.cos(f) * 520),
                    y2: o(560 + Math.sin(f) * 520),
                  },
                  p,
                );
              }),
            }),
            t.jsx("path", {
              d: "M410 600 C460 584 520 590 560 586 C620 580 680 588 720 584 C750 582 770 590 790 588 V600 H410 Z",
              fill: a("hz", "i"),
              strokeWidth: "0.6",
              opacity: "0.7",
            }),
            t.jsx(Zt, { x1: 418, x2: 514, base: 600, h: 36, t: "i" }),
            t.jsx(Zt, { x1: 686, x2: 782, base: 600, h: 36, t: "i" }),
            t.jsx(G, { x: 534, base: 600, h: 52, t: "i" }),
            t.jsx(G, { x: 666, base: 600, h: 52, t: "i" }),
            t.jsx(G, { x: 548, base: 600, h: 36, t: "i" }),
            t.jsx(G, { x: 652, base: 600, h: 36, t: "i" }),
            t.jsx(bt, { x: 600, base: 600, w: 150, t: "i" }),
            t.jsx("path", { d: "M410 600 H790", strokeWidth: "0.8" }),
            t.jsxs("g", {
              strokeWidth: "0.55",
              opacity: "0.7",
              children: [
                d.map((h, p) =>
                  t.jsx(
                    "line",
                    {
                      x1: h,
                      y1: "660",
                      x2: o(600 + (h - 600) * 0.16),
                      y2: "600",
                    },
                    p,
                  ),
                ),
                t.jsx("path", {
                  d: "M410 610 H790 M410 624 H790 M410 642 H790",
                }),
              ],
            }),
            t.jsx(rt, {
              list: [
                [470, 210, 0.7],
                [492, 198, 0.55],
                [700, 232, 0.6],
              ],
              t: "i",
            }),
          ],
        }),
        t.jsxs("g", {
          className: "ctl-si",
          ...w,
          strokeWidth: "0.9",
          children: [
            t.jsx("path", {
              className: "ctl-bi",
              d: "M410 342 A190 190 0 0 1 790 342 L850 342 A250 250 0 0 0 350 342 Z",
            }),
            t.jsx("path", {
              d: "M410 342 A190 190 0 0 1 790 342 L801 342 A201 201 0 0 0 399 342 Z",
              fill: a("h2", "i"),
              strokeWidth: "0.6",
            }),
            t.jsx("path", {
              d: "M600 92 A250 250 0 0 1 850 342 L842 342 A242 242 0 0 0 600 100 Z",
              fill: a("h1", "i"),
              strokeWidth: "0.5",
            }),
            t.jsx("path", {
              d: "M364 342 A236 236 0 0 1 836 342 M358 342 A242 242 0 0 1 842 342",
              strokeWidth: "0.6",
            }),
            n.map((h, p) =>
              t.jsx(
                "path",
                {
                  d: "M" + O(P(201, h)) + "L" + O(P(236, h)),
                  strokeWidth: "0.7",
                },
                p,
              ),
            ),
            m,
            t.jsx("g", {
              transform: "translate(1200 0) scale(-1 1)",
              children: m,
            }),
            t.jsx("path", {
              className: "ctl-bi",
              d: "M-400 660 H1600 V672 H-400 Z",
            }),
            t.jsx("rect", {
              x: "-400",
              y: "672",
              width: "2000",
              height: "60",
              className: "ctl-bp",
              stroke: "none",
            }),
            t.jsx("rect", {
              x: "-400",
              y: "672",
              width: "2000",
              height: "60",
              fill: a("hz", "p"),
              opacity: "0.5",
              stroke: "none",
            }),
          ],
        }),
        t.jsxs("g", {
          className: "ctl-sp",
          ...w,
          strokeWidth: "0.75",
          children: [
            t.jsx(et, { leaves: c, t: "p" }),
            [200, 226, 314, 340].map((h, p) => {
              const f = P(257, h);
              return t.jsx(
                C,
                { x: f[0], y: f[1], R: 11 + (p % 2) * 2, t: "p", rot: p },
                p,
              );
            }),
          ],
        }),
        t.jsxs("g", {
          className: "ctl-si",
          ...w,
          strokeWidth: "0.9",
          children: [
            t.jsx("path", {
              className: "ctl-bi",
              d:
                "M" +
                O(P(184, 265.4)) +
                "L" +
                O(P(266, 264.2)) +
                "L" +
                O(P(266, 275.8)) +
                "L" +
                O(P(184, 274.6)) +
                "Z",
            }),
            t.jsx("path", {
              d:
                "M" +
                O(P(194, 266.6)) +
                "L" +
                O(P(256, 265.8)) +
                "L" +
                O(P(256, 274.2)) +
                "L" +
                O(P(194, 273.4)) +
                "Z",
              strokeWidth: "0.5",
            }),
            t.jsx("path", {
              d: "M605 86 L610 86 L612 152 L606 156 Z",
              fill: a("h2", "i"),
              stroke: "none",
            }),
            t.jsx("path", {
              className: "ctl-bi",
              d: "M587 76 H613 L609 70 C625 62 629 46 619 38 H581 C571 46 575 62 591 70 Z",
            }),
            t.jsx("path", {
              d: "M603 70 C615 62 618 50 612 40 L619 38 C629 46 625 62 609 70 Z",
              fill: a("h2", "i"),
              strokeWidth: "0.5",
            }),
            t.jsx("path", {
              className: "ctl-bi",
              d: "M573 32 H627 V38 H573 Z",
            }),
            t.jsx("path", {
              d: "M581 38 C570 36 566 46 574 50 M619 38 C630 36 634 46 626 50",
            }),
            t.jsx("path", {
              d: "M584 54 H616",
              strokeDasharray: "1.5 2",
              strokeWidth: "0.6",
            }),
          ],
        }),
        t.jsxs("g", {
          className: "ctl-sp",
          ...w,
          strokeWidth: "0.75",
          children: [
            t.jsx(q, { spec: [71, 600, 20, 46, 14, 34, 14], t: "p" }),
            t.jsx(C, { x: 600, y: 16, R: 13, t: "p" }),
            t.jsx(C, { x: 576, y: 26, R: 9, t: "p", rot: 1 }),
            t.jsx(C, { x: 624, y: 26, R: 9, t: "p", rot: 2 }),
          ],
        }),
      ],
    });
  }),
  Ie = u.memo(function () {
    const a = t.jsxs("g", {
      children: [
        t.jsx("g", {
          transform: "translate(144.8 571.7) scale(0.92)",
          children: t.jsx(ft, { t: "i" }),
        }),
        t.jsx("g", {
          transform: "translate(134 272.5) scale(1.1)",
          children: t.jsx(mt, { t: "i" }),
        }),
      ],
    });
    return t.jsxs("svg", {
      className: "ctl-svg ctl-layer",
      viewBox: "0 0 1200 720",
      preserveAspectRatio: "none",
      "aria-hidden": "true",
      children: [
        a,
        t.jsx("g", { transform: "translate(1200 0) scale(-1 1)", children: a }),
      ],
    });
  }),
  De = u.memo(function () {
    const a = u.useMemo(() => zt.map((s) => Pt(s, 1200, 50)), []);
    return t.jsx("svg", {
      className: "ctl-svg ctl-layer",
      viewBox: "0 0 1200 720",
      preserveAspectRatio: "none",
      "aria-hidden": "true",
      children: t.jsxs("g", {
        className: "ctl-sp",
        ...w,
        strokeWidth: "0.8",
        children: [
          zt.map((s, r) => t.jsx(q, { spec: s, t: "p" }, "l" + r)),
          a.map((s, r) => t.jsx(q, { spec: s, t: "p" }, "r" + r)),
          t.jsx(C, { x: 64, y: 604, R: 23, t: "p", petals: 8 }),
          t.jsx(C, { x: 150, y: 648, R: 17, t: "p", rot: 0.5 }),
          t.jsx(C, { x: 286, y: 650, R: 14, t: "p", rot: 1 }),
          t.jsx(J, { x: 22, y: 560, r: 10, t: "p" }),
          t.jsx(C, { x: 1136, y: 604, R: 23, t: "p", petals: 8, rot: 0.3 }),
          t.jsx(C, { x: 1050, y: 648, R: 17, t: "p", rot: 0.8 }),
          t.jsx(C, { x: 914, y: 650, R: 14, t: "p", rot: 1.4 }),
          t.jsx(J, { x: 1178, y: 560, r: 10, t: "p" }),
        ],
      }),
    });
  });
function Y(e) {
  return {
    transform:
      "translate3d(calc(var(--mx, 0) * " +
      o(-e * 18) +
      "px), calc(var(--my, 0) * " +
      o(-e * 10) +
      "px), 0)",
  };
}
const Ue = {
    typewriter: {
      x: 44,
      y: 200,
      w: 112,
      h: 360,
      v: !0,
      size: 7.6,
      color: "line",
    },
    steamer: {
      x: 22,
      y: 56,
      w: 156,
      h: 220,
      v: !1,
      size: 8.6,
      color: "line",
      align: "left",
    },
    monogram: {
      x: 108,
      y: 238,
      w: 82,
      h: 150,
      v: !1,
      size: 6.6,
      color: "line",
      align: "left",
    },
    tower: {
      x: 104,
      y: 496,
      w: 86,
      h: 92,
      v: !1,
      size: 6.2,
      color: "bg",
      align: "right",
    },
  },
  st =
    "M12 0 H188 Q200 0 200 12 V588 Q200 600 188 600 H12 Q0 600 0 588 V12 Q0 0 12 0 Z",
  qt = " M94 26 A6 6 0 1 0 106 26 A6 6 0 1 0 94 26 Z";
function _e({ t: e, label: a }) {
  const s = H(),
    r = "ctl-b" + e,
    l = [];
  for (let n = 0; n <= 16; n++) l.push(186 + n * 10.5);
  const c = [
    { y: 134, n: 10, x0: 41 },
    { y: 145, n: 9, x0: 47 },
    { y: 157, n: 9, x0: 41 },
  ];
  return t.jsxs(t.Fragment, {
    children: [
      t.jsx("path", {
        className: r,
        d: "M62 4 H138 V34 H189 A11 11 0 0 1 189 56 H178 L186 148 Q190 150 190 154 V170 Q190 176 184 176 H164 V582 Q164 592 154 592 H46 Q36 592 36 582 V176 H16 Q10 176 10 170 V154 Q10 150 14 148 L22 56 H11 A11 11 0 0 1 11 34 H62 Z",
      }),
      t.jsxs("g", {
        className: "ctl-s" + e,
        ...w,
        strokeWidth: "1",
        children: [
          t.jsx("path", { d: "M66 34 V8 H134 V34", strokeWidth: "0.7" }),
          t.jsx("path", { d: "M74 28 H126 M80 33 H120", strokeWidth: "0.5" }),
          t.jsx("rect", {
            x: "16",
            y: "37.5",
            width: "168",
            height: "15",
            rx: "7.5",
          }),
          t.jsx("path", { d: "M22 45 H178", strokeWidth: "0.5" }),
          t.jsx("circle", { cx: "11", cy: "45", r: "6.5" }),
          t.jsx("circle", { cx: "11", cy: "45", r: "2.4" }),
          t.jsx("circle", { cx: "189", cy: "45", r: "6.5" }),
          t.jsx("circle", { cx: "189", cy: "45", r: "2.4" }),
          t.jsx("path", {
            d: "M24 58 L34 58 L40 108 L28 108 Z M176 58 L166 58 L160 108 L172 108 Z",
            fill: s("h2", e),
            strokeWidth: "0.6",
          }),
          t.jsx("path", { d: "M58 106 A42 42 0 0 1 142 106" }),
          t.jsx("path", {
            d: "M70 106 A30 30 0 0 1 130 106",
            strokeWidth: "0.7",
          }),
          l.map((n, i) => {
            const d = (n * Math.PI) / 180;
            return t.jsx(
              "line",
              {
                x1: o(100 + Math.cos(d) * 12),
                y1: o(106 + Math.sin(d) * 12),
                x2: o(100 + Math.cos(d) * 40),
                y2: o(106 + Math.sin(d) * 40),
                strokeWidth: "0.7",
              },
              i,
            );
          }),
          t.jsx("path", { d: "M86 70 H114 V80 H86 Z", className: r }),
          t.jsx("path", { className: r, d: "M36 110 H164 L170 128 H30 Z" }),
          t.jsx("path", { d: "M40 116 H160", strokeWidth: "0.5" }),
          t.jsx("path", {
            d: "M30 128 H170 L176 148 H24 Z",
            fill: s("h1", e),
            strokeWidth: "0.6",
          }),
          c.map((n) => {
            const i = [];
            for (let d = 0; d < n.n; d++) i.push(n.x0 + d * 13);
            return i.map((d, x) =>
              t.jsxs(
                "g",
                {
                  children: [
                    t.jsx("circle", { className: r, cx: d, cy: n.y, r: "4.4" }),
                    t.jsx("circle", {
                      cx: d,
                      cy: n.y,
                      r: "1.6",
                      strokeWidth: "0.5",
                    }),
                  ],
                },
                n.y + "-" + x,
              ),
            );
          }),
          t.jsx("rect", {
            className: r,
            x: "62",
            y: "165",
            width: "76",
            height: "6",
            rx: "3",
          }),
          t.jsx("path", {
            d: "M100 548 L106 556 L100 564 L94 556 Z M64 556 H88 M112 556 H136",
            strokeWidth: "0.7",
          }),
        ],
      }),
      t.jsx("text", {
        x: "100",
        y: "22",
        textAnchor: "middle",
        className: "ctl-f" + e,
        style: { font: "italic 9px var(--ctl-serif)" },
        children: a,
      }),
    ],
  });
}
function Qe({ t: e }) {
  const a = H(),
    { uid: s } = u.useContext(I),
    r = "ctl-b" + e,
    l = s + "-stm" + e,
    c = [];
  for (let n = 36; n < 166; n += 9) c.push(n);
  return t.jsxs(t.Fragment, {
    children: [
      t.jsx("path", { className: r, d: st + qt, fillRule: "evenodd" }),
      t.jsx("clipPath", { id: l, children: t.jsx("path", { d: st }) }),
      t.jsxs("g", {
        clipPath: "url(#" + l + ")",
        className: "ctl-s" + e,
        ...w,
        strokeWidth: "0.9",
        children: [
          t.jsx("rect", {
            x: "0",
            y: "300",
            width: "200",
            height: "150",
            fill: a("hz", e),
            opacity: "0.35",
            stroke: "none",
          }),
          t.jsx("path", { d: "M0 300 H200", strokeWidth: "0.6" }),
          [
            [6, 352, 22, 98],
            [28, 336, 18, 114],
            [46, 362, 26, 88],
            [148, 340, 20, 110],
            [168, 358, 26, 92],
          ].map((n, i) =>
            t.jsxs(
              "g",
              {
                children: [
                  t.jsx("rect", {
                    className: r,
                    x: n[0],
                    y: n[1],
                    width: n[2],
                    height: n[3],
                  }),
                  t.jsx("rect", {
                    x: n[0] + 3,
                    y: n[1] + 5,
                    width: n[2] - 6,
                    height: n[3] - 10,
                    fill: a("v", e),
                    stroke: "none",
                  }),
                ],
              },
              i,
            ),
          ),
          t.jsx("rect", {
            x: "0",
            y: "448",
            width: "200",
            height: "160",
            fill: a("hz", e),
            stroke: "none",
          }),
          t.jsx("path", { d: "M0 448 H200" }),
          t.jsx("path", {
            className: r,
            d: "M128 356 a6 6 0 1 1 -1 0 M138 345 a8 8 0 1 1 -1 0 M154 336 a9 9 0 1 1 -1 0",
            fill: a("h1", e),
          }),
          t.jsx("path", { className: r, d: "M120 364 H131 V406 H120 Z" }),
          t.jsx("path", {
            d: "M120 372 H131 M120 376 H131",
            strokeWidth: "0.6",
          }),
          t.jsx("path", { className: r, d: "M50 406 H150 V424 H50 Z" }),
          t.jsx("path", { className: r, d: "M86 392 H110 V406 H86 Z" }),
          t.jsx("path", { className: r, d: "M28 424 H172 V448 H28 Z" }),
          c.map((n, i) =>
            t.jsx(
              "rect",
              { x: n, y: "430", width: "5", height: "7", strokeWidth: "0.55" },
              i,
            ),
          ),
          c
            .slice(2, 13)
            .map((n, i) =>
              t.jsx(
                "rect",
                {
                  x: n + 18,
                  y: "410",
                  width: "4",
                  height: "6",
                  strokeWidth: "0.5",
                },
                i,
              ),
            ),
          t.jsx("path", {
            className: r,
            d: "M16 448 L184 448 L170 472 L32 472 Z",
          }),
          t.jsx("path", { d: "M24 458 H178", strokeWidth: "0.55" }),
          t.jsx("path", { d: "M118 448 A23 23 0 0 1 164 448 Z", className: r }),
          t.jsx("path", {
            d: "M141 448 V425 M141 448 L125 432 M141 448 L157 432",
            strokeWidth: "0.55",
          }),
          t.jsx("path", { d: "M30 424 V378 M30 380 L48 386 L30 392" }),
          t.jsx("path", {
            d: "M30 380 L125 366 M170 424 L131 366",
            strokeWidth: "0.45",
          }),
          t.jsx("path", {
            d: "M40 486 q8 -3 16 0 t16 0 M110 492 q8 -3 16 0 t16 0 M60 512 q8 -3 16 0 t16 0 M130 530 q8 -3 16 0 t16 0 M20 548 q8 -3 16 0 t16 0",
            strokeWidth: "0.7",
          }),
          t.jsx("path", {
            d: "M60 476 V482 M80 476 V486 M100 476 V480 M120 476 V485 M140 476 V481",
            strokeWidth: "0.5",
          }),
        ],
      }),
      t.jsx("path", {
        className: "ctl-s" + e,
        d: "M24 290 H176",
        strokeWidth: "0.6",
      }),
    ],
  });
}
function Xe({ t: e, letter: a }) {
  const s = H(),
    r = "ctl-b" + e,
    l =
      "M12 70 H188 Q200 70 200 82 V588 Q200 600 188 600 H12 Q0 600 0 588 V82 Q0 70 12 70 Z",
    c =
      "M0 318 C30 312 56 330 52 364 C48 400 86 420 116 438 C146 456 140 512 168 552 C178 570 200 576 200 590 V600 H0 Z",
    n = [
      { x: 40, top: 236 },
      { x: 60, top: 226 },
      { x: 80, top: 242 },
    ];
  return t.jsxs(t.Fragment, {
    children: [
      t.jsx("path", { className: r, d: l }),
      t.jsx("path", { className: "ctl-f" + e, d: c }),
      t.jsx("path", { d: c, fill: s("hz", At(e)), opacity: "0.55" }),
      t.jsxs("g", {
        className: "ctl-s" + At(e),
        ...w,
        strokeWidth: "0.8",
        children: [
          t.jsx("path", {
            d: "M12 400 q8 -4 16 0 t16 0 M30 450 q8 -4 16 0 t16 0 M70 480 q8 -4 16 0 t16 0 M20 520 q8 -4 16 0 t16 0 M90 540 q8 -4 16 0 t16 0 M40 570 q8 -4 16 0 t16 0",
          }),
          t.jsx("circle", { cx: "50", cy: "508", r: "14", strokeWidth: "0.6" }),
          t.jsx("path", {
            d: "M50 490 V526 M32 508 H68 M38 496 L62 520 M62 496 L38 520",
            strokeWidth: "0.45",
          }),
        ],
      }),
      t.jsxs("g", {
        className: "ctl-s" + e,
        ...w,
        strokeWidth: "0.85",
        children: [
          n.map((i, d) =>
            t.jsxs(
              "g",
              {
                children: [
                  t.jsx("line", { x1: i.x, y1: i.top, x2: i.x, y2: "330" }),
                  [0, 1, 2].map((x) => {
                    const m = i.top + 8 + x * 26,
                      h = m + 20,
                      p = 13 + x * 2;
                    return t.jsxs(
                      "g",
                      {
                        children: [
                          t.jsx("path", {
                            className: r,
                            d:
                              "M" +
                              (i.x - p) +
                              " " +
                              m +
                              "Q" +
                              i.x +
                              " " +
                              (m - 3) +
                              " " +
                              (i.x + p) +
                              " " +
                              m +
                              "L" +
                              (i.x + p - 2) +
                              " " +
                              h +
                              "Q" +
                              i.x +
                              " " +
                              (h + 4) +
                              " " +
                              (i.x - p + 2) +
                              " " +
                              h +
                              "Z",
                          }),
                          t.jsx("path", {
                            d:
                              "M" +
                              i.x +
                              " " +
                              m +
                              "L" +
                              (i.x + p) +
                              " " +
                              m +
                              "L" +
                              (i.x + p - 2) +
                              " " +
                              h +
                              "L" +
                              i.x +
                              " " +
                              h +
                              "Z",
                            fill: s("h1", e),
                            stroke: "none",
                          }),
                        ],
                      },
                      x,
                    );
                  }),
                  t.jsx("path", { d: "M" + i.x + " " + i.top + "l9 3 -9 3" }),
                ],
              },
              d,
            ),
          ),
          t.jsx("path", {
            d: "M12 318 L28 300 M86 310 L106 320",
            strokeWidth: "0.5",
          }),
          t.jsx("path", {
            className: r,
            d: "M14 318 L104 318 L92 336 L26 336 Z",
          }),
          t.jsx("path", {
            d: "M14 318 L104 318 L92 336 L26 336 Z",
            fill: s("h2", e),
          }),
          t.jsx("path", { d: "M30 324 H94", strokeWidth: "0.5" }),
        ],
      }),
      t.jsx("text", {
        x: "100",
        y: "206",
        textAnchor: "middle",
        className: "ctl-f" + e,
        stroke: e === "i" ? "var(--ctl-paper)" : "var(--ctl-deep)",
        strokeWidth: "7",
        paintOrder: "stroke",
        strokeLinejoin: "round",
        style: { font: "italic 400 210px var(--ctl-serif)" },
        children: a,
      }),
    ],
  });
}
function Ye({ t: e }) {
  const a = H(),
    { uid: s } = u.useContext(I),
    r = "ctl-b" + e,
    l = s + "-twr" + e,
    c = [];
  for (let n = 126; n < 506; n += 15) c.push(n);
  return t.jsxs(t.Fragment, {
    children: [
      t.jsx("path", { className: r, d: st + qt, fillRule: "evenodd" }),
      t.jsx("clipPath", { id: l, children: t.jsx("path", { d: st }) }),
      t.jsxs("g", {
        clipPath: "url(#" + l + ")",
        className: "ctl-s" + e,
        ...w,
        strokeWidth: "0.85",
        children: [
          t.jsx("path", { className: r, d: "M26 112 L100 82 V524 H26 Z" }),
          t.jsx("path", {
            d: "M100 82 L178 112 V524 H100 Z",
            fill: a("h1", e),
          }),
          t.jsx("path", {
            className: r,
            d: "M100 82 L178 112 V524 H100 Z",
            fillOpacity: "0",
          }),
          t.jsx("path", { className: r, d: "M60 96 L100 56 L140 96" }),
          t.jsx("path", { d: "M100 56 V30 M100 32 L116 36 L100 40" }),
          c.map((n, i) =>
            t.jsxs(
              "g",
              {
                children: [
                  [34, 50, 66, 82].map((d) =>
                    t.jsx(
                      "rect",
                      {
                        x: d,
                        y: n,
                        width: "9",
                        height: "9",
                        strokeWidth: "0.55",
                        fill: a("x", e),
                      },
                      d,
                    ),
                  ),
                  [108, 124, 140, 156].map((d) =>
                    t.jsx(
                      "rect",
                      {
                        className: r,
                        x: d,
                        y: n + 2,
                        width: "9",
                        height: "9",
                        strokeWidth: "0.55",
                      },
                      d,
                    ),
                  ),
                ],
              },
              i,
            ),
          ),
          t.jsx("path", {
            d: "M22 150 L100 122 L182 150 M22 300 L100 290 L182 300 M22 450 L100 448 L182 452",
            strokeWidth: "1.2",
          }),
          t.jsx("path", { d: "M0 524 H200 M0 540 H200" }),
          t.jsx("path", { d: "M14 524 V470 M10 470 H18 M14 466 v-3" }),
          t.jsxs("g", {
            children: [
              t.jsx("circle", { cx: "36", cy: "538", r: "2.2", className: r }),
              t.jsx("path", {
                d: "M36 541 V553 M33 553 L36 547 L39 553",
                strokeWidth: "0.7",
              }),
              t.jsx("circle", { cx: "50", cy: "542", r: "2.2", className: r }),
              t.jsx("path", {
                d: "M50 545 V557 M47 557 L50 551 L53 557",
                strokeWidth: "0.7",
              }),
            ],
          }),
          t.jsx("path", { d: "M0 560 L200 560", strokeWidth: "0.5" }),
          t.jsx("path", {
            className: "ctl-f" + e,
            d: "M200 330 V600 H38 Z",
            stroke: "none",
          }),
        ],
      }),
    ],
  });
}
function Ge({ kind: e }) {
  const a = H();
  return t.jsxs("svg", {
    className: "ctl-svg",
    viewBox: "0 0 240 150",
    width: "100%",
    "aria-hidden": "true",
    children: [
      t.jsx("rect", {
        width: "240",
        height: "150",
        className: e === 1 ? "ctl-bp" : "ctl-bi",
      }),
      e === 0 &&
        t.jsxs("g", {
          className: "ctl-si",
          ...w,
          children: [
            t.jsx("rect", {
              width: "240",
              height: "150",
              fill: a("hz", "i"),
              opacity: "0.3",
              stroke: "none",
            }),
            t.jsx("path", {
              d: "M0 122 C60 112 120 118 240 110 V150 H0 Z",
              className: "ctl-bi",
              strokeWidth: "0.6",
            }),
            t.jsx(bt, { x: 120, base: 124, w: 130, t: "i" }),
            t.jsx(G, { x: 36, base: 122, h: 46, t: "i" }),
            t.jsx(G, { x: 204, base: 120, h: 52, t: "i" }),
          ],
        }),
      e === 1 &&
        t.jsxs("g", {
          children: [
            vt(3, 40, 0, 0, 240, 150).map((s, r) =>
              t.jsx(
                "circle",
                { cx: s.x, cy: s.y, r: s.r, className: "ctl-fp" },
                r,
              ),
            ),
            t.jsx("circle", {
              cx: "160",
              cy: "62",
              r: "26",
              className: "ctl-fp",
            }),
            t.jsx("circle", {
              cx: "172",
              cy: "56",
              r: "26",
              className: "ctl-bp",
            }),
            t.jsxs("g", {
              className: "ctl-si",
              ...w,
              strokeWidth: "0.9",
              children: [
                t.jsx("path", {
                  className: "ctl-bi",
                  d: "M56 150 V90 A44 44 0 0 1 144 90 V150 H130 V92 A30 30 0 0 0 70 92 V150 Z",
                }),
                t.jsx("path", {
                  d: "M130 92 A30 30 0 0 0 70 92 V150 M56 150 V90",
                  fill: a("h2", "i"),
                }),
              ],
            }),
          ],
        }),
      e === 2 &&
        t.jsxs("g", {
          className: "ctl-si",
          ...w,
          children: [
            t.jsx("rect", {
              width: "240",
              height: "150",
              fill: a("d", "i"),
              opacity: "0.25",
              stroke: "none",
            }),
            t.jsx("g", {
              transform: "translate(120 140) scale(1.25)",
              children: t.jsx(ut, { t: "i", kind: 0 }),
            }),
            t.jsx(C, { x: 36, y: 126, R: 16, t: "i" }),
            t.jsx(C, { x: 204, y: 124, R: 14, t: "i", rot: 1 }),
          ],
        }),
      e === 3 &&
        t.jsxs("g", {
          className: "ctl-si",
          ...w,
          children: [
            t.jsx("rect", {
              y: "96",
              width: "240",
              height: "54",
              fill: a("hz", "i"),
              stroke: "none",
            }),
            t.jsx("g", {
              transform: "translate(120 98) scale(1.6)",
              children: t.jsx(gt, { t: "i" }),
            }),
            t.jsx(rt, {
              list: [
                [40, 30, 0.8],
                [62, 22, 0.6],
                [170, 40, 0.7],
              ],
              t: "i",
            }),
          ],
        }),
    ],
  });
}
function Ke({ t: e }) {
  const a = H(),
    s = "ctl-b" + e,
    r = (l) => {
      const c = l > 0 ? 24 : -96,
        n = [];
      for (let i = c + 9; i < c + 72; i += 9) n.push(i);
      return t.jsxs("g", {
        children: [
          t.jsx("path", {
            d: "M" + (l > 0 ? 18 : -18) + " 0 H" + (l > 0 ? 24 : -24),
          }),
          t.jsx("rect", {
            className: s,
            x: c,
            y: "-15",
            width: "72",
            height: "30",
          }),
          t.jsx("rect", {
            x: c,
            y: "-15",
            width: "72",
            height: "30",
            fill: a("x", e),
            opacity: "0.5",
          }),
          n.map((i) =>
            t.jsx(
              "line",
              { x1: i, y1: "-15", x2: i, y2: "15", strokeWidth: "0.6" },
              i,
            ),
          ),
          t.jsx("line", {
            x1: c,
            y1: "0",
            x2: c + 72,
            y2: "0",
            strokeWidth: "0.6",
          }),
        ],
      });
    };
  return t.jsxs("g", {
    className: "ctl-s" + e,
    ...w,
    strokeWidth: "0.9",
    children: [
      r(-1),
      r(1),
      t.jsx("rect", {
        className: s,
        x: "-18",
        y: "-15",
        width: "36",
        height: "30",
      }),
      t.jsx("rect", {
        x: "0",
        y: "-15",
        width: "18",
        height: "30",
        fill: a("h2", e),
      }),
      t.jsx("path", { d: "M-18 -5 H18 M-18 5 H18", strokeWidth: "0.5" }),
      t.jsx("path", { d: "M0 -15 V-26" }),
      t.jsx("path", { className: s, d: "M-15 -26 Q0 -40 15 -26 Z" }),
      t.jsx("path", { d: "M0 -29 L0 -38" }),
      t.jsx("path", { d: "M0 15 V30 M-6 30 H6" }),
    ],
  });
}
function $e({ t: e }) {
  const a = "ctl-b" + e;
  return t.jsxs("g", {
    className: "ctl-s" + e,
    ...w,
    strokeWidth: "0.9",
    children: [
      t.jsx("path", { d: "M-12 0 L-34 -4 M12 0 L34 -4", strokeWidth: "1.6" }),
      t.jsx("path", { d: "M-34 -4 V-8 M34 -4 V-8" }),
      t.jsx("ellipse", {
        className: a,
        cx: "-34",
        cy: "-9",
        rx: "17",
        ry: "2.6",
      }),
      t.jsx("ellipse", {
        className: a,
        cx: "34",
        cy: "-9",
        rx: "17",
        ry: "2.6",
      }),
      t.jsx("rect", {
        className: a,
        x: "-13",
        y: "-6",
        width: "26",
        height: "12",
        rx: "4",
      }),
      t.jsx("circle", { className: a, cx: "0", cy: "9", r: "4" }),
      t.jsx("path", { d: "M-9 6 L-14 15 M9 6 L14 15 M-17 15 H-11 M11 15 H17" }),
    ],
  });
}
function Et({ x: e, base: a, h: s, t: r }) {
  const l = [0, 0.32, 0.6, 0.8, 1],
    c = (d) => 30 - 23 * d,
    n = (d) => a - s * d,
    i = [];
  i.push(
    "M" +
      (e - 30) +
      " " +
      a +
      "L" +
      (e - 7) +
      " " +
      n(1) +
      "M" +
      (e + 30) +
      " " +
      a +
      "L" +
      (e + 7) +
      " " +
      n(1),
  );
  for (let d = 0; d < l.length - 1; d++) {
    const x = l[d],
      m = l[d + 1];
    (i.push(
      "M" +
        o(e - c(x)) +
        " " +
        o(n(x)) +
        "L" +
        o(e + c(m)) +
        " " +
        o(n(m)) +
        "M" +
        o(e + c(x)) +
        " " +
        o(n(x)) +
        "L" +
        o(e - c(m)) +
        " " +
        o(n(m)),
    ),
      i.push("M" + o(e - c(m)) + " " + o(n(m)) + "H" + o(e + c(m))));
  }
  for (const d of [0.6, 0.8]) {
    const x = 46 - d * 12;
    (i.push(
      "M" +
        o(e - c(d) - x) +
        " " +
        o(n(d)) +
        "H" +
        o(e + c(d) + x) +
        "M" +
        o(e - c(d) - x) +
        " " +
        o(n(d)) +
        "L" +
        o(e - c(d)) +
        " " +
        o(n(d) - 9) +
        "M" +
        o(e + c(d) + x) +
        " " +
        o(n(d)) +
        "L" +
        o(e + c(d)) +
        " " +
        o(n(d) - 9),
    ),
      i.push(
        "M" +
          o(e - c(d) - x + 2) +
          " " +
          o(n(d)) +
          "v9M" +
          o(e + c(d) + x - 2) +
          " " +
          o(n(d)) +
          "v9",
      ));
  }
  return (
    i.push(
      "M" +
        (e - 7) +
        " " +
        n(1) +
        "L" +
        e +
        " " +
        (n(1) - 16) +
        "L" +
        (e + 7) +
        " " +
        n(1),
    ),
    t.jsx("path", {
      className: "ctl-s" + r,
      ...w,
      strokeWidth: "0.85",
      d: i.join(""),
    })
  );
}
function St(e, a, s) {
  const r = [];
  for (const l of [0.6, 0.8]) {
    const c = 30 - 23 * l,
      n = 46 - l * 12,
      i = a - s * l + 9;
    r.push([e - c - n + 2, i], [e + c + n - 2, i]);
  }
  return r;
}
function ut({ t: e, kind: a }) {
  const s = H(),
    { uid: r } = u.useContext(I),
    l = "ctl-b" + e,
    c = r + "-vase" + a + e,
    n =
      a === 0
        ? "M-26 0 C-34 -6 -40 -30 -36 -52 C-33 -66 -22 -72 -14 -74 L14 -74 C22 -72 33 -66 36 -52 C40 -30 34 -6 26 0 Z"
        : "M-16 0 C-14 -6 -30 -18 -30 -44 C-30 -62 -14 -72 -10 -84 C-8 -90 -12 -96 -14 -100 L14 -100 C12 -96 8 -90 10 -84 C14 -72 30 -62 30 -44 C30 -18 14 -6 16 0 Z";
  return t.jsxs("g", {
    className: "ctl-s" + e,
    ...w,
    strokeWidth: "0.9",
    children: [
      t.jsx("clipPath", { id: c, children: t.jsx("path", { d: n }) }),
      t.jsx("path", { className: l, d: n }),
      t.jsxs("g", {
        clipPath: "url(#" + c + ")",
        children: [
          t.jsx("path", {
            d: "M14 -110 C34 -80 36 -30 20 4 L50 4 L50 -110 Z",
            fill: s("h2", e),
            stroke: "none",
          }),
          a === 0
            ? t.jsxs(t.Fragment, {
                children: [
                  t.jsx("path", {
                    d: "M-40 -62 H40 M-40 -58 H40 M-40 -12 H40 M-40 -8 H40",
                    strokeWidth: "0.6",
                  }),
                  t.jsx("path", {
                    d: "M-40 -62 H40 V-58 H-40 Z M-40 -12 H40 V-8 H-40 Z",
                    fill: s("x", e),
                    stroke: "none",
                  }),
                ],
              })
            : t.jsx("path", {
                d: "M-30 -74 H30 M-30 -70 H30 M-30 -14 H30",
                strokeWidth: "0.6",
              }),
        ],
      }),
      t.jsx(C, { x: 0, y: a === 0 ? -36 : -44, R: a === 0 ? 13 : 11, t: e }),
      t.jsx("path", {
        d:
          a === 0
            ? "M-22 -36 C-26 -46 -18 -52 -12 -48 M22 -36 C26 -46 18 -52 12 -48 M-20 -26 C-14 -18 -6 -20 -4 -24 M20 -26 C14 -18 6 -20 4 -24"
            : "M-20 -44 C-22 -56 -14 -60 -8 -56 M20 -44 C22 -56 14 -60 8 -56 M-16 -30 C-10 -24 -4 -26 -2 -30 M16 -30 C10 -24 4 -26 2 -30",
        strokeWidth: "0.7",
      }),
      a === 0
        ? t.jsxs(t.Fragment, {
            children: [
              t.jsx("path", { className: l, d: "M-14 -74 H14 V-80 H-14 Z" }),
              t.jsx("path", {
                className: l,
                d: "M-17 -80 C-16 -94 16 -94 17 -80 Z",
              }),
              t.jsx("path", {
                d: "M-12 -84 H12",
                strokeWidth: "0.5",
                strokeDasharray: "1.4 1.8",
              }),
              t.jsx("circle", { className: l, cx: "0", cy: "-95", r: "4" }),
            ],
          })
        : t.jsx("path", { className: l, d: "M-17 -100 H17 V-105 H-17 Z" }),
    ],
  });
}
function gt({ t: e }) {
  const a = H(),
    s = "ctl-b" + e;
  return t.jsxs("g", {
    className: "ctl-s" + e,
    ...w,
    strokeWidth: "0.9",
    children: [
      t.jsx("path", {
        d: "M-40 6 q6 -2 12 0 t12 0 M10 7 q6 -2 12 0 t12 0",
        strokeWidth: "0.6",
      }),
      t.jsx("path", { d: "M4 10 L30 -44", strokeWidth: "1.1" }),
      t.jsx("path", { className: s, d: "M-18 -1 C-18 -11 -4 -11 -4 -1 Z" }),
      t.jsx("path", { className: s, d: "M-17 -10 L-11 -16 L-5 -10 Z" }),
      t.jsx("path", {
        className: s,
        d: "M13 -2 L13 -21 C14 -24 19 -24 20 -21 L20 -2 Z",
      }),
      t.jsx("path", { d: "M16 -17 L24 -28 M17 -12 L8 -20" }),
      t.jsx("path", { className: s, d: "M9 -25 L16.5 -32 L24 -25 Z" }),
      t.jsx("path", {
        className: s,
        d: "M-36 -2 C-22 9 22 9 36 -2 C24 2 -24 2 -36 -2 Z",
      }),
      t.jsx("path", {
        d: "M-34 -1 C-20 7 20 7 34 -1 L30 4 C18 8 -18 8 -30 4 Z",
        fill: a("h2", e),
        stroke: "none",
      }),
    ],
  });
}
function Je({ x: e, base: a, t: s }) {
  const r = H(),
    l = "ctl-b" + s,
    c = (m) => o(e + m),
    n = (m) => o(a + m),
    i = (m, h) => c(m) + " " + n(h),
    d = (m, h, p, f) =>
      "M" + i(m, h) + "H" + c(p) + "V" + n(f) + "H" + c(m) + "Z",
    x = (m, h, p, f) =>
      "M" +
      i(-m, p) +
      "C" +
      i(-m * 0.6, p - 4) +
      " " +
      i(-m * 0.4, p - h * 0.55) +
      " " +
      i(-m * 0.29, p - h) +
      "L" +
      i(m * 0.29, p - h) +
      "C" +
      i(m * 0.4, p - h * 0.55) +
      " " +
      i(m * 0.6, p - 4) +
      " " +
      i(m, p) +
      "C" +
      i(m * 0.85, p + f) +
      " " +
      i(-m * 0.85, p + f) +
      " " +
      i(-m, p) +
      "Z";
  return t.jsxs("g", {
    className: "ctl-s" + s,
    ...w,
    strokeWidth: "0.9",
    children: [
      t.jsx("path", {
        className: l,
        d:
          "M" +
          i(-100, 0) +
          "L" +
          i(100, 0) +
          "L" +
          i(86, 12) +
          "L" +
          i(-86, 12) +
          "Z",
      }),
      t.jsx("path", {
        d:
          "M" +
          i(-100, 0) +
          "L" +
          i(100, 0) +
          "L" +
          i(86, 12) +
          "L" +
          i(-86, 12) +
          "Z",
        fill: r("d", s),
        stroke: "none",
      }),
      t.jsx("path", {
        d:
          "M" +
          i(-24, 12) +
          "V" +
          n(30) +
          "M" +
          i(24, 12) +
          "V" +
          n(30) +
          "M" +
          i(-24, 18) +
          "H" +
          c(24) +
          "M" +
          i(-24, 24) +
          "H" +
          c(24),
        strokeWidth: "0.6",
      }),
      t.jsx("rect", {
        x: e - 66,
        y: a - 54,
        width: "132",
        height: "54",
        fill: r("x", s),
        stroke: "none",
      }),
      [-68, -34, 34, 68].map((m) =>
        t.jsxs(
          "g",
          {
            children: [
              t.jsx("rect", {
                className: l,
                x: e + m - 3.5,
                y: a - 54,
                width: "7",
                height: "54",
              }),
              t.jsx("rect", {
                x: e + m,
                y: a - 54,
                width: "3.5",
                height: "54",
                fill: r("h2", s),
                stroke: "none",
              }),
            ],
          },
          m,
        ),
      ),
      t.jsx("path", { className: l, d: d(-74, -14, 74, -8) }),
      t.jsx("path", {
        d: [-60, -40, -20, 0, 20, 40, 60]
          .map((m) => "M" + i(m, -14) + "V" + n(-8))
          .join(""),
        strokeWidth: "0.5",
      }),
      t.jsx("path", { className: l, d: x(104, 28, -52, 5) }),
      t.jsx("path", {
        d:
          "M" +
          i(-60, -50) +
          "H" +
          c(60) +
          "L" +
          i(84, -50) +
          "C" +
          i(70, -46) +
          " " +
          i(-70, -46) +
          " " +
          i(-84, -50) +
          "Z",
        fill: r("h2", s),
        stroke: "none",
      }),
      t.jsx("path", {
        d:
          "M" +
          i(-94, -52) +
          "C" +
          i(-60, -55) +
          " " +
          i(-42, -64) +
          " " +
          i(-32, -76) +
          "M" +
          i(94, -52) +
          "C" +
          i(60, -55) +
          " " +
          i(42, -64) +
          " " +
          i(32, -76),
        strokeWidth: "0.55",
      }),
      t.jsx("path", { className: l, d: d(-24, -94, 24, -80) }),
      t.jsx("path", {
        d: d(-18, -92, 18, -82),
        fill: r("x", s),
        strokeWidth: "0.5",
      }),
      t.jsx("path", { className: l, d: x(52, 26, -92, 4) }),
      t.jsx("path", {
        d:
          "M" +
          i(-44, -92) +
          "C" +
          i(-24, -95) +
          " " +
          i(-14, -104) +
          " " +
          i(-9, -114) +
          "M" +
          i(44, -92) +
          "C" +
          i(24, -95) +
          " " +
          i(14, -104) +
          " " +
          i(9, -114),
        strokeWidth: "0.5",
      }),
      t.jsx("circle", { className: l, cx: e, cy: a - 122, r: "3.5" }),
      t.jsx("path", { d: "M" + i(0, -125.5) + "V" + n(-138) }),
    ],
  });
}
function ts({ x0: e, x1: a, base: s, t: r }) {
  const l = H(),
    c = "ctl-b" + r,
    n = a - e,
    i =
      "M" +
      (e - 16) +
      " " +
      (s - 46) +
      "C" +
      (e + 8) +
      " " +
      (s - 50) +
      " " +
      (e + 18) +
      " " +
      (s - 62) +
      " " +
      (e + 30) +
      " " +
      (s - 76) +
      "L" +
      (a - 30) +
      " " +
      (s - 76) +
      "C" +
      (a - 18) +
      " " +
      (s - 62) +
      " " +
      (a - 8) +
      " " +
      (s - 50) +
      " " +
      (a + 16) +
      " " +
      (s - 46) +
      "C" +
      (a - 4) +
      " " +
      (s - 42) +
      " " +
      (e + 4) +
      " " +
      (s - 42) +
      " " +
      (e - 16) +
      " " +
      (s - 46) +
      "Z";
  return t.jsxs("g", {
    className: "ctl-s" + r,
    ...w,
    strokeWidth: "0.9",
    children: [
      t.jsx("rect", { className: c, x: e, y: s - 46, width: n, height: "46" }),
      t.jsx("rect", {
        x: a - 22,
        y: s - 46,
        width: "22",
        height: "46",
        fill: l("h2", r),
      }),
      t.jsx("rect", {
        className: c,
        x: e + n * 0.42,
        y: s - 30,
        width: "16",
        height: "30",
      }),
      t.jsx("rect", {
        x: e + 12,
        y: s - 34,
        width: "22",
        height: "18",
        fill: l("x", r),
      }),
      t.jsx("rect", {
        x: a - 54,
        y: s - 34,
        width: "22",
        height: "18",
        fill: l("x", r),
      }),
      t.jsx("path", { className: c, d: i }),
      t.jsx("path", { d: i, fill: l("v", r), strokeWidth: "0.6" }),
      t.jsx("path", {
        d: "M" + (e + 26) + " " + (s - 78) + "H" + (a - 26),
        strokeWidth: "2.2",
      }),
      t.jsx("path", {
        d:
          "M" +
          (e + 26) +
          " " +
          (s - 78) +
          "q-6 -4 -10 -10 M" +
          (a - 26) +
          " " +
          (s - 78) +
          "q6 -4 10 -10",
      }),
    ],
  });
}
function S({ name: e, size: a = 16 }) {
  const s = {
    width: a,
    height: a,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": !0,
    className: "ctl-svg",
  };
  switch (e) {
    case "arrow":
      return t.jsx("svg", {
        ...s,
        children: t.jsx("path", { d: "M4 12h16M14 6l6 6-6 6" }),
      });
    case "ne":
      return t.jsx("svg", {
        ...s,
        strokeWidth: 1.3,
        children: t.jsx("path", { d: "M6 18 18 6M8 6h10v10" }),
      });
    case "plus":
      return t.jsx("svg", {
        ...s,
        children: t.jsx("path", { d: "M12 5v14M5 12h14" }),
      });
    case "menu":
      return t.jsx("svg", {
        ...s,
        children: t.jsx("path", { d: "M4 8h16M4 16h16" }),
      });
    case "close":
      return t.jsx("svg", {
        ...s,
        children: t.jsx("path", { d: "M6 6l12 12M18 6 6 18" }),
      });
    case "mail":
      return t.jsx("svg", {
        ...s,
        fill: "currentColor",
        stroke: "none",
        children: t.jsx("path", {
          d: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.2L4.4 7H19.6L12 12.2Z",
          fillRule: "evenodd",
        }),
      });
    case "phone":
      return t.jsx("svg", {
        ...s,
        fill: "currentColor",
        stroke: "none",
        children: t.jsx("path", {
          d: "M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8Z",
        }),
      });
    case "pin":
      return t.jsx("svg", {
        ...s,
        fill: "currentColor",
        stroke: "none",
        children: t.jsx("path", {
          d: "M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z",
        }),
      });
    case "x":
      return t.jsx("svg", {
        ...s,
        children: t.jsx("path", {
          d: "M4 4l16 16M20 4 4 20",
          strokeWidth: 1.4,
        }),
      });
    case "instagram":
      return t.jsxs("svg", {
        ...s,
        children: [
          t.jsx("rect", {
            x: "3.5",
            y: "3.5",
            width: "17",
            height: "17",
            rx: "5",
          }),
          t.jsx("circle", { cx: "12", cy: "12", r: "4" }),
          t.jsx("circle", {
            cx: "17.3",
            cy: "6.7",
            r: ".6",
            fill: "currentColor",
          }),
        ],
      });
    case "linkedin":
      return t.jsxs("svg", {
        ...s,
        children: [
          t.jsx("rect", {
            x: "3.5",
            y: "3.5",
            width: "17",
            height: "17",
            rx: "2.5",
          }),
          t.jsx("path", {
            d: "M8 10.5V16M8 7.6v.1M11.6 16v-5.5M11.6 13c0-1.6 1-2.6 2.3-2.6s2.1.9 2.1 2.6V16",
          }),
        ],
      });
    case "facebook":
      return t.jsxs("svg", {
        ...s,
        children: [
          t.jsx("circle", { cx: "12", cy: "12", r: "8.5" }),
          t.jsx("path", {
            d: "M13.2 20.4V12.6h2.3l.3-2.6h-2.6V8.6c0-.8.3-1.3 1.3-1.3h1.4V5.1",
          }),
          t.jsx("path", { d: "M10.6 12.6h2.6" }),
        ],
      });
    default:
      return null;
  }
}
function Tt({ size: e = 22 }) {
  return t.jsxs("svg", {
    className: "ctl-svg",
    width: e,
    height: e,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": "true",
    children: [
      t.jsx("path", { d: "M2 2.5h2.4v19H2z" }),
      t.jsx("path", { d: "M5.8 2.8h16l-3.6 4.6H5.8z" }),
      t.jsx("path", { d: "M5.8 9.7h16l-3.6 4.6H5.8z" }),
      t.jsx("path", { d: "M5.8 16.6h16l-3.6 4.6H5.8z" }),
    ],
  });
}
function lt({ text: e }) {
  return t.jsx(t.Fragment, {
    children: xe(e).map((a, s) =>
      a.em
        ? t.jsx("em", { children: a.text }, s)
        : t.jsx(u.Fragment, { children: a.text }, s),
    ),
  });
}
const Bt = typeof window < "u" ? u.useLayoutEffect : u.useEffect;
function es({ copy: e, intro: a, reduced: s, go: r, mark: l }) {
  const c = u.useRef(null),
    [n, i] = u.useState([0, 0]),
    d = e.title.split(`
`);
  u.useEffect(() => {
    const h = c.current;
    if (!h || s || !window.matchMedia("(pointer: fine)").matches) return;
    let p = 0,
      f = 0,
      g = 0,
      v = 0,
      j = 0;
    const y = () => {
        ((g += (p - g) * 0.07),
          (v += (f - v) * 0.07),
          h.style.setProperty("--mx", g.toFixed(4)),
          h.style.setProperty("--my", v.toFixed(4)),
          (j =
            Math.abs(p - g) + Math.abs(f - v) > 8e-4
              ? requestAnimationFrame(y)
              : 0));
      },
      k = () => {
        j || (j = requestAnimationFrame(y));
      },
      L = (V) => {
        const Z = h.getBoundingClientRect();
        ((p = $(((V.clientX - Z.left) / Z.width) * 2 - 1, -1, 1)),
          (f = $(((V.clientY - Z.top) / Z.height) * 2 - 1, -1, 1)),
          k());
      },
      F = () => {
        ((p = 0), (f = 0), k());
      };
    return (
      h.addEventListener("pointermove", L),
      h.addEventListener("pointerleave", F),
      () => {
        (h.removeEventListener("pointermove", L),
          h.removeEventListener("pointerleave", F),
          cancelAnimationFrame(j),
          h.style.removeProperty("--mx"),
          h.style.removeProperty("--my"));
      }
    );
  }, [s]);
  const x = (h) =>
      i((p) => p.map((f, g) => (g === h ? (f + 1) % Rt.length : f))),
    m = (h) => ({ animationDelay: h + "s" });
  return t.jsx("section", {
    className: "ctl-hero",
    "aria-label": "Introduction",
    children: t.jsxs("div", {
      ref: c,
      className: "ctl-stage" + (a && !s ? " ctl-intro" : ""),
      children: [
        t.jsxs("div", {
          className: "ctl-cover",
          children: [
            t.jsx(Oe, {}),
            t.jsxs("svg", {
              className: "ctl-svg ctl-layer",
              viewBox: "0 0 1200 720",
              preserveAspectRatio: "none",
              style: Y(0.25),
              children: [
                t.jsx(Vt, {
                  x: 262,
                  y: 128,
                  r: 30,
                  side: 1,
                  phase: n[0],
                  onCycle: () => x(0),
                }),
                t.jsx(Vt, {
                  x: 938,
                  y: 128,
                  r: 30,
                  side: -1,
                  phase: n[1],
                  onCycle: () => x(1),
                }),
              ],
            }),
            t.jsx("div", {
              className: "ctl-layer ctl-settle",
              style: { ...Y(0.45), ...m(0) },
              children: t.jsx(qe, {}),
            }),
            t.jsx("div", {
              className: "ctl-layer ctl-settle",
              style: { ...Y(0.7), ...m(0.05) },
              children: t.jsx(Be, {}),
            }),
            t.jsx("div", {
              className: "ctl-layer ctl-settle",
              style: { ...Y(1.05), ...m(0.1) },
              children: t.jsx(Ie, {}),
            }),
            t.jsx("div", {
              className: "ctl-layer ctl-settle",
              style: { ...Y(1.5), ...m(0.15) },
              children: t.jsx(De, {}),
            }),
            t.jsxs("div", {
              className: "ctl-copy",
              style: Y(0.7),
              children: [
                t.jsx("span", {
                  className: "ctl-rise",
                  style: m(1.1),
                  children: l,
                }),
                t.jsx("h1", {
                  className: "ctl-h1",
                  children: d.map((h, p) =>
                    t.jsx(
                      "span",
                      {
                        className: "ctl-rise",
                        style: m(1.25 + p * 0.12),
                        children: h,
                      },
                      p,
                    ),
                  ),
                }),
                e.subtitle &&
                  t.jsx("p", {
                    className: "ctl-sub ctl-rise",
                    style: m(1.55),
                    children: e.subtitle,
                  }),
                e.action &&
                  t.jsx("a", {
                    className: "ctl-btn ctl-rise",
                    style: m(1.7),
                    href: e.action.href,
                    onClick: (h) => r(e.action.href, h),
                    children: t.jsx("span", { children: e.action.label }),
                  }),
              ],
            }),
          ],
        }),
        t.jsx("div", { className: "ctl-shoot", "aria-hidden": "true" }),
        t.jsx("div", { className: "ctl-frame", "aria-hidden": "true" }),
        e.est &&
          t.jsx("span", {
            className: "ctl-corner",
            style: { left: 30, top: 30 },
            children: e.est,
          }),
        e.edition &&
          t.jsx("span", {
            className: "ctl-corner",
            style: { right: 30, top: 30 },
            children: e.edition,
          }),
        t.jsx("div", { className: "ctl-veil", "aria-hidden": "true" }),
      ],
    }),
  });
}
function ss({ clients: e, label: a, reduced: s }) {
  if (!e.length) return null;
  const r = t.jsx("svg", {
      className: "ctl-svg",
      width: "12",
      height: "12",
      viewBox: "-6 -6 12 12",
      "aria-hidden": "true",
      children: t.jsx("path", { d: _(0, 0, 6), fill: "currentColor" }),
    }),
    l = (c) =>
      t.jsx(
        "div",
        {
          className: "ctl-tick",
          "aria-hidden": c > 0 ? !0 : void 0,
          children: e.map((n, i) =>
            t.jsxs(
              u.Fragment,
              { children: [t.jsx("span", { children: n }), r] },
              i,
            ),
          ),
        },
        c,
      );
  return t.jsx("div", {
    className: "ctl-wrap" + (s ? " ctl-still" : ""),
    children: t.jsxs("div", {
      className: "ctl-ticker",
      children: [
        t.jsx("span", { className: "ctl-ticklabel", children: a }),
        t.jsx("div", {
          className: "ctl-tickview",
          children: t.jsx("div", {
            className: "ctl-track",
            children: s ? l(0) : [l(0), l(1)],
          }),
        }),
      ],
    }),
  });
}
function as({ value: e, suffix: a, reduced: s }) {
  const r = u.useRef(null),
    [l, c] = u.useState(e);
  return (
    Bt(() => {
      const n = r.current;
      if (!n || s || typeof IntersectionObserver > "u") {
        c(e);
        return;
      }
      c(0);
      let i = 0;
      const d = new IntersectionObserver(
        (x) => {
          if (!x[0] || !x[0].isIntersecting) return;
          d.disconnect();
          const m = performance.now(),
            h = (p) => {
              const f = $((p - m) / 1700, 0, 1);
              (c(e * fe(f)), f < 1 && (i = requestAnimationFrame(h)));
            };
          i = requestAnimationFrame(h);
        },
        { rootMargin: "0px 0px -8% 0px" },
      );
      return (
        d.observe(n),
        () => {
          (d.disconnect(), cancelAnimationFrame(i));
        }
      );
    }, [e, s]),
    t.jsxs("span", {
      ref: r,
      className: "ctl-statv",
      children: [
        t.jsxs("span", { "aria-hidden": "true", children: [Lt(l), a] }),
        t.jsxs("span", { className: "ctl-sr", children: [Lt(e), a] }),
      ],
    })
  );
}
function rs({ text: e, reduced: a }) {
  const { uid: s } = u.useContext(I),
    r = u.useRef(null);
  u.useEffect(() => {
    const n = r.current;
    if (!n || a) return;
    let i = 0;
    const d = () => {
      i ||
        (i = requestAnimationFrame(() => {
          ((i = 0),
            (n.style.transform =
              "rotate(" + (window.scrollY * 0.07).toFixed(2) + "deg)"));
        }));
    };
    return (
      d(),
      window.addEventListener("scroll", d, { passive: !0 }),
      () => {
        (window.removeEventListener("scroll", d), cancelAnimationFrame(i));
      }
    );
  }, [a]);
  const l = s + "-seal",
    c = e.repeat(Math.max(1, Math.round(56 / Math.max(1, e.length))));
  return t.jsxs("svg", {
    ref: r,
    className: "ctl-svg ctl-seal",
    viewBox: "0 0 200 200",
    "aria-hidden": "true",
    children: [
      t.jsx("path", {
        id: l,
        d: "M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0",
        fill: "none",
      }),
      t.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "96",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "0.8",
      }),
      t.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "92",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "0.5",
        strokeDasharray: "1 3",
      }),
      t.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "62",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "0.8",
      }),
      t.jsx("text", {
        fill: "currentColor",
        style: {
          font: "600 11.5px var(--ctl-sans)",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
        },
        children: t.jsx("textPath", {
          href: "#" + l,
          textLength: "482",
          lengthAdjust: "spacing",
          children: c,
        }),
      }),
      t.jsxs("g", {
        transform: "translate(100 100)",
        children: [
          t.jsx("path", { d: _(0, 0, 30), fill: "currentColor" }),
          t.jsx("circle", {
            r: "44",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "0.5",
          }),
          [0, 1, 2, 3, 4, 5, 6, 7].map((n) =>
            t.jsx(
              "path",
              {
                d: _(
                  Math.cos((n * Math.PI) / 4) * 50,
                  Math.sin((n * Math.PI) / 4) * 50,
                  3,
                ),
                fill: "currentColor",
              },
              n,
            ),
          ),
        ],
      }),
    ],
  });
}
function ls({ copy: e, reduced: a, id: s }) {
  return t.jsx("section", {
    className: "ctl-sec",
    "data-sec": "about",
    id: s,
    "aria-labelledby": s + "-h",
    children: t.jsxs("div", {
      className: "ctl-wrap",
      children: [
        t.jsxs("div", {
          className: "ctl-about",
          children: [
            t.jsxs("div", {
              "data-rv": "",
              children: [
                t.jsx("span", {
                  className: "ctl-kicker",
                  id: s + "-h",
                  children: e.kicker,
                }),
                t.jsx("p", {
                  className: "ctl-statement",
                  children: t.jsx(lt, { text: e.statement }),
                }),
              ],
            }),
            t.jsxs("div", {
              className: "ctl-aside",
              "data-rv": "",
              children: [
                t.jsx(rs, { text: e.seal, reduced: a }),
                t.jsx("p", { className: "ctl-lede", children: e.body }),
              ],
            }),
          ],
        }),
        e.stats.length > 0 &&
          t.jsx("dl", {
            className: "ctl-stats",
            "data-rv": "",
            children: e.stats.map((r, l) =>
              t.jsxs(
                "div",
                {
                  className: "ctl-stat",
                  children: [
                    t.jsx("dd", {
                      children: t.jsx(as, {
                        value: r.value,
                        suffix: r.suffix,
                        reduced: a,
                      }),
                    }),
                    t.jsx("dt", { className: "ctl-statl", children: r.label }),
                  ],
                },
                l,
              ),
            ),
          }),
      ],
    }),
  });
}
function is({ art: e, t: a, brand: s, letter: r }) {
  return e === "typewriter"
    ? t.jsx(_e, { t: a, label: s })
    : e === "steamer"
      ? t.jsx(Qe, { t: a })
      : e === "monogram"
        ? t.jsx(Xe, { t: a, letter: r })
        : t.jsx(Ye, { t: a });
}
function ns({ copy: e, items: a, brand: s, letter: r, id: l, go: c }) {
  var p, f;
  const [n, i] = u.useState(0),
    d = u.useRef([]),
    x = a[Math.min(n, a.length - 1)],
    m = [
      [0, -2.2],
      [44, 1.6],
      [-6, -1],
      [30, 2.4],
    ];
  if (!x) return null;
  const h = (g, v) => {
    var y;
    const j = ve(v, g.key, a.length);
    j !== null &&
      (g.preventDefault(), i(j), (y = d.current[j]) == null || y.focus());
  };
  return t.jsx("section", {
    className: "ctl-sec ctl-sol",
    "data-sec": "solutions",
    id: l,
    "aria-labelledby": l + "-h",
    children: t.jsxs("div", {
      className: "ctl-wrap",
      children: [
        t.jsxs("div", {
          className: "ctl-sechead",
          "data-rv": "",
          children: [
            t.jsxs("div", {
              children: [
                t.jsx("span", { className: "ctl-kicker", children: e.kicker }),
                t.jsx("h2", {
                  className: "ctl-h2",
                  id: l + "-h",
                  children: t.jsx(lt, { text: e.title }),
                }),
              ],
            }),
            t.jsx("p", { className: "ctl-lede", children: e.intro }),
          ],
        }),
        t.jsxs("div", {
          className: "ctl-solgrid",
          children: [
            t.jsx("div", {
              className: "ctl-panel",
              role: "tabpanel",
              id: l + "-panel",
              "aria-labelledby": l + "-tab" + n,
              children: t.jsxs(
                "div",
                {
                  className: "ctl-panelin",
                  children: [
                    t.jsxs("span", {
                      className: "ctl-panelnum",
                      children: [K(n + 1), ". ", x.kicker],
                    }),
                    t.jsx("h3", { children: x.title }),
                    t.jsx("p", { children: x.body }),
                    x.points &&
                      x.points.length > 0 &&
                      t.jsx("ul", {
                        className: "ctl-points",
                        children: x.points.map((g, v) =>
                          t.jsxs(
                            "li",
                            {
                              children: [
                                t.jsx("svg", {
                                  className: "ctl-svg",
                                  width: "10",
                                  height: "10",
                                  viewBox: "-5 -5 10 10",
                                  "aria-hidden": "true",
                                  children: t.jsx("path", {
                                    d: _(0, 0, 5),
                                    fill: "currentColor",
                                  }),
                                }),
                                g,
                              ],
                            },
                            v,
                          ),
                        ),
                      }),
                    t.jsxs("a", {
                      className: "ctl-btn ctl-btn-paper",
                      href:
                        ((p = x.action) == null ? void 0 : p.href) ??
                        "#contact",
                      onClick: (g) => {
                        var v;
                        return c(
                          ((v = x.action) == null ? void 0 : v.href) ??
                            "#contact",
                          g,
                        );
                      },
                      children: [
                        t.jsx("span", {
                          children:
                            ((f = x.action) == null ? void 0 : f.label) ??
                            "Discuss this practice",
                        }),
                        t.jsx(S, { name: "arrow" }),
                      ],
                    }),
                  ],
                },
                n,
              ),
            }),
            t.jsx("div", {
              className: "ctl-marks",
              role: "tablist",
              "aria-label": e.kicker + " bookmarks",
              children: a.map((g, v) => {
                const j = g.art ?? Wt[v % Wt.length],
                  y =
                    (g.tone ?? (v % 2 ? "ink" : "paper")) === "ink" ? "p" : "i",
                  k = Ue[j],
                  L = m[v % m.length],
                  F =
                    (k.color === "line") == (y === "i")
                      ? "var(--ctl-ink)"
                      : "var(--ctl-ondeep)",
                  V =
                    (y === "p" && k.color === "line") ||
                    (y === "i" && k.color === "bg")
                      ? "var(--ctl-ondeep)"
                      : F;
                return t.jsxs(
                  "div",
                  {
                    className: "ctl-markcol",
                    children: [
                      t.jsxs("button", {
                        ref: (Z) => {
                          d.current[v] = Z;
                        },
                        type: "button",
                        role: "tab",
                        id: l + "-tab" + v,
                        "aria-selected": n === v,
                        "aria-controls": l + "-panel",
                        tabIndex: n === v ? 0 : -1,
                        className: "ctl-mark",
                        style: { "--y": L[0] + "px", "--r": L[1] + "deg" },
                        onClick: () => i(v),
                        onKeyDown: (Z) => h(Z, v),
                        children: [
                          t.jsx("svg", {
                            className: "ctl-svg",
                            viewBox: "0 0 200 600",
                            "aria-hidden": "true",
                            children: t.jsx(is, {
                              art: j,
                              t: y,
                              brand: s,
                              letter: r,
                            }),
                          }),
                          t.jsxs("span", {
                            className: "ctl-quote",
                            "data-v": k.v,
                            "aria-hidden": "true",
                            style: {
                              left: k.x / 2 + "%",
                              top: k.y / 6 + "%",
                              width: k.w / 2 + "%",
                              height: k.h / 6 + "%",
                              fontSize: k.size + "cqw",
                              color: V,
                              textAlign: k.align ?? "center",
                              justifyContent:
                                k.align === "right"
                                  ? "flex-end"
                                  : k.align === "left"
                                    ? "flex-start"
                                    : "center",
                            },
                            children: ["«", g.quote, "»"],
                          }),
                          t.jsx("span", {
                            className: "ctl-sr",
                            children: g.title,
                          }),
                        ],
                      }),
                      t.jsxs("span", {
                        className: "ctl-marklabel",
                        "data-on": n === v,
                        "aria-hidden": "true",
                        children: [K(v + 1), " · ", g.kicker ?? g.title],
                      }),
                    ],
                  },
                  v,
                );
              }),
            }),
          ],
        }),
      ],
    }),
  });
}
function cs({ copy: e, items: a, id: s }) {
  const [r, l] = u.useState(0);
  return t.jsx("section", {
    className: "ctl-sec",
    "data-sec": "services",
    id: s,
    "aria-labelledby": s + "-h",
    children: t.jsxs("div", {
      className: "ctl-wrap",
      children: [
        t.jsxs("div", {
          className: "ctl-sechead",
          "data-rv": "",
          children: [
            t.jsxs("div", {
              children: [
                t.jsx("span", { className: "ctl-kicker", children: e.kicker }),
                t.jsx("h2", {
                  className: "ctl-h2",
                  id: s + "-h",
                  children: t.jsx(lt, { text: e.title }),
                }),
              ],
            }),
            t.jsx("p", { className: "ctl-lede", children: e.intro }),
          ],
        }),
        t.jsx("ul", {
          className: "ctl-ledger",
          "data-rv": "",
          children: a.map((c, n) => {
            const i = r === n;
            return t.jsxs(
              "li",
              {
                className: "ctl-row",
                "data-open": i,
                children: [
                  t.jsx("h3", {
                    children: t.jsxs("button", {
                      type: "button",
                      className: "ctl-rowbtn",
                      "aria-expanded": i,
                      "aria-controls": s + "-row" + n,
                      onClick: () => l(i ? null : n),
                      children: [
                        t.jsxs("span", {
                          className: "ctl-num",
                          children: [K(n + 1), "."],
                        }),
                        t.jsx("span", {
                          className: "ctl-rowt",
                          children: c.title,
                        }),
                        t.jsx("span", {
                          className: "ctl-rows",
                          children: c.summary,
                        }),
                        t.jsx("span", {
                          className: "ctl-plus",
                          "aria-hidden": "true",
                          children: t.jsx(S, { name: "plus" }),
                        }),
                      ],
                    }),
                  }),
                  t.jsx("div", {
                    className: "ctl-fold",
                    id: s + "-row" + n,
                    role: "region",
                    "aria-label": c.title,
                    children: t.jsx("div", {
                      children: t.jsxs("div", {
                        className: "ctl-foldin",
                        children: [
                          t.jsx("span", { className: "ctl-gap" }),
                          t.jsxs("div", {
                            children: [
                              t.jsx("p", { children: c.details ?? c.summary }),
                              c.duration &&
                                t.jsxs("div", {
                                  className: "ctl-dur",
                                  children: ["Typical length · ", c.duration],
                                }),
                            ],
                          }),
                          c.deliverables && c.deliverables.length > 0
                            ? t.jsx("ul", {
                                className: "ctl-dl",
                                "aria-label": "Deliverables",
                                children: c.deliverables.map((d, x) =>
                                  t.jsx("li", { children: d }, x),
                                ),
                              })
                            : t.jsx("span", {}),
                        ],
                      }),
                    }),
                  }),
                ],
              },
              n,
            );
          }),
        }),
      ],
    }),
  });
}
function os({ copy: e, items: a, id: s, reduced: r }) {
  const [l, c] = u.useState(null),
    [n, i] = u.useState(!1),
    [d, x] = u.useState(null),
    m = u.useRef(null),
    h = ue(a),
    p = ge(a, l),
    f = n ? p : p.slice(0, 5),
    g = u.useRef(!1);
  u.useEffect(() => {
    g.current = window.matchMedia("(pointer: fine)").matches && !r;
  }, [r]);
  const v = (y) => {
      const k = m.current;
      if (!k || !g.current) return;
      const L = Math.min(y.clientX + 24, window.innerWidth - 250);
      k.style.transform =
        "translate3d(" + L + "px," + (y.clientY - 80) + "px,0)";
    },
    j = d === null ? null : f[d];
  return t.jsxs("section", {
    className: "ctl-sec",
    "data-sec": "insights",
    id: s,
    "aria-labelledby": s + "-h",
    style: { paddingBottom: 0 },
    children: [
      t.jsxs("div", {
        className: "ctl-wrap",
        children: [
          t.jsxs("div", {
            className: "ctl-presshead",
            "data-rv": "",
            children: [
              t.jsxs("div", {
                children: [
                  t.jsx("span", {
                    className: "ctl-kicker",
                    children: e.kicker,
                  }),
                  t.jsxs("h2", {
                    className: "ctl-pressh",
                    id: s + "-h",
                    children: [e.title, t.jsx(S, { name: "ne" })],
                  }),
                ],
              }),
              h.length > 1 &&
                t.jsxs("div", {
                  className: "ctl-chips",
                  role: "group",
                  "aria-label": "Filter press",
                  children: [
                    t.jsxs("button", {
                      type: "button",
                      className: "ctl-chip",
                      "aria-pressed": l === null,
                      onClick: () => c(null),
                      children: ["All", t.jsx("sup", { children: a.length })],
                    }),
                    h.map((y) =>
                      t.jsxs(
                        "button",
                        {
                          type: "button",
                          className: "ctl-chip",
                          "aria-pressed": l === y,
                          onClick: () => c(l === y ? null : y),
                          children: [
                            y,
                            t.jsx("sup", {
                              children: a.filter((k) => k.category === y)
                                .length,
                            }),
                          ],
                        },
                        y,
                      ),
                    ),
                  ],
                }),
            ],
          }),
          t.jsx("ul", {
            className: "ctl-press",
            onPointerMove: v,
            onPointerLeave: () => x(null),
            "data-rv": "",
            children: f.map((y, k) => {
              const L = je(y.source),
                F = t.jsxs(t.Fragment, {
                  children: [
                    t.jsx("span", {
                      className: "ctl-prlogo",
                      "aria-hidden": "true",
                      children: L.mono
                        ? t.jsx("span", {
                            className: "ctl-mono",
                            children: L.mono,
                          })
                        : t.jsxs("span", {
                            className: "ctl-wm",
                            children: [
                              t.jsx("b", { children: L.top }),
                              t.jsx("small", { children: L.bottom }),
                            ],
                          }),
                    }),
                    t.jsxs("span", {
                      children: [
                        t.jsx("span", {
                          className: "ctl-prt",
                          children: y.title,
                        }),
                        t.jsxs("span", {
                          className: "ctl-prm",
                          children: [
                            t.jsx("span", { children: y.source }),
                            t.jsx("i", { "aria-hidden": "true" }),
                            t.jsx("span", { children: y.date }),
                          ],
                        }),
                      ],
                    }),
                    t.jsx("span", {
                      className: "ctl-prarrow",
                      "aria-hidden": "true",
                      children: t.jsx(S, { name: "ne", size: 26 }),
                    }),
                  ],
                });
              return t.jsx(
                "li",
                {
                  children: t.jsx("a", {
                    className: "ctl-pr",
                    style: { animationDelay: k * 0.05 + "s" },
                    href: y.href ?? "#",
                    target:
                      y.href && /^https?:/.test(y.href) ? "_blank" : void 0,
                    rel:
                      y.href && /^https?:/.test(y.href) ? "noreferrer" : void 0,
                    onClick: (V) => {
                      y.href || V.preventDefault();
                    },
                    onPointerEnter: (V) => {
                      (v(V), x(k));
                    },
                    onFocus: () => x(null),
                    children: F,
                  }),
                },
                (l ?? "all") + y.title,
              );
            }),
          }),
          p.length > 5 &&
            t.jsx("div", {
              className: "ctl-more",
              children: t.jsx("button", {
                type: "button",
                className: "ctl-btn ctl-btn-ghost",
                onClick: () => i((y) => !y),
                "aria-expanded": n,
                children: t.jsx("span", {
                  children: n ? "Show fewer" : "Show all " + p.length,
                }),
              }),
            }),
        ],
      }),
      t.jsxs("figure", {
        ref: m,
        className: "ctl-preview",
        "data-on": j !== null && g.current,
        "aria-hidden": "true",
        children: [
          t.jsx(Ge, { kind: j ? pe(j.title) % 4 : 0 }),
          t.jsxs("figcaption", {
            children: [
              t.jsx("span", {
                children: (j == null ? void 0 : j.source) ?? "",
              }),
              t.jsx("span", {
                children: (j == null ? void 0 : j.category) ?? "",
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
const ds = [
  { x: 21.4, y: 52, d: 0.4 },
  { x: 46.4, y: 52, d: 1 },
  { x: 54.6, y: 24, d: -1.6 },
  { x: 82.4, y: 44, d: 0.4 },
];
function ps({ notes: e, reduced: a, id: s }) {
  const r = H(),
    l = u.useRef(null),
    [c, n] = u.useState(null),
    i = St(1150, 438, 232),
    d = St(1330, 428, 196),
    x = [];
  (i.forEach((p, f) => {
    const g = d[f];
    (x.push(
      "M" +
        o(p[0]) +
        " " +
        o(p[1]) +
        "Q" +
        o((p[0] + g[0]) / 2) +
        " " +
        o(Math.max(p[1], g[1]) + 24) +
        " " +
        o(g[0]) +
        " " +
        o(g[1]),
    ),
      x.push(
        "M" +
          o(p[0]) +
          " " +
          o(p[1]) +
          "Q" +
          o(p[0] - 50) +
          " " +
          o(p[1] + 18) +
          " " +
          o(p[0] - 96) +
          " " +
          o(p[1] + 12),
      ),
      x.push(
        "M" +
          o(g[0]) +
          " " +
          o(g[1]) +
          "Q" +
          o(g[0] + 50) +
          " " +
          o(g[1] + 20) +
          " " +
          o(g[0] + 110) +
          " " +
          o(g[1] + 12),
      ));
  }),
    u.useEffect(() => {
      const p = l.current;
      if (!p || a) return;
      let f = 0;
      const g = () => {
        f ||
          (f = requestAnimationFrame(() => {
            f = 0;
            const v = p.getBoundingClientRect(),
              j = $(
                (v.top + v.height / 2 - window.innerHeight / 2) /
                  window.innerHeight,
                -1,
                1,
              );
            p.style.setProperty("--tp", j.toFixed(4));
          }));
      };
      return (
        g(),
        window.addEventListener("scroll", g, { passive: !0 }),
        window.addEventListener("resize", g),
        () => {
          (window.removeEventListener("scroll", g),
            window.removeEventListener("resize", g),
            cancelAnimationFrame(f));
        }
      );
    }, [a]),
    u.useEffect(() => {
      if (c === null) return;
      const p = (g) => {
          g.key === "Escape" && n(null);
        },
        f = (g) => {
          const v = l.current;
          v && !v.contains(g.target) && n(null);
        };
      return (
        window.addEventListener("keydown", p),
        window.addEventListener("pointerdown", f),
        () => {
          (window.removeEventListener("keydown", p),
            window.removeEventListener("pointerdown", f));
        }
      );
    }, [c]));
  const m = (p) => ({
      transform: "translate3d(calc(var(--tp, 0) * " + p + "px), 0, 0)",
    }),
    h = [
      [81, 70, 350, 110, 140, 230, 22],
      [82, 470, 424, 64, 46, 84, 16],
      [83, 1046, 372, 84, 96, 160, 19],
      [84, 820, 452, 60, 30, 64, 15],
    ];
  return t.jsx("div", {
    className: "ctl-toile",
    "aria-label":
      "Engraved band: a temple, Justice, a satellite and power lines",
    role: "img",
    children: t.jsxs("div", {
      ref: l,
      className: "ctl-tcover",
      children: [
        t.jsx("svg", {
          className: "ctl-svg ctl-layer",
          viewBox: "0 0 1400 560",
          preserveAspectRatio: "none",
          "aria-hidden": "true",
          style: m(-10),
          children: t.jsxs("g", {
            className: "ctl-si",
            ...w,
            children: [
              t.jsx(rt, {
                list: [
                  [980, 110, 1],
                  [1012, 92, 0.8],
                  [1040, 120, 0.7],
                  [340, 90, 0.8],
                  [366, 104, 0.6],
                ],
                t: "i",
              }),
              t.jsx("path", {
                d: "M-20 466 C120 450 260 438 400 446 C520 453 600 468 700 464 C820 458 900 438 1040 430 C1180 422 1290 426 1420 418 V560 H-20 Z",
                className: "ctl-bi",
                strokeWidth: "0.9",
              }),
              t.jsx("path", {
                d: "M-20 466 C120 450 260 438 400 446 C520 453 600 468 700 464 C820 458 900 438 1040 430 C1180 422 1290 426 1420 418 V500 H-20 Z",
                fill: r("d", "i"),
                stroke: "none",
                opacity: "0.6",
              }),
              t.jsx("g", {
                strokeWidth: "0.75",
                children: t.jsx("path", { d: x.join("") }),
              }),
              t.jsx(Et, { x: 1150, base: 438, h: 232, t: "i" }),
              t.jsx(Et, { x: 1330, base: 428, h: 196, t: "i" }),
              t.jsx(bt, { x: 300, base: 452, w: 250, t: "i" }),
              t.jsx("path", { d: "M150 452 H450", strokeWidth: "0.8" }),
            ],
          }),
        }),
        t.jsx("svg", {
          className: "ctl-svg ctl-layer",
          viewBox: "0 0 1400 560",
          preserveAspectRatio: "none",
          "aria-hidden": "true",
          style: m(-26),
          children: t.jsxs("g", {
            className: "ctl-si",
            ...w,
            strokeWidth: "0.8",
            children: [
              t.jsx("path", {
                d: "M70 520 C74 440 66 400 74 330 M66 400 L40 360 M72 380 L100 340",
                strokeWidth: "2",
              }),
              h.map((p, f) => t.jsx(q, { spec: p, t: "i" }, f)),
              t.jsx(C, { x: 40, y: 300, R: 14, t: "i" }),
              t.jsx(C, { x: 120, y: 410, R: 12, t: "i", rot: 1 }),
              t.jsx(C, { x: 1050, y: 330, R: 12, t: "i", rot: 2 }),
              t.jsx(J, { x: 96, y: 300, r: 8, t: "i" }),
              t.jsx(J, { x: 1010, y: 400, r: 7, t: "i" }),
              t.jsx("g", {
                transform: "translate(560 413) scale(0.6)",
                children: t.jsx(ft, { t: "i" }),
              }),
              t.jsx("g", {
                transform: "translate(542 157) scale(0.94)",
                children: t.jsx(mt, { t: "i", variant: "justice" }),
              }),
              t.jsx("g", {
                transform: "translate(930 404) scale(0.56)",
                children: t.jsx(ft, { t: "i" }),
              }),
              t.jsx("g", {
                transform: "translate(1032 162) scale(-0.88 0.88)",
                children: t.jsx(mt, { t: "i" }),
              }),
            ],
          }),
        }),
        t.jsxs("svg", {
          className: "ctl-svg ctl-layer",
          viewBox: "0 0 1400 560",
          preserveAspectRatio: "none",
          "aria-hidden": "true",
          style: m(60),
          children: [
            t.jsx("g", {
              transform: "translate(764 136) rotate(-16)",
              children: t.jsx("g", {
                className: "ctl-orbit",
                children: t.jsx(Ke, { t: "i" }),
              }),
            }),
            t.jsx("g", {
              transform: "translate(196 120)",
              children: t.jsx("g", {
                className: "ctl-bob",
                children: t.jsx($e, { t: "i" }),
              }),
            }),
          ],
        }),
        t.jsxs("svg", {
          className: "ctl-svg ctl-layer",
          viewBox: "0 0 1400 560",
          preserveAspectRatio: "none",
          "aria-hidden": "true",
          children: [
            t.jsx("path", {
              className: "ctl-bp",
              d: "M-20 570 V506 C80 498 170 516 290 512 C420 507 520 482 640 494 C760 506 860 486 980 470 C1100 454 1220 456 1420 438 V570 Z",
            }),
            t.jsx("path", {
              className: "ctl-sp",
              ...w,
              strokeWidth: "0.6",
              opacity: "0.6",
              d: "M60 530 q10 -4 20 0 t20 0 M360 524 q10 -4 20 0 t20 0 M700 516 q10 -4 20 0 t20 0 M1040 500 q10 -4 20 0 t20 0 M1260 486 q10 -4 20 0 t20 0",
            }),
          ],
        }),
        ds.map((p, f) => {
          const g = e[f];
          if (!g) return null;
          const v = p.x < 30 ? "start" : p.x > 70 ? "end" : "mid";
          return t.jsxs(
            "div",
            {
              className: "ctl-hotwrap",
              style: { left: p.x + "%", top: p.y + "%", ...m(p.d * 26) },
              children: [
                t.jsx("button", {
                  type: "button",
                  className: "ctl-hot",
                  "aria-expanded": c === f,
                  "aria-controls": s + "-note" + f,
                  "aria-label": g.title,
                  onClick: () => n(c === f ? null : f),
                  children: K(f + 1),
                }),
                c === f &&
                  t.jsxs("div", {
                    className: "ctl-pop",
                    id: s + "-note" + f,
                    "data-side": v,
                    role: "note",
                    children: [
                      t.jsx("b", { children: g.title }),
                      t.jsx("p", { children: g.body }),
                    ],
                  }),
              ],
            },
            f,
          );
        }),
      ],
    }),
  });
}
function hs({ copy: e, notes: a, id: s, go: r }) {
  const l = u.useMemo(() => vt(21, 70, 0, 0, 1400, 600), []);
  return t.jsxs("section", {
    className: "ctl-cta",
    "data-sec": "contact",
    id: s,
    "aria-labelledby": s + "-h",
    children: [
      t.jsx("svg", {
        className: "ctl-svg ctl-ctastars",
        viewBox: "0 0 1400 600",
        preserveAspectRatio: "xMidYMid slice",
        "aria-hidden": "true",
        children: l.map((c, n) =>
          c.sparkle
            ? t.jsx("path", { className: "ctl-fp", d: _(c.x, c.y, c.r * 3) }, n)
            : t.jsx(
                "circle",
                {
                  className: "ctl-fp",
                  cx: c.x,
                  cy: c.y,
                  r: c.r * 0.8,
                  opacity: "0.6",
                },
                n,
              ),
        ),
      }),
      t.jsxs("div", {
        className: "ctl-wrap",
        style: { position: "relative" },
        children: [
          t.jsx("ol", {
            className: "ctl-legend",
            children: a.map((c, n) =>
              t.jsxs(
                "li",
                {
                  children: [
                    t.jsxs("span", { children: [K(n + 1), "."] }),
                    t.jsxs("span", {
                      children: [t.jsx("b", { children: c.title }), c.body],
                    }),
                  ],
                },
                n,
              ),
            ),
          }),
          t.jsxs("div", {
            className: "ctl-ctagrid",
            "data-rv": "",
            children: [
              t.jsxs("div", {
                children: [
                  t.jsx("span", {
                    className: "ctl-kicker",
                    children: "Contact",
                  }),
                  t.jsx("h2", {
                    className: "ctl-ctat",
                    id: s + "-h",
                    children: t.jsx(lt, { text: e.title }),
                  }),
                ],
              }),
              t.jsxs("div", {
                children: [
                  t.jsx("p", { children: e.body }),
                  t.jsxs("div", {
                    className: "ctl-ctabtns",
                    children: [
                      e.action &&
                        t.jsxs("a", {
                          className: "ctl-btn ctl-btn-paper",
                          href: e.action.href,
                          onClick: (c) => r(e.action.href, c),
                          children: [
                            t.jsx("span", { children: e.action.label }),
                            t.jsx(S, { name: "arrow" }),
                          ],
                        }),
                      e.secondary &&
                        t.jsx("a", {
                          className: "ctl-btn ctl-btn-ghost",
                          href: e.secondary.href,
                          onClick: (c) => r(e.secondary.href, c),
                          children: t.jsx("span", {
                            children: e.secondary.label,
                          }),
                        }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
const xs = u.memo(function ({ reduced: a }) {
  const s = H(),
    r =
      "M688 236 C640 244 648 254 700 262 C782 274 860 284 838 302 C816 320 700 324 600 336 C520 346 472 362 444 384 L904 384 C904 366 944 346 984 332 C1044 312 1024 288 944 274 C862 260 762 252 732 236 Z";
  return t.jsx("svg", {
    className: "ctl-svg",
    viewBox: "0 0 1400 380",
    width: "100%",
    "aria-hidden": "true",
    children: t.jsxs("g", {
      className: "ctl-si",
      ...w,
      children: [
        t.jsx("path", {
          d: "M0 214 C80 160 140 180 200 140 C250 110 300 160 360 150 C430 138 470 100 540 120 C600 138 640 170 700 180 C760 160 820 120 900 130 C980 140 1020 100 1100 110 C1180 120 1240 160 1300 150 C1350 142 1380 160 1400 160 V270 H0 Z",
          fill: s("hz", "i"),
          strokeWidth: "0.6",
          opacity: "0.5",
        }),
        t.jsx("path", {
          d: "M0 246 C90 222 180 236 270 226 C360 216 430 236 520 238 C620 240 660 230 720 236 C800 244 880 226 980 224 C1080 222 1160 240 1250 232 C1330 226 1370 236 1400 236 V384 H0 Z",
          className: "ctl-bi",
          strokeWidth: "0.8",
        }),
        t.jsx("path", { d: r, className: "ctl-bi", strokeWidth: "0.9" }),
        t.jsx("path", {
          d: r,
          fill: s("hz", "i"),
          stroke: "none",
          opacity: "0.8",
        }),
        t.jsx("path", {
          d: "M640 300 q8 -3 16 0 t16 0 M760 290 q8 -3 16 0 t16 0 M560 350 q8 -3 16 0 t16 0 M820 340 q8 -3 16 0 t16 0 M700 362 q8 -3 16 0 t16 0 M900 316 q8 -3 16 0 t16 0",
          strokeWidth: "0.8",
        }),
        t.jsx(rt, {
          list: [
            [880, 70, 1],
            [906, 56, 0.8],
            [934, 78, 0.7],
            [1180, 60, 0.7],
            [1204, 50, 0.6],
          ],
          t: "i",
        }),
        t.jsxs("g", {
          strokeWidth: "0.8",
          children: [
            t.jsx("path", {
              d: "M318 300 C322 240 312 210 320 170 M318 230 L296 200 M320 210 L344 184",
              strokeWidth: "1.8",
            }),
            t.jsx(q, { spec: [61, 316, 150, 96, 74, 200, 18], t: "i" }),
            t.jsx(q, { spec: [62, 1046, 168, 80, 64, 160, 17], t: "i" }),
            t.jsx("path", {
              d: "M1046 236 C1050 210 1042 196 1048 168",
              strokeWidth: "1.8",
            }),
            t.jsx(C, { x: 282, y: 130, R: 10, t: "i" }),
            t.jsx(C, { x: 350, y: 170, R: 9, t: "i", rot: 1 }),
            t.jsx(C, { x: 1020, y: 150, R: 9, t: "i", rot: 2 }),
          ],
        }),
        t.jsxs("g", {
          strokeWidth: "0.9",
          children: [
            t.jsx("path", {
              className: "ctl-bi",
              d: "M168 234 H372 V242 H168 Z",
            }),
            t.jsx("path", {
              d: "M168 234 H372 V242 H168 Z",
              fill: s("v", "i"),
            }),
            t.jsx("path", {
              className: "ctl-bi",
              d: "M176 242 H364 V306 H176 Z",
              fillRule: "evenodd",
            }),
            t.jsx("circle", {
              cx: "270",
              cy: "274",
              r: "25",
              className: "ctl-bi",
            }),
            t.jsx("circle", {
              cx: "270",
              cy: "274",
              r: "25",
              fill: s("hz", "i"),
            }),
            t.jsx("circle", { cx: "270", cy: "274", r: "29" }),
            t.jsx("path", {
              d: "M340 242 H364 V306 H340 Z",
              fill: s("h2", "i"),
            }),
          ],
        }),
        t.jsx(Je, { x: 540, base: 262, t: "i" }),
        t.jsx(ts, { x0: 1180, x1: 1330, base: 306, t: "i" }),
        t.jsx("g", {
          transform: "translate(96 352) scale(1.05)",
          children: t.jsx(ut, { t: "i", kind: 0 }),
        }),
        t.jsx("g", {
          transform: "translate(1110 344) scale(0.95)",
          children: t.jsx(ut, { t: "i", kind: 1 }),
        }),
        t.jsx("g", {
          children: a
            ? t.jsx("g", {
                transform: "translate(780 330) scale(0.9)",
                children: t.jsx(gt, { t: "i" }),
              })
            : t.jsxs("g", {
                children: [
                  t.jsx("g", {
                    transform: "scale(0.9)",
                    style: { transformBox: "fill-box" },
                    children: t.jsx(gt, { t: "i" }),
                  }),
                  t.jsx("animateMotion", {
                    dur: "46s",
                    repeatCount: "indefinite",
                    path: "M672 368 C770 344 870 330 912 304 C940 286 870 270 786 258",
                    keyPoints: "0;1;0",
                    keyTimes: "0;0.5;1",
                    calcMode: "linear",
                  }),
                ],
              }),
        }),
        t.jsxs("g", {
          strokeWidth: "0.8",
          children: [
            t.jsx(q, { spec: [63, 1340, 360, 90, 40, 100, 20], t: "i" }),
            t.jsx(q, { spec: [64, 30, 372, 70, 30, 64, 18], t: "i" }),
            t.jsx(C, { x: 1300, y: 346, R: 20, t: "i", petals: 8 }),
            t.jsx(C, { x: 1366, y: 334, R: 16, t: "i", rot: 1 }),
            t.jsx(C, { x: 1236, y: 364, R: 14, t: "i", rot: 2 }),
            t.jsx(C, { x: 26, y: 350, R: 17, t: "i", rot: 0.4 }),
          ],
        }),
        t.jsx("path", { d: "M0 378 H1400", strokeWidth: "0.6" }),
      ],
    }),
  });
});
function ms({
  brand: e,
  mark: a,
  tagline: s,
  contact: r,
  columns: l,
  news: c,
  socials: n,
  legal: i,
  copyright: d,
  pal: x,
  setPal: m,
  switcher: h,
  onSubscribe: p,
  reduced: f,
  go: g,
  top: v,
}) {
  const [j, y] = u.useState(""),
    [k, L] = u.useState("idle"),
    [F, V] = u.useState(""),
    Z = u.useId(),
    it = async (M) => {
      if ((M.preventDefault(), !me(j))) {
        (L("error"), V("That address does not look quite right."));
        return;
      }
      (L("busy"), V(""));
      try {
        (await (p == null ? void 0 : p(j.trim())), L("done"));
      } catch {
        (L("error"), V("Something went wrong. Please try again."));
      }
    };
  return t.jsxs("footer", {
    className: "ctl-foot",
    children: [
      t.jsx("div", {
        className: "ctl-wrap",
        children: t.jsxs("div", {
          className: "ctl-fgrid",
          children: [
            t.jsxs("div", {
              className: "ctl-fbrand",
              children: [
                t.jsxs("a", {
                  className: "ctl-brand",
                  href: "#top",
                  onClick: (M) => g("#top", M),
                  children: [a, t.jsx("span", { children: e })],
                }),
                t.jsx("p", { children: s }),
                t.jsxs("ul", {
                  className: "ctl-contact",
                  children: [
                    r.email &&
                      t.jsxs("li", {
                        children: [
                          t.jsx(S, { name: "mail" }),
                          t.jsx("a", {
                            href: "mailto:" + r.email,
                            children: r.email,
                          }),
                        ],
                      }),
                    r.phone &&
                      t.jsxs("li", {
                        children: [
                          t.jsx(S, { name: "phone" }),
                          t.jsx("a", {
                            href: "tel:" + r.phone.replace(/[^+\d]/g, ""),
                            children: r.phone,
                          }),
                        ],
                      }),
                    r.location &&
                      t.jsxs("li", {
                        children: [
                          t.jsx(S, { name: "pin" }),
                          t.jsx("span", { children: r.location }),
                        ],
                      }),
                  ],
                }),
              ],
            }),
            l.map((M, T) =>
              t.jsxs(
                "nav",
                {
                  "aria-label": M.title,
                  children: [
                    t.jsx("h3", { className: "ctl-fh", children: M.title }),
                    t.jsx("ul", {
                      className: "ctl-flist",
                      children: M.links.map((U, nt) =>
                        t.jsx(
                          "li",
                          {
                            children: t.jsx("a", {
                              href: U.href,
                              onClick: (ct) => g(U.href, ct),
                              children: U.label,
                            }),
                          },
                          nt,
                        ),
                      ),
                    }),
                  ],
                },
                T,
              ),
            ),
            t.jsxs("div", {
              className: "ctl-fnews",
              children: [
                t.jsx("h3", { className: "ctl-fh", children: c.title }),
                t.jsx("p", { className: "ctl-newsp", children: c.body }),
                k === "done"
                  ? t.jsxs("div", {
                      className: "ctl-sealed",
                      role: "status",
                      children: [
                        t.jsxs("svg", {
                          width: "46",
                          height: "46",
                          viewBox: "-23 -23 46 46",
                          "aria-hidden": "true",
                          children: [
                            t.jsx("path", {
                              d: "M0 -21 C6 -22 9 -17 14 -16 C19 -14 18 -8 21 -4 C23 1 19 5 19 10 C18 16 12 16 8 19 C4 22 -1 20 -6 21 C-12 21 -14 16 -18 12 C-22 8 -20 3 -21 -2 C-22 -8 -17 -11 -14 -15 C-10 -19 -6 -21 0 -21 Z",
                              fill: "var(--ctl-deep)",
                            }),
                            t.jsx("circle", {
                              r: "13",
                              fill: "none",
                              stroke: "var(--ctl-ondeep)",
                              strokeWidth: "0.8",
                              strokeDasharray: "1 2",
                            }),
                            t.jsx("path", {
                              d: _(0, 0, 9),
                              fill: "var(--ctl-ondeep)",
                            }),
                          ],
                        }),
                        t.jsx("span", { children: c.success }),
                      ],
                    })
                  : t.jsxs("form", {
                      onSubmit: it,
                      noValidate: !0,
                      children: [
                        t.jsx("label", {
                          htmlFor: Z,
                          className: "ctl-sr",
                          children: "Email address",
                        }),
                        t.jsxs("div", {
                          className: "ctl-news",
                          "data-err": k === "error",
                          children: [
                            t.jsx("input", {
                              id: Z,
                              type: "email",
                              inputMode: "email",
                              autoComplete: "email",
                              placeholder: c.placeholder,
                              value: j,
                              "aria-invalid": k === "error",
                              "aria-describedby": Z + "-m",
                              onChange: (M) => {
                                (y(M.target.value), k === "error" && L("idle"));
                              },
                            }),
                            t.jsx("button", {
                              type: "submit",
                              "aria-label": "Subscribe",
                              disabled: k === "busy",
                              children: t.jsx(S, { name: "arrow", size: 20 }),
                            }),
                          ],
                        }),
                        t.jsx("div", {
                          className: "ctl-newsmsg",
                          id: Z + "-m",
                          "aria-live": "polite",
                          children: k === "error" ? F : "",
                        }),
                      ],
                    }),
              ],
            }),
          ],
        }),
      }),
      t.jsx("div", {
        className: "ctl-land",
        children: t.jsx("div", {
          className: "ctl-lcover",
          children: t.jsx(xs, { reduced: f }),
        }),
      }),
      t.jsxs("div", {
        className: "ctl-wrap",
        children: [
          t.jsxs("div", {
            className: "ctl-fbar",
            children: [
              t.jsx("div", {
                className: "ctl-socials",
                children: n.map((M, T) =>
                  t.jsx(
                    "a",
                    {
                      href: M.href,
                      "aria-label": M.label ?? M.kind,
                      target: /^https?:/.test(M.href) ? "_blank" : void 0,
                      rel: /^https?:/.test(M.href) ? "noreferrer" : void 0,
                      children: t.jsx(S, { name: M.kind, size: 18 }),
                    },
                    T,
                  ),
                ),
              }),
              h &&
                t.jsxs("div", {
                  className: "ctl-swatches",
                  role: "radiogroup",
                  "aria-label": "Printed in",
                  children: [
                    t.jsx("span", { children: "Printed in" }),
                    oe.map((M) => {
                      const T = xt[M];
                      return t.jsx(
                        "button",
                        {
                          type: "button",
                          role: "radio",
                          "aria-checked": x === M,
                          "aria-label": T.label,
                          title: T.label,
                          className: "ctl-swatch",
                          style: { background: T.ink },
                          onClick: () => m(M),
                        },
                        M,
                      );
                    }),
                  ],
                }),
              t.jsxs("div", {
                className: "ctl-legal",
                children: [
                  i.map((M, T) =>
                    t.jsx(
                      "a",
                      {
                        href: M.href,
                        onClick: (U) => g(M.href, U),
                        children: M.label,
                      },
                      T,
                    ),
                  ),
                  t.jsxs("button", {
                    type: "button",
                    className: "ctl-top",
                    onClick: v,
                    children: [t.jsx(S, { name: "arrow", size: 14 }), "Top"],
                  }),
                ],
              }),
            ],
          }),
          t.jsx("p", {
            style: {
              paddingBottom: 28,
              fontSize: 12,
              color: "var(--ctl-soft)",
            },
            children: d,
          }),
        ],
      }),
    ],
  });
}
function us({
  brand: e = "Hesper & Co.",
  monogram: a,
  logo: s,
  nav: r = be,
  cta: l = { label: "Get started", href: "#contact" },
  hero: c,
  clients: n = ke,
  clientsLabel: i = "Trusted by institutions since 1912",
  about: d,
  solutionsCopy: x,
  solutions: m = Ne,
  servicesCopy: h,
  services: p = Le,
  pressCopy: f,
  press: g = We,
  notes: v = Ae,
  contactBand: j,
  contact: y,
  tagline:
    k = "Designing durable strategies that inspire, engage and leave a lasting mark.",
  columns: L = Ve,
  newsletter: F,
  socials: V = Se,
  legal: Z = Te,
  copyright: it,
  palette: M = "cobalt",
  ink: T,
  paper: U,
  theme: nt = "auto",
  paletteSwitcher: ct = !0,
  intro: It = !0,
  onSubscribe: Dt,
  height: Ut = "100svh",
  className: _t = "",
}) {
  const ot = u.useId().replace(/[^a-zA-Z0-9_-]/g, ""),
    Q = u.useRef(null),
    [R, Qt] = u.useState(!1),
    [dt, Xt] = u.useState(null),
    [Yt, Gt] = u.useState(!1),
    [yt, Kt] = u.useState(null),
    [X, tt] = u.useState(!1),
    $t = { ...ye, ...c },
    Jt = { ...we, ...d },
    te = { ...Me, ...x },
    ee = { ...Ce, ...h },
    se = { ...He, ...f },
    ae = { ...Ze, ...j },
    re = { ...ze, ...y },
    le = { ...Ee, ...F },
    kt = dt ? Ht(dt) : Ht(M, T, U),
    ie = (a || e.trim().charAt(0) || "H").charAt(0),
    wt = s ?? t.jsx(Tt, {}),
    D = (b) => ot + "-" + b;
  (u.useEffect(() => {
    var W;
    const b = window.matchMedia("(prefers-reduced-motion: reduce)"),
      N = () => Qt(b.matches);
    return (
      N(),
      (W = b.addEventListener) == null || W.call(b, "change", N),
      () => {
        var E;
        return (E = b.removeEventListener) == null
          ? void 0
          : E.call(b, "change", N);
      }
    );
  }, []),
    u.useEffect(() => {
      let b = 0;
      const N = () => {
        b ||
          (b = requestAnimationFrame(() => {
            b = 0;
            const W = Q.current;
            Gt(!!W && W.getBoundingClientRect().top < -8);
          }));
      };
      return (
        N(),
        window.addEventListener("scroll", N, { passive: !0 }),
        () => {
          (window.removeEventListener("scroll", N), cancelAnimationFrame(b));
        }
      );
    }, []),
    u.useEffect(() => {
      const b = Q.current;
      if (!b || typeof IntersectionObserver > "u") return;
      const N = Array.from(b.querySelectorAll("[data-sec]")),
        W = new IntersectionObserver(
          (E) => {
            for (const z of E)
              z.isIntersecting && Kt(z.target.dataset.sec ?? null);
          },
          { rootMargin: "-45% 0px -50% 0px" },
        );
      return (N.forEach((E) => W.observe(E)), () => W.disconnect());
    }, []),
    Bt(() => {
      const b = Q.current;
      if (!b || R || typeof IntersectionObserver > "u") return;
      const W = Array.from(b.querySelectorAll("[data-rv]")).filter(
        (z) => z.getBoundingClientRect().top > window.innerHeight * 0.92,
      );
      W.forEach((z) => z.classList.add("ctl-pre"));
      const E = new IntersectionObserver(
        (z) => {
          for (const Nt of z) {
            if (!Nt.isIntersecting) continue;
            const pt = Nt.target;
            (pt.classList.add("ctl-rv"),
              pt.classList.remove("ctl-pre"),
              E.unobserve(pt));
          }
        },
        { rootMargin: "0px 0px -6% 0px" },
      );
      return (
        W.forEach((z) => E.observe(z)),
        () => {
          (E.disconnect(), W.forEach((z) => z.classList.remove("ctl-pre")));
        }
      );
    }, [R]),
    u.useEffect(() => {
      if (!X) return;
      const b = (N) => {
        N.key === "Escape" && tt(!1);
      };
      return (
        window.addEventListener("keydown", b),
        () => window.removeEventListener("keydown", b)
      );
    }, [X]));
  const Mt = () => {
      var b;
      return (b = Q.current) == null
        ? void 0
        : b.scrollIntoView({ behavior: R ? "auto" : "smooth", block: "start" });
    },
    B = (b, N) => {
      var z;
      if (!b.startsWith("#")) return;
      const W = b.slice(1);
      if (W === "" || W === "top") {
        (N == null || N.preventDefault(), tt(!1), Mt());
        return;
      }
      const E =
        (z = Q.current) == null
          ? void 0
          : z.querySelector('[data-sec="' + W + '"]');
      E &&
        (N == null || N.preventDefault(),
        tt(!1),
        E.scrollIntoView({ behavior: R ? "auto" : "smooth", block: "start" }));
    },
    // ne = new Date().getFullYear(),
    ne = useCurrentYear(),
    ce = { "--ctl-ib": kt.ink, "--ctl-pb": kt.paper, minHeight: Ut };
  return t.jsxs("div", {
    ref: Q,
    className: "ctl-root " + _t,
    "data-theme": nt,
    style: ce,
    children: [
      t.jsx("style", { children: Re }),
      t.jsx(Pe, { uid: ot }),
      t.jsxs(I.Provider, {
        value: { uid: ot, reduced: R },
        children: [
          t.jsxs("header", {
            className: "ctl-nav",
            "data-scrolled": Yt,
            children: [
              t.jsxs("div", {
                className: "ctl-wrap ctl-navin",
                children: [
                  t.jsxs("a", {
                    className: "ctl-brand",
                    href: "#top",
                    onClick: (b) => B("#top", b),
                    "aria-label": e + ", back to top",
                    children: [wt, t.jsx("span", { children: e })],
                  }),
                  t.jsx("nav", {
                    className: "ctl-links",
                    "aria-label": "Main",
                    children: r.map((b, N) =>
                      t.jsx(
                        "a",
                        {
                          className: "ctl-link",
                          href: b.href,
                          "aria-current":
                            yt !== null && b.href === "#" + yt
                              ? "true"
                              : void 0,
                          onClick: (W) => B(b.href, W),
                          children: b.label,
                        },
                        N,
                      ),
                    ),
                  }),
                  l &&
                    t.jsx("a", {
                      className: "ctl-btn ctl-navcta",
                      href: l.href,
                      onClick: (b) => B(l.href, b),
                      children: t.jsx("span", { children: l.label }),
                    }),
                  t.jsx("button", {
                    type: "button",
                    className: "ctl-burger",
                    "aria-expanded": X,
                    "aria-controls": D("menu"),
                    "aria-label": X ? "Close menu" : "Open menu",
                    onClick: () => tt((b) => !b),
                    children: t.jsx(S, {
                      name: X ? "close" : "menu",
                      size: 20,
                    }),
                  }),
                ],
              }),
              X &&
                t.jsx("div", {
                  className: "ctl-menu",
                  id: D("menu"),
                  children: t.jsxs("nav", {
                    className: "ctl-wrap",
                    "aria-label": "Mobile",
                    children: [
                      r.map((b, N) =>
                        t.jsxs(
                          "a",
                          {
                            href: b.href,
                            onClick: (W) => B(b.href, W),
                            children: [
                              t.jsxs("small", { children: [K(N + 1), "."] }),
                              b.label,
                            ],
                          },
                          N,
                        ),
                      ),
                      l &&
                        t.jsxs("a", {
                          href: l.href,
                          onClick: (b) => B(l.href, b),
                          children: [
                            t.jsx("small", { children: "→" }),
                            l.label,
                          ],
                        }),
                    ],
                  }),
                }),
            ],
          }),
          t.jsxs("main", {
            children: [
              t.jsx(es, {
                copy: $t,
                intro: It,
                reduced: R,
                go: B,
                mark: t.jsx("span", {
                  style: { color: "var(--ctl-ink)", display: "inline-flex" },
                  children: s ?? t.jsx(Tt, { size: 30 }),
                }),
              }),
              t.jsx(ss, { clients: n, label: i, reduced: R }),
              t.jsx(ls, { copy: Jt, reduced: R, id: D("about") }),
              t.jsx(ns, {
                copy: te,
                items: m,
                brand: e,
                letter: ie,
                id: D("solutions"),
                go: B,
              }),
              t.jsx(cs, { copy: ee, items: p, id: D("services") }),
              t.jsx(os, { copy: se, items: g, id: D("insights"), reduced: R }),
              t.jsx(ps, { notes: v, reduced: R, id: D("toile") }),
              t.jsx(hs, { copy: ae, notes: v, id: D("contact"), go: B }),
            ],
          }),
          t.jsx(ms, {
            brand: e,
            mark: wt,
            tagline: k,
            contact: re,
            columns: L,
            news: le,
            socials: V,
            legal: Z,
            copyright: it ?? "© " + ne + " " + e + " All rights reserved.",
            pal: dt ?? M,
            setPal: Xt,
            switcher: ct,
            onSubscribe: Dt,
            reduced: R,
            go: B,
            top: Mt,
          }),
        ],
      }),
    ],
  });
}
export { us as C };
