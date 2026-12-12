/* Health warning + Epilepsy Mode. Stored per device, so it applies before login. */
(function(){
function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function put(k,v){try{localStorage.setItem(k,v);}catch(e){}}
var root=document.documentElement;
function set(on){window.HL_EPI=on;root.classList.toggle("epi",on);put("hl_epi",on?"1":"0");
var t=document.getElementById("epiToggle");if(t)t.checked=on;}
set(get("hl_epi")==="1");
var css=document.createElement("style");
css.textContent="html.epi *,html.epi *::before,html.epi *::after{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important;scroll-behavior:auto!important}"+
"html.epi #lightningFlash,html.epi #csFlash,html.epi #ultFxCanvas,html.epi #rainCanvas,html.epi #emberCanvas,html.epi #fogLayer{display:none!important}"+
"html body dialog#hlHealth#hlHealth{visibility:visible!important}"+
"#hlHealth{margin:auto;max-width:420px;width:calc(100% - 32px);background:#160a0c;color:#eee;border:1px solid #a33;border-radius:12px;padding:20px;font:15px/1.5 system-ui,sans-serif}#hlHealth::backdrop{background:#000}#hlHealth button{display:block;width:100%;margin-top:10px;padding:12px;border-radius:8px;border:1px solid #fff;background:#fff;color:#111;font:600 15px system-ui;cursor:pointer}#hlHealth button+button{background:transparent;color:#fff}";
document.head.appendChild(css);
document.addEventListener("DOMContentLoaded",function(){
var t=document.getElementById("epiToggle");
if(t){t.checked=window.HL_EPI;t.addEventListener("change",function(){set(t.checked);});}
if(get("hl_health_ok"))return;
var d=document.createElement("dialog");d.id="hlHealth";
d.innerHTML="<h2>Health warning</h2><p><b>Photosensitive epilepsy:</b> this game has flashing lights, screen shake and fast-moving effects that may trigger seizures, even in people with no history of them.</p><p>Stop playing and get medical help if you have a seizure, twitching, dizziness, confusion, loss of awareness or vision changes. If you have epilepsy, ask your doctor before playing.</p><p>Play in a lit room, take a break at least every hour, and keep the volume moderate. Stop if you get headaches, eye strain, nausea or hand pain.</p><p>Epilepsy Mode reduces flashing and motion but cannot remove all risk.</p><button type='button'>Turn on Epilepsy Mode</button><button type='button'>Continue without it</button>";
document.body.appendChild(d);
function done(on){set(on);put("hl_health_ok","1");d.close();d.remove();}
var b=d.getElementsByTagName("button");
b[0].onclick=function(){done(true);};b[1].onclick=function(){done(false);};
d.addEventListener("cancel",function(e){e.preventDefault();});
if(d.showModal)d.showModal();
});
})();
