/* Original Kingpin boss artwork (vector, sharp at any size). */
(function(){
"use strict";
const stops=a=>a.map((c,i)=>'<stop offset="'+(i/(a.length-1))+'" stop-color="'+c+'"/>').join("");
const L=(id,a,v)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(v?0:1)+'" y2="'+(v?1:0)+'">'+stops(a)+'</linearGradient>';
const G=(id,a)=>'<radialGradient id="'+id+'" cx=".4" cy=".35" r=".75">'+stops(a)+'</radialGradient>';
const P=(d,f,s,w,extra)=>'<path d="'+d+'" fill="'+(f||"none")+'"'+(s?' stroke="'+s+'" stroke-width="'+(w||2)+'"':"")+(extra||"")+'/>';
const C=(x,y,r,f,s,w)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+(w||1.5)+'"':"")+'/>';
const E=(x,y,rx,ry,f,extra)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(extra||"")+'/>';
const svg=(label,defs,body)=>'<svg viewBox="0 0 240 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+label+'" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+body+'</svg>';
const INK="#08060a";
const eyes=(y,col,dx)=>[-1,1].map(d=>{const x=120+d*(dx||12);return E(x,y,8,5,col,' opacity=".28"')+P("M"+(x-6)+" "+(y+d*1.5)+"Q"+x+" "+(y-4)+" "+(x+6)+" "+(y-d*1.5)+"Q"+x+" "+(y+3)+" "+(x-6)+" "+(y+d*1.5)+"Z",col,INK,1)+C(x,y-.3,1.3,"#fff");}).join("");
const nose=(y,c)=>P("M120 "+(y-12)+"L115 "+(y+6)+"Q120 "+(y+10)+" 126 "+(y+6),null,c,2);
const art={};

/* ---------- THE IRONMONGER ---------- */
art.iron=svg("The Ironmonger",
L("irS",["#e2a67c","#b57250","#6e3a26"])+L("irC",["#5a4636","#3a2a1f","#17100b"])+L("irM",["#eef1f7","#8a93a6","#30364a","#7b8498"],1)+L("irR",["#ff8a3c","#a8370d"],1),
/* legs */P("M74 236L66 300H108L116 244ZM166 236L174 300H132L124 244Z","#1b1612",INK,2.5)+
/* torso */P("M42 112Q120 76 198 112L190 200L170 250H70L50 200Z","url(#irC)",INK,3)+
P("M88 104L120 232L152 104Q120 92 88 104Z","#2a2a30",INK,2)+P("M70 108L96 246M170 108L144 246",null,"url(#irR)",9)+P("M70 108L96 246M170 108L144 246",null,"#ffd2a0",1,' stroke-dasharray="3 7"')+
P("M68 214H172V232H68Z","#14100c",INK,2)+P("M106 209H134V237H106Z","url(#irM)",INK,2)+P("M113 216H127V230H113Z","#3a2a1f",INK,1.5)+
/* arms */P("M46 112Q14 130 18 190L22 226L54 230L58 180L74 140Z","url(#irS)",INK,3)+P("M194 112Q226 130 222 190L218 226L186 230L182 180L166 140Z","url(#irS)",INK,3)+
P("M28 150Q46 160 58 148M212 150Q194 160 182 148",null,"#5c2f1e",2)+P("M20 196L56 200L55 222L21 218ZM220 196L184 200L185 222L219 218Z","url(#irM)",INK,2.5)+
/* fists */P("M18 224Q12 258 34 262Q60 264 56 228ZM222 224Q228 258 206 262Q180 264 184 228Z","url(#irS)",INK,3)+P("M22 244H52M24 253H48M218 244H188M216 253H192",null,"#5c2f1e",2)+
/* shoulder plate */P("M30 126Q34 88 80 94L84 122Q56 124 30 146Z","url(#irM)",INK,3)+[[42,118],[55,104],[70,102]].map(p=>C(p[0],p[1],3,"#d9dfea",INK)).join("")+
/* chain across chest */[...Array(11)].map((_,i)=>'<ellipse cx="'+(62+i*12)+'" cy="'+(128+Math.sin(i/10*Math.PI)*42)+'" rx="8" ry="5" fill="none" stroke="url(#irM)" stroke-width="3.5" transform="rotate('+(i%2?70:(35-i*7))+' '+(62+i*12)+' '+(128+Math.sin(i/10*Math.PI)*42)+')"/>').join("")+
/* head */P("M96 92L94 108Q120 124 146 108L144 92Z","#8d5238",INK,2)+P("M90 52Q92 22 120 22Q148 22 150 52L147 84Q134 108 120 108Q106 108 93 84Z","url(#irS)",INK,3)+
P("M93 72Q96 108 120 110Q144 108 147 72Q138 86 130 82Q120 78 110 82Q102 86 93 72Z","#2b1c14",INK,2)+P("M108 92Q120 86 132 92",null,"#c98a6a",2.5)+P("M110 96V102M120 97V105M130 96V102",null,"#6b4a36",1.5)+
P("M96 50Q108 48 116 58M144 50Q132 48 124 58",null,INK,5)+eyes(62,"#ff7a2b")+nose(68,"#6e3a26")+P("M132 28L138 48L133 58L141 70",null,"#8f3b33",2.5)+P("M100 34Q112 25 128 27",null,"#f6cfae",2)+
/* rim light */P("M194 112Q226 130 222 190L220 215M150 52L147 84",null,"#ff8a3c",2.5,' opacity=".8"'));

/* ---------- THE MAGISTRATE ---------- */
art.magistrate=svg("The Magistrate",
L("mgR",["#4a1622","#7d2436","#2a0a12"])+L("mgG",["#fff0b0","#c9962f","#6b4a10"],1)+L("mgS",["#efd3bd","#c49a80","#7a5a48"])+L("mgW",["#ffffff","#d9d6cf","#8d897f"],1)+L("mgK",["#d79a5b","#8a4f22","#3f2009"],1),
P("M70 108Q120 88 170 108L212 300H28Z","url(#mgR)",INK,3)+P("M60 180L44 300M84 200L76 300M180 180L196 300M156 200L164 300",null,"#1c060c",3)+
P("M96 104L104 300H136L144 104Z","#130a0d",INK,2)+P("M94 104L104 300M146 104L136 300",null,"url(#mgG)",6)+
/* jabot */P("M104 106Q120 98 136 106L132 130L126 124L124 152L120 140L116 152L114 124L108 130Z","url(#mgW)",INK,2)+C(120,112,5,"#b9122c",INK)+
/* medallion chain */P("M82 116Q120 190 158 116",null,"url(#mgG)",4,' stroke-dasharray="6 3"')+C(120,172,13,"url(#mgG)",INK,2)+P("M113 169H127M120 165V181M113 169L110 176H117ZM127 169L123 176H130Z",null,"#4a3205",1.5)+
/* left arm + scroll */P("M72 112Q34 140 34 196L66 206L88 148Z","url(#mgR)",INK,3)+P("M32 190L68 198L66 210L30 202Z","url(#mgG)",INK,2)+P("M34 204Q30 226 48 228Q66 228 64 210Z","url(#mgS)",INK,2)+P("M24 216L74 232L70 246L20 230Z","url(#mgW)",INK,2)+C(48,232,6,"#b9122c",INK)+
/* right arm + gavel */P("M168 112Q204 130 206 170L180 186L152 146Z","url(#mgR)",INK,3)+P("M178 176L208 160L214 170L184 188Z","url(#mgG)",INK,2)+
P("M194 180L210 92L219 94L203 182Z","url(#mgK)",INK,2)+P("M180 70L236 82L231 108L175 96Z","url(#mgK)",INK,3)+P("M188 72L183 98M222 80L217 105",null,"url(#mgG)",7)+P("M188 162Q182 186 200 190Q216 188 212 164Z","url(#mgS)",INK,2)+
/* head */P("M104 88H136V108Q120 116 104 108Z","#9c7560",INK,2)+P("M94 50Q96 26 120 26Q144 26 146 50L142 80Q132 102 120 102Q108 102 98 80Z","url(#mgS)",INK,3)+
/* wig */P("M92 58Q78 22 120 14Q162 22 148 58Q144 36 120 34Q96 36 92 58Z","url(#mgW)",INK,2.5)+[0,1,2,3].map(i=>C(90-i,56+i*14,10-i*.5,"url(#mgW)",INK,2)+C(150+i,56+i*14,10-i*.5,"url(#mgW)",INK,2)).join("")+
P("M100 48L116 56M140 48L124 56",null,"#4a4440",4)+eyes(61,"#ffcf4d",11)+nose(68,"#7a5a48")+
/* monocle */C(131,61,10,"rgba(255,240,180,.15)","url(#mgG)",2.5)+P("M140 66Q150 92 136 112",null,"#c9962f",1.2)+
P("M108 86Q120 80 134 84",null,"#5a1f22",2.5)+P("M104 76L108 86M136 76L133 84",null,"#8a6a58",1.5)+
P("M170 108L212 300",null,"#e8c35a",2.5,' opacity=".8"'));

/* ---------- THE BOOKKEEPER ---------- */
art.ledger=svg("The Bookkeeper",
L("bkC",["#2c3038","#454b58","#14161b"])+L("bkS",["#e8cbb2","#b98f74","#6d4f3e"])+L("bkG",["#fff6c4","#f0b52e","#8a5a06"],1)+L("bkB",["#8c1a2c","#4a0a15"],1)+L("bkP",["#fffdf2","#d8cfae"],1),
P("M92 250L86 300H112L118 250ZM148 250L154 300H128L122 250Z","#101216",INK,2.5)+
P("M76 112Q120 92 164 112L172 262H128L120 238L112 262H68Z","url(#bkC)",INK,3)+
[84,96,108,132,144,156].map(x=>P("M"+x+" 116L"+(x+(x<120?-4:4))+" 252",null,"#8a93a6",.6,' opacity=".45"')).join("")+
P("M100 104L120 190L140 104Z","#e9e6dc",INK,2)+P("M100 104L90 132L106 138L120 190L112 130ZM140 104L150 132L134 138L120 190L128 130Z","#1d2027",INK,1.5)+
P("M114 108H126L123 118L128 164L120 176L112 164L117 118Z","url(#bkB)",INK,1.5)+
/* waistcoat watch chain */P("M96 196Q120 214 146 194",null,"url(#bkG)",3,' stroke-dasharray="4 2"')+C(146,194,7,"url(#bkG)",INK)+
/* arm holding ledger */P("M78 116Q46 150 52 196L92 214L100 190L80 178L94 138Z","url(#bkC)",INK,3)+
'<g transform="rotate(-9 86 196)">'+P("M50 160H118V236H50Z","url(#bkB)",INK,3)+P("M112 164H122V232H112Z","url(#bkP)",INK,1.5)+P("M59 160V236",null,"#2a050c",3)+P("M68 172H104V188H68Z","url(#bkG)",INK,1.5)+P("M73 178H99M73 183H92",null,"#5a3a00",1.5)+[[53,163],[53,233],[108,163],[108,233]].map(p=>C(p[0],p[1],3.5,"url(#bkG)",INK,1)).join("")+'</g>'+
P("M86 222Q92 206 112 208L114 222Q100 230 86 222Z","url(#bkS)",INK,2)+
/* raised arm flipping coin */P("M162 116Q196 132 204 168L190 182L176 150L164 156Z","url(#bkC)",INK,3)+P("M182 176L206 160L212 128L196 126L190 150Z","url(#bkC)",INK,3)+P("M195 130L212 132L216 114Q206 104 196 112Z","url(#bkS)",INK,2)+P("M198 114L192 100M214 116L220 106",null,"#b98f74",5)+
C(204,80,15,"url(#bkG)",INK,2)+C(204,80,10,"none","#a76f0a",1.5)+P("M209 75Q198 70 199 78Q200 82 208 82Q212 90 199 87M204 69V92",null,"#7a5000",1.8)+P("M196 98Q204 94 212 98",null,"#ffcf4d",1.5,' opacity=".7"')+
/* head */P("M106 90H134V108L120 118L106 108Z","#8f6b56",INK,2)+P("M96 48Q96 20 120 20Q144 20 144 48L140 82L126 104H114L100 82Z","url(#bkS)",INK,3)+
E(96,64,5,10,"url(#bkS)",' stroke="'+INK+'" stroke-width="2"')+E(144,64,5,10,"url(#bkS)",' stroke="'+INK+'" stroke-width="2"')+
P("M97 56Q92 26 116 19Q140 14 146 38Q134 30 122 34Q104 38 97 56Z","#20191a",INK,2)+P("M108 30Q122 22 138 30M104 38Q118 28 132 30",null,"#6a5a5c",1.2)+
P("M101 53L116 55M139 53L124 55",null,"#3a2a24",3)+
/* round glasses with glare */[108,132].map(x=>C(x,64,11,"#2a0d12","#cfd5e2",2.5)+E(x,64,8,6,"#ff3355",' opacity=".55"')+P("M"+(x-6)+" 60L"+(x+1)+" 55M"+(x-5)+" 67L"+(x+6)+" 58",null,"#fff",1.8,' opacity=".85"')).join("")+P("M119 63H121",null,"#cfd5e2",2.5)+
nose(76,"#7d5a46")+P("M108 90Q120 94 134 86",null,"#5a1f22",2.5)+P("M102 76L108 86M138 76L133 85",null,"#9c7560",1.5)+
P("M164 112L172 262",null,"#ff3355",2.5,' opacity=".75"'));

/* ---------- THE CHEMIST ---------- */
art.chemist=svg("The Chemist",
L("chA",["#c8d6c2","#8fa78c","#465a48"])+L("chR",["#3d4a2c","#222b18","#0d1208"])+L("chT",["#b6ff8a","#2fbf4a","#0b5c22"],1)+L("chM",["#dfe5ee","#78829a","#2b3144"],1)+G("chE",["#efffd8","#5bff6b","#0b7a2c"]),
/* back tanks */[46,194].map(x=>'<rect x="'+(x-20)+'" y="66" width="40" height="120" rx="18" fill="url(#chM)" stroke="'+INK+'" stroke-width="3"/><rect x="'+(x-9)+'" y="90" width="18" height="70" rx="8" fill="url(#chT)" stroke="'+INK+'" stroke-width="2"/>'+C(x-2,140,3,"#eaffd8")+C(x+3,120,2,"#eaffd8")).join("")+
P("M46 70Q50 30 98 90M194 70Q190 30 142 90",null,INK,11)+P("M46 70Q50 30 98 90M194 70Q190 30 142 90",null,"#4a5a3a",7)+
P("M70 108Q120 86 170 108L192 300H48Z","url(#chR)",INK,3)+
/* apron */P("M86 138H154L168 300H72Z","url(#chA)",INK,2.5)+P("M86 138L76 108M154 138L164 108",null,"#2b3322",6)+P("M96 190H144V224H96Z","none","#46553f",2)+
[[102,162,9],[148,258,13],[90,270,7],[130,240,4]].map(p=>C(p[0],p[1],p[2],"#5bbf4a").replace("/>",' opacity=".55"/>')).join("")+
[104,120,136].map(x=>'<rect x="'+(x-5)+'" y="178" width="10" height="26" rx="4" fill="url(#chT)" stroke="'+INK+'" stroke-width="1.5"/>').join("")+
/* arms */P("M74 112Q40 136 36 188L62 198L90 142Z","url(#chR)",INK,3)+P("M166 112Q200 130 210 162L188 184L152 144Z","url(#chR)",INK,3)+
P("M34 184L64 194L60 228Q44 240 30 224Z","#1f2226",INK,2.5)+
/* flask held high */P("M196 112L194 134Q174 148 180 170Q200 190 224 172Q234 150 212 134L210 112Z","rgba(210,245,255,.3)","#e8fbff",2)+P("M181 156Q202 148 227 158Q226 178 204 182Q184 180 181 156Z","url(#chT)")+[[196,168,3],[212,170,2],[204,145,2.5],[200,98,5],[210,84,3.5],[202,72,2.5]].map(p=>C(p[0],p[1],p[2],"#b6ff8a")).join("")+'<rect x="193" y="104" width="20" height="9" rx="2" fill="#a4743c" stroke="'+INK+'" stroke-width="1.5"/>'+
P("M182 170Q176 190 192 194Q214 196 214 180L206 176Q196 186 182 170Z","#1f2226",INK,2.5)+
/* hood */P("M82 108Q68 24 120 16Q172 24 158 108Q120 126 82 108Z","url(#chR)",INK,3)+P("M94 96Q86 36 120 34Q154 36 146 96Q120 110 94 96Z","#14181a",INK,2)+
/* gas mask */P("M98 58Q120 46 142 58L140 82L128 104H112L100 82Z","url(#chM)",INK,2.5)+
[107,133].map(x=>C(x,66,12,"url(#chM)",INK,2.5)+C(x,66,8.5,"url(#chE)",INK,1.5)+P("M"+(x-5)+" 62L"+(x-1)+" 59",null,"#fff",2)).join("")+
C(120,94,13,"url(#chM)",INK,2.5)+P("M112 90H128M111 95H129M113 100H127",null,INK,2)+
[100,140].map(x=>C(x,94,8,"url(#chM)",INK,2)+C(x,94,3,INK)).join("")+
P("M158 108L192 300",null,"#5bff9b",2.5,' opacity=".75"'));

/* ---------- THE CONDUCTOR ---------- */
art.conductor=svg("The Conductor",
L("cdC",["#16233f","#2a4272","#0a1020"])+L("cdS",["#d9b49a","#a87a62","#5c3f33"])+L("cdM",["#f4f7ff","#8c97b0","#2f374c","#929cb4"],1)+L("cdU",["#ffd59a","#c8782c","#6a3408"],1)+G("cdE",["#ffffff","#7fe4ff","#0f5f8c"]),
P("M84 240L76 300H110L118 244ZM156 240L164 300H130L122 244Z","#0b0e17",INK,2.5)+
/* coat */P("M68 110Q120 90 172 110L190 286L148 272L126 190H114L92 272L50 286Z","url(#cdC)",INK,3)+P("M96 106L104 250H136L144 106Z","#0e1424",INK,2)+
/* high collar */P("M76 114L82 66L108 100L120 122ZM164 114L158 66L132 100L120 122Z","url(#cdC)",INK,3)+P("M82 66L120 122L158 66",null,"#66e0ff",1.5)+
[140,164,188,212].map(y=>C(108,y,4,"url(#cdU)",INK,1)+C(132,y,4,"url(#cdU)",INK,1)+P("M112 "+y+"H128",null,"#c8782c",2)).join("")+
C(120,128,15,"url(#cdM)",INK,2.5)+C(120,128,8,"url(#cdE)",INK,1.5)+
/* coil pauldrons */[64,176].map(x=>C(x,114,22,"url(#cdM)",INK,3)+[17,12,7].map(r=>C(x,114,r,"none","url(#cdU)",3)).join("")+C(x,114,3.5,"url(#cdE)")).join("")+
/* arms spread */P("M54 126Q30 146 24 188L46 196L76 140Z","url(#cdC)",INK,3)+P("M186 126Q210 146 216 188L194 196L164 140Z","url(#cdC)",INK,3)+
[[35,192],[205,192]].map(p=>P("M"+(p[0]-15)+" "+(p[1]-6)+"L"+(p[0]+15)+" "+(p[1]-2)+"L"+(p[0]+12)+" "+(p[1]+26)+"Q"+p[0]+" "+(p[1]+40)+" "+(p[0]-13)+" "+(p[1]+24)+"Z","url(#cdM)",INK,2.5)+P("M"+(p[0]-13)+" "+(p[1]+4)+"L"+(p[0]+13)+" "+(p[1]+8),null,"url(#cdU)",4)+C(p[0],p[1]+17,6,"url(#cdE)",INK,1)).join("")+
/* arcs from hands */["M35 209L18 228L32 232L12 262L22 266L8 292","M205 209L224 226L210 234L230 258L218 266L232 290","M35 209L58 232L46 240L66 262","M205 209L184 230L196 240L176 264"].map(d=>P(d,null,"#3ab8ff",7,' opacity=".3"')+P(d,null,"#9feaff",2.5)+P(d,null,"#fff",.9)).join("")+
/* head */P("M106 86H134V106L120 114L106 106Z","#7d5a48",INK,2)+P("M96 50Q98 26 120 26Q142 26 144 50L141 78Q132 102 120 102Q108 102 99 78Z","url(#cdS)",INK,3)+
P("M95 56Q84 30 104 24L98 14L114 20L120 6L128 20L146 12L138 26Q156 34 146 58Q138 36 122 40Q104 36 95 56Z","#e8f4ff",INK,2.5)+P("M106 28L116 34M128 26L134 36",null,"#7fbbd8",2)+
/* visor */P("M95 56Q120 48 145 56L143 70Q132 74 126 68Q120 64 114 68Q108 74 97 70Z","#08101c","url(#cdM)",2.5)+P("M100 62Q120 57 140 62",null,"#3ab8ff",8,' opacity=".4"')+P("M100 62Q120 57 140 62",null,"#9feaff",3)+
nose(76,"#6b4a3c")+P("M108 90Q120 86 132 90",null,"#4a1f22",2.5)+P("M132 74L140 84M136 84L142 78",null,"#66e0ff",1.2)+
P("M172 110L190 286",null,"#66e0ff",2.5,' opacity=".8"'));

window.HLBossArt=art;
})();
