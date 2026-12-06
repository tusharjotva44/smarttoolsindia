import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig, cloudinaryCloudName, cloudinaryUploadPreset } from "./firebase-config.js";

const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
const $=id=>document.getElementById(id);
const loginPanel=$("loginPanel"),editorPanel=$("editorPanel");
const defaults={
 kicker:"POWERING BATTERY BUSINESSES",title:"Your battery business.",titleAccent:"Made simpler.",
 lead:"Battery Dealer is a store-management workspace built for battery and inverter businesses in India. Handle GST billing, inventory, old battery exchange, warranty, repairs, invoices and payments together in one place.",
 footnote:"Start with a 10-day free trial · One workspace for your store",bottomNote:"Google Play app available · App Store version coming soon",
 featureIcons:["▤","▣","↻","⌁","♙","ϟ","✦","▯"],features:[
  "GST Billing, Invoices & Payments","Inventory & Battery Serial Tracking","Old Battery Exchange Management","Warranty, Repairs & Service Records",
  "Staff Access Controls","Battery Finder & Inverter Load Calculator","10-Day Free Trial","Google Play App Available · App Store Coming Soon"
 ],
 images:[
  {url:"baatery.jpg",alt:"Battery Dealer dashboard screenshot"},{url:"image1.jpg",alt:"Battery Dealer feature screenshot 1"},{url:"image2.jpg",alt:"Battery Dealer feature screenshot 2"},
  {url:"image3.jpg",alt:"Battery Dealer feature screenshot 3"},{url:"appimage1.jpeg",alt:"Battery Dealer mobile app screenshot 1"},{url:"appimage2.jpeg",alt:"Battery Dealer mobile app screenshot 2"},{url:"appimage3.webp",alt:"Battery Dealer mobile app screenshot 3"}
 ],
 buttons:[{icon:"globe",text:"Visit BatteryDealer.in",url:"https://batterydealer.in/"},{icon:"battery",text:"Battery Finder",url:"https://batterydealer.in/public/battery-finder"},{icon:"calculator",text:"Load Calculator",url:"https://batterydealer.in/public/load-calculator"},{icon:"play",text:"Get Battery Dealer App",url:"https://play.google.com/store/apps/details?id=in.batterydealer.app"}],
 sliderSpeed:4,appearance:{backgroundColor:"#242326",accentColor:"#f97316",textColor:"#ffffff",descriptionColor:"#d0c9c5",headingSize:37,imageHeight:220,desktopLayout:"image-left",mobileOrder:"image-first",textAlign:"left",featureColumns:2,cardRadius:25,cardPadding:16}
};
let data=structuredClone(defaults);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function status(msg,error=false){$("editorStatus").textContent=msg;$("editorStatus").style.color=error?"#b42318":"#6e6870"}
function clone(v){return JSON.parse(JSON.stringify(v))}
function readForm(){
 data.kicker=$("kicker").value.trim();data.title=$("title").value.trim();data.titleAccent=$("titleAccent").value.trim();data.lead=$("lead").value.trim();data.footnote=$("footnote").value.trim();data.bottomNote=$("bottomNote").value.trim();
 data.sliderSpeed=Math.max(2,Math.min(30,Number($("sliderSpeed").value)||4));
 const featureRowsNow=[...$("featuresList").querySelectorAll("[data-feature]")];data.features=featureRowsNow.map(el=>el.querySelectorAll("input")[1].value.trim()).filter(Boolean);data.featureIcons=featureRowsNow.map(el=>el.querySelector("input").value.trim()||"✦");
 data.images=[...$("imagesList").querySelectorAll("[data-image]")].map(el=>({url:el.querySelector("input").value.trim(),alt:el.querySelector("input").dataset.alt||"Battery Dealer image"})).filter(x=>x.url);
 data.buttons=[...$("buttonsList").querySelectorAll("[data-button]")].map(el=>({icon:el.querySelector("[data-icon]").value,iconUrl:el.querySelector("[data-icon-url]").value.trim(),text:el.querySelector("[data-text]").value.trim(),url:el.querySelector("[data-url]").value.trim()})).filter(x=>x.text&&x.url).slice(0,4);
 data.appearance={backgroundColor:$("backgroundColor").value,accentColor:$("accentColor").value,textColor:$("textColor").value,descriptionColor:$("descriptionColor").value,headingSize:Number($("headingSize").value)||37,imageHeight:Number($("imageHeight").value)||220,desktopLayout:$("desktopLayout").value,mobileOrder:$("mobileOrder").value,textAlign:$("textAlign").value,featureColumns:Number($("featureColumns").value)||2,cardRadius:Number($("cardRadius").value)||0,cardPadding:Number($("cardPadding").value)||16};
}
function featureRows(){ $("featuresList").innerHTML="";data.features.forEach((value,i)=>{const row=document.createElement("div");row.className="admin-feature";row.dataset.feature="";row.innerHTML='<input aria-label="Feature icon" value="'+esc(data.featureIcons?.[i]||"✦")+'" maxlength="4"><input aria-label="Feature text" value="'+esc(value)+'"><div><button type="button" data-up>↑</button> <button type="button" data-down>↓</button> <button type="button" data-remove>Remove</button></div>';row.querySelector("[data-up]").onclick=()=>moveFeature(i,-1);row.querySelector("[data-down]").onclick=()=>moveFeature(i,1);row.querySelector("[data-remove]").onclick=()=>{readForm();data.features.splice(i,1);data.featureIcons.splice(i,1);featureRows();preview()};$("featuresList").append(row)})}
function moveFeature(i,d){readForm();const j=i+d;if(j<0||j>=data.features.length)return;[data.features[i],data.features[j]]=[data.features[j],data.features[i]];[data.featureIcons[i],data.featureIcons[j]]=[data.featureIcons[j],data.featureIcons[i]];featureRows();preview()}
function imageRows(){ $("imagesList").innerHTML="";data.images.forEach((img,i)=>{const row=document.createElement("div");row.className="admin-item";row.dataset.image="";row.innerHTML='<img src="'+esc(img.url)+'" alt=""><input aria-label="Image URL" value="'+esc(img.url)+'"><div><button type="button" data-up>↑</button> <button type="button" data-down>↓</button> <button type="button" data-remove>Remove</button></div>';row.querySelector("input").dataset.alt=img.alt||"Battery Dealer image";row.querySelector("[data-up]").onclick=()=>moveImage(i,-1);row.querySelector("[data-down]").onclick=()=>moveImage(i,1);row.querySelector("[data-remove]").onclick=()=>{readForm();data.images.splice(i,1);imageRows();preview()};row.querySelector("input").oninput=()=>{row.querySelector("img").src=row.querySelector("input").value;preview()};$("imagesList").append(row)})}
function moveImage(i,d){readForm();const j=i+d;if(j<0||j>=data.images.length)return;[data.images[i],data.images[j]]=[data.images[j],data.images[i]];imageRows();preview()}
function buttonRows(){
 $("buttonsList").innerHTML="";
 data.buttons.slice(0,4).forEach((b,i)=>{
  const row=document.createElement("div");row.className="admin-grid";row.dataset.button="";
  row.innerHTML='<div class="admin-field"><label>Built-in icon (fallback)</label><select data-icon><option value="globe">Website</option><option value="battery">Battery Finder</option><option value="calculator">Load Calculator</option><option value="play">Google Play</option></select></div><div class="admin-field"><label>Upload your own icon (PNG, JPG, WEBP, SVG)</label><input data-icon-file type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"><input data-icon-url type="hidden" value="'+esc(b.iconUrl||"")+'"><span class="admin-muted" data-icon-status>'+(b.iconUrl?"Custom icon uploaded":"Using built-in icon")+'</span></div><div class="admin-field"><label>Button text</label><input data-text value="'+esc(b.text)+'"></div><div class="admin-field"><label>Button URL</label><input data-url type="url" value="'+esc(b.url)+'"></div>';
  row.querySelector("[data-icon]").value=b.icon||defaults.buttons[i]?.icon||"globe";
  row.querySelector("[data-icon-file]").addEventListener("change",async e=>{
   const file=e.target.files?.[0];if(!file)return;
   if(!["image/png","image/jpeg","image/webp","image/svg+xml"].includes(file.type)){status("Icon must be PNG, JPG, WEBP or SVG.",true);e.target.value="";return}
   if(file.size>2*1024*1024){status("Icon must be 2 MB or smaller.",true);e.target.value="";return}
   try{
    status("Uploading button icon…");
    const body=new FormData();body.append("file",file);body.append("upload_preset",cloudinaryUploadPreset);body.append("folder","smart-tool/button-icons");
    const res=await fetch("https://api.cloudinary.com/v1_1/"+cloudinaryCloudName+"/image/upload",{method:"POST",body});
    const json=await res.json();if(!res.ok)throw new Error(json.error?.message||"Upload failed");
    row.querySelector("[data-icon-url]").value=json.secure_url;row.querySelector("[data-icon-status]").textContent="Custom icon uploaded";
    preview();status("Icon uploaded. Save Draft or Publish to keep it.");
   }catch(err){status("Icon upload failed: "+err.message,true)}finally{e.target.value=""}
  });
  $("buttonsList").append(row)
 })
}
function fillForm(){
 ["kicker","title","titleAccent","lead","footnote","bottomNote","sliderSpeed"].forEach(k=>$(k).value=data[k]??"");
 const a=data.appearance||defaults.appearance;Object.keys(defaults.appearance).forEach(k=>$(k).value=a[k]??defaults.appearance[k]);
 featureRows();imageRows();buttonRows();preview();
}
const buttonIcons={
 globe:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
 battery:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="17" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M20 10h2v5h-2M7 10v5m3-5v5m3-5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
 calculator:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.8" width="14" height="18.4" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="8" y="5.8" width="8" height="3" rx=".6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8.5 12.5h1m5 0h1m-7 3.5h1m5 0h1m-7 3.5h1m5 0h1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 2.9c-.4.3-.7.8-.7 1.5v15.2c0 .7.3 1.2.7 1.5L13 12 4.2 2.9Z" fill="#34A853"/><path d="m13 12 2.6-2.7 3.2 1.8c1 .6 1 1.3 0 1.9l-3.2 1.8L13 12Z" fill="#FBBC04"/><path d="M4.2 2.9 15.6 9.3 13 12 4.2 2.9Z" fill="#4285F4"/><path d="M4.2 21.1 15.6 14.7 13 12l-8.8 9.1Z" fill="#EA4335"/></svg>'
};
function preview(){
 readForm();
 ["backgroundColor","accentColor","textColor","descriptionColor"].forEach(id=>{const out=document.querySelector('[data-color-value="'+id+'"]');if(out){const value=$(id).value.toUpperCase();out.textContent=value;out.style.setProperty("--swatch",value)}});
 const a=data.appearance,images=data.images.length?data.images:[{url:"",alt:"No image"}];
 const imageOrder=a.desktopLayout==="image-right"?2:1,copyOrder=a.desktopLayout==="image-right"?1:2;
 const imageHtml=images.map(x=>'<div class="bd-ad-slide"><img src="'+esc(x.url)+'" alt="'+esc(x.alt)+'" style="height:'+a.imageHeight+'px"></div>').join("");
 const featureHtml=data.features.map((x,i)=>'<div class="bd-ad-point"><span class="bd-ad-point-icon">'+esc(data.featureIcons?.[i]||"✦")+'</span>'+esc(x)+'</div>').join("");
 const buttonHtml=data.buttons.slice(0,4).map((b,i)=>'<a class="bd-ad-btn" href="'+esc(b.url)+'" target="_blank" rel="noopener">'+(b.iconUrl?'<img src="'+esc(b.iconUrl)+'" alt="" style="width:20px;height:20px;object-fit:contain">':(buttonIcons[b.icon||defaults.buttons[i]?.icon]||buttonIcons.globe))+' '+esc(b.text)+' <span aria-hidden="true">↗</span></a>').join("");
 $("preview").innerHTML='<style>@media(max-width:760px){.admin-preview .bd-ad-shell{grid-template-columns:1fr!important}.admin-preview .bd-ad-visual{order:'+(a.mobileOrder==="text-first"?2:1)+'!important}.admin-preview .bd-ad-copy{order:'+(a.mobileOrder==="text-first"?1:2)+'!important}}</style><section class="bd-ad-section"><div class="bd-ad-shell" style="background:'+esc(a.backgroundColor)+' !important;grid-template-columns:'+(a.desktopLayout==="stacked"?'1fr':a.desktopLayout==="image-right"?'1.08fr 1fr':'1fr 1.08fr')+';border-radius:'+a.cardRadius+'px;padding:'+a.cardPadding+'px"><div class="bd-ad-visual" style="order:'+imageOrder+'"><div class="bd-ad-slider"><div class="bd-ad-track">'+imageHtml+'</div></div></div><div class="bd-ad-copy" style="order:'+copyOrder+';text-align:'+esc(a.textAlign)+'"><span class="bd-ad-kicker">'+esc(data.kicker)+'</span><h2 style="font-size:'+a.headingSize+'px;color:'+esc(a.textColor)+' !important">'+esc(data.title)+'<br><span style="color:'+esc(a.accentColor)+' !important">'+esc(data.titleAccent)+'</span></h2><p class="bd-ad-lead" style="color:'+esc(a.descriptionColor)+' !important">'+esc(data.lead)+'</p><div class="bd-ad-points" style="grid-template-columns:repeat('+a.featureColumns+',minmax(0,1fr))">'+featureHtml+'</div><p class="bd-ad-footnote">'+esc(data.footnote)+'</p><div class="bd-ad-actions">'+buttonHtml+'</div></div></div></section>';
}
function bindLive(){["kicker","title","titleAccent","lead","footnote","bottomNote","sliderSpeed","backgroundColor","accentColor","textColor","descriptionColor","headingSize","imageHeight","desktopLayout","mobileOrder","textAlign","featureColumns","cardRadius","cardPadding"].forEach(id=>$(id).addEventListener("input",preview));$("featuresList").addEventListener("input",preview);$("buttonsList").addEventListener("input",preview)}
async function loadDraft(){const snap=await getDoc(doc(db,"ads","draft"));data=snap.exists()?{...clone(defaults),...snap.data(),appearance:{...defaults.appearance,...(snap.data().appearance||{})}}:clone(defaults);fillForm();status(snap.exists()?"Saved draft loaded.":"No saved draft yet. Default ad content loaded.");}
async function saveDraft(){readForm();if(!data.title||!data.lead||!data.images.length){status("Add a heading, description and at least one image before saving.",true);return}await setDoc(doc(db,"ads","draft"),{...data,updatedAt:serverTimestamp()});status("Draft saved. The live website has not changed.");}
async function publish(){readForm();if(!data.title||!data.lead||!data.images.length||!data.buttons.length){status("Add a heading, description, at least one image and one button before publishing.",true);return}if(!confirm("Publish this advertisement to the live Smart Tool website?"))return;await setDoc(doc(db,"ads","live"),{...data,publishedAt:serverTimestamp()});await setDoc(doc(db,"ads","draft"),{...data,updatedAt:serverTimestamp()});status("Published successfully. The live website will show the new advertisement.");}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();$("loginStatus").textContent="Signing in…";try{await signInWithEmailAndPassword(auth,$("loginEmail").value,$("loginPassword").value)}catch(err){$("loginStatus").textContent=err.code==="auth/invalid-credential"?"Email or password is incorrect.":err.message}});
$("logoutBtn").onclick=()=>signOut(auth);
$("saveDraft").onclick=()=>saveDraft().catch(e=>status(e.message,true));
$("publishAd").onclick=()=>publish().catch(e=>status(e.message,true));
$("reloadDraft").onclick=()=>loadDraft().catch(e=>status(e.message,true));
$("addFeature").onclick=()=>{readForm();data.features.push("New feature");data.featureIcons=data.featureIcons||data.features.map(()=>"✦");data.featureIcons.push("✦");featureRows();bindLive();preview()};
$("imageUpload").addEventListener("change",async e=>{const files=[...e.target.files];if(!files.length)return;status("Uploading images…");for(const file of files){try{const body=new FormData();body.append("file",file);body.append("upload_preset",cloudinaryUploadPreset);const res=await fetch("https://api.cloudinary.com/v1_1/"+cloudinaryCloudName+"/image/upload",{method:"POST",body});const json=await res.json();if(!res.ok)throw new Error(json.error?.message||"Upload failed");readForm();data.images.push({url:json.secure_url,alt:file.name});imageRows();preview()}catch(err){status("Image upload failed: "+err.message,true);return}}status("Image upload complete.");e.target.value=""});
for(const id of ["kicker","title","titleAccent","lead","footnote","sliderSpeed","backgroundColor","accentColor","textColor","descriptionColor","headingSize","imageHeight","desktopLayout","mobileOrder","textAlign","featureColumns","cardRadius","cardPadding"]){$(id).addEventListener("input",preview);$(id).addEventListener("change",preview)}
$("featuresList").addEventListener("input",preview);$("buttonsList").addEventListener("input",preview);
onAuthStateChanged(auth,async user=>{if(user){loginPanel.classList.add("admin-hidden");editorPanel.classList.remove("admin-hidden");try{await loadDraft()}catch(e){status(e.message,true)}}else{editorPanel.classList.add("admin-hidden");loginPanel.classList.remove("admin-hidden")}});
