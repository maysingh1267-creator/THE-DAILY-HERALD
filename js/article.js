import {db,firebaseConfigured} from "./firebase.js";
import {doc,getDoc} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const status=document.getElementById("articleStatus"),view=document.getElementById("articleView");
document.getElementById("year").textContent=new Date().getFullYear();
async function load(){
 const id=new URLSearchParams(location.search).get("id");
 if(!id){status.textContent="No article selected. Return to the homepage.";return;}
 if(!firebaseConfigured){status.textContent="Add Firebase configuration in js/firebase.js.";return;}
 try{
  const snap=await getDoc(doc(db,"articles",id));
  if(!snap.exists()||snap.data().status!=="published"){status.textContent="This story is unavailable or has not been published.";return;}
  const a=snap.data();document.title=`${a.title} | The Daily Herald`;
  document.getElementById("category").textContent=a.category||"News";document.getElementById("title").textContent=a.title||"";
  document.getElementById("summary").textContent=a.summary||"";document.getElementById("author").textContent=`By ${a.author||"Newsroom"}`;
  const d=a.publishedAt?.toDate?a.publishedAt.toDate():null;document.getElementById("date").textContent=d?d.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}):"Recently";
  const img=document.getElementById("image");if(a.imageUrl){img.src=a.imageUrl;img.alt=a.title||"News image";img.classList.remove("hidden");}
  document.getElementById("content").textContent=a.content||"";status.classList.add("hidden");view.classList.remove("hidden");
 }catch(e){console.error(e);status.textContent=`Unable to load article: ${e.message}`;}
}
load();
