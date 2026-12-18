// Add your Supabase project URL and anon/publishable key below after creating the free project.
const SUPABASE_URL = "https://rqfsycvcdovflnjraigt.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_VQy2N6ORj2dKv92cZgxHPw_OSI_ya5e";
const configured = !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
const sampleQuestions = [
["I can usually identify what emotion I am feeling.", "EQ"],
["I notice when someone around me is uncomfortable, even if they do not say it.", "EQ"],
["I can stay calm when a discussion becomes tense.", "EQ"],
["I try to understand another person's point of view before responding.", "EQ"],
["I can accept constructive criticism without becoming defensive.", "EQ"],
["I recognise how my mood affects the decisions I make.", "EQ"],
["I find it easy to apologise when I have made a mistake.", "EQ"],
["I can manage frustration without taking it out on others.", "EQ"],
["I adjust the way I communicate depending on the person or situation.", "EQ"],
["I can tell when my assumptions may be affecting my judgement.", "EQ"],
["I enjoy solving puzzles or problems that require several steps.", "IQ"],
["I can identify patterns in numbers, shapes, or information.", "IQ"],
["I usually break a complex problem into smaller parts.", "IQ"],
["I can compare several possible solutions before choosing one.", "IQ"],
["I enjoy learning how systems or processes work.", "IQ"],
["I can follow a logical argument and spot inconsistencies.", "IQ"],
["I find it easy to understand charts, tables, or structured data.", "IQ"],
["I can estimate an answer before doing an exact calculation.", "IQ"],
["I look for evidence before accepting a claim as true.", "IQ"],
["I can learn a new rule or concept and apply it to a different problem.", "IQ"]
];
let questions=[], answers=Array(20).fill(null), current=0, participant="", ownResult=null;
const isAdmin = new URLSearchParams(location.search).has("admin");
function status(msg, bad=true){const el=$("status");if(el){el.textContent=msg;el.style.color=bad?"#b14b3e":"#147d78";}}
function show(el){el.classList.remove("hidden")} function hide(el){el.classList.add("hidden")}
function safe(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function loadQuestions(){
 if(db){const {data,error}=await db.from("questions").select("id,position,prompt,yes_type,no_type,active").eq("active",true).order("position");if(error)throw error;if(data?.length===20){questions=data;return;}}
 questions=sampleQuestions.map((q,i)=>({id:i+1,position:i+1,prompt:q[0],yes_type:q[1],no_type:q[1]==="EQ"?"IQ":"EQ",active:true}));
}
function renderQuestion(){
 const q=questions[current];$("progressLabel").textContent=`Question ${current+1} of 20`;$("progressPct").textContent=`${Math.round((current+1)/20*100)}%`;$("progressBar").style.width=`${(current+1)/20*100}%`;
 $("questionList").innerHTML=`<div class="q-card"><div class="q-number">QUESTION ${String(current+1).padStart(2,"0")}</div><div class="q-text">${safe(q.prompt)}</div><div class="choices">${["Yes","No"].map(v=>`<label class="choice"><input type="radio" name="answer" value="${v}" ${answers[current]===v?"checked":""}><span>${v}</span></label>`).join("")}</div></div>`;
 $("backBtn").disabled=current===0;$("nextBtn").classList.toggle("hidden",current===19);$("submitBtn").classList.toggle("hidden",current!==19);status("");
}
function saveCurrent(){const chosen=document.querySelector('input[name="answer"]:checked');if(chosen)answers[current]=chosen.value;return answers[current]!==null;}
function begin(){participant=$("participantName").value.trim();if(!participant){status("Please enter your name.");return;}if(!$("consent").checked){status("Please agree before continuing.");return;}hide($("setup"));show($("quiz"));renderQuestion();}
$("beginBtn").addEventListener("click",begin);
$("backBtn").addEventListener("click",()=>{saveCurrent();current=Math.max(0,current-1);renderQuestion();});
$("nextBtn").addEventListener("click",()=>{if(!saveCurrent()){status("Please select Yes or No to continue.");return;}current++;renderQuestion();});
$("quiz").addEventListener("submit",async e=>{e.preventDefault();if(!saveCurrent()){status("Please select Yes or No.");return;}if(answers.some(a=>a===null)){status("Please answer all 20 questions.");return;}
 const eq=questions.reduce((n,q,i)=>n+((answers[i]==="Yes"?q.yes_type:q.no_type)==="EQ"?1:0),0),iq=20-eq;
 const payload={participant_name:participant,answers:questions.map((q,i)=>({position:q.position,question:q.prompt,answer:answers[i],category:answers[i]==="Yes"?q.yes_type:q.no_type})),eq_score:eq,iq_score:iq,question_snapshot:questions.map(q=>({position:q.position,prompt:q.prompt,yes_type:q.yes_type,no_type:q.no_type}))};
 $("submitBtn").disabled=true;status("Submitting your answers…",false);
 if(!db){$("submitBtn").disabled=false;status("Website setup is not complete yet. The organiser must configure the database first.");return;}
 const {error}=await db.from("submissions").insert(payload);
 $("submitBtn").disabled=false;if(error){status("We could not save your response. Please try again.");return;}
 ownResult={eq,iq};hide($("quiz"));$("questionList").innerHTML="";$("result").innerHTML=`<div class="eyebrow">YOUR RESULT</div><div class="result-title">Thank you, ${safe(participant)}.</div><p class="muted">Your responses have been recorded successfully.</p><div class="scores"><div class="score"><small>EQ COUNT</small><strong>${eq}<em> / 20</em></strong><em>Emotional awareness mapping</em></div><div class="score iq"><small>IQ COUNT</small><strong>${iq}<em> / 20</em></strong><em>Logical thinking mapping</em></div></div><p class="result-note">These scores count how your answers map to the assessment's EQ and IQ categories. They are not IQ measurements, a clinical evaluation, or a scientifically validated psychometric result.</p><button class="btn secondary" onclick="location.href=location.pathname">Finish</button>`;show($("result"));status("");
});
$("shareBtn").addEventListener("click",async()=>{const url=location.href.split("?")[0].split("#")[0];const msg=`Try this 20-question EQ × IQ reflection assessment: ${url}`;if(navigator.share){try{await navigator.share({title:"EQ × IQ Reflection",text:msg,url});}catch(e){}}else{try{await navigator.clipboard.writeText(msg);alert("Share link copied.");}catch(e){alert(msg);}}});
async function admin(){
 document.querySelector("main").innerHTML=`<div class="admin-wrap"><div class="eyebrow">PRIVATE AREA</div><h1 style="font-size:42px">Admin dashboard</h1><p class="muted">Sign in with your authorised organiser account.</p><section class="admin-panel" id="loginPanel"><label>Email</label><input id="adminEmail" type="email" placeholder="Admin email"><label>Password</label><input id="adminPassword" type="password" placeholder="Password"><button class="btn primary" id="loginBtn">Sign in</button><p id="adminStatus" class="status"></p></section><div id="dashboard" class="hidden"></div></div>`;
 if(!db){$("adminStatus").textContent="Database setup is not complete. Follow README.md to configure Supabase.";return;}
 $("loginBtn").onclick=async()=>{const {error}=await db.auth.signInWithPassword({email:$("adminEmail").value,password:$("adminPassword").value});if(error){$("adminStatus").textContent=error.message;return;}await renderDashboard();};
 const {data:{session}}=await db.auth.getSession();if(session)await renderDashboard();
}
async function renderDashboard(){
 const {data:adminRow,error:adminErr}=await db.from("admin_users").select("user_id").eq("user_id",(await db.auth.getUser()).data.user.id).maybeSingle();
 if(adminErr||!adminRow){$("adminStatus").textContent="This account is not authorised as an admin.";await db.auth.signOut();return;}
 hide($("loginPanel"));const dash=$("dashboard");show(dash);
 const [{data:rows,error},{data:qs}]=await Promise.all([db.from("submissions").select("*").order("created_at",{ascending:false}),db.from("questions").select("*").order("position")]);
 if(error){dash.textContent=error.message;return;}
 const avg=(key)=>rows.length?(rows.reduce((s,r)=>s+Number(r[key]),0)/rows.length).toFixed(1):"0.0";
 const eqDom=rows.filter(r=>r.eq_score>r.iq_score).length,iqDom=rows.filter(r=>r.iq_score>r.eq_score).length;
 dash.innerHTML=`<div class="admin-actions"><button class="btn secondary" id="exportBtn">Export CSV ↓</button><button class="btn secondary" id="logoutBtn">Sign out</button></div><div class="admin-panel"><div class="scores"><div class="score"><small>SUBMISSIONS</small><strong>${rows.length}</strong></div><div class="score iq"><small>AVERAGE EQ / IQ</small><strong>${avg("eq_score")} / ${avg("iq_score")}</strong></div></div><p class="tiny">EQ-dominant: ${eqDom} · IQ-dominant: ${iqDom} · Ties: ${rows.length-eqDom-iqDom}</p></div><div class="admin-panel"><h2>Participant responses</h2><input id="filterName" placeholder="Search participant name"><div style="overflow:auto"><table class="admin-table"><thead><tr><th>Name</th><th>Submitted</th><th>EQ</th><th>IQ</th><th>Answers</th></tr></thead><tbody id="rowsBody"></tbody></table></div><div id="detail"></div></div><div class="admin-panel"><h2>Questions & scoring</h2><p class="tiny">Changes apply to future submissions only. Existing submissions retain their saved question and score snapshots.</p><div id="editQuestions"></div><button class="btn primary" id="saveQuestions">Save question settings</button></div>`;
 const drawRows=()=>{const term=$("filterName").value.toLowerCase();$("rowsBody").innerHTML=rows.filter(r=>r.participant_name.toLowerCase().includes(term)).map(r=>`<tr><td>${safe(r.participant_name)}</td><td>${new Date(r.created_at).toLocaleString()}</td><td>${r.eq_score}</td><td>${r.iq_score}</td><td><button class="btn secondary" data-id="${r.id}">View</button></td></tr>`).join("");document.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{const r=rows.find(x=>x.id===b.dataset.id);$("detail").innerHTML=`<h3>${safe(r.participant_name)} — detailed answers</h3>${(r.answers||[]).map(a=>`<p class="tiny">${a.position}. ${safe(a.question)} — <b>${safe(a.answer)}</b> (${safe(a.category)})</p>`).join("")}`;});};
 drawRows();$("filterName").oninput=drawRows;$("logoutBtn").onclick=()=>db.auth.signOut().then(()=>location.reload());
 $("exportBtn").onclick=()=>{const head=["Name","Submitted","EQ","IQ",...Array.from({length:20},(_,i)=>`Q${i+1}`)];const csv=[head,...rows.map(r=>[r.participant_name,r.created_at,r.eq_score,r.iq_score,...Array.from({length:20},(_,i)=>r.answers?.[i]?.answer||"")])].map(row=>row.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="eq-iq-responses.csv";a.click();URL.revokeObjectURL(a.href);};
 $("editQuestions").innerHTML=(qs||[]).map(q=>`<div class="admin-question"><b>Question ${q.position}</b><input data-q="${q.id}" class="qprompt" value="${safe(q.prompt)}"><div class="admin-actions"><label>Yes counts as <select data-q="${q.id}" class="qyes"><option ${q.yes_type==="EQ"?"selected":""}>EQ</option><option ${q.yes_type==="IQ"?"selected":""}>IQ</option></select></label><label>No counts as <select data-q="${q.id}" class="qno"><option ${q.no_type==="EQ"?"selected":""}>EQ</option><option ${q.no_type==="IQ"?"selected":""}>IQ</option></select></label></div></div>`).join("");
 $("saveQuestions").onclick=async()=>{for(const q of qs||[]){const prompt=document.querySelector(`.qprompt[data-q="${q.id}"]`).value,yes_type=document.querySelector(`.qyes[data-q="${q.id}"]`).value,no_type=document.querySelector(`.qno[data-q="${q.id}"]`).value;const {error}=await db.from("questions").update({prompt,yes_type,no_type}).eq("id",q.id);if(error){alert("Could not save: "+error.message);return;}}alert("Question settings saved.");};
}
if(isAdmin){admin().catch(e=>{console.error(e);status("Admin dashboard could not load.");});}else{loadQuestions().catch(e=>{console.error(e);status("Could not load assessment questions. Please try again later.");});}
