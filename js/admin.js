import {auth,db,firebaseConfigured} from "./firebase.js";
import {onAuthStateChanged,signInWithEmailAndPassword,signOut} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {collection,addDoc,getDocs,doc,updateDoc,deleteDoc,serverTimestamp,query,orderBy} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const $=id=>document.getElementById(id),loginPanel=$("loginPanel"),dashboard=$("dashboard"),loginMsg=$("loginMessage"),articleMsg=$("articleMessage"),list=$("articleList");
let articles=[];
const val=id=>$(id).value.trim();
function msg(el,text,ok=false){el.textContent=text;el.style.color=ok?"#217346":"#a52d2d";}
function reset(){ $("articleForm").reset();$("articleId").value="";$("author").value="Mayank Singh";$("formTitle").textContent="Create an article";articleMsg.textContent="";}
function payload(status){return {title:val("title"),summary:val("summary"),category:val("category"),author:val("author"),imageUrl:val("imageUrl"),content:val("content"),status,updatedAt:serverTimestamp()};}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
 $("total").textContent=articles.length;$("published").textContent=articles.filter(a=>a.status==="published").length;$("drafts").textContent=articles.filter(a=>a.status==="draft").length;
 list.innerHTML=articles.length?articles.map(a=>`<article class="adminarticle"><h3>${esc(a.title)}</h3><p>${esc(a.category)} · ${esc(a.status)} · ${esc(a.author)}</p><button class="smallbtn" data-act="edit" data-id="${a.id}">Edit</button><button class="smallbtn" data-act="toggle" data-id="${a.id}">${a.status==="published"?"Move to draft":"Publish"}</button><button class="smallbtn danger" data-act="delete" data-id="${a.id}">Delete</button></article>`).join(""):"<p class='muted'>No stories yet. Create your first article.</p>";
}
async function refresh(){try{const s=await getDocs(query(collection(db,"articles"),orderBy("createdAt","desc")));articles=s.docs.map(d=>({id:d.id,...d.data()}));render();}catch(e){list.textContent=`Could not load articles: ${e.message}`;}}
async function emailNotice(a){
 // Optional EmailJS: Gmail service + template must be configured here.
 const PUBLIC_KEY="PASTE_EMAILJS_PUBLIC_KEY",SERVICE_ID="PASTE_EMAILJS_SERVICE_ID",TEMPLATE_ID="PASTE_EMAILJS_TEMPLATE_ID";
 if([PUBLIC_KEY,SERVICE_ID,TEMPLATE_ID].some(x=>x.startsWith("PASTE_")))return "EmailJS not configured yet; no email was sent.";
 try{
  const {default:emailjs}=await import("https://cdn.jsdelivr.net/npm/@emailjs/browser@4/+esm");
  await emailjs.send(SERVICE_ID,TEMPLATE_ID,{article_title:a.title,article_category:a.category,article_author:a.author,article_url:location.href.replace(/admin\.html.*$/,"")+`article.html`},{publicKey:PUBLIC_KEY});
  return "Gmail notification sent.";
 }catch(e){console.error(e);return "Article published, but email failed. Check EmailJS settings.";}
}
async function save(status){
 const p=payload(status),id=val("articleId");
 if(!p.title||!p.summary||!p.author||!p.content){msg(articleMsg,"Complete the headline, summary, author and article content.");return;}
 try{
  if(id){if(status==="published"&&!articles.find(a=>a.id===id)?.publishedAt)p.publishedAt=serverTimestamp();await updateDoc(doc(db,"articles",id),p);}
  else{p.createdAt=serverTimestamp();if(status==="published")p.publishedAt=serverTimestamp();await addDoc(collection(db,"articles"),p);}
  let result=status==="published"?"Article published. ":"Draft saved. ";if(status==="published")result+=await emailNotice(p);
  msg(articleMsg,result,true);reset();await refresh();
 }catch(e){console.error(e);msg(articleMsg,`Save failed: ${e.message}`);}
}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();if(!firebaseConfigured){msg(loginMsg,"Add Firebase configuration in js/firebase.js first.");return;}try{await signInWithEmailAndPassword(auth,val("loginEmail"),val("loginPassword"));msg(loginMsg,"Signed in.",true);}catch(err){msg(loginMsg,`Login failed: ${err.message}`);}});
$("logout").addEventListener("click",()=>signOut(auth));
onAuthStateChanged(auth,async user=>{if(user){loginPanel.classList.add("hidden");dashboard.classList.remove("hidden");await refresh();}else{loginPanel.classList.remove("hidden");dashboard.classList.add("hidden");}});
$("articleForm").addEventListener("submit",e=>{e.preventDefault();save("published");});
$("saveDraft").addEventListener("click",()=>save("draft"));$("clear").addEventListener("click",reset);
list.addEventListener("click",async e=>{
 const b=e.target.closest("button[data-act]");if(!b)return;const a=articles.find(x=>x.id===b.dataset.id);if(!a)return;
 try{
  if(b.dataset.act==="edit"){ $("articleId").value=a.id;$("title").value=a.title||"";$("summary").value=a.summary||"";$("category").value=a.category||"Campus";$("author").value=a.author||"";$("imageUrl").value=a.imageUrl||"";$("content").value=a.content||"";$("formTitle").textContent="Edit article";window.scrollTo({top:0,behavior:"smooth"});}
  if(b.dataset.act==="toggle"){const next=a.status==="published"?"draft":"published";const p={status:next,updatedAt:serverTimestamp()};if(next==="published")p.publishedAt=serverTimestamp();await updateDoc(doc(db,"articles",a.id),p);if(next==="published")msg(articleMsg,"Article published. "+await emailNotice(a),true);await refresh();}
  if(b.dataset.act==="delete"&&confirm(`Delete "${a.title}"?`)){await deleteDoc(doc(db,"articles",a.id));await refresh();}
 }catch(err){msg(articleMsg,`Action failed: ${err.message}`);}
});
