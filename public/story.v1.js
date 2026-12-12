/* Story bosses: one per chapter, ending with Batman. Loaded after the game script. */
(function(){
const R=(a,b)=>a+Math.random()*(b-a);
function shot(s,x,y,vx,vy,kind,more){s.projectiles.push(Object.assign({x,y,vx,vy,type:"bullet",r:5,kind,draw:draw},more));}
function path(c,pts,fill){c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=fill;c.fill();c.stroke();}
function steel(c,h){const g=c.createLinearGradient(0,-h,0,h);g.addColorStop(0,"#fff");g.addColorStop(.5,"#9aa6bd");g.addColorStop(1,"#3d465a");return g;}
function disc(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();c.stroke();}
function draw(c,p){
c.save();c.lineWidth=1;c.strokeStyle="#000";
const k=p.kind,now=performance.now();
if(k==="cable"||k==="slash"){
const wide=p.w>p.h,len=(wide?p.w:p.h)*2,t=(wide?p.h:p.w);c.translate(p.x,p.y);if(!wide)c.rotate(Math.PI/2);
if(p.harmless){c.fillStyle="rgba(255,230,0,.16)";c.fillRect(-len/2,-t,len,t*2);c.strokeStyle="#ffe600";c.setLineDash([6,5]);c.strokeRect(-len/2,-t,len,t*2);}
else if(k==="slash"){path(c,[[-len/2,0],[0,-t],[len/2,0],[0,t/2]],steel(c,t));}
else{c.fillStyle=steel(c,3);c.fillRect(-len/2,-2,len,4);c.strokeStyle="#cfd6e6";for(let x=-len/2;x<len/2;x+=8){c.beginPath();c.moveTo(x,-3);c.lineTo(x+5,3);c.stroke();}c.strokeStyle="#000";path(c,[[len/2-14,-7],[len/2,0],[len/2-14,7],[len/2-9,0]],steel(c,7));}
}else if(k==="bomb"){
c.translate(p.x,p.y);c.strokeStyle="#ffe600";c.lineWidth=2;c.beginPath();c.arc(0,0,18,-1.57,-1.57+6.283*Math.min(1,p.t/750));c.stroke();c.strokeStyle="#000";c.lineWidth=1;
disc(c,0,0,8,steel(c,8));c.fillStyle="#222";c.fillRect(-3,-11,6,4);c.strokeStyle="#c9a15a";c.beginPath();c.moveTo(0,-11);c.quadraticCurveTo(2,-18,8,-15);c.stroke();disc(c,8,-15,2,"#ffb000");disc(c,-3,-3,2,"#fff");
}else{
c.translate(p.x,p.y);
if(k==="sword"){c.rotate(Math.atan2(p.vy,p.vx));path(c,[[-4,-2.5],[13,-2],[18,0],[10,2.5],[-4,2]],steel(c,3));path(c,[[-6,-6],[-4,-6],[-4,6],[-6,6]],"#c9a15a");path(c,[[-16,-2.5],[-6,-2.5],[-6,2.5],[-16,2.5]],"#7a2335");for(let x=-14;x<-7;x+=3){c.beginPath();c.moveTo(x,-2.5);c.lineTo(x+2,2.5);c.stroke();}}
else if(k==="card"){c.rotate(now/110);path(c,[[-6,-9],[6,-9],[6,9],[-6,9]],"#fff");path(c,[[0,-5],[4,0],[0,5],[-4,0]],"#c4122f");c.fillStyle="#111";c.fillRect(-4.5,-7.5,2,2);c.fillRect(2.5,5.5,2,2);}
else if(k==="umbrella"){c.beginPath();c.arc(0,0,10,Math.PI,0);for(let i=0;i<4;i++)c.quadraticCurveTo(7.5-i*5,-4,5-i*5,0);const g=c.createLinearGradient(-10,-10,10,0);g.addColorStop(0,"#8a5cc4");g.addColorStop(1,"#24123d");c.fillStyle=g;c.fill();c.strokeStyle="#e9dcff";c.stroke();c.beginPath();c.moveTo(0,-12);c.lineTo(0,9);c.arc(-2.5,9,2.5,0,Math.PI);c.stroke();}
else if(k==="teeth"){const o=Math.abs(Math.sin(now/90))*3;[-1,1].forEach(d=>{c.save();c.translate(0,d*o);c.beginPath();c.arc(0,0,9,d<0?Math.PI:0,d<0?0:Math.PI);c.fillStyle="#d81b3c";c.fill();c.stroke();for(let x=-7;x<6;x+=4){c.fillStyle="#fffbe8";c.fillRect(x,d<0?-4:0,3,4);c.strokeRect(x,d<0?-4:0,3,4);}c.restore();});disc(c,11,0,2,"#c9a15a");}
else if(k==="stick"){c.rotate(now/80);path(c,[[-11,-2],[11,-2],[11,2],[-11,2]],"#222b3d");c.fillStyle="#3aa8ff";c.fillRect(-7,-2,3,4);c.fillRect(4,-2,3,4);disc(c,-11,0,2.5,"#9fd4ff");disc(c,11,0,2.5,"#9fd4ff");}
else{c.rotate(now/90);c.beginPath();c.moveTo(-11,0);c.quadraticCurveTo(0,-13,11,0);c.quadraticCurveTo(6,-3,0,-3);c.quadraticCurveTo(-6,-3,-11,0);c.closePath();c.fillStyle=steel(c,8);c.fill();c.stroke();disc(c,0,-6,1.5,"#222");}
}
c.restore();
}
/* warning strip, then a strike */
function band(s,x,y,w,h,wait,kind){shot(s,x,y,0,0,kind||"slash",{w,h,harmless:true,keep:true,t:0,tick(p,dt){p.t+=dt;p.harmless=p.t<wait;if(p.t>wait+220){p.keep=false;p.x=-999;}}});}
const ATK={
rang(s,W,H){const left=Math.random()<.5;for(let i=0;i<3;i++)shot(s,left?-10:W+10,30+i*60+R(-12,12),(left?1:-1)*270,(s.hy-(30+i*60))*.35,"rang",{ax:(left?-1:1)*140,tick(p,dt){p.vx+=p.ax*dt/1000;}});},
bomb(s){shot(s,s.hx,s.hy,0,0,"bomb",{harmless:true,t:0,tick(p,dt){p.t+=dt;if(p.t<750)return;for(let i=0;i<8;i++){const a=i*Math.PI/4;shot(s,p.x,p.y,Math.cos(a)*130,Math.sin(a)*130,"rang");}p.x=-999;}});},
grapple(s,W,H){band(s,W/2,s.hy,W/2,7,600,"cable");band(s,s.hx,H/2,7,H/2,850,"cable");},
knight(s){const gap=Math.floor(R(0,16));for(let i=0;i<16;i++){if((i-gap+16)%16<3)continue;const a=i*Math.PI/8;shot(s,s.hx+Math.cos(a)*105,s.hy+Math.sin(a)*105,-Math.cos(a)*75,-Math.sin(a)*75,"rang",{keep:true,t:0,tick(p,dt){p.t+=dt;if(p.t>2300){p.keep=false;p.x=-999;}}});}},
rain(s,W){const gap=R(30,W-30);for(let x=12;x<W;x+=24)if(Math.abs(x-gap)>30)shot(s,x,-10,0,95,"umbrella");},
cards(s,W,H){for(let i=0;i<3;i++){const y=R(10,H-10);shot(s,-10,y,150,(s.hy-y)*.5,"card");}},
laugh(s,W,H){shot(s,R(20,W-20),8,R(-90,90)||70,R(70,110),"teeth",{r:7,keep:true,t:0,tick(p,dt){p.t+=dt;if(p.x<7||p.x>W-7)p.vx*=-1;if(p.y<7||p.y>H-7)p.vy*=-1;if(p.t>3800){p.keep=false;p.x=-999;}}});},
swords(s,W,H){for(let i=0;i<3;i++){const x=R(10,W-10),top=i%2===0,y=top?-10:H+10,dx=s.hx-x,dy=s.hy-y,n=Math.hypot(dx,dy)||1;shot(s,x,y,dx/n*150,dy/n*150,"sword");}},
sticks(s,W){[[-10,1],[W+10,-1]].forEach(([x,d])=>shot(s,x,s.hy+R(-30,30),d*165,0,"stick",{r:7}));},
slash(s,W,H){const y=R(20,H-60);band(s,W/2,y,W/2,9,600);band(s,W/2,y+50,W/2,9,900);}
};
const L=(speaker,text)=>({speaker,text});
const icon=d=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle;margin-right:6px" aria-hidden="true">'+d+'</svg>';
const B=[
{id:"boss_mask",at:3,name:"BLACK MASK",hp:1.5,hit:.09,every:1100,atk:["cards","slash"],ic:icon('<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 8l3 4-3 4-3-4z"/>'),intro:[L("NARRATOR","The shell account was Sionis all along. Every job cleared one of his rivals. The next name on his list is yours."),L("BLACK MASK","You were a good tool, Hood. Tools get thrown out."),L("RED HOOD","Your product is reaching school gates. That ends tonight, and so do you.")],out:[L("NARRATOR","Red Hood fires once. Roman Sionis does not get up."),L("RED HOOD","His network is mine now. New rule: nobody sells to kids."),L("NARRATOR","The drug ring answers to you. Black Mask will offer no more work.")]},
{id:"boss_slade",at:5,name:"DEATHSTROKE",hp:1.8,hit:.1,every:1000,atk:["swords","bomb"],ic:icon('<path d="M4 20L19 5l1-2-2 1L3 19zM5 14l5 5"/>'),intro:[L("DEATHSTROKE","Sionis paid in advance, to collect if he died. A dead man's contract is still a contract."),L("RED HOOD","Then come and earn it.")],out:[L("DEATHSTROKE","The fee covered one attempt. Your money went through the Iceberg Lounge, kid. Ask the bird.")]},
{id:"boss_penguin",at:8,name:"THE PENGUIN",hp:2,hit:.1,every:900,atk:["rain","cards"],ic:icon('<path d="M3 12a9 9 0 0118 0zM12 12v7a2 2 0 01-4 0"/>'),intro:[L("NARRATOR","Cobblepot washed Black Mask's money, sold your movements to Slade, and hid one more client."),L("PENGUIN","Information is my trade. You were simply a good price."),L("RED HOOD","Who are you hiding, Cobblepot?")],out:[L("PENGUIN","The clown! He pays me to hide him!"),L("NARRATOR","Red Hood takes the ledger, then takes the shot."),L("NARRATOR","The Iceberg Lounge is yours. The Penguin will offer no more work.")]},
{id:"boss_joker",at:11,name:"THE JOKER",hp:2.3,hit:.11,every:800,atk:["laugh","cards","bomb"],ic:icon('<path d="M3 9q9 12 18 0zM7 12v3M12 13v4M17 12v3"/>'),intro:[L("NARRATOR","The ledger leads to him. The man with the crowbar. The reason Jason Todd has a grave."),L("JOKER","Did you miss me? I kept the crowbar."),L("RED HOOD","Everything since I came back has been a road to you.")],out:[L("NARRATOR","You have the shot. A batarang knocks it wide, and the Joker slips into the smoke. Batman saw everything.")]},
{id:"boss_wing",at:15,name:"NIGHTWING",hp:2.3,hit:.11,every:750,atk:["sticks","slash"],ic:icon('<path d="M4 6l14 14M20 6L6 20"/>'),intro:[L("NIGHTWING","Two men are dead, Jason. He sent me to bring you in."),L("RED HOOD","He let the clown live and sends you after me?")],out:[L("NIGHTWING","He's coming himself. I can't stop him now.")]},
{id:"boss_batman",at:18,name:"THE BATMAN",hp:3.2,hit:.13,every:850,atk:["rang","grapple","bomb","knight"],ic:icon('<path d="M15 3a9 9 0 106 12 7 7 0 01-6-12z"/>'),intro:[L("BATMAN","It ends tonight, Jason."),L("RED HOOD","You let him live. After what he did to me."),L("BATMAN","You've built an empire on two bodies. I won't let there be a third."),L("RED HOOD","Then stop me.")],out:[]}
];
[2,4,7,10,14].forEach((n,i)=>{if(STORY_CHAPTERS[i])STORY_CHAPTERS[i].at=n;});
const more=[
L("NARRATOR","On a rooftop across the street, a cape shifts. Someone has started a file on the Red Hood."),
L("ORACLE","Bruce, this new Hood fights like someone you trained."),
L("BATMAN","The ledger can wait. I want to know who's under that helmet."),
L("BATMAN","That grapple release. I taught it to one person. I buried him."),
L("BATMAN","Jason. Step off this road, or I'll be at the end of it.")];
more.forEach((m,i)=>{if(STORY_CHAPTERS[i])STORY_CHAPTERS[i].scenes.push(m);});
FINALE_CUTSCENE.unshift(L("NARRATOR","Batman stays down on one knee. Red Hood could finish it. He lowers the gun instead."),L("BATMAN","Come home."),L("RED HOOD","Not tonight."));

const has=id=>!!storyChapters&&storyChapters.has(id);
/* one-time snapshot of story progress from before this update */
function legacy(){
if(!storyChapters)storyChapters=new Set();
for(const x of storyChapters)if(x.startsWith("v8:"))return +x.slice(3);
const n=B.some(b=>has(b.id))?0:has("finale")?6:STORY_CHAPTERS.filter(c=>has(c.id)).length;
storyChapters.add("v8:"+n);return n;
}
const dead=name=>(name==="Black Mask"&&has("boss_mask"))||(name==="The Penguin"&&has("boss_penguin"));
window.HLStory={dead};
let holding=false,replaying=false;
const REPLAY_ID=1001;
function finale(){playCutscene(FINALE_CUTSCENE,()=>{showToast("📖 Story complete.");if(window.showFeedbackPopup)window.showFeedbackPopup();});}

checkStoryMilestones=function(){
if(holding||replaying)return;
legacy();
if(checkMarketUnlock())return;
const next=STORY_CHAPTERS.find(ch=>completedCount>=ch.at&&!has(ch.id));
if(next){storyChapters.add(next.id);logMission("📖 New chapter unlocked: "+(next.scenes[0].title||"Story Update"));saveGame();setTimeout(()=>playCutscene(next.scenes,()=>{}),350);return;}
if(has("boss_batman")&&!has("finale")){storyChapters.add("finale");saveGame();setTimeout(finale,350);}
};

function arm(b){
if(!fight)return;
fight.story=b;
fight.enemyHP=fight.enemyMaxHP=Math.round(b.hp*180);
fight.enemyAttackDamage=Math.round(fight.playerMaxHP*b.hit);
fight.pattern=Object.assign({},fight.pattern,{spawnInterval:b.every/EASE.spawnSlow});
fightTitle.innerHTML=b.ic+"STORY BOSS — "+b.name;
enemyNameEl.textContent=b.name;
updateHPBars();
setMessage("* "+b.name+" blocks your way.");
}
const open=openFightAfterCutscene;
openFightAfterCutscene=function(id){
const n=legacy(),b=B.find((x,i)=>i>=n&&!has(x.id));
const c=contracts.find(x=>x.id===id);
if(!b||completedCount<b.at||!c||c.locked||isBossContract(id))return open(id);
playCutscene(b.intro,()=>{open(id);if(fight&&fight.contractId===id)arm(b);});
};

/* Lore replay for players who were already into the story: each boss once */
const pending=()=>{const n=legacy();return B.findIndex((b,i)=>i<n&&!has(b.id));};
function step(){
const i=pending();
if(i<0){replaying=false;if(has("boss_batman"))finale();return;}
replaying=true;
const b=B[i];
const boss=()=>playCutscene(b.intro,()=>{
contracts.push({id:REPLAY_ID,client:"Story Replay",target:b.name,rewardValue:100000,rewardDisplay:"Story",status:"Story",locked:false});
open(REPLAY_ID);
contracts.splice(contracts.findIndex(c=>c.id===REPLAY_ID),1);
arm(b);
});
if(STORY_CHAPTERS[i])playCutscene(STORY_CHAPTERS[i].scenes,()=>setTimeout(boss,300));else boss();
}
const fail=failContract;
failContract=function(id){
if(id===REPLAY_ID){replaying=false;showToast("Story boss not beaten. Continue the replay from the Lore tab.");return;}
return fail(id);
};
const lore=document.querySelector(".lore-wrap");
function replayButton(){
if(!lore||lore.querySelector("#replayStory")||pending()<0)return;
const d=document.createElement("button");d.type="button";d.id="replayStory";d.className="settings-btn";
d.style.cssText="position:static;display:block;width:100%;margin:0 0 16px;padding:16px;font-size:14px";
d.textContent="▶ REPLAY THE STORY WITH BOSS FIGHTS";d.onclick=step;
lore.prepend(d);
}
if(lore)new MutationObserver(replayButton).observe(lore,{childList:true});
/* territory won from the two fallen bosses */
const HOLD=[["boss_mask","SIONIS DRUG RING",10,50000,"+10 gear points and $50,000 per contract"],["boss_penguin","ICEBERG LOUNGE",5,30000,"+5 gear points, $30,000 per contract and +20 max HP"]];
const box=document.createElement("div");
function territory(){
const own=HOLD.filter(h=>has(h[0]));
box.innerHTML=own.map(h=>'<div style="margin:10px auto 0;max-width:360px;padding:10px;border:1px solid #c9a15a;border-radius:10px;background:#1d140a;color:#f3ddb0;font-size:12px"><b>♛ '+h[1]+' — YOURS</b><br>'+h[4]+'</div>').join("");
}
document.querySelector(".hero").appendChild(box);
const hp=playerMaxHPValue;
playerMaxHPValue=function(){return hp()+(has("boss_penguin")?20:0)+safehouse*10;};
const rc=renderContracts;
renderContracts=function(){rc();territory();wallet();};

/* something to spend the cash on */
const money=n=>"$"+n.toLocaleString("en-US");
const SHOP=[
["Med-kit",()=>150000,()=>{medkits++;refreshItemMenuLabel();}],
["+10 gear points",()=>250000,()=>{gearPoints+=10;}],
["Safehouse upgrade: +10 max HP",()=>750000*(safehouse+1),()=>{safehouse++;},()=>safehouse>=5],
["Bribe your coldest client: +15 trust",()=>300000,()=>{const n=coldest();clientTrust[n]=Math.min(100,trustOf(n)+15);},()=>trustOf(coldest())>=100]
];
function coldest(){return CLIENTS.filter(n=>!dead(n)).sort((a,b)=>trustOf(a)-trustOf(b))[0];}
const shop=document.createElement("details");
shop.style.cssText="margin:12px auto 0;max-width:360px;border:1px solid #3fae6a;border-radius:10px;background:#0c1a12;color:#d8ffe6;font-size:13px;padding:10px";
function wallet(){
const cash=Math.max(0,totalEarnings-cashSpent);
shop.innerHTML='<summary style="cursor:pointer;font-weight:700">💰 CASH '+money(cash)+' — tap to spend</summary>';
SHOP.forEach(([name,price,buy,full])=>{
const b=document.createElement("button"),done=full&&full(),cost=price();
b.type="button";b.className="settings-btn";b.disabled=done||cash<cost;
b.style.cssText="position:static;display:block;width:100%;margin-top:8px;padding:11px;opacity:"+(b.disabled?.45:1);
b.textContent=name+" — "+(done?"MAXED":money(cost));
b.onclick=()=>{if(totalEarnings-cashSpent<price())return;cashSpent+=price();buy();saveGame();renderContracts();showToast("Bought: "+name);};
shop.appendChild(b);
});
}

const win=winFight;
winFight=function(){
if(!fight)return;
const b=fight.story,replay=fight.contractId===REPLAY_ID;
if(!b){win();HOLD.forEach(h=>{if(has(h[0])){gearPoints+=h[2];totalEarnings+=h[3];}});saveGame();return;}
storyChapters.add(b.id);holding=true;
if(replay){fight.phase="resolved";setTimeout(closeFightModal,900);}else win();
territory();saveGame();
const after=()=>{holding=false;if(replay)step();else checkStoryMilestones();};
setTimeout(()=>{if(b.out.length)playCutscene(b.out,after);else after();},1100);
};
document.querySelector(".hero").appendChild(shop);
legacy();territory();wallet();
window.HLBoss={
spawn(s,W,H){const b=fight&&fight.story;if(!b)return false;
s.turn=s.turn||0;const low=fight.enemyHP<fight.enemyMaxHP/2;
ATK[b.atk[Math.floor(Math.random()*b.atk.length)]](s,W,H);
if(low&&++s.turn%3===0)ATK[b.atk[0]](s,W,H);
return true;}
};
})();
