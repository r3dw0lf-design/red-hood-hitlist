/* Boss abilities and sprites. Loaded after story.v1.js.
   Every boss attack is a "hazard": it draws itself and reports when it touches the heart. */
(function(){
"use strict";
const TAU=Math.PI*2,SS=6;
const R=(a,b)=>a+Math.random()*(b-a);
const clamp=v=>Math.max(0,Math.min(1,v));
const calm=()=>!!(window.HL_EPI||(typeof settings!=="undefined"&&settings.reducedMotion));

/* ================= SPRITES (painted once at 6x, then reused) ================= */
const cache={};
function sprite(name,w,h,paint){
let s=cache[name];
if(!s){
const cv=document.createElement("canvas");cv.width=w*SS;cv.height=h*SS;
const c=cv.getContext("2d");c.setTransform(SS,0,0,SS,w*SS/2,h*SS/2);c.lineJoin=c.lineCap="round";
paint(c);s=cache[name]={cv,w,h};
}
return s;
}
function put(c,s,x,y,rot,k){
c.save();c.translate(x,y);if(rot)c.rotate(rot);k=k||1;
c.drawImage(s.cv,-s.w*k/2,-s.h*k/2,s.w*k,s.h*k);c.restore();
}
function lin(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;}
function rad(c,x,y,r,stops){const g=c.createRadialGradient(x-r*.35,y-r*.35,0,x,y,r);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;}
function poly(c,p,fill,line,lw){c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(line){c.strokeStyle=line;c.lineWidth=lw||.8;c.stroke();}}
function circ(c,x,y,r,fill,line,lw){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(line){c.strokeStyle=line;c.lineWidth=lw||.8;c.stroke();}}
function seg(c,x0,y0,x1,y1,col,lw){c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.strokeStyle=col;c.lineWidth=lw;c.stroke();}
function glow(c,col,b){c.shadowColor=col;c.shadowBlur=b*SS;}
const STEEL=["#ffffff","#c3cde0","#6b768f","#aab4c9","#343c50"];

const SP={
card:()=>sprite("card",22,28,c=>{glow(c,"#ff3355",3);c.fillStyle=lin(c,-7,-10,7,10,["#fff","#e9e4d8","#bdb6a6"]);c.beginPath();c.roundRect(-7,-10,14,20,2);c.fill();c.shadowBlur=0;c.strokeStyle="#1a1a1a";c.lineWidth=.8;c.stroke();c.strokeStyle="#b9122c";c.lineWidth=.5;c.strokeRect(-5.5,-8.5,11,17);poly(c,[0,-5,3.6,0,0,5,-3.6,0],lin(c,0,-5,0,5,["#ff5a6e","#8c0019"]));poly(c,[-4.6,-6,-3.6,-7.6,-2.6,-6,-3.6,-4.4],"#111");poly(c,[4.6,6,3.6,7.6,2.6,6,3.6,4.4],"#111");}),
katana:()=>sprite("katana",66,18,c=>{glow(c,"#ff8c32",3);c.fillStyle=lin(c,0,-3,0,3,STEEL);c.beginPath();c.moveTo(-8,-2.6);c.quadraticCurveTo(14,-4,31,-.6);c.quadraticCurveTo(22,2.6,-8,2.4);c.closePath();c.fill();c.shadowBlur=0;c.strokeStyle="#12151c";c.lineWidth=.6;c.stroke();seg(c,-6,.6,25,0,"#fff",.45);poly(c,[-11,-6,-8,-6,-8,6,-11,6],lin(c,0,-6,0,6,["#ffe29a","#8a6420"]),"#2a1c05",.5);poly(c,[-30,-2.8,-11,-2.8,-11,2.8,-30,2.8],lin(c,0,-3,0,3,["#4a4f5c","#14161c"]),"#000",.6);for(let x=-28;x<-13;x+=4)poly(c,[x,0,x+2,-2.6,x+4,0,x+2,2.6],"#d9641e");circ(c,-30.5,0,2.6,"#b8893a","#2a1c05",.5);}),
grenade:()=>sprite("grenade",26,28,c=>{glow(c,"#ff8c32",3);circ(c,0,2,8.5,rad(c,0,2,9,["#9db07a","#4c5c33","#1b220f"]));c.shadowBlur=0;c.strokeStyle="#0b0f05";c.lineWidth=.6;[-3,3].forEach(x=>seg(c,x,-5.5,x,9.5,"#1d2610",.8));[-1,5].forEach(y=>seg(c,-8,y,8,y,"#1d2610",.8));poly(c,[-3.5,-10,3.5,-10,3.5,-5.5,-3.5,-5.5],lin(c,-3,0,3,0,STEEL),"#111",.5);seg(c,2,-10,9,-3,"#c3cde0",1.6);c.beginPath();c.arc(-5,-10,2.8,0,TAU);c.strokeStyle="#e8c35a";c.lineWidth=1;c.stroke();circ(c,-3,-1,1.6,"rgba(255,255,255,.7)");}),
shard:()=>sprite("shard",16,16,c=>{glow(c,"#ffb04d",3);poly(c,[-5,-2,6,0,-3,4,-1,0],lin(c,-5,-4,6,4,["#fff6d8","#ff9d2e","#7a3200"]),"#2b1100",.5);}),
brolly:()=>sprite("brolly",30,34,c=>{glow(c,"#9b6bff",3);c.fillStyle=lin(c,-12,-12,12,2,["#c3a0f0","#6a3fa8","#1b0c30"]);c.beginPath();c.moveTo(-12,0);c.bezierCurveTo(-11,-17,11,-17,12,0);[6,0,-6,-12].forEach(x=>c.quadraticCurveTo(x+3,-4.5,x,0));c.closePath();c.fill();c.shadowBlur=0;c.strokeStyle="#efe4ff";c.lineWidth=.7;c.stroke();[-6,0,6].forEach(x=>{c.beginPath();c.moveTo(0,-12.6);c.quadraticCurveTo(x*1.2,-9,x,-1);c.strokeStyle="rgba(239,228,255,.55)";c.stroke();});seg(c,0,-15,0,-12.5,"#e8c35a",1.4);seg(c,0,-2,0,11,"#d9dfea",1.3);c.beginPath();c.arc(-2.6,11,2.6,0,Math.PI);c.strokeStyle="#c9a15a";c.lineWidth=1.8;c.stroke();}),
ice:()=>sprite("ice",22,54,c=>{glow(c,"#7fdcff",4);poly(c,[-8,25,-5,2,0,-25,4,-4,8,25],lin(c,-8,0,8,0,["#f4fdff","#9fe1ff","#2a78b8"]),"#dff6ff",.7);c.shadowBlur=0;poly(c,[0,-25,1,25,8,25,4,-4],"rgba(20,80,140,.45)");poly(c,[-10,25,-7,12,-3,25],"#bfeaff");poly(c,[4,25,8,9,10,25],"#7cc6ee");seg(c,-4,4,-1,-16,"#fff",.9);}),
teeth:n=>sprite("teeth"+n,28,30,c=>{const o=n*1.6;glow(c,"#ff3b6b",3);[-1,1].forEach(d=>{c.save();c.translate(0,d*o);c.beginPath();c.arc(0,0,10,d<0?Math.PI:0,d<0?TAU:Math.PI);c.closePath();c.fillStyle=rad(c,0,0,11,["#ff8aa0","#d81b3c","#5c0717"]);c.fill();c.shadowBlur=0;c.strokeStyle="#210208";c.lineWidth=.7;c.stroke();for(let x=-8.4;x<8;x+=3.4){c.beginPath();c.roundRect(x,d<0?-3.6:0,3,3.6,.8);c.fillStyle=lin(c,x,0,x+3,0,["#fff","#efe6c8"]);c.fill();c.strokeStyle="#6b5a35";c.lineWidth=.4;c.stroke();}c.restore();});circ(c,11,0,2.2,rad(c,11,0,3,["#fff2b8","#b8872c"]),"#3a2a05",.5);}),
jester:()=>sprite("jester",26,26,c=>{glow(c,"#8be04e",4);circ(c,0,1,9,rad(c,0,1,10,["#d9ff9e","#5cb52a","#173a08"]),"#0c2004",.8);c.shadowBlur=0;for(let i=0;i<4;i++){const a=i*TAU/4+.5;seg(c,Math.cos(a)*3,1+Math.sin(a)*3,Math.cos(a)*7,1+Math.sin(a)*7,"#7b2fbf",2);}circ(c,0,1,2.6,"#f4e9ff","#3b1466",.6);seg(c,0,-8,3,-11,"#c9a15a",1.4);circ(c,3.6,-11,1.8,"#ffd23f");}),
baton:()=>sprite("baton",34,12,c=>{glow(c,"#3aa8ff",4);c.beginPath();c.roundRect(-14,-2.6,28,5.2,2.4);c.fillStyle=lin(c,0,-3,0,3,["#6d7a99","#222b3d","#080b12"]);c.fill();c.shadowBlur=0;c.strokeStyle="#000";c.lineWidth=.6;c.stroke();[-9,5].forEach(x=>{for(let i=0;i<3;i++)seg(c,x+i*1.8,-2.4,x+i*1.8,2.4,"#3aa8ff",.8);});[-14,14].forEach(x=>circ(c,x,0,2.6,rad(c,x,0,3,["#fff","#7fd0ff","#1d5f9e"])));}),
smoke:()=>sprite("smoke",64,64,c=>{[[0,0,22],[-13,7,14],[13,5,15],[-7,-12,14],[10,-11,13],[2,14,13]].forEach(p=>{const g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],p[2]);g.addColorStop(0,"rgba(150,158,180,.85)");g.addColorStop(.65,"rgba(75,82,102,.6)");g.addColorStop(1,"rgba(40,44,58,0)");circ(c,p[0],p[1],p[2],g);});}),
pellet:()=>sprite("pellet",18,18,c=>{glow(c,"#ffd54f",3);circ(c,0,0,5,rad(c,0,0,6,["#8b93a8","#333a4d","#0a0c12"]),"#000",.6);c.shadowBlur=0;seg(c,-5,0,5,0,"#ffd54f",1.2);circ(c,-1.6,-2,1,"#fff");}),
anvil:()=>sprite("anvil",40,30,c=>{glow(c,"#ff6a2b",3);poly(c,[-17,-9,13,-9,13,-4,7,-2,5,4,11,8,11,11,-9,11,-9,8,-3,4,-5,-2,-12,-4],lin(c,0,-10,0,11,["#cfd5e2","#6d7486","#2b2f3a","#555d70","#191c24"]),"#05060a",.9);c.shadowBlur=0;seg(c,-14,-8,11,-8,"#fff",.8);[-6,8].forEach(x=>circ(c,x,9.4,.9,"#05060a"));}),
hook:()=>sprite("hook",44,48,c=>{glow(c,"#ff6a2b",4);c.lineWidth=7.5;c.strokeStyle="#0b0c10";const path=()=>{c.beginPath();c.moveTo(0,-14);c.lineTo(0,4);c.arc(-9,4,9,0,Math.PI*1.08);c.stroke();};path();c.shadowBlur=0;c.lineWidth=5.4;c.strokeStyle=lin(c,-18,-10,6,14,["#f0f3fa","#8c95a8","#3b4152","#9aa3b8"]);path();poly(c,[-21,2,-17,-8,-14,3],"#c3cde0","#0b0c10",.8);c.beginPath();c.arc(0,-17,4,0,TAU);c.lineWidth=2.4;c.stroke();poly(c,[-4.5,-12,4.5,-12,4.5,-7,-4.5,-7],"#b9471c","#2b0e03",.6);}),
link:()=>sprite("link",14,14,c=>{const ring=(rx,ry,col,w)=>{c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke();};ring(5,3.6,"#0b0c10",3.4);ring(5,3.6,lin(c,0,-5,0,5,["#eef1f8","#8b93a6","#383e4e"]),2);}),
gavel:()=>sprite("gavel",48,44,c=>{glow(c,"#e8c35a",4);c.rotate(-.25);poly(c,[-2.6,-6,2.6,-6,2.2,18,-2.2,18],lin(c,-3,0,3,0,["#d79a5b","#8a4f22","#3f2009"]),"#1c0d03",.7);c.beginPath();c.roundRect(-16,-17,32,12,3);c.fillStyle=lin(c,0,-17,0,-5,["#e0a564","#9a5a28","#4a2409"]);c.fill();c.shadowBlur=0;c.strokeStyle="#1c0d03";c.lineWidth=.8;c.stroke();[-12,9].forEach(x=>poly(c,[x,-17,x+3,-17,x+3,-5,x,-5],lin(c,0,-17,0,-5,["#fff0b0","#b8872c","#6b4a10"])));seg(c,-7,-14,6,-14,"rgba(255,235,200,.6)",.9);}),
coin:()=>sprite("coin",22,22,c=>{glow(c,"#ffcf4d",3);circ(c,0,0,8,rad(c,0,0,10,["#fff6c4","#f0b52e","#8a5a06"]),"#4a2e00",.8);c.shadowBlur=0;circ(c,0,0,5.8,null,"#a76f0a",.9);seg(c,0,-4.6,0,4.6,"#7a5000",1);c.beginPath();c.moveTo(2.6,-2.6);c.bezierCurveTo(-4,-5,-4,.2,0,0);c.bezierCurveTo(4,-.2,4,5,-2.6,2.8);c.strokeStyle="#7a5000";c.lineWidth=1.2;c.stroke();circ(c,-3.4,-3.8,1.2,"#fff");}),
flask:()=>sprite("flask",28,32,c=>{glow(c,"#5bff9b",4);const body=()=>{c.beginPath();c.moveTo(-3,-11);c.lineTo(-3,-4);c.bezierCurveTo(-14,2,-10,13,0,13);c.bezierCurveTo(10,13,14,2,3,-4);c.lineTo(3,-11);c.closePath();};body();c.fillStyle="rgba(200,240,255,.3)";c.fill();c.shadowBlur=0;c.save();body();c.clip();c.fillStyle=lin(c,0,0,0,13,["#b6ff8a","#2fbf4a","#0b5c22"]);c.fillRect(-12,1,24,13);[[-3,6,1.6],[3,9,1],[2,4,.8]].forEach(b=>circ(c,b[0],b[1],b[2],"rgba(255,255,255,.75)"));c.restore();body();c.strokeStyle="#e8fbff";c.lineWidth=.9;c.stroke();poly(c,[-4,-14,4,-14,4,-11,-4,-11],"#a4743c","#3a2409",.6);seg(c,-5.5,1,-6,7,"rgba(255,255,255,.8)",1.1);}),
coil:()=>sprite("coil",28,28,c=>{glow(c,"#66e0ff",5);circ(c,0,0,9,rad(c,0,0,11,["#5b6680","#222a3c","#090c14"]),"#000",.8);c.shadowBlur=0;[7,5].forEach(r=>circ(c,0,0,r,null,"#c8782c",1.1));circ(c,0,0,3.2,rad(c,0,0,4,["#fff","#7fe4ff","#1677a8"]));for(let i=0;i<6;i++){const a=i*TAU/6;circ(c,Math.cos(a)*9,Math.sin(a)*9,1.2,"#aab4c9","#000",.3);}})
};

/* ================= HAZARDS ================= */
const inCircle=(hx,hy,x,y,r)=>Math.hypot(hx-x,hy-y)<r;
function toSeg(px,py,x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,u=clamp(((px-x0)*dx+(py-y0)*dy)/(dx*dx+dy*dy||1));return Math.hypot(px-x0-dx*u,py-y0-dy*u);}

/* o.step(t,dt) moves it, o.touch(hx,hy,pad,t) tests the heart, o.paint(c,t) draws it */
function hazard(s,life,o){
const hz={x:130,y:90,vx:0,vy:0,type:"bullet",harmless:true,keep:true,hz:true,t:0,
tick(p,dt){
p.t+=dt;
if(o.step)o.step(p.t,dt);
if(p.t>life){p.keep=false;p.x=-999;return;}
if(s.invuln<=0&&o.touch&&o.touch(s.hx,s.hy,4,p.t))s.projectiles.push({x:s.hx,y:s.hy,vx:0,vy:0,type:"bullet",r:3,draw(){}});
},
draw(c){c.save();o.paint(c,hz.t);c.restore();}
};
s.projectiles.push(hz);return hz;
}

/* a sprite that flies, falls, spins or bounces */
function mover(s,o){
let x=o.x,y=o.y,vx=o.vx||0,vy=o.vy||0;const wait=o.wait||0,trail=[];
return hazard(s,wait+(o.life||3600),{
step(t,dt){
if(t<wait)return;const k=dt/1000;
vx+=(o.ax||0)*k;vy+=(o.ay||0)*k;x+=vx*k;y+=vy*k;
if(o.bounce){if(x<8&&vx<0||x>252&&vx>0)vx=-vx;if(y<8&&vy<0||y>172&&vy>0)vy=-vy;}
trail.push(x,y);if(trail.length>14)trail.splice(0,2);
},
touch:(hx,hy,pad,t)=>t>=wait&&inCircle(hx,hy,x,y,o.r+pad),
paint(c,t){
if(t<wait){return;}
if(o.trail&&!calm())for(let i=0;i<trail.length-2;i+=2){c.globalAlpha=i/trail.length*.6;seg(c,trail[i],trail[i+1],trail[i+2],trail[i+3],o.trail,1+i/4);}
c.globalAlpha=1;
put(c,o.sprite(t),x,y,o.spin?t*o.spin:(o.face?Math.atan2(vy,vx):0),o.scale);
}
});
}

/* dashed warning box */
function warn(c,x,y,w,h,t,dur,col){
const u=clamp(t/dur);
c.globalAlpha=.1+.14*u;c.fillStyle=col;c.fillRect(x,y,w,h);
c.globalAlpha=.95;c.strokeStyle=col;c.lineWidth=1;c.setLineDash([5,4]);c.lineDashOffset=calm()?0:-t/40;c.strokeRect(x+.5,y+.5,w-1,h-1);c.setLineDash([]);c.globalAlpha=1;
}
/* warning, then a lane is dangerous for `hold` ms */
function lane(s,x,y,w,h,wait,hold,col,paint){
return hazard(s,wait+hold+140,{
touch:(hx,hy,pad,t)=>t>=wait&&t<wait+hold&&hx>x-pad&&hx<x+w+pad&&hy>y-pad&&hy<y+h+pad,
paint(c,t){if(t<wait)warn(c,x,y,w,h,t,wait,col);else{c.globalAlpha=1-clamp((t-wait-hold)/140);paint(c,clamp((t-wait)/110),t);}}
});
}
/* expanding shockwave with a gap to stand in */
function ring(s,cx,cy,o){
const wait=o.wait||500,speed=o.speed||85,gap=o.gap||1.25,dir=o.dir;
const rOf=t=>Math.max(0,t-wait)*speed/1000;
return hazard(s,wait+3400,{
touch(hx,hy,pad,t){
if(t<wait)return false;
const d=Math.hypot(hx-cx,hy-cy),a=Math.atan2(hy-cy,hx-cx);
return Math.abs(d-rOf(t))<3+pad&&Math.abs(Math.atan2(Math.sin(a-dir),Math.cos(a-dir)))>gap/2;
},
paint(c,t){
const a0=dir+gap/2,a1=dir-gap/2+TAU;
if(t<wait){c.strokeStyle=o.col;c.globalAlpha=.8;c.setLineDash([3,4]);c.lineWidth=1;c.beginPath();c.arc(cx,cy,16,a0,a1);c.stroke();return;}
const r=rOf(t);c.lineCap="round";
[[11,.18,o.col],[5.5,.75,o.col],[1.6,1,"#fff"]].forEach(l=>{c.globalAlpha=l[1];c.strokeStyle=l[2];c.lineWidth=l[0];c.beginPath();c.arc(cx,cy,r,a0,a1);c.stroke();});
}
});
}
/* circle that warns, then stays dangerous */
function zone(s,x,y,r,wait,hold,col,paint){
return hazard(s,wait+hold+250,{
touch:(hx,hy,pad,t)=>t>=wait&&t<wait+hold&&inCircle(hx,hy,x,y,r*clamp(.5+(t-wait)/400)+pad-3),
paint(c,t){
if(t<wait){const u=t/wait;c.globalAlpha=.9;c.setLineDash([4,4]);circ(c,x,y,r,null,col,1);c.setLineDash([]);c.globalAlpha=.18;circ(c,x,y,r*u,col);return;}
c.globalAlpha=1-clamp((t-wait-hold)/250);paint(c,x,y,r*clamp(.5+(t-wait)/400),t);
}
});
}
/* jagged electricity between two points */
function arc(c,x0,y0,x1,y1,t,col){
const n=12,dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)||1,phase=calm()?1:Math.floor(t/70);
const pts=[];for(let i=0;i<=n;i++){const off=i&&i<n?((Math.sin(i*91.7+phase*47.3)*43758.5)%1)*7:0;pts.push(x0+dx*i/n-dy/len*off,y0+dy*i/n+dx/len*off);}
[[9,.22,col],[3.5,.85,col],[1.2,1,"#fff"]].forEach(l=>{c.globalAlpha=l[1];c.strokeStyle=l[2];c.lineWidth=l[0];c.lineJoin="round";c.beginPath();for(let i=0;i<pts.length;i+=2)i?c.lineTo(pts[i],pts[i+1]):c.moveTo(pts[i],pts[i+1]);c.stroke();});
c.globalAlpha=1;
}
function chain(c,x0,y0,x1,y1){
const len=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0),n=Math.max(1,Math.round(len/7));
for(let i=0;i<=n;i++)put(c,SP.link(),x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,a,i%2?.75:1);
}

/* ================= ABILITIES (W=260, H=180) ================= */
const A={
deck:{name:"Loaded Deck",go(s){const L=Math.random()<.5,x=L?-12:272,aim=Math.atan2(s.hy-90,s.hx-x);[-.42,0,.42].forEach((d,i)=>mover(s,{x,y:90,vx:Math.cos(aim+d)*125,vy:Math.sin(aim+d)*125,r:6,sprite:SP.card,spin:.012,wait:i*90,trail:"#ff3355"}));}},
crosscut:{name:"Cross Cut",go(s){const y=Math.max(14,Math.min(150,s.hy-8)),y2=y>90?y-55:y+55;[[y,650],[y2,1150]].forEach(([yy,w],i)=>lane(s,0,yy,260,17,w,180,"#ff5566",(c,u)=>{const x=i?260-260*u:0,len=260*u;const g=lin(c,0,yy,0,yy+17,["rgba(255,60,80,0)","#ff3b55","#fff","#ff3b55","rgba(255,60,80,0)"]);poly(c,[x,yy+8,x+len/2,yy,x+len,yy+8,x+len/2,yy+17],g);}));}},
blades:{name:"Blade Dance",go(s){const first=Math.max(0,Math.min(4,Math.floor(s.hx/52)));let other=(first+2)%5;[first,other].forEach((i,n)=>{const x=i*52+17,wait=650+n*350,top=n===0;lane(s,x,0,18,180,wait,260,"#ff8c32",(c,u)=>{for(let k=0;k<4;k++){const y=top?-40+u*(60+k*48)-k*4:220-u*(60+k*48)+k*4;put(c,SP.katana(),x+9,y,top?Math.PI/2:-Math.PI/2);}});});}},
frag:{name:"Frag Grenade",go(s){const x=Math.max(40,Math.min(220,s.hx+R(-30,30))),y=Math.max(35,Math.min(145,s.hy+R(-25,25)));
hazard(s,850,{paint(c,t){const u=clamp(t/850);c.strokeStyle="#ffb04d";c.lineWidth=1.6;c.beginPath();c.arc(x,y,17,-1.57,-1.57+TAU*u);c.stroke();put(c,SP.grenade(),x,y,calm()?0:Math.sin(t/60)*.2*u);}});
const off=R(0,TAU);for(let i=0;i<7;i++){const a=off+i*TAU/7;mover(s,{x,y,vx:Math.cos(a)*105,vy:Math.sin(a)*105,r:4,wait:850,sprite:SP.shard,face:true,scale:1.5,trail:"#ff9d2e"});}}},
storm:{name:"Umbrella Storm",go(s){const gap=Math.max(45,Math.min(215,s.hx+(Math.random()<.5?-60:60)));for(let x=14;x<260;x+=29)if(Math.abs(x-gap)>33)mover(s,{x,y:-16-R(0,8),vy:88,r:9,sprite:SP.brolly,life:2600});}},
spikes:{name:"Glacier Spikes",go(s){const odd=Math.floor(s.hx/37)%2;for(let i=0;i<7;i++){if(i%2!==odd)continue;const x=i*37+8;lane(s,x,96,24,84,800,520,"#7fdcff",(c,u)=>{put(c,SP.ice(),x+12,200-u*50,0,1.2);put(c,SP.ice(),x+4,206-u*36,-.16,.8);put(c,SP.ice(),x+20,208-u*38,.18,.75);});}
for(let i=0;i<7;i++){if(i%2===odd)continue;const x=i*37+8;lane(s,x,0,24,84,1500,480,"#7fdcff",(c,u)=>{put(c,SP.ice(),x+12,-20+u*50,Math.PI,1.2);});}}},
teeth:{name:"Chatter Swarm",go(s){[[20,20,1],[240,160,-1]].forEach(([x,y,d],i)=>mover(s,{x,y,vx:d*R(62,82),vy:d*R(48,70),r:8,bounce:true,life:2600,wait:350+i*250,scale:1.25,sprite:t=>SP.teeth(Math.floor(t/110)%2)}));
[[20,20],[240,160]].forEach(p=>hazard(s,600,{paint(c,t){warn(c,p[0]-12,p[1]-12,24,24,t,600,"#ff3b6b");}}));}},
spiral:{name:"Punchline Spiral",go(s){const x=s.hx<130?195:65,off=R(0,TAU);hazard(s,500,{paint(c,t){put(c,SP.jester(),x,90,t/150,1.3);}});
for(let i=0;i<9;i++){const a=off+i*.72;mover(s,{x,y:90,vx:Math.cos(a)*78,vy:Math.sin(a)*78,r:6,wait:500+i*110,sprite:SP.jester,spin:.01,trail:"#8be04e"});}}},
batons:{name:"Twin Batons",go(s){const y=Math.max(25,Math.min(155,s.hy));[[-14,y-32,1],[274,y+32,-1]].forEach(([x,yy,d],i)=>{lane(s,0,yy-7,260,14,550+i*200,0,"#3aa8ff",()=>{});mover(s,{x,y:yy,vx:d*190,r:9,wait:550+i*200,scale:1.25,sprite:SP.baton,spin:.03,trail:"#3aa8ff",life:1800});});}},
shock:{name:"Shock Web",go(s){const gx=s.hx<130?172:88;[[gx-52,0],[gx+52,1]].forEach(([x,i])=>{hazard(s,1900,{touch:(hx,hy,pad,t)=>t>750&&t<1700&&Math.abs(hx-x)<pad+3,paint(c,t){put(c,SP.coil(),x,8);put(c,SP.coil(),x,172);if(t<750){c.setLineDash([3,5]);seg(c,x,14,x,166,"#3aa8ff",1);}else if(t<1700)arc(c,x,12,x,168,t+i*200,"#3aa8ff");}});});}},
searchlight:{name:"Searchlight",go(s){const fromLeft=s.hx>130,x0=fromLeft?-26:286,d=fromLeft?1:-1,safeTop=s.hy<90;const y=safeTop?70:0;
hazard(s,2700,{touch:(hx,hy,pad,t)=>t>600&&hy>y-pad&&hy<y+110+pad&&Math.abs(hx-(x0+d*(t-600)*.155))<13+pad,
paint(c,t){if(t<600){warn(c,0,y,260,110,t,600,"#ffd54f");return;}const x=x0+d*(t-600)*.155;const g=lin(c,x-22,0,x+22,0,["rgba(255,213,79,0)","rgba(255,225,130,.55)","rgba(255,250,220,.95)","rgba(255,225,130,.55)","rgba(255,213,79,0)"]);c.fillStyle=g;c.fillRect(x-22,y,44,110);circ(c,x,y?y:110,13,"rgba(255,244,200,.35)","#ffd54f",1);}});}},
grapple:{name:"Grapple Snare",go(s){const hy=Math.max(10,Math.min(170,s.hy)),hx=Math.max(10,Math.min(250,s.hx));
lane(s,0,hy-6,260,12,650,240,"#ffd54f",(c,u)=>{chain(c,0,hy,250*u,hy);put(c,SP.hook(),250*u,hy,-Math.PI/2,.55);});
lane(s,hx-6,0,12,180,1100,240,"#ffd54f",(c,u)=>{chain(c,hx,0,hx,170*u);put(c,SP.hook(),hx,170*u,0,.55);});}},
smoke:{name:"Smoke Screen",go(s){const x=s.hx,y=s.hy;[[x,y],[260-x,180-y]].forEach(([px,py],i)=>{const zx=Math.max(34,Math.min(226,px)),zy=Math.max(34,Math.min(146,py));mover(s,{x:zx,y:-12,vy:(zy+12)/.6,r:0,life:600,wait:i*300,sprite:SP.pellet,spin:.02});zone(s,zx,zy,31,750+i*300,900,"#aab4c9",(c,cx,cy,r,t)=>{put(c,SP.smoke(),cx,cy,calm()?0:t/900,r/27);});});}},
pulse:{name:"Sonic Pulse",go(s){const x=s.hx<130?205:55,a=Math.atan2(s.hy-90,s.hx-x);ring(s,x,90,{dir:a+.75,col:"#ffd54f",speed:100,gap:1.3});ring(s,x,90,{dir:a-.15,col:"#ffd54f",speed:100,gap:1.3,wait:1350});}},
hookswing:{name:"Wrecking Hook",go(s){const d=s.hx<130?-1:1,len=138,pos=t=>{const a=d*1.15*Math.cos(Math.max(0,t-550)/1000*2.2);return[130+Math.sin(a)*len,-6+Math.cos(a)*len];};
hazard(s,3200,{touch:(hx,hy,pad,t)=>{if(t<550)return false;const p=pos(t);return inCircle(hx,hy,p[0]-5,p[1]+6,15+pad)||toSeg(hx,hy,130,-6,p[0],p[1]-14)<pad;},
paint(c,t){const p=pos(t),a=Math.atan2(p[0]-130,p[1]+6);if(t<550){c.strokeStyle="#ff6a2b";c.setLineDash([4,5]);c.beginPath();c.arc(130,-6,len,.42,Math.PI-.42);c.stroke();c.setLineDash([]);}chain(c,130,-6,p[0],p[1]);put(c,SP.hook(),p[0],p[1]+4,-a,1.15);}});}},
anvils:{name:"Anvil Drop",go(s){const first=Math.max(20,Math.min(240,s.hx));const xs=[first,first>130?first-95:first+95];
xs.forEach((x,i)=>{const wait=650+i*420;lane(s,x-18,0,36,180,wait,330,"#ff6a2b",(c,u)=>{c.fillStyle=lin(c,x-18,0,x+18,0,["rgba(255,106,43,0)","rgba(255,106,43,.35)","rgba(255,106,43,0)"]);c.fillRect(x-18,0,36,180*u);put(c,SP.anvil(),x,-12+u*178,0,1.15);});
hazard(s,wait+600,{paint(c,t){const k=(t-wait-110)/450;if(k<0)return;c.globalAlpha=clamp(1-k);for(let j=-3;j<=3;j++)if(j)poly(c,[x+j*7*(1+k),178-Math.abs(j)*8*k*2.4,x+j*7*(1+k)+4,178,x+j*7*(1+k)-3,178],"#c9a15a");}});});}},
gavel:{name:"Order In Court",go(s){const x=s.hx<130?190:70,a=Math.atan2(s.hy-96,s.hx-x);
hazard(s,2000,{paint(c,t){const u=t<520?t/520:1;put(c,SP.gavel(),x,82-(t<520?Math.sin(u*Math.PI)*18:0),t<380?-.9*clamp(t/380):-.9+1.15*clamp((t-380)/140));}});
ring(s,x,96,{dir:a-.8,col:"#e8c35a",speed:88,wait:520});ring(s,x,96,{dir:a+.35,col:"#e8c35a",speed:88,wait:1420});}},
chains:{name:"Chains Of Debt",go(s){const gap=Math.max(38,Math.min(142,s.hy+(s.hy<90?48:-48))),L=s.hx>130,x0=L?-16:276,d=L?1:-1;
hazard(s,3300,{touch:(hx,hy,pad,t)=>t>500&&Math.abs(hx-(x0+d*(t-500)*.11))<5+pad&&Math.abs(hy-gap)>30-pad,
paint(c,t){if(t<500){warn(c,L?0:244,0,16,gap-30,t,500,"#e8c35a");warn(c,L?0:244,gap+30,16,180-gap-30,t,500,"#e8c35a");return;}const x=x0+d*(t-500)*.11;chain(c,x,-4,x,gap-32);chain(c,x,gap+32,x,184);put(c,SP.hook(),x,gap-36,0,.5);put(c,SP.hook(),x,gap+36,Math.PI,.5);}});}},
coins:{name:"Coin Avalanche",go(s){const gap=Math.max(40,Math.min(220,s.hx+(s.hx<130?55:-55)));let n=0;for(let x=13;x<260;x+=23){if(Math.abs(x-gap)<30)continue;mover(s,{x,y:-12,vy:25,ay:105,r:6,wait:(n++%4)*130,sprite:SP.coin,spin:.008,life:2200,trail:"#ffcf4d"});}}},
ink:{name:"Red Ink",go(s){const spots=[[s.hx,s.hy],[260-s.hx,s.hy+(s.hy<90?50:-50)],[130,s.hy<90?145:35]];
spots.forEach((p,i)=>{const x=Math.max(30,Math.min(230,p[0])),y=Math.max(30,Math.min(150,p[1]));zone(s,x,y,28,650+i*380,850,"#ff3355",(c,cx,cy,r)=>{c.fillStyle=rad(c,cx,cy,r*1.15,["#ff6a7d","#b00d2a","#3d0009"]);c.beginPath();for(let k=0;k<=18;k++){const a=k/18*TAU,rr=r*(k%2?.86:1.08);k?c.quadraticCurveTo(cx+Math.cos(a-TAU/36)*rr*1.14,cy+Math.sin(a-TAU/36)*rr*1.14,cx+Math.cos(a)*rr*.94,cy+Math.sin(a)*rr*.94):c.moveTo(cx+rr*.94,cy);}c.fill();for(let k=0;k<5;k++){const a=k*1.37+i;circ(c,cx+Math.cos(a)*r*1.25,cy+Math.sin(a)*r*1.25,2+k%2,"#b00d2a");}circ(c,cx-r*.35,cy-r*.35,r*.14,"rgba(255,255,255,.45)");});});}},
flasks:{name:"Volatile Mix",go(s){const x=Math.max(32,Math.min(228,s.hx)),y=Math.max(32,Math.min(148,s.hy));
[[x,y],[x>130?x-88:x+88,y>90?y-52:y+52]].forEach((p,i)=>{const wait=i*330,sx=i?270:-10,T=.7;mover(s,{x:sx,y:30,vx:(p[0]-sx)/T,vy:(p[1]-30)/T-150*T,ay:300,r:0,life:700,wait,sprite:SP.flask,spin:.012});
zone(s,p[0],p[1],30,wait+700,1000,"#5bff9b",(c,cx,cy,r,t)=>{const g=c.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,"rgba(200,255,150,.95)");g.addColorStop(.6,"rgba(50,200,80,.8)");g.addColorStop(1,"rgba(10,90,30,.25)");circ(c,cx,cy,r,g,"#b6ff8a",1);for(let k=0;k<7;k++){const u=calm()?.5:((t/600+k*.29)%1),a=k*2.4;circ(c,cx+Math.cos(a)*r*.7,cy+Math.sin(a)*r*.5-u*12,1+(1-u)*2.2,null,"#eaffd8",.7);}});});}},
tesla:{name:"Tesla Grid",go(s){const gy=Math.max(45,Math.min(135,s.hy+(s.hy<90?46:-46)));
[[gy-34,0],[gy+34,450]].forEach(([y,d])=>hazard(s,2300,{touch:(hx,hy,pad,t)=>t>800+d*0&&t<2100&&Math.abs(hy-y)<pad+3,paint(c,t){put(c,SP.coil(),8,y);put(c,SP.coil(),252,y);if(t<800){c.setLineDash([3,5]);seg(c,14,y,246,y,"#66e0ff",1);}else if(t<2100)arc(c,12,y,248,y,t+d,"#66e0ff");}}));}},
current:{name:"Rotating Current",go(s){const a0=Math.atan2(s.hy-90,s.hx-130)+Math.PI/2,spin=Math.random()<.5?1:-1,ang=t=>a0+spin*Math.max(0,t-850)/1000*1.05;
hazard(s,3000,{touch:(hx,hy,pad,t)=>{if(t<850||t>2850)return false;const a=ang(t);return toSeg(hx,hy,130-Math.cos(a)*160,90-Math.sin(a)*160,130+Math.cos(a)*160,90+Math.sin(a)*160)<pad+2&&Math.hypot(hx-130,hy-90)>6;},
paint(c,t){const a=ang(t),dx=Math.cos(a)*160,dy=Math.sin(a)*160;if(t<850){c.setLineDash([4,5]);seg(c,130-dx,90-dy,130+dx,90+dy,"#66e0ff",1);c.setLineDash([]);}else if(t<2850){arc(c,130,90,130+dx,90+dy,t,"#66e0ff");arc(c,130,90,130-dx,90-dy,t+90,"#66e0ff");}put(c,SP.coil(),130,90,a,1.2);}});}}
};

/* ================= BOSSES ================= */
const STORY={
boss_mask:{atk:["deck","crosscut"],col:"#cfd6e6",title:"Crime lord",img:"char-mask.v1.webp"},
boss_slade:{atk:["blades","frag"],col:"#ff8c32",title:"Mercenary",img:"char-slade.v1.webp"},
boss_penguin:{atk:["storm","spikes"],col:"#8fb4d8",title:"The Iceberg Lounge",img:"char-penguin.v1.webp"},
boss_joker:{atk:["teeth","spiral","deck"],col:"#8be04e",title:"Old scores",img:"char-joker.v1.webp"},
boss_wing:{atk:["batons","shock"],col:"#3aa8ff",title:"Sent to bring you in",img:"char-wing.v1.webp"},
boss_batman:{atk:["searchlight","grapple","smoke","pulse"],col:"#ffd54f",title:"The last door",img:"char-batman.v1.webp"}
};
const KINGS={
10:{key:"iron",name:"THE IRONMONGER",title:"Lord of the dockyards",col:"#ff6a2b",atk:["hookswing","anvils"]},
20:{key:"magistrate",name:"THE MAGISTRATE",title:"Every verdict is bought",col:"#e8c35a",atk:["gavel","chains"]},
30:{key:"ledger",name:"THE BOOKKEEPER",title:"Keeper of stolen fortunes",col:"#ff3355",atk:["coins","ink"]},
40:{key:"chemist",name:"THE CHEMIST",title:"Cooks what kills the Bowery",col:"#5bff9b",atk:["flasks","coins"]},
50:{key:"conductor",name:"THE CONDUCTOR",title:"Owns the city grid",col:"#66e0ff",atk:["tesla","current"]}
};
function current(){
if(!fight)return null;
if(fight.story)return STORY[fight.story.id]||null;
if(fight.isBoss)return KINGS[fight.contractId]||KINGS[10+(Math.floor(fight.contractId/10)-1)%5*10];
return null;
}

/* one ability at a time, so every pattern stays readable and dodgeable */
window.HLBoss={
spawn(s){
const b=current();if(!b)return false;
if(s.elapsed<(s.nextCast||0))return true;
if(s.elapsed>2900&&s.nextCast)return true;
const low=fight.enemyHP<fight.enemyMaxHP/2;
if(fight.castIndex===undefined)fight.castIndex=0;
const key=b.atk[fight.castIndex++%b.atk.length];
s.nextCast=s.elapsed+(low?1900:2400);
s.duration=Math.max(s.duration,s.elapsed+3300);
A[key].go(s);
banner(A[key].name);
return true;
}
};
window.HLBossData={A,STORY,KINGS,SP};

/* ================= BOSS STAGE ================= */
const css=document.createElement("style");
css.textContent=
/* boss panel: name, art and ability each get their own row, so nothing can overlap */
"#bossStage{display:none;grid-template-rows:auto minmax(0,1fr) 30px;height:250px;margin:0 0 12px;border:1px solid var(--bc);border-radius:10px;overflow:hidden;background:radial-gradient(ellipse at 50% 100%,color-mix(in srgb,var(--bc) 50%,transparent),transparent 62%),linear-gradient(#07070c,#14121c);transition:height .25s}"+
"#bossStage.on{display:grid}#bossStage.fighting{height:170px}"+
"#bossInfo{grid-row:1;padding:8px 8px 4px;text-align:center;font:600 12px/1.35 system-ui,sans-serif;color:#d8d4e4;overflow-wrap:break-word}"+
"#bossInfo b{display:block;font-size:15px;color:var(--bc)}"+
"#bossArt{grid-row:2;min-height:0;display:flex;justify-content:center;align-items:flex-end;overflow:hidden}"+
"#bossAbility{grid-row:3;align-self:center;justify-self:center;max-width:calc(100% - 16px);padding:3px 10px;border-radius:5px;background:#000c;border:1px solid var(--bc);color:#fff;font:700 13px system-ui,sans-serif;opacity:0;transition:opacity .2s}#bossAbility.show{opacity:1}"+
/* health rows: name and HP number on one line, full-width bar underneath */
".battle-window .hp-row{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:'name num' 'bar bar';align-items:end;column-gap:8px;row-gap:5px}"+
".battle-window .hp-row .hp-name{grid-area:name;width:auto;min-width:0;line-height:1.5;text-align:left;overflow-wrap:break-word}"+
".battle-window .hp-row .hp-num{grid-area:num;width:auto;line-height:1.5;white-space:nowrap}"+
".battle-window .hp-row .pixel-hpbar-bg{grid-area:bar;width:100%;height:16px}"+
"#bossArt svg,#bossArt img{height:100%;width:auto;max-width:100%;object-fit:contain;filter:drop-shadow(0 0 10px color-mix(in srgb,var(--bc) 70%,transparent));transform-origin:50% 100%;animation:bossIdle 3.2s ease-in-out infinite}"+
"#bossArt.cast svg,#bossArt.cast img{animation:bossCast .5s ease-out}"+
"#bossStage.hurt #bossArt{animation:bossHurt .35s}"+
"@keyframes bossIdle{50%{transform:scale(1.012,1.022)}}@keyframes bossCast{40%{transform:scale(1.09) translateY(-3px)}}@keyframes bossHurt{25%{transform:translateX(-7px)}60%{transform:translateX(6px)}}"+
"body.reduced-motion #bossArt *,html.epi #bossArt *{animation:none!important}";
document.head.appendChild(css);
const stage=document.createElement("div");stage.id="bossStage";
stage.innerHTML='<div id="bossInfo"></div><div id="bossArt"></div><div id="bossAbility" aria-live="polite"></div>';
const title=document.getElementById("fightTitle");
title.insertAdjacentElement("afterend",stage);
const art=stage.querySelector("#bossArt"),info=stage.querySelector("#bossInfo"),ab=stage.querySelector("#bossAbility");
let shown=null,abTimer=0,lastHP=0;
function banner(text){
ab.textContent=text;ab.classList.add("show");
art.classList.remove("cast");void art.offsetWidth;art.classList.add("cast");
clearTimeout(abTimer);abTimer=setTimeout(()=>{ab.classList.remove("show");art.classList.remove("cast");},1500);
}
function refresh(){
const b=current();
stage.classList.toggle("on",!!b);
if(!b){shown=null;return;}
const name=b.name||fight.story.name;
if(enemyNameEl.textContent!==name)enemyNameEl.textContent=name;
if(shown!==b){
shown=b;lastHP=fight.enemyHP;
stage.style.setProperty("--bc",b.col);
art.innerHTML=b.img?'<img alt="'+name+'" src="'+b.img+'">':((window.HLBossArt||{})[b.key]||"");
info.innerHTML="<b>"+name+"</b>"+b.title;
ab.classList.remove("show");
}
}
new MutationObserver(refresh).observe(enemyNameEl,{childList:true});
new MutationObserver(()=>{if(!fightOverlay.classList.contains("open")){shown=null;stage.classList.remove("on","fighting");}}).observe(fightOverlay,{attributes:true,attributeFilter:["class"]});
new MutationObserver(()=>stage.classList.toggle("fighting",battleBoxWrap.classList.contains("active"))).observe(battleBoxWrap,{attributes:true,attributeFilter:["class"]});
new MutationObserver(()=>{
if(!shown||!fight)return;
if(fight.enemyHP<lastHP){stage.classList.remove("hurt");void stage.offsetWidth;stage.classList.add("hurt");}
lastHP=fight.enemyHP;
}).observe(document.getElementById("enemyHPNum"),{childList:true});

/* boss turns: always abilities, never the knife parry or plain bullets */
const turn=startEnemyTurn;
startEnemyTurn=function(){
const b=current();if(!b)return turn();
const me=fight;
me.phase="dodge";hideAllActionMenus();
me.pattern=Object.assign({},me.pattern,{spawnInterval:150});
setMessage("* "+(b.name||me.story.name)+" uses an ability! Watch the warnings and dodge!");
setTimeout(()=>{if(fight===me)beginDodgePhase();},900);
};
const lines=bossCutsceneLines;
bossCutsceneLines=function(contract){
const out=lines(contract),k=KINGS[contract.id];
if(k)out.push({speaker:"NARRATOR",text:"Tonight's target goes by "+k.name+". "+k.title+"."});
return out;
};
})();
