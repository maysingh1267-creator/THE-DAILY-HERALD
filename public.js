import {db,firebaseConfigured} from "./firebase.js";
import {collection,getDocs,query,where,orderBy} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const $=id=>document.getElementById(id),grid=$("grid"),featured=$("featured"),status=$("status"),empty=$("empty"),search=$("search"),loadMore=$("loadMore");
let stories=[],category="All",visibleCount=12;

// Curated starter headlines researched for 5 December 2026.
// These are editorial summaries with links to the original reporting, not copied articles.
const starterStories = [
 {id:"starter-1",category:"India",title:"Government launches free online portal for job and entrance exam preparation",summary:"The Exam Prep Karo portal offers learning and preparation support, including an NCERT-developed aptitude test for students in Classes IX and X.",author:"THE DAILY HERALD DESK",publishedAt:"2026-12-05T08:00:00+05:30",sourceName:"The Indian Express",sourceUrl:"https://indianexpress.com/article/india/"},
 {id:"starter-2",category:"India",title:"Ladakh local body polls record 71.85% voter turnout",summary:"Polling across the region's hill council constituencies recorded a turnout of 71.85%, with counting scheduled for December 6.",author:"THE DAILY HERALD DESK",publishedAt:"2026-12-05T08:00:00+05:30",sourceName:"The Indian Express",sourceUrl:"https://indianexpress.com/article/india/"},
 {id:"starter-3",category:"India",title:"Congress and BJP workers clash during a protest in Dehradun",summary:"A political protest outside the BJP headquarters in Dehradun escalated into a clash, according to reports from the city.",author:"THE DAILY HERALD DESK",publishedAt:"2026-12-05T08:00:00+05:30",sourceName:"The Indian Express",sourceUrl:"https://indianexpress.com/article/india/"},
 {id:"starter-4",category:"India",title:"India-chaired multilateral body releases its first governance index",summary:"The newly released index places India at rank 52, according to a report published by The Indian Express.",author:"THE DAILY HERALD DESK",publishedAt:"2026-12-05T08:00:00+05:30",sourceName:"The Indian Express",sourceUrl:"https://indianexpress.com/article/india/"},
 {id:"starter-5",category:"India",title:"IMD warns of dense fog in parts of north India",summary:"The India Meteorological Department reported dense to very dense fog in isolated pockets of Punjab and Haryana, and issued weather guidance for December 5.",author:"THE DAILY HERALD DESK",publishedAt:"2026-12-05T08:00:00+05:30",sourceName:"India Meteorological Department",sourceUrl:"https://internal.imd.gov.in/press_release/20261204_pr_5549.pdf"},
 {id:"starter-6",category:"Sports",title:"Gukesh and Sindarov draw Game 9 in the World Championship",summary:"The ninth game in Geneva ended in a draw, with Javokhir Sindarov maintaining his lead over India's world champion D. Gukesh.",author:"THE DAILY HERALD DESK",publishedAt:"2026-12-05T08:00:00+05:30",sourceName:"The Indian Express",sourceUrl:"https://indianexpress.com/article/sports/chess/world-chess-championship-game-9-live-gukesh-javokhir-sindarov-10991888/"},
 {id:"starter-7",category:"Sports",title:"Big Bash League takes its 2026–27 opening match to Chennai",summary:"Melbourne Renegades and Perth Scorchers are scheduled to open the season in Chennai on December 12, as the league looks to expand its reach.",author:"THE DAILY HERALD DESK",publishedAt:"2026-12-05T08:00:00+05:30",sourceName:"The Indian Express",sourceUrl:"https://indianexpress.com/article/sports/cricket/big-bash-league-bbl-chennai-phil-rigby-game-plan-beyond-cricket-10992200/"},
 {id:"starter-8",category:"Technology",title:"Tech companies back stronger post-quantum security preparation",summary:"Major technology firms have backed guidance encouraging organisations to prepare for post-quantum encryption standards.",author:"THE DAILY HERALD DESK",publishedAt:"2026-12-05T08:00:00+05:30",sourceName:"Associated Press",sourceUrl:"https://apnews.com/article/ai-artificial-intelligence-encryption-security-a3b2a091e71e6ab8c166fe07f1cbe0cf"},
 {id:"starter-9",category:"World",title:"France and Baltic states coordinate efforts against foreign interference",summary:"France, Estonia, Latvia and Lithuania have agreed to coordinate efforts against information manipulation and foreign interference, according to reporting.",author:"THE DAILY HERALD DESK",publishedAt:"2026-12-05T08:00:00+05:30",sourceName:"The Times of India",sourceUrl:"https://timesofindia.indiatimes.com/india/latest-india-world-news-live-updates-today-breaking-news-december-5/liveblog/136464788.cms"},
 {id:"starter-10",category:"India",title:"Vande Bharat Sleeper reports 106.5% occupancy in its first month",summary:"Railway data cited in a report showed the Varanasi–New Delhi Vande Bharat Sleeper service recorded 106.5% occupancy in its first month.",author:"THE DAILY HERALD DESK",publishedAt:"2026-12-05T08:00:00+05:30",sourceName:"The Indian Express",sourceUrl:"https://indianexpress.com/article/india/vande-bharat-sleeper-106-5-percent-occupancy-varanasi-delhi-10989742/"}
];
const storyUrl = story => story.sourceUrl || `article.html?id=${encodeURIComponent(story.id)}`;

$("year").textContent=new Date().getFullYear();
$("todayDate").textContent=new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date=v=>{let d=v?.toDate?v.toDate():v?new Date(v):null;return d&&!isNaN(d)?d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"Recently";};
const iconFor=c=>({Campus:"✳",India:"◈",World:"◎",Technology:"⌘",Sports:"⚡",Entertainment:"✦",Brand:"✳"}[c]||"✳");
function render(){
 const term=search.value.trim().toLowerCase();
 const found=stories.filter(a=>(category==="All"||a.category===category)&&(!term||`${a.title} ${a.summary} ${a.content} ${a.author} ${a.sourceName}`.toLowerCase().includes(term)));
 const lead=found[0];
 if(lead){
  featured.innerHTML=`<article class="featured-story"><div class="feature-copy"><span class="feature-tag">${esc(lead.category||"News")}</span><h2>${esc(lead.title)}</h2><p>${esc(lead.summary)}</p><div class="feature-meta">BY ${esc(lead.author||"NEWSROOM")} &nbsp;·&nbsp; ${date(lead.publishedAt||lead.createdAt)}</div><a class="read-story" href="${esc(storyUrl(lead))}" ${lead.sourceUrl?'target="_blank" rel="noopener noreferrer"':""}>READ FULL STORY ↗</a></div><div class="feature-visual">${lead.imageUrl?`<img src="${esc(lead.imageUrl)}" alt="${esc(lead.title)}">`:`<div class="visual-orbit"></div><div class="visual-spark">${iconFor(lead.category)}</div><span class="visual-caption">THE DAILY HERALD / ${esc(lead.category||"NEWS")}</span>`}</div></article>`;
 }else{
  featured.innerHTML=`<article class="featured-story"><div class="feature-copy"><span class="feature-tag">THE DAILY HERALD</span><h2>Stories that keep you connected.</h2><p>Fresh reporting, campus voices and perspectives from the world around us.</p></div><div class="feature-visual"><div class="visual-orbit"></div><div class="visual-spark">✳</div><span class="visual-caption">INDEPENDENT. INFORMED. IN-DEPTH.</span></div></article>`;
 }
 const remaining=found.slice(lead?1:0),shown=remaining.slice(0,visibleCount);
 grid.innerHTML=shown.map(a=>`<article class="story-row">${a.imageUrl?`<img class="story-thumb" src="${esc(a.imageUrl)}" alt="${esc(a.title)}" loading="lazy">`:`<div class="story-thumb-placeholder">${iconFor(a.category)}</div>`}<div class="story-body"><span class="story-category">${esc(a.category||"News")}</span><h3><a href="${esc(storyUrl(a))}" ${a.sourceUrl?'target="_blank" rel="noopener noreferrer"':""}>${esc(a.title)}</a></h3><p>${esc(a.summary)}</p><div class="story-meta"><span>BY ${esc(a.author||"NEWSROOM")}</span><span>${date(a.publishedAt||a.createdAt)}</span></div>${a.sourceName?`<div class="source-credit">SOURCE: ${esc(a.sourceName)} · <a href="${esc(a.sourceUrl)}" target="_blank" rel="noopener noreferrer">ORIGINAL REPORT ↗</a></div>`:""}</div></article>`).join("");
 empty.classList.toggle("hidden",found.length!==0);loadMore.classList.toggle("hidden",remaining.length<=visibleCount);
 $("listingTitle").textContent=category==="All"?"LATEST STORIES":`${category.toUpperCase()} STORIES`;
 $("status").classList.remove("hidden");
}
async function load(){
 if(!firebaseConfigured || !db){
  stories=[...starterStories];
  status.textContent="EDITORIAL EDITION · 5 DECEMBER 2026 · 10 CURATED HEADLINES";
  status.classList.remove("hidden");
  render();
  return;
 }
 try{
  const q=query(collection(db,"articles"),where("status","==","published"),orderBy("publishedAt","desc"));
  const snap=await getDocs(q);
  const liveStories=snap.docs.map(d=>({id:d.id,...d.data()}));
  const liveIds=new Set(liveStories.map(s=>s.id));
  stories=[...liveStories,...starterStories.filter(s=>!liveIds.has(s.id))]
    .sort((a,b)=>new Date(b.publishedAt?.toDate?.()||b.publishedAt||b.createdAt||0)-new Date(a.publishedAt?.toDate?.()||a.publishedAt||a.createdAt||0));
  status.textContent="LIVE NEWSROOM · PUBLISHED STORIES + EDITOR'S PICKS";
  status.classList.remove("hidden");
  render();
 }catch(e){
  console.error("Firebase newsroom load failed; showing the local editorial edition.",e);
  stories=[...starterStories];
  status.textContent="EDITORIAL EDITION · LIVE CONNECTION UNAVAILABLE · SHOWING CURATED HEADLINES";
  status.classList.remove("hidden");
  render();
 }
}
document.querySelectorAll("[data-category]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();document.querySelectorAll("[data-category]").forEach(x=>x.classList.remove("active"));a.classList.add("active");category=a.dataset.category;visibleCount=6;render();}));
$("searchBtn").addEventListener("click",()=>{visibleCount=6;render();});search.addEventListener("input",()=>{visibleCount=6;render();});search.addEventListener("keydown",e=>{if(e.key==="Enter"){visibleCount=6;render();}});
loadMore.addEventListener("click",()=>{visibleCount+=6;render();});
load();


/* ---------- UI interaction layer ---------- */
const sectionDescriptions = {
  Campus:"Campus reporting, student voices, university updates and events.",
  India:"The latest developments, ideas and conversations from across India.",
  World:"International headlines, global affairs and stories beyond borders.",
  Technology:"Innovation, digital culture, science and the future of technology.",
  Sports:"Competition, athletes, results and stories from the world of sport.",
  Entertainment:"Film, music, culture and the people shaping entertainment.",
  Brand:"Company news, campaigns, announcements and brand stories."
};
const navMega=$("navMega"), megaTitle=$("megaTitle"), megaDescription=$("megaDescription"), megaLinks=$("megaLinks"), megaAll=$("megaAll");
let closeMegaTimer;
function openMega(link){
  const section=link.dataset.category;
  if(!section || section==="All") return;
  clearTimeout(closeMegaTimer);
  document.querySelectorAll("[data-category]").forEach(a=>a.setAttribute("aria-expanded","false"));
  link.setAttribute("aria-expanded","true");
  megaTitle.textContent=section;
  megaDescription.textContent=sectionDescriptions[section]||"Explore the latest stories from this section.";
  const related=stories.filter(s=>s.category===section).slice(0,4);
  megaLinks.innerHTML=related.length
    ? related.map(s=>`<a href="${esc(storyUrl(s))}" ${s.sourceUrl?'target="_blank" rel="noopener noreferrer"':""}>${esc(s.title)}</a>`).join("")
    : `<a href="#" data-mega-filter="${esc(section)}">Latest ${esc(section)} stories <span>↗</span></a><a href="#" data-mega-filter="${esc(section)}">News and features <span>↗</span></a>`;
  megaAll.href="#";
  megaAll.onclick=e=>{e.preventDefault();selectCategory(section);closeMega();document.querySelector(".toolbar")?.scrollIntoView({behavior:"smooth",block:"start"});};
  navMega.classList.add("is-open");
}
function closeMega(){
  navMega?.classList.remove("is-open");
  document.querySelectorAll("[data-category]").forEach(a=>a.setAttribute("aria-expanded","false"));
}
function selectCategory(section){
  category=section;
  visibleCount=6;
  document.querySelectorAll("[data-category]").forEach(a=>{
    a.classList.toggle("active",a.dataset.category===section);
    a.setAttribute("aria-expanded","false");
  });
  render();
}
document.querySelectorAll(".nav-inner [data-category]").forEach(link=>{
  link.setAttribute("aria-haspopup",link.dataset.category==="All"?"false":"true");
  link.addEventListener("mouseenter",()=>openMega(link));
  link.addEventListener("focus",()=>openMega(link));
  link.addEventListener("click",e=>{
    e.preventDefault();
    selectCategory(link.dataset.category);
    if(link.dataset.category==="All") closeMega(); else openMega(link);
  });
});
navMega?.addEventListener("mouseenter",()=>clearTimeout(closeMegaTimer));
navMega?.addEventListener("mouseleave",()=>{closeMegaTimer=setTimeout(closeMega,180);});
document.querySelector(".nav-shell")?.addEventListener("mouseleave",()=>{closeMegaTimer=setTimeout(closeMega,220);});
navMega?.addEventListener("click",e=>{
  const target=e.target.closest("[data-mega-filter]");
  if(target){e.preventDefault();selectCategory(target.dataset.megaFilter);closeMega();}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMega();});

const mobileToggle=$("mobileNavToggle"), navLinks=$("categoryNavLinks");
mobileToggle?.addEventListener("click",()=>{
  const open=navLinks.classList.toggle("is-mobile-open");
  mobileToggle.setAttribute("aria-expanded",String(open));
  mobileToggle.innerHTML=`${open?"✕":"☰"} <span>${open?"CLOSE":"SECTIONS"}</span>`;
});

function setupReveal(){
  const targets=document.querySelectorAll(".intro-row,.toolbar,.featured-area,.list-heading,.story-row,.sidebar > *, .bottom-banner");
  targets.forEach((el,i)=>{
    if(el.classList.contains("js-reveal"))return;
    el.classList.add("js-reveal");
    if(i%4)el.dataset.revealDelay=String(i%4);
  });
  if(!("IntersectionObserver" in window)){
    targets.forEach(el=>el.classList.add("is-visible"));return;
  }
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
    });
  },{threshold:.08,rootMargin:"0px 0px -35px 0px"});
  targets.forEach(el=>observer.observe(el));
}
const progress=$("readingProgress");
function updateProgress(){
  const max=document.documentElement.scrollHeight-window.innerHeight;
  const amount=max>0?(window.scrollY/max)*100:0;
  if(progress)progress.style.width=`${Math.min(100,Math.max(0,amount))}%`;
}
window.addEventListener("scroll",updateProgress,{passive:true});
updateProgress();

document.addEventListener("click",e=>{
  const button=e.target.closest("button,.banner-button,.admin-link,.mega-all");
  if(!button || window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const rect=button.getBoundingClientRect(),size=Math.max(rect.width,rect.height);
  const ripple=document.createElement("span");
  ripple.className="ripple";
  ripple.style.width=ripple.style.height=`${size}px`;
  ripple.style.left=`${e.clientX-rect.left-size/2}px`;
  ripple.style.top=`${e.clientY-rect.top-size/2}px`;
  button.appendChild(ripple);
  setTimeout(()=>ripple.remove(),600);
});

const originalRender=render;
render=function(){
  originalRender();
  requestAnimationFrame(setupReveal);
};
requestAnimationFrame(setupReveal);


/* Newsletter/contact configuration. Replace with real contact details. */
const NEWSROOM_EMAIL = "msingh83904@gmail.com";
const NEWSROOM_PHONE = "7988736877";
const emailLink = $("contactEmailLink");
const emailText = $("contactEmailText");
const phoneLink = $("contactPhoneLink");
const phoneText = $("contactPhoneText");
if (emailLink && NEWSROOM_EMAIL !== "msingh83904@gmail.com") {
  emailLink.href = `mailto:${NEWSROOM_EMAIL}`;
  emailText.textContent = NEWSROOM_EMAIL;
  document.querySelectorAll('a[href="mailto:msingh83904@gmail.com"]').forEach(a=>a.href=`mailto:${NEWSROOM_EMAIL}`);
}
if (phoneLink && NEWSROOM_PHONE !== "7988736877") {
  const digits=NEWSROOM_PHONE.replace(/[^+\d]/g,"");
  phoneLink.href=`tel:${digits}`;
  phoneText.textContent=NEWSROOM_PHONE;
}
$("newsletterForm")?.addEventListener("submit",e=>{
  e.preventDefault();
  const email=$("subscriberEmail").value.trim();
  if(!email) return;
  if(NEWSROOM_EMAIL === "msingh83904@gmail.com"){
    $("newsletterFeedback").textContent="Please add your newsroom email in js/public.js before enabling subscriptions.";
    return;
  }
  const subject=encodeURIComponent("Newsletter subscription request");
  const body=encodeURIComponent(`Please add this email address to The Daily Herald newsletter: ${email}`);
  $("newsletterFeedback").textContent="Your email app is opening with a subscription request. Send the email to complete your request.";
  window.location.href=`mailto:${NEWSROOM_EMAIL}?subject=${subject}&body=${body}`;
});
