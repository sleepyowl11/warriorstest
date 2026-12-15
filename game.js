
'use strict';
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
if(!ctx.roundRect)ctx.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
const WW=2800,WH=2800;let autoQ=(navigator.hardwareConcurrency||4)>=6?1:0,QL=autoQ,Q=autoQ,TM=0,sa=.016,flash=0,cloud=null,AB=[],opt={sens:1,q:0};const SENS=[.7,1,1.4],LL=[],byY=(a,b)=>a.y-b.y,SP=[],FP=[],EP=[],EBP=[],FL=['#f5e663','#fff','#f58fb4'];let joy=null,cam={x:0,y:0},pat=null,deco=[];
let W=0,H=0,DPR=1,Z=1,K=1,keys={},bg=null,S,choices=null,target=null,mode='title',paused=false,shake=0,lockUntil=0,ac=null;
const GOLD='#d9b04a',DK='#14182a';
const rnd=(a,b)=>a+Math.random()*(b-a),ri=n=>Math.floor(Math.random()*n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const hit=(x,y,a,b,w,h)=>x>=a&&x<=a+w&&y>=b&&y<=b+h;
let best={stars:0,time:0,lvl:1},muted=false;
try{best=Object.assign(best,JSON.parse(localStorage.getItem('warriors-best')||'{}'));muted=localStorage.getItem('warriors-mute')==='1'}catch(e){}
const TOUCH='ontouchstart' in window||navigator.maxTouchPoints>0;
let hist=[],camp=[],mis=[],hsel=0,P={tr:0,gold:0,dd:'',wk:'',str:0,ld:''};try{hist=JSON.parse(localStorage.getItem('warriors-hist')||'[]');camp=JSON.parse(localStorage.getItem('warriors-camp')||'[]');mis=JSON.parse(localStorage.getItem('warriors-mis')||'[]');P=Object.assign(P,JSON.parse(localStorage.getItem('warriors-prof')||'{}'));hsel=(+localStorage.getItem('warriors-hero')||0)%5;opt=Object.assign(opt,JSON.parse(localStorage.getItem('warriors-opt')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('warriors-best',JSON.stringify(best));localStorage.setItem('warriors-hist',JSON.stringify(hist));localStorage.setItem('warriors-camp',JSON.stringify(camp));localStorage.setItem('warriors-mis',JSON.stringify(mis));localStorage.setItem('warriors-prof',JSON.stringify(P));localStorage.setItem('warriors-hero',hsel);localStorage.setItem('warriors-opt',JSON.stringify(opt))}catch(e){}};
function sfx(f,d,type,v,sl){if(muted||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type||'square';o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*sl),t+d);g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}

// ---------- data ----------
const RAR=[{n:'Common',c:'#9aa3b0',m:1,w:55},{n:'Uncommon',c:'#4fbf5a',m:1.5,w:26},{n:'Rare',c:'#4a8fe0',m:2,w:13},{n:'Epic',c:'#a050e0',m:3,w:5},{n:'Legendary',c:'#ffb11f',m:4.5,w:1}];
const U=(id,n,t,mx,d,f,c,r)=>({id,n,t,mx,d,f,c,r}),pc=(v,m)=>Math.round(v*m);
const UPS=[
U('dmg','Mighty Blade','POWER',8,m=>'+'+pc(12,m)+'% damage',(h,m)=>{h.dmg*=1+.12*m}),
U('spd','Battle Fury','SPEED',6,m=>'-'+pc(7,m)+'% attack delay',(h,m)=>{h.rate=Math.max(120,h.rate*(1-.07*m))}),
U('eye','Eagle Eye','RANGE',5,m=>'+'+pc(16,m)+' range',(h,m)=>{h.range+=16*m}),
U('volley','Twin Volley','VOLLEY',4,m=>'+1 projectile',h=>{h.multi++}),
U('pierce','Piercing Arrows','VOLLEY',4,m=>'Shots pierce +1 enemy',h=>{h.pierce++}),
U('crit','Deadly Aim','CRIT',6,m=>'+'+pc(6,m)+'% crit chance',(h,m)=>{h.crit+=.06*m}),
U('cdm','Brutal Crits','CRIT',5,m=>'+'+pc(25,m)+'% crit damage',(h,m)=>{h.cdm+=.25*m}),
U('hvm','Heavy Hands','HEAVY',5,m=>'+'+pc(20,m)+'% heavy attack damage',(h,m)=>{h.hvm+=.2*m}),
U('hvcd','Quick Draw','HEAVY',4,m=>'-'+pc(8,m)+'% heavy cooldown',(h,m)=>{h.hvCd=Math.max(.8,h.hvCd*(1-.08*m))}),
U('spcd','Arcane Focus','SPECIAL',4,m=>'-'+pc(8,m)+'% special cooldown',(h,m)=>{h.spCd=Math.max(2.5,h.spCd*(1-.08*m))}),
U('exe','Executioner','POWER',4,m=>'+'+pc(20,m)+'% damage to wounded foes',(h,m)=>{h.exe+=.2*m}),
U('slay','Giant Slayer','POWER',4,m=>'+'+pc(20,m)+'% damage to bosses, brutes',(h,m)=>{h.bossd+=.2*m}),
U('burn','Ember Touch','FIRE',4,m=>'Attacks ignite foes',h=>{h.burn++}),
U('pois','Venom Coating','POISON',4,m=>'Attacks poison (stacks)',h=>{h.pois++}),
U('frost','Frostbite','FROST',4,m=>'Attacks chill and slow foes',h=>{h.frost++}),
U('chain','Storm Touch','LIGHTNING',4,m=>'Hits can chain lightning',h=>{h.chain++}),
U('infer','Inferno','FIRE',2,m=>'Burning foes spread fire on death',h=>{h.infer++},null,h=>h.burn>0),
U('plague','Plague','POISON',2,m=>'Poisoned foes spread poison',h=>{h.plague++},null,h=>h.pois>0),
U('shatter','Shatter','FROST',3,m=>'+20% damage to chilled foes',h=>{h.shatter++},null,h=>h.frost>0),
U('thunder','Thunderhead','LIGHTNING',3,m=>'Chains hit +1 more foe',h=>{h.thunder++},null,h=>h.chain>0),
U('boom','Explosive Rounds','BLAST',4,m=>'Hits may explode',h=>{h.boom++}),
U('blast','Blast Radius','BLAST',3,m=>'+20 explosion radius',h=>{h.boomR+=20},null,h=>h.boom>0),
U('bleed','Hemorrhage','CRIT',3,m=>'Crits cause bleeding',h=>{h.bleed++}),
U('fusion','Elemental Fusion','MAGIC',3,m=>'+25% status damage',h=>{h.fusion++},null,h=>(h.burn>0)+(h.pois>0)+(h.frost>0)+(h.chain>0)>=2),
U('hp','Iron Heart','GUARD',8,m=>'+'+pc(18,m)+' max HP and heal',(h,m)=>{h.maxHp+=18*m;h.hp=Math.min(h.maxHp,h.hp+18*m+h.maxHp*.3)}),
U('arm','Iron Shield','GUARD',5,m=>'-'+pc(8,m)+'% damage taken',(h,m)=>{h.armor=Math.min(.7,h.armor+.08*m)}),
U('reg','Field Medic','GUARD',5,m=>'+'+(.8*m).toFixed(1)+' HP per second',(h,m)=>{h.regen+=.8*m}),
U('oath','Blood Oath','GUARD',4,m=>'Heal '+(.3*m).toFixed(1)+' HP per kill',(h,m)=>{h.steal+=.3*m}),
U('boots','Swift Boots','MOVE',5,m=>'+'+pc(10,m)+' speed',(h,m)=>{h.speed=Math.min(260,h.speed+10*m)}),
U('wind','Wind Dash','MOVE',4,m=>'Dodge recharges '+pc(8,m)+'% faster',(h,m)=>{h.dashCd=Math.max(.9,h.dashCd*(1-.08*m))}),
U('aegis','Guardian Aegis','GUARD',4,m=>'+'+pc(20,m)+' rechargeable shield',(h,m)=>{h.abMax+=20*m;h.ab=h.abMax}),
U('rev','Second Wind','GUARD',2,m=>'Revive once at 40% HP',h=>{h.rev++}),
U('evade','Evasion','MOVE',5,m=>'Chance to slip past hits',(h,m)=>{h.evade+=.05*m}),
U('thorn','Thorns','GUARD',4,m=>'Attackers take '+pc(8,m)+' dmg per second',(h,m)=>{h.thorn+=8*m}),
U('stone','Stoneskin','GUARD',4,m=>'-'+pc(10,m)+'% damage below half HP',(h,m)=>{h.stone+=.1*m}),
U('lust','Bloodlust','SPEED',4,m=>'Kills grant attack speed',h=>{h.bloodlust++}),
U('orb','Whirling Blades','BLADE',6,m=>'+1 orbiting blade',h=>{h.orb++}),
U('aura','Holy Aura','AURA',5,m=>'Burns nearby foes '+pc(6,m)+'/s',(h,m)=>{h.aura+=6*m}),
U('bolt','Thunder Call','LIGHTNING',5,m=>'Lightning strikes more often',h=>{h.bolt++}),
U('comp','Spirit Wolf','SUMMON',3,m=>'+1 spirit companion',h=>{h.comp++}),
U('meteor','Meteor Rain','FIRE',4,m=>'Meteors fall on foes',h=>{h.meteor++}),
U('dex','Death Blast','BLAST',3,m=>'Slain foes explode',h=>{h.dex++}),
U('mag','Magnet','UTILITY',4,m=>'+40 pickup range',h=>{h.mag+=40}),
U('greed','Greed','UTILITY',4,m=>'+25% gold',h=>{h.gold+=.25}),
U('sch','Scholar','UTILITY',4,m=>'+20% experience',h=>{h.xpm+=.2}),
U('luck','Lucky Charm','UTILITY',4,m=>'Better upgrade rarity',h=>{h.luck++}),
U('echo','Weapon Echo','VOLLEY',4,m=>'+'+pc(15,m)+'% chance to attack twice',(h,m)=>{h.echo+=.15*m}),
U('fraur','Frost Aura','FROST',3,m=>'Nearby foes are slowed',h=>{h.fraur++}),
U('wall','Shield Mastery','KNIGHT',3,m=>'Shield Wall lasts +0.8s',h=>{h.wall++},0),
U('whirl','Whirlwind','KNIGHT',3,m=>'Cleave radius +20%',h=>{h.whirl++},0),
U('stun','Warhammer Smash','KNIGHT',3,m=>'Cleave stuns foes',h=>{h.stun++},0),
U('rage','Berserker Rage','KNIGHT',3,m=>'Below half HP: more damage, speed',h=>{h.berserk++},0),
U('msm','Multishot Master','ARCHER',3,m=>'Arrow Rain fires +6 arrows',h=>{h.msm++},1),
U('xarrow','Explosive Arrow','ARCHER',3,m=>'Power Shot explodes',h=>{h.xarrow++},1),
U('shadow','Shadow Step','ARCHER',3,m=>'Longer dodge, then sure crits',h=>{h.shadow++},1),
U('hawk','Hawk Eye','ARCHER',3,m=>'+30 range, +5% crit',h=>{h.range+=30;h.crit+=.05},1),
U('surge','Arcane Surge','MAGE',3,m=>'Kills cut special cooldown',h=>{h.surge++},2),
U('mmast','Meteor Master','MAGE',3,m=>'Storm also calls 2 meteors',h=>{h.mmast++},2),
U('inova','Ice Nova','MAGE',3,m=>'Fire Nova freezes foes',h=>{h.inova++},2),
U('over','Overcharge','MAGE',3,m=>'Lightning: +3 strikes, +30% damage',h=>{h.over++},2)];
const TYPES={grunt:{r:13,hp:1,sp:1,col:'#b8423c',dmg:12,g:1},runner:{r:10,hp:.55,sp:1.7,col:'#e08a30',dmg:10,g:2},brute:{r:19,hp:3.2,sp:.7,col:'#7a3f9a',dmg:20,g:5},goblin:{r:10,hp:2.2,sp:1.2,col:'#6aa04a',dmg:0,g:15},slinger:{r:11,hp:.7,sp:.9,col:'#c9a23c',dmg:8,g:3}};
const HEROES=[
{n:'Knight',c1:'#5db0ee',c2:'#2f6fa8',d:'Cleave and Shield Wall',e:'170 HP, 12% armor',f:h=>{h.maxHp=h.hp=170;h.armor=.12;h.cls=0;h.crit=.05;h.hvCd=3.2;h.spCd=9}},
{n:'Archer',c1:'#6fcf6a',c2:'#2f8a3a',d:'Power Shot and Arrow Rain',e:'Piercing shots, long range',f:h=>{h.maxHp=h.hp=115;h.rate=400;h.range=230;h.pierce=1;h.speed=180;h.cls=1;h.crit=.15;h.hvCd=2.6;h.spCd=8}},
{n:'Mage',c1:'#b07ae8',c2:'#6a3aa8',d:'Fire Nova and Storm',e:'High damage + free Thunder',f:h=>{h.maxHp=h.hp=105;h.dmg=17;h.bolt=1;h.rate=620;h.cls=2;h.crit=.08;h.hvCd=3.4;h.spCd=10}},
{n:'Rogue',c1:'#e8a03a',c2:'#8a5a1a',d:'Blade Flurry, Shadow Strike',e:'Fast daggers, deadly crits',lg:2,f:h=>{h.maxHp=h.hp=100;h.speed=205;h.rate=360;h.range=120;h.multi=2;h.crit=.25;h.cdm=2.3;h.cls=3;h.hvCd=2.4;h.spCd=7}},
{n:'Paladin',c1:'#f0e6a0',c2:'#b89a30',d:'Holy Smite, Divine Shield',e:'Heals as it fights',lg:4,f:h=>{h.maxHp=h.hp=160;h.armor=.1;h.rate=600;h.range=150;h.dmg=11;h.steal=.5;h.cls=4;h.crit=.05;h.hvCd=3;h.spCd=9}}];
const QB={fin:16,hp:1,boss:'Barbarian Lord',tint:0};
const CH=[
{n:'The Border Raid',fin:5,hp:.8,tint:'rgba(255,200,120,.08)',boss:'Raider Captain',intro:'Barbarians burn the border villages. Lead your commander out and drive them back.',out:'The raiders flee and the villages are safe, for now.'},
{n:'Frostpine Pass',fin:8,hp:.95,tint:'rgba(190,225,255,.25)',boss:'Frost Warlord',intro:'The trail to the north is frozen and the Frost Warlord holds the mountain pass.',out:'The pass is open. Your banners march north.'},
{n:'Sunscar Dunes',fin:10,hp:1.05,tint:'rgba(255,185,80,.22)',boss:'Dune Tyrant',intro:'Supplies run low in the burning dunes. The Dune Tyrant guards the last well.',out:'The well is yours. The army drinks and rests.'},
{n:'The Shadow Forest',fin:13,hp:1.15,tint:'rgba(15,10,70,.32)',boss:'Night Stalker',intro:'Darkness falls between the ancient trees. Something hunts your scouts.',out:'The night breaks. The Lord\u2019s fortress is in sight.'},
{n:'Fortress of the Lord',fin:16,hp:1.3,tint:'rgba(130,20,20,.2)',boss:'Barbarian Lord',intro:'At last, the fortress. End the Barbarian Lord and free the kingdom.',out:'The Barbarian Lord falls. The kingdom is free, commander!'}];
const BOSSDEF=[
{n:'Bandit Warlord',mini:'Bandit Captain',hp:1500,r:34,gap:2.6,k:'fire',minion:'grunt',atk:[['charge','fan','summon'],['charge','fan','charge','summon']]},
{n:'Frost Giant',mini:'Frost Warden',hp:2000,r:46,gap:3,k:'ice',minion:'runner',atk:[['slam','fan','slam'],['slam','ring','rocks']]},
{n:'Sandstone Colossus',mini:'Dune Guardian',hp:2400,r:48,gap:3,k:'rock',minion:'runner',atk:[['rocks','slam','summon'],['rocks','ring','slam','rocks']]},
{n:'Shadow Dragon',mini:'Shadow Whelp',hp:2800,r:40,gap:2.4,k:'dark',minion:'runner',atk:[['breath','fan','blink'],['breath','ring','blink','summon']]},
{n:'Dark Lord',mini:'Dark Knight',hp:3600,r:44,gap:2.2,k:'dark',minion:'brute',p3:1,atk:[['charge','fan','slam'],['ring','rocks','charge','summon'],['blink','ring','rocks','charge']]}];
const TC={fire:['255,90,60',0xff5a3c],ice:['120,200,255',0x78c8ff],rock:['210,170,90',0xd2aa5a],dark:['170,90,255',0xaa5aff]};
const MT=['survive','hunt','treasure','timed','boss','escort','hazard','hunt','survive','boss'],MN={survive:'Hold the Line',hunt:'Elite Hunt',treasure:'Treasure Hunt',timed:'Time Trial',boss:'Boss Battle',escort:'Escort Convoy',hazard:'Hazard Zone'};
function MS(c,m){const t=MT[m];return{t,bid:c,fin:m==9,n:t=='hunt'?3+(m>3?2:0)+c:t=='treasure'?3+c:t=='timed'?20+3*m+5*c:0,tm:t=='survive'?45+5*m+4*c:t=='timed'?70+4*c:t=='hazard'?40+3*m+3*c:0,d:t=='escort'?800+60*c:0,hm:CH[c].hp*(1+.05*m),name:(c+1)+'-'+(m+1)+'  '+MN[t]}}
function tel(x,y,r,t,d,k){const c=TC[k||'fire'];S.tel.push({x,y,r,t,t0:t,d,c:c[0],hx:c[1]})}
function bossAI(e,dt,d){const h=S.hero,B=BOSSDEF[e.bid],ph=e.hp<e.mhp*.35&&B.p3?2:e.hp<e.mhp*.66?1:0;
if(ph>e.phase){e.phase=ph;S.msg={s:'PHASE '+(ph+1)+'!',t:1.6};ring(e.x,e.y,160,'#ff4a4a',.5);burst(e.x,e.y,'#ff6a4a',24,220);shake=.5;sfx(80,.5,'sawtooth',.1,.5)}
if(e.sl>0){e.sl-=dt;return 0}
if(e.ch>0){e.ch-=dt;return 4}
if(e.tl>0){e.tl-=dt;if(e.tl<=0)e.ch=.7;return 0}
e.at-=dt;if(e.at>0)return .8;
const L=B.atk[Math.min(e.phase,B.atk.length-1)],a=L[e.ai++%L.length],ang=Math.atan2(h.y-e.y,h.x-e.x);e.at=B.gap/(1+.2*e.phase);
if(a=='charge')e.tl=.7;
else if(a=='slam'){tel(e.x,e.y,115+10*e.phase,.9,34,B.k);e.sl=.9}
else if(a=='rocks'){for(let i=0;i<4+2*e.phase;i++)tel(h.x+rnd(-150,150),h.y+rnd(-150,150),55,1.1+i*.1,26,B.k)}
else if(a=='fan'){const n=5+2*e.phase;for(let i=0;i<n;i++){const t=ang+(i-(n-1)/2)*.22;ep(e.x,e.y,Math.cos(t),Math.sin(t),240,11)}}
else if(a=='ring'){const n=14+4*e.phase;for(let i=0;i<n;i++){const t=i*6.283/n;ep(e.x,e.y,Math.cos(t),Math.sin(t),190,10)}}
else if(a=='breath'){for(let i=0;i<9;i++){const t=ang+(i-4)*.08;ep(e.x,e.y,Math.cos(t),Math.sin(t),340,12)}}
else if(a=='summon'){for(let i=0;i<3+2*e.phase;i++){const t=rnd(0,6.28);spawnEnemy(B.minion,e.x+Math.cos(t)*e.r,e.y+Math.sin(t)*e.r)}}
else if(a=='blink'){const t=rnd(0,6.28);e.x=clamp(h.x+Math.cos(t)*150,40,WW-40);e.y=clamp(h.y+Math.sin(t)*150,40,WH-40);ring(e.x,e.y,60,'#aa5aff');burst(e.x,e.y,'#aa5aff',12,160)}
return .8}
function objText(){const s=S,m=s.ms;if(!m)return s.ev?(s.ev=='daily'?'Daily: ':'Weekly: ')+s.mn+'   Lv '+s.lvl+'/'+s.fin:'';const f=t=>fmt(Math.max(0,t));switch(m.t){case 'survive':return 'Survive '+f(m.tm-s.tt);case 'hazard':return 'Endure the hazards '+f(m.tm-s.tt);case 'hunt':return 'Elites '+s.elk+'/'+m.n;case 'treasure':return 'Chests '+s.chk+'/'+m.n;case 'timed':return 'Kills '+s.mk+'/'+m.n+'   '+f(m.tm-s.tt);case 'boss':return s.bsp?'Defeat the boss':'Get ready...';case 'escort':return s.npc?'Escort  '+Math.max(0,Math.round(100-100*Math.hypot(s.npc.gx-s.npc.x,s.npc.gy-s.npc.y)/m.d))+'%':''}return ''}
function checkMission(dt){const s=S,m=s.ms,h=s.hero;s.tt+=dt;
if(m.t=='survive'||m.t=='hazard'){if(s.tt>=m.tm)return end(true)}
if(m.t=='hazard'){s.hT-=dt;if(s.hT<=0){s.hT=1.5;tel(h.x+rnd(-130,130),h.y+rnd(-130,130),62,1.1,18,'ice');tel(h.x+rnd(-200,200),h.y+rnd(-200,200),62,1.1,18,'ice')}}
else if(m.t=='hunt'){s.eT-=dt;if(s.eT<=0&&s.en.filter(e=>e.el).length<3){s.eT=5;spawnEnemy(null,undefined,undefined,1)}if(s.elk>=m.n)return end(true)}
else if(m.t=='treasure'){if(s.chk>=m.n)return end(true);s.cT-=dt;if(s.cT<=0&&s.chests.length<2){s.cT=6;s.chests.push({x:clamp(h.x+rnd(-500,500),60,WW-60),y:clamp(h.y+rnd(-500,500),60,WH-60),life:25,min:1,tr:1})}if(s.tt>150)return end(false)}
else if(m.t=='timed'){if(s.mk>=m.n)return end(true);if(s.tt>=m.tm)return end(false)}
else if(m.t=='boss'){if(!s.bsp&&s.tt>2){s.bsp=1;spawnBoss(m.bid,m.fin)}else if(s.bsp&&!s.boss)return end(true)}
else if(m.t=='escort'){const n=s.npc;if(n.hp<=0)return end(false);if(Math.hypot(n.gx-n.x,n.gy-n.y)<30)return end(true)}}
function drawTel(t){const k=1-t.t/t.t0;ctx.fillStyle='rgba('+t.c+','+(.15+.25*k).toFixed(2)+')';ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,7);ctx.fill();ctx.strokeStyle='rgba('+t.c+',.8)';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(t.x,t.y,t.r*k,0,7);ctx.stroke()}
function drawNpc(n){ctx.fillStyle='#7a5a2a';ctx.fillRect(n.x-14,n.y-8,28,16);ctx.fillStyle='#d8c89a';ctx.fillRect(n.x-10,n.y-14,20,8);ctx.fillStyle='#000';ctx.fillRect(n.x-14,n.y-20,28,4);ctx.fillStyle='#7fe08a';ctx.fillRect(n.x-14,n.y-20,28*Math.max(0,n.hp/n.mhp),4);circ(n.gx,n.gy,14,'rgba(127,224,138,.5)')}
const LEAGUES=[['Wooden',0,'#8a6a3a'],['Bronze',100,'#c9804a'],['Silver',250,'#c0c6d0'],['Gold',450,'#e6b83a'],['Platinum',700,'#7fe0d0'],['Diamond',1000,'#6ac0ff'],['Master',1400,'#b07ae8'],['Grandmaster',1900,'#ff7a7a'],['Champion',2500,'#ff9a3a'],['Legend',3200,'#ffd24a'],['Mythic',4000,'#ff5ad0'],['Immortal',5000,'#ffffff']].map(a=>({n:a[0],t:a[1],c:a[2]}));
const LGI=t=>{t=t==null?P.tr:t;let i=0;while(i<LEAGUES.length-1&&t>=LEAGUES[i+1].t)i++;return i};
const DKEY=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),WKEY=d=>Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5+3)/7);
const DMOD=[{n:'Lucky Day',d:'Chests come twice as often, luck +2',m:{luck:2,cm:2}},{n:'Gold Rush',d:'Double gold from every kill',m:{gm:2}},{n:'Frenzy',d:'Faster, denser foes. +50% XP',m:{es:1.25,em:.65,xm:1.5}},{n:'Glass Cannon',d:'+60% damage, -40% health',m:{dm:1.6,hm:.6}},{n:'Elite Day',d:'Elites roam the field. +50% gold',m:{ep:.12,gm:1.5}},{n:'Meteor Storm',d:'Meteors rain from the sky',m:{mt:1}},{n:'Giants',d:'Huge, tough foes. +80% XP',m:{eh:1.4,sz:1.35,xm:1.8}}];
const WMOD=[{n:'Boss Rush Week',d:'A boss every 3 levels',m:{bossE:3}},{n:'Blood Moon Week',d:'Foes hit harder. You lifesteal',m:{ed:1.3,ls:.8}},{n:'Titan Week',d:'You and foes have +50% health',m:{hm:1.5,eh:1.5}},{n:'Arcane Week',d:'Start with Thunder, Meteors, a wolf',m:{arc:1}}];
function reward(win){const s=S,l0=LGI(),m=1+.1*l0;let tr=0,g=Math.round(s.gold*.25*m);
if(win){if(s.ev=='daily'){const k=DKEY(new Date());if(P.dd!=k){P.dd=k;tr=25;g+=Math.round(100*m);P.str=P.ld==DKEY(new Date(Date.now()-864e5))?Math.min(7,P.str+1):1;P.ld=k;g+=20*P.str}else tr=4}
else if(s.ev=='weekly'){const k=WKEY(new Date());if(P.wk!=k){P.wk=k;tr=80;g+=Math.round(400*m)}else tr=8}
else if(s.mi!=null)tr=(mis[s.ci*10+s.mi]?4:10)+(s.mi==9?10:0);else tr=10+s.lvl}
else tr=s.ev?-4:-6;
const t0=P.tr;P.tr=Math.max(LEAGUES[l0].t,P.tr+tr);P.gold+=g;s.trd=P.tr-t0;s.gd=g;const l1=LGI();s.promo=l1>l0?LEAGUES[l1].n:null;if(s.promo){const pg=300*l1;P.gold+=pg;s.gd+=pg}}
const OB=[],POOLS=[],GRID=new Map();
function buildObs(){OB.length=0;POOLS.length=0;GRID.clear();for(const o of deco){let r=0;if(o.k=='t'||o.k=='p')r=6*o.s;else if(o.k=='r')r=11*o.s;else if(o.k=='c')r=13;else if(o.k=='x'){r=11;o.hp=18;o.dead=0}else if(o.k=='z'){o.pr=30*o.s;POOLS.push(o)}
if(r){o.or=r;OB.push(o);const key=((o.x/128)|0)*100+((o.y/128)|0);let c=GRID.get(key);if(!c)GRID.set(key,c=[]);c.push(o)}}}
function pushOut(e,r){const cx=(e.x/128)|0,cy=(e.y/128)|0;for(let i=cx-1;i<=cx+1;i++)for(let j=cy-1;j<=cy+1;j++){const c=GRID.get(i*100+j);if(c)for(const o of c){if(o.dead)continue;const dx=e.x-o.x||.01,dy=e.y-o.y,m=o.or+r,d2=dx*dx+dy*dy;if(d2<m*m){const d=Math.sqrt(d2)||1;e.x=o.x+dx/d*m;e.y=o.y+dy/d*m}}}}
function blockAt(x,y){const cx=(x/128)|0,cy=(y/128)|0,c=GRID.get(cx*100+cy);if(c)for(const o of c)if(!o.dead&&Math.hypot(x-o.x,y-o.y)<o.or+3)return true;return false}
function inPool(e){for(const o of POOLS)if(Math.hypot(e.x-o.x,e.y-o.y)<o.pr)return true;return false}
function smashAt(x,y,r,d){const x0=((x-r-30)/128)|0,x1=((x+r+30)/128)|0,y0=((y-r-30)/128)|0,y1=((y+r+30)/128)|0;for(let i=Math.max(0,x0);i<=x1;i++)for(let j=Math.max(0,y0);j<=y1;j++){const c=GRID.get(i*100+j);if(c)for(const o of c)if(o.k=='x'&&!o.dead&&Math.hypot(x-o.x,y-o.y)<o.or+r){o.hp-=d;if(o.hp<=0)breakCrate(o)}}}
function breakCrate(o){o.dead=1;burst(o.x,o.y,'#c9a06a',10,140);if(window.V3&&V3.ok)V3.hide(o);if(Math.random()<.35)S.drops.push({x:o.x,y:o.y,life:12});else S.gold+=6;sfx(140,.12,'square',.05,.5)}
const BOSSES={4:'Barbarian Chief',8:'Warlord Garruk',12:'Iron Berserker',16:'Barbarian Lord'};

// ---------- setup ----------
function resize(){DPR=Math.min(devicePixelRatio||1,window.V3&&V3.ok?[1,1.25,1.5][QL]:(Q?2.5:1.5));Z=clamp(Math.min(innerWidth,innerHeight)/600,1,1.6);K=DPR*Z;W=innerWidth/Z;H=innerHeight/Z;cv.width=innerWidth*DPR;cv.height=innerHeight*DPR;ctx.setTransform(K,0,0,K,0,0);AB=[{n:'ATTACK',x:W-52,y:H-225,r:34,c:'#9a2f2f',f:heavy,t:'hvT',m:'hvCd'},{n:'SPECIAL',x:W-122,y:H-175,r:28,c:'#5a3a9a',f:special,t:'spT',m:'spCd'},{n:'DODGE',x:W-52,y:H-150,r:28,c:'#2f5d8a',f:dash,t:'dashW',m:'dashCd'}];bg=makeBg();if(window.V3&&V3.ok)V3.resize(innerWidth,innerHeight,Z,QL);}
function makeTile(){const T=256,o=document.createElement('canvas');o.width=o.height=T*K;const g=o.getContext('2d');g.scale(K,K);g.fillStyle='#4b7b39';g.fillRect(0,0,T,T);let sd=5;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
const wr=f=>{for(const dx of[-T,0,T])for(const dy of[-T,0,T])f(dx,dy)};
for(let i=0;i<16;i++){const x=r()*T,y=r()*T,R=30+r()*40,c=r()<.5?'rgba(30,70,25,.28)':'rgba(120,160,70,.22)';wr((dx,dy)=>{const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,R);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x+dx-R,y+dy-R,2*R,2*R)})}
const cols=['#3a6a2c','#5d9444','#6aa84e','#33602a','#7bb35a'];
for(let i=0;i<800;i++){const x=r()*T,y=r()*T,l=3+r()*6,a=-1.57+(r()-.5)*.8,c=cols[Math.floor(r()*5)];wr((dx,dy)=>{g.strokeStyle=c;g.lineWidth=1.2;g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(x+dx+Math.cos(a)*l,y+dy+Math.sin(a)*l);g.stroke()})}
const fl=['#f5e663','#fff','#f58fb4'];for(let i=0;i<14;i++){g.fillStyle=fl[i%3];g.fillRect(4+r()*(T-8),4+r()*(T-8),2,2)}
window.TILE=o;const p=ctx.createPattern(o,'repeat');p.setTransform(new DOMMatrix([1/K,0,0,1/K,0,0]));return p}
function makeBg(){pat=makeTile();const o=document.createElement('canvas');o.width=W*K;o.height=H*K;const g=o.getContext('2d');g.scale(K,K);const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(8,10,24,.7)');g.fillStyle=v;g.fillRect(0,0,W,H);const w=g.createRadialGradient(W*.15,H*.05,0,W*.15,H*.05,Math.max(W,H));w.addColorStop(0,'rgba(255,225,150,.16)');w.addColorStop(1,'rgba(255,225,150,0)');g.fillStyle=w;g.fillRect(0,0,W,H);
if(!cloud){cloud=document.createElement('canvas');cloud.width=256;cloud.height=128;const c=cloud.getContext('2d');c.translate(128,64);c.scale(1,.5);const q=c.createRadialGradient(0,0,0,0,0,128);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(-128,-128,256,256)}return o}
function genDeco(){let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,a=[];for(const[k,c]of[['t',100],['p',55],['r',70],['c',22],['x',55],['z',16],['b',90],['f',70],['g',130]])for(let i=0;i<c;i++){const x=60+r()*(WW-120),y=60+r()*(WH-120);if(Math.hypot(x-WW/2,y-WH/2)<170)continue;a.push({k,x,y,s:.8+r()*.6})}return a}
function drawTree(t){const x=t.x,y=t.y,s=t.s;
if(t.k=='p'){ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x+12*s,y+4,18*s,7*s,0,0,7);ctx.fill();ctx.fillStyle='#4a2f17';ctx.fillRect(x-3*s,y-10*s,6*s,12*s);const sw=Q?Math.sin(TM*1.4+x*.01)*2:0;['#1f5a3a','#2a6e45','#368556'].forEach((c,i)=>{const w=(26-i*6)*s,yy=y-10*s-i*16*s;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-w+sw*i*.4,yy);ctx.lineTo(x+sw*(i+1)*.5,yy-26*s);ctx.lineTo(x+w+sw*i*.4,yy);ctx.fill()});return}
ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x+14*s,y+4,22*s,8*s,0,0,7);ctx.fill();ctx.fillStyle='#4a2f17';ctx.fillRect(x-4*s,y-18*s,8*s,20*s);
[[0,-34,20],[-12,-24,15],[12,-24,15],[0,-46,14]].forEach(c=>{const cx=x+c[0]*s+(Q?Math.sin(TM*1.4+x*.01)*2.5*(-c[1]/46):0),cy=y+c[1]*s,g=ctx.createRadialGradient(cx-5,cy-6,2,cx,cy,c[2]*s);g.addColorStop(0,'#5fae4a');g.addColorStop(1,'#1f5a26');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,c[2]*s,0,7);ctx.fill()})}
function drawProp(o){const x=o.x,y=o.y,s=o.s;if(o.k=='r'){ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+5*s,y+5*s,13*s,5*s,0,0,7);ctx.fill();const g=ctx.createLinearGradient(x-10*s,y-12*s,x+10*s,y+4*s);g.addColorStop(0,'#c3c8d0');g.addColorStop(1,'#6b717b');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y-4*s,12*s,8*s,0,0,7);ctx.fill()}else if(o.k=='c'){ctx.fillStyle='#8a8f98';ctx.fillRect(o.x-9,o.y-34,18,34);ctx.fillStyle='#b4b9c2';ctx.fillRect(o.x-11,o.y-38,22,6)}else if(o.k=='x'){if(!o.dead){ctx.fillStyle='#8a5a1c';ctx.fillRect(o.x-9,o.y-16,18,16);ctx.strokeStyle='#d9b04a';ctx.strokeRect(o.x-9,o.y-16,18,16)}}else if(o.k=='z'){ctx.fillStyle='rgba(60,170,90,.55)';ctx.beginPath();ctx.ellipse(o.x,o.y,30*o.s,18*o.s,0,0,7);ctx.fill()}else if(o.k=='f'){for(let i=0;i<6;i++){ctx.fillStyle=FL[(i+(x|0))%3];ctx.fillRect(x+(i*7%13)-6,y+(i*5%9)-4,3,3)}}else if(o.k=='g'){ctx.strokeStyle='#2f6a2c';ctx.lineWidth=2;ctx.beginPath();for(let i=-1;i<=1;i++){ctx.moveTo(x+i*4,y);ctx.lineTo(x+i*6,y-10*s)}ctx.stroke()}else{circ(x,y-4*s,11*s,'#2f6a2c');circ(x-5*s,y-7*s,8*s,'#3d8a38');circ(x+5*s,y-6*s,7*s,'#48a043')}}
function follow(dt){const h=S.hero,tx=clamp(h.x-W/2,0,WW-W),ty=clamp(h.y-H/2,0,WH-H),k=Math.min(1,dt*9);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k}
function nf(t,x,y,life){const f=FP.pop()||{};f.t=t;f.x=x;f.y=y;f.life=life;f.vx=0;f.vy=0;f.s=0;f.r=0;f.c=0;S.fx.push(f);return f}
function burst(x,y,c,n,v){const m=Q?160:70;v=v||130;for(let i=0;i<n&&S.fx.length<m;i++){const f=nf('p',x,y,.5);f.vx=rnd(-v,v);f.vy=rnd(-v,v);f.c=c}}
function fxt(x,y,t,c){if(S.fx.length<(Q?160:80)){const f=nf('t',x,y,.7);f.s=t;f.c=c}}
function ring(x,y,r,c,l){const f=nf('o',x,y,l||.35);f.r=r;f.c=c;f.s=l||.35}
function shoot(x,y,a,dmg,cr,pi,sp,life,big,xp){const b=SP.pop()||{hit:new Set()};b.hit.clear();b.x=x;b.y=y;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;b.dmg=dmg;b.cr=cr;b.pi=pi;b.life=life;b.big=big||0;b.xp=xp||0;S.shots.push(b)}
function dmgE(e,d,cr,kx,ky,src){const h=S.hero;
if(e.hp<e.mhp*.3)d*=1+h.exe;if(e.boss||e.k=='brute')d*=1+h.bossd;if(S.stT>0)d*=1+Math.min(.3,S.stk*.01);if(e.fz>0&&h.shatter)d*=1+.2*h.shatter;if(h.berserk&&h.hp<h.maxHp*.5)d*=1+.25*h.berserk;if(cr)d*=h.cdm;
e.hp-=d;e.fl=.1;const m=Math.hypot(kx,ky)||1,kb=(cr?160:90)*(e.boss?.15:1);e.kx+=kx/m*kb;e.ky+=ky/m*kb;fxt(e.x,e.y-e.r,Math.round(d),cr?'#ffd24a':0);burst(e.x,e.y,cr?'#ffd24a':'#fff6c0',cr?7:3,90);
if(cr){shake=Math.max(shake,.12);S.hs=.04;if(h.sy.rapid)h.rapT=1.5;if(h.bleed)e.bl=3}
if(src)return;const f=1+.25*h.fusion;
if(h.burn){e.bn=3;e.bd=Math.max(e.bd,(3+2*h.burn)*f)}
if(h.pois){e.pz=Math.min(5,e.pz+1);e.pt=4;e.pd=(1.5+h.pois)*f}
if(h.frost){e.fz=2.2;e.fs=Math.min(.8,.2+.12*h.frost)}
if(h.chain&&Math.random()<.22+.06*h.chain)chainL(e,d*.5,2+h.thunder+(h.sy.volt?2:0));
if(h.boom&&Math.random()<.2+.1*h.boom)boomAt(e.x,e.y,50+h.boomR,d*.5)}
function hurt(a){const h=S.hero;if(h.dashT>0||h.evInv>0)return;let d=a*(1-h.armor)*(h.shT>0?.15:1);if(h.stone&&h.hp<h.maxHp*.5)d*=1-Math.min(.5,h.stone);if(h.ab>0){const t=Math.min(h.ab,d);h.ab-=t;d-=t;h.abT=3}h.hp-=d;h.hit=.15}
function ep(x,y,ux,uy,sp,dm){const b=EBP.pop()||{};b.x=x;b.y=y;b.vx=ux*(sp||230);b.vy=uy*(sp||230);b.life=2.5;b.dm=dm||9;S.eps.push(b)}
function heavy(){const s=S,h=s.hero;if(mode!='play'||choices||paused||h.hvT>0)return;h.hvT=h.hvCd;h.sw=.25;const E=s.en;
if(h.cls==3){ring(h.x,h.y,90,'#ffcf6a');for(let k=0;k<3;k++)for(const e of E)if(Math.hypot(e.x-h.x,e.y-h.y)<90+e.r)dmgE(e,h.dmg*.9*h.hvm,Math.random()<h.crit,e.x-h.x,e.y-h.y,k?1:0);burst(h.x,h.y,'#ffcf6a',14,200);smashAt(h.x,h.y,90,60);sfx(200,.25,'sawtooth',.07,.6);shake=Math.max(shake,.15);s.hs=.04}
else if(h.cls==4){ring(h.x,h.y,115,'#fff6a0');let n=0;for(const e of E)if(Math.hypot(e.x-h.x,e.y-h.y)<115+e.r){dmgE(e,h.dmg*2*h.hvm,Math.random()<h.crit,e.x-h.x,e.y-h.y);n++}h.hp=Math.min(h.maxHp,h.hp+h.maxHp*.03*Math.min(n,4));burst(h.x,h.y,'#fff6a0',14,200);smashAt(h.x,h.y,115,60);sfx(300,.25,'triangle',.08,1.5);shake=Math.max(shake,.2);s.hs=.04}
else if(h.cls==1){let b=null,bd=1e9;for(const e of E){const d=Math.hypot(e.x-h.x,e.y-h.y);if(d<bd){bd=d;b=e}}shoot(h.x,h.y,b?Math.atan2(b.y-h.y,b.x-h.x):(h.face>0?0:Math.PI),h.dmg*2.2*h.hvm,1,6,700,1,1,h.xarrow);sfx(180,.2,'sawtooth',.06,.5);shake=Math.max(shake,.12)}
else{const R=(h.cls?130:100)*(1+.2*h.whirl),m=(h.cls?2.6:2.2)*h.hvm,col=h.cls?'#ff9a3a':'#e8ecf2';ring(h.x,h.y,R,col);for(const e of E){const d=Math.hypot(e.x-h.x,e.y-h.y);if(d<R+e.r){dmgE(e,h.dmg*m,Math.random()<h.crit,e.x-h.x,e.y-h.y);const k=(e.boss?60:260)/(d||1);e.kx+=(e.x-h.x)*k;e.ky+=(e.y-h.y)*k;if(h.stun)e.st=.6+.3*h.stun;if(h.cls==2&&h.inova){e.fz=1.2+.5*h.inova;e.fs=.9}}}burst(h.x,h.y,col,14,200);sfx(120,.25,'sawtooth',.08,.4);shake=Math.max(shake,.25);s.hs=.05}}
function special(){const s=S,h=s.hero;if(mode!='play'||choices||paused||h.spT>0)return;h.spT=h.spCd;sfx(400,.3,'triangle',.08,2);
if(h.cls==0){h.shT=2.5+.8*h.wall;ring(h.x,h.y,50,'#6ac0ff');s.msg={s:'Shield Wall!',t:1}}
else if(h.cls==1){const n=16+6*h.msm;for(let i=0;i<n;i++)shoot(h.x,h.y,i*6.283/n,h.dmg*1.3,0,1,380,.9)}
else if(h.cls==3){let b=null,bd=420;for(const e of S.en){const d=Math.hypot(e.x-h.x,e.y-h.y);if(d<bd){bd=d;b=e}}if(b){h.x=clamp(b.x+(b.x>h.x?-1:1)*(b.r+h.r+4),20,WW-20);h.y=clamp(b.y,20,WH-20)}else{h.x=clamp(h.x+h.dx*160,20,WW-20);h.y=clamp(h.y+h.dy*160,20,WH-20)}h.evInv=.8;ring(h.x,h.y,80,'#c9a0ff');burst(h.x,h.y,'#c9a0ff',16,200);for(const e of S.en)if(Math.hypot(e.x-h.x,e.y-h.y)<80+e.r)dmgE(e,h.dmg*3.2*h.hvm,true,e.x-h.x,e.y-h.y);s.msg={s:'Shadow Strike!',t:1}}
else if(h.cls==4){h.shT=2+.8*h.wall;h.hp=Math.min(h.maxHp,h.hp+h.maxHp*.25);ring(h.x,h.y,90,'#fff6a0');for(const e of S.en)if(Math.hypot(e.x-h.x,e.y-h.y)<90+e.r)e.st=Math.max(e.st,.8);s.msg={s:'Divine Shield!',t:1}}
else{strike(7+3*h.over,h.dmg*2.5*(1+.3*h.over),460);for(let i=0;i<2*h.mmast;i++)meteorAt();shake=.3;s.msg={s:'Storm!',t:1}}}
function strike(n,d,R){const h=S.hero,c=S.en.filter(e=>Math.hypot(e.x-h.x,e.y-h.y)<R);for(let i=0;i<n&&c.length;i++){const e=c.splice(ri(c.length),1)[0];dmgE(e,d,false,0,1);nf('b',e.x,e.y,.25);if(h.sy.storm&&h.chain)chainL(e,d*.4,2)}}
function chainL(e,d,n){let k=0;for(const t of S.en)if(t!==e&&t.hp>0&&k<n&&Math.hypot(t.x-e.x,t.y-e.y)<150){k++;dmgE(t,d,false,0,1,1);nf('b',t.x,t.y,.2)}}
function boomAt(x,y,R,d,fire){const h=S.hero;smashAt(x,y,R,d);ring(x,y,R,fire||h.sy.fire?'#ff8a2a':'#ffd24a');burst(x,y,'#ffa040',8,160);for(const t of S.en)if(t.hp>0&&Math.hypot(t.x-x,t.y-y)<R+t.r){dmgE(t,d,false,t.x-x,t.y-y,1);if(fire||h.sy.fire){t.bn=3;t.bd=Math.max(t.bd,5)}if(h.sy.toxic){t.pz=Math.min(5,t.pz+2);t.pt=4;t.pd=Math.max(t.pd,3)}}}
function meteorAt(){const h=S.hero,c=S.en.filter(e=>Math.hypot(e.x-h.x,e.y-h.y)<450),e=c.length?c[ri(c.length)]:null,x=e?e.x:h.x+rnd(-200,200),y=e?e.y:h.y+rnd(-200,200);S.mets.push({x,y,t:.9});ring(x,y,75,'#ff5a2a',.9)}
function deathFx(e){const h=S.hero;if(h.dex)boomAt(e.x,e.y,60+20*h.dex,h.dmg*1.5);if(h.sy.deep&&e.fz>0)boomAt(e.x,e.y,70,h.dmg*2);
if((h.infer&&e.bn>0)||(h.plague&&e.pz>0))for(const t of S.en)if(t!==e&&t.hp>0&&Math.hypot(t.x-e.x,t.y-e.y)<100){if(h.infer&&e.bn>0){t.bn=3;t.bd=Math.max(t.bd,e.bd)}if(h.plague&&e.pz>0){t.pz=Math.min(5,t.pz+1);t.pt=4;t.pd=Math.max(t.pd,e.pd)}}
if(h.bloodlust)h.blT=3;if(h.surge)h.spT=Math.max(0,h.spT-.4*h.surge)}
const SYN=[['fire','Firestorm',h=>h.burn>0&&h.boom>0],['volt','Conductive Volley',h=>h.chain>0&&h.multi>=3],['rapid','Rapid Crits',h=>h.crit>=.2&&h.rate<=380],['deep','Deep Freeze',h=>h.frost>0&&h.shatter>0],['toxic','Toxic Cloud',h=>h.pois>0&&h.dex>0],['wheel','Flame Wheel',h=>h.orb>0&&(h.aura>0||h.burn>0)],['storm','Storm Surge',h=>h.bolt>0&&h.chain>0]];
function recalcSyn(h){for(const[id,n,f]of SYN){const on=!!f(h);if(on&&!h.sy[id])S.synMsg='SYNERGY: '+n;h.sy[id]=on}}
function HF(){return{cdm:2,hvm:1,exe:0,bossd:0,burn:0,pois:0,frost:0,chain:0,thunder:0,boom:0,boomR:0,bleed:0,fusion:0,infer:0,plague:0,shatter:0,ab:0,abMax:0,abT:0,rev:0,evade:0,evInv:0,thorn:0,stone:0,bloodlust:0,blT:0,rapT:0,crT:0,comp:0,compT:0,ang2:0,meteor:0,metT:2,dex:0,mag:0,gold:1,xpm:1,luck:0,echo:0,fraur:0,wall:0,whirl:0,stun:0,berserk:0,msm:0,xarrow:0,shadow:0,surge:0,mmast:0,inova:0,over:0,st:{},sy:{}}}
function ambient(cx,cy){ctx.globalAlpha=.1;for(let i=0;i<3;i++){const x=(((TM*10+i*330-cx*.6)%(W+400))+W+400)%(W+400)-250,y=(((i*230-cy*.6)%(H+200))+H+200)%(H+200)-100;ctx.drawImage(cloud,x,y)}ctx.globalAlpha=.5;ctx.fillStyle='#fffbd0';for(let i=0;i<10;i++)ctx.fillRect((i*97+TM*18+Math.sin(TM+i)*12)%W,((i*173-TM*14)%H+H)%H,2,2);ctx.globalAlpha=1}
function dash(){const h=S.hero;if(mode!='play'||choices||paused||h.dashW>0)return;h.dashW=h.dashCd;h.dashT=.22+.07*h.shadow;if(h.shadow)h.crT=1+h.shadow*.5;sfx(200,.2,'sawtooth',.05,2)}
function reset(ci,mi,ev){S={hero:{x:WW/2,y:WH/2,dx:1,dy:0,hvT:0,spT:0,shT:0,sw:0,bob:0,hvCd:3,spCd:9,cls:0,orb:0,aura:0,bolt:0,bt:2,armor:0,crit:0,steal:0,dashCd:2.5,dashT:0,dashW:0,ang:0,r:16,hp:130,maxHp:130,speed:170,dmg:12,rate:550,range:180,multi:1,pierce:0,regen:0,last:0,hit:0,face:1},en:[],shots:[],eps:[],mets:[],tel:[],stk:0,stT:0,gT:50,mT:0,chests:[],drops:[],fx:[],hv:130,xv:0,hs:0,kills:0,gold:0,lvl:1,prog:0,need:5,spawn:1.5,chestT:20,t:0,queue:[],boss:null,msg:null,stars:0};const C=ci==null?QB:CH[ci],HR=HEROES[hsel];const MI=mi==null||ci==null?null:MS(ci,mi);Object.assign(S,{ci:ci==null?null:ci,mi:MI?mi:null,ms:MI,fin:MI?999:C.fin,hm:MI?MI.hm:C.hp,bn:C.boss,tint:C.tint,tt:0,elk:0,chk:0,mk:0,eT:2,cT:3,hT:2,bsp:0,npc:null,msg:MI?{s:MI.name,t:2.5}:null});if(MI&&MI.t=='escort'){const a=rnd(0,6.28);S.npc={x:WW/2,y:WH/2+70,hp:120,mhp:120,gx:clamp(WW/2+Math.cos(a)*MI.d,120,WW-120),gy:clamp(WH/2+Math.sin(a)*MI.d,120,WH-120)}}Object.assign(S.hero,HF());HR.f(S.hero);S.hero.c1=HR.c1;S.hero.c2=HR.c2;S.mod={};S.mn='';S.ev=null;S.fb=4;
if(ev){const dd=new Date(),md=ev=='daily'?DMOD[dd.getDay()]:WMOD[WKEY(dd)%4];S.ev=ev;S.mod=Object.assign({},md.m);S.mn=md.n;S.fin=ev=='daily'?10:14;S.fb=ev=='daily'?dd.getDay()%5:WKEY(dd)%5}
if(!MI)S.hm*=1+.05*LGI();const M=S.mod,hh=S.hero;if(M.dm)hh.dmg*=M.dm;if(M.hm){hh.maxHp*=M.hm;hh.hp=hh.maxHp}if(M.luck)hh.luck+=M.luck;if(M.ls)hh.steal+=M.ls;if(M.arc){hh.bolt=1;hh.meteor=1;hh.comp=1}
for(const o of deco)if(o.k=='x'){o.dead=0;o.hp=18}if(window.V3&&V3.ok)V3.resetCrates();joy=null;choices=null;target=null;paused=false;cam.x=clamp(WW/2-W/2,0,WW-W);cam.y=clamp(WH/2-H/2,0,WH-H)}

// ---------- logic ----------
function roll(min){const lk=S.hero.luck||0;let t=0;for(let i=min;i<5;i++)t+=RAR[i].w*(1+lk*.35*i);let x=Math.random()*t;for(let i=min;i<5;i++){x-=RAR[i].w*(1+lk*.35*i);if(x<=0)return i}return min}
function offer(min){const h=S.hero,ok=UPS.filter(u=>(u.c==null||u.c==h.cls)&&(h.st[u.id]||0)<u.mx&&(!u.r||u.r(h))),pk=[],cl=ok.filter(u=>u.c==h.cls);
if(cl.length&&Math.random()<.4){const u=cl[ri(cl.length)];pk.push(u);ok.splice(ok.indexOf(u),1)}
while(pk.length<3&&ok.length)pk.push(ok.splice(ri(ok.length),1)[0]);
if(!pk.length){h.hp=h.maxHp;S.msg={s:'Fully rested!',t:1.5};return}
choices=pk.map(u=>({u,r:roll(min)}));choices.t=performance.now()+350;target=null}

function spawnEnemy(k,x,y,el){if(x===undefined){const lv=S.lvl,r=Math.random(),an=rnd(0,6.283),R=Math.hypot(W,H)/2+30;x=clamp(S.hero.x+Math.cos(an)*R,0,WW);y=clamp(S.hero.y+Math.sin(an)*R,0,WH);k=k||(lv>=6&&r<.12?'brute':lv>=5&&r<.24?'slinger':lv>=3&&r<.4?'runner':'grunt')}
if(el)k=S.lvl>=3?'brute':'grunt';const T=TYPES[k],l=S.lvl,hp=(14+l*6)*T.hp*S.hm*(S.mod.eh||1),e=EP.pop()||{};e.x=x;e.y=y;e.k=k;e.r=T.r*(S.mod.sz||1);e.hp=hp;e.mhp=hp;e.sp=Math.min(150,42+l*3)*T.sp*(S.mod.es||1);e.dmg=T.dmg*(S.mod.ed||1);e.col=T.col;e.f=0;e.fl=0;e.kx=0;e.ky=0;e.ph=rnd(0,6.28);e.at=rnd(1,3);e.tl=0;e.ch=0;e.bn=0;e.bd=0;e.pz=0;e.pt=0;e.pd=0;e.fz=0;e.fs=0;e.st=0;e.bl=0;e.el=0;e.gone=0;if(el){e.el=1;e.r*=1.25;e.hp=e.mhp=e.hp*3.5;e.dmg*=1.3;e.col='#d9b04a'}S.en.push(e)}
function spawnBoss(bid,fin){const B=BOSSDEF[bid],l=S.lvl,hp=B.hp*(fin?1:.5)*S.hm*(1+.05*l),r=B.r*(fin?1:.75);const b={x:clamp(S.hero.x,60,WW-60),y:clamp(S.hero.y-Math.hypot(W,H)/2-40,40,WH-40),k:'boss',boss:1,bid,fin,name:fin?B.n:B.mini,r,hp,mhp:hp,sp:fin?44:50,dmg:fin?32:24,col:'#8a3a2a',f:0,fl:0,sum:9,kx:0,ky:0,ph:0,at:2,tl:0,ch:0,bn:0,bd:0,pz:0,pt:0,pd:0,fz:0,fs:0,st:0,bl:0,el:0,phase:0,ai:0,sl:0};S.en.push(b);S.boss=b;S.msg={s:'\u26A0 '+b.name,t:2.8};shake=.6;sfx(90,.8,'sawtooth',.12,.5)}
function onKill(e){const s=S;if(e.gone)return;deathFx(e);s.kills++;s.mk++;if(e.el)s.elk++;s.stk=(s.stT>0?s.stk:0)+1;s.stT=3;if(s.stk%10==0){s.gold+=s.stk;fxt(s.hero.x,s.hero.y-40,'+'+s.stk+' gold','#ffd24a')}if(e.k=='goblin'){s.chests.push({x:e.x,y:e.y,life:25,min:3});s.msg={s:'Goblin loot!',t:1.5}}s.hero.hp=Math.min(s.hero.maxHp,s.hero.hp+s.hero.steal);s.gold+=Math.round((e.boss?100:TYPES[e.k].g)*s.hero.gold*(s.mod.gm||1));burst(e.x,e.y,e.col,e.boss?30:6);
if(!e.boss){s.prog+=s.hero.xpm*(s.mod.xm||1);if(Math.random()<(e.k=='brute'?.25:.05))s.drops.push({x:e.x,y:e.y,life:12})}
else{for(let i=0;i<3;i++)s.drops.push({x:e.x+rnd(-30,30),y:e.y+rnd(-30,30),life:15});s.boss=null;if(e.fin&&s.mi==null)end(true);else{s.chests.push({x:clamp(e.x,40,WW-40),y:clamp(e.y,40,WH-40),life:30,min:3});s.msg={s:'Boss defeated!',t:2}}}}
function end(win){mode=win?'win':'over';lockUntil=performance.now()+900;const h=S.hero,p=h.hp/h.maxHp;S.stars=win?(p>.6?3:p>.3?2:1):0;best.lvl=Math.max(best.lvl,S.lvl);if(win){best.stars=Math.max(best.stars,S.stars);best.time=best.time?Math.min(best.time,S.t):S.t}reward(win);hist.unshift({m:S.ev=='daily'?'Daily':S.ev=='weekly'?'Weekly':S.ci==null?'Quick':(S.ci+1)+'-'+(S.mi+1),h:HEROES[hsel].n,w:win,l:S.lvl,t:S.t,k:S.kills});hist.length=Math.min(hist.length,10);if(win&&S.mi!=null){const q=S.ci*10+S.mi;mis[q]=Math.max(mis[q]||0,S.stars);if(S.mi==9)camp[S.ci]=Math.max(camp[S.ci]||0,S.stars)}save();sfx(win?784:150,.8,'triangle',.1,win?2:.4);target=null}
function update(dt,now){const s=S,h=s.hero;if(s.hs>0){s.hs-=dt;dt*=.15}
if(!choices&&s.queue.length)offer(s.queue.shift());
if(choices)return;
s.t+=dt;if(s.msg)s.msg.t-=dt;if(s.synMsg&&!(s.msg&&s.msg.t>0)){s.msg={s:s.synMsg,t:2.2};s.synMsg=null}
const kx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),ky=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);let mx=0,my=0;
if(kx||ky){const d=Math.hypot(kx,ky);mx=kx/d;my=ky/d}
else if(joy&&Math.hypot(joy.x-78,joy.y-(H-84))>10){const dx=joy.x-78,dy=joy.y-(H-84),d=Math.hypot(dx,dy),k=Math.min(1,d/(48/opt.sens));mx=dx/d*k;my=dy/d*k}
else if(target){const dx=target.x+cam.x-h.x,dy=target.y+cam.y-h.y,d=Math.hypot(dx,dy);if(d>6){mx=dx/d;my=dy/d}}
if(mx||my){const l=Math.hypot(mx,my);h.dx=mx/l;h.dy=my/l;h.bob+=dt*14;if(Math.abs(mx)>.1)h.face=mx<0?-1:1}
let sp=h.speed*(1+(h.berserk&&h.hp<h.maxHp*.5?.12*h.berserk:0))*(inPool(h)?.7:1);if(h.dashT>0){h.dashT-=dt;sp*=3.4;if(!(mx||my)){mx=h.dx;my=h.dy}}
h.x+=mx*sp*dt;h.y+=my*sp*dt;
h.x=clamp(h.x,h.r,WW-h.r);h.y=clamp(h.y,h.r,WH-h.r);pushOut(h,h.r*.7);if(inPool(h))hurt(7*dt);h.hp=Math.min(h.maxHp,h.hp+h.regen*dt);h.hit=Math.max(0,h.hit-dt);
s.spawn-=dt;
if(s.spawn<=0){s.spawn=Math.max(.35,1.6-s.lvl*.07)*(s.boss&&s.boss.fin?2.2:1)*(s.ms&&s.ms.t=='timed'?.4:1)*(s.mod.em||1);const n=1+(s.lvl>=8?1:0)+(s.lvl>=13?1:0);if(s.en.length<[60,90,120][QL])for(let i=0;i<n;i++)spawnEnemy(null,undefined,undefined,Math.random()<(s.mod.ep||0))}
s.gT-=dt;if(s.gT<=0){s.gT=45+rnd(0,25);if(!s.boss&&(!s.ms||(s.ms.t!='boss'&&s.ms.t!='escort')))spawnEnemy('goblin')}
if(s.stT>0)s.stT-=dt;
if(s.mod.mt){s.mT-=dt;if(s.mT<=0){s.mT=2.2;tel(h.x+rnd(-260,260),h.y+rnd(-260,260),70,1.3,22,'fire')}}
s.chestT-=dt;if(s.chestT<=0&&!s.chests.length){s.chestT=25/(s.mod.cm||1);s.chests.push({x:clamp(h.x+rnd(-420,420),60,WW-60),y:clamp(h.y+rnd(-420,420),60,WH-60),life:22,min:2})}
for(const c of s.chests){c.life-=dt;if(Math.hypot(c.x-h.x,c.y-h.y)<h.r+22){c.dead=1;if(c.tr)s.chk++;s.queue.push(c.min);sfx(660,.25,'triangle',.08,2);burst(c.x,c.y,'#ffd24a',18)}if(c.life<=0)c.dead=1}
s.chests=s.chests.filter(c=>!c.dead);
for(const d of s.drops){const dx=h.x-d.x,dy=h.y-d.y,dd=Math.hypot(dx,dy)||1;if(dd<90+h.mag){d.x+=dx/dd*260*dt;d.y+=dy/dd*260*dt}if(dd<h.r+10){d.dead=1;h.hp=Math.min(h.maxHp,h.hp+18);sfx(520,.12,'sine',.06,1.5)}d.life-=dt;if(d.life<=0)d.dead=1}
s.drops=s.drops.filter(d=>!d.dead);
for(const e of s.en){const dx=h.x-e.x,dy=h.y-e.y,d=Math.hypot(dx,dy)||1;let ux=dx/d,uy=dy/d,sp=e.sp;e.f+=dt;if(e.fl>0)e.fl-=dt;
if(e.bn>0){e.bn-=dt;e.hp-=e.bd*dt;if(Math.random()<dt*6)burst(e.x,e.y,'#ff7a1a',1,40)}if(e.pt>0){e.pt-=dt;e.hp-=e.pd*e.pz*dt;if(e.pt<=0)e.pz=0}if(e.bl>0){e.bl-=dt;e.hp-=(4+S.hero.bleed*3)*dt}if(e.fz>0){e.fz-=dt;sp*=1-e.fs*(e.boss?.5:1)}if(e.st>0){e.st-=dt;sp=0}
if(e.k=='runner'){const w=Math.sin(TM*4+e.ph)*.8,t0=ux;ux-=uy*w;uy+=t0*w}
else if(e.k=='brute'){e.at-=dt;if(e.ch>0){e.ch-=dt;sp*=3.4}else if(e.tl>0){e.tl-=dt;sp=0;if(e.tl<=0)e.ch=.7}else if(e.at<=0&&d<280){e.tl=.6;e.at=4.5}}
else if(e.k=='goblin'){sp=-sp*1.35;if(e.f>14){e.gone=1;e.hp=0}}
else if(e.k=='slinger'){if(d<200)sp=-sp*.7;else if(d<250)sp=0;e.at-=dt;if(e.at<=0&&d<430){e.at=2.2;ep(e.x,e.y,ux,uy)}}
if(e.boss)sp*=bossAI(e,dt,d);const kd=Math.max(0,1-dt*8);e.x+=(ux*sp+e.kx)*dt;e.y+=(uy*sp+e.ky)*dt;e.kx*=kd;e.ky*=kd;if(e.bid!==3)pushOut(e,e.r*.6);
if(d<h.r+e.r&&!(e.tl>0)){hurt(e.dmg*dt*(e.ch>0?2.5:1));if(h.thorn)e.hp-=h.thorn*dt}
}
const E=s.en;for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const a=E[i],b=E[j],dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r-2;if(Math.abs(dx)<m&&Math.abs(dy)<m){const d=Math.hypot(dx,dy)||1;if(d<m){const p=(m-d)/d*.25;a.x-=dx*p;a.y-=dy*p;b.x+=dx*p;b.y+=dy*p}}}
for(let i=s.tel.length-1;i>=0;i--){const t=s.tel[i];t.t-=dt;if(t.t<=0){if(Math.hypot(h.x-t.x,h.y-t.y)<t.r+h.r*.5){hurt(t.d);fxt(h.x,h.y-22,t.d,'#ff7a7a')}ring(t.x,t.y,t.r,'#ff8a5a');burst(t.x,t.y,'#ffb070',8,150);shake=Math.max(shake,.12);s.tel.splice(i,1)}}
if(s.npc){const n=s.npc,dx=n.gx-n.x,dy=n.gy-n.y,d=Math.hypot(dx,dy)||1;if(Math.hypot(h.x-n.x,h.y-n.y)<260&&d>6){n.x+=dx/d*34*dt;n.y+=dy/d*34*dt}for(const e of E)if(Math.hypot(e.x-n.x,e.y-n.y)<e.r+14)n.hp-=e.dmg*dt*.5}
h.evInv=Math.max(0,h.evInv-dt);h.blT=Math.max(0,h.blT-dt);h.rapT=Math.max(0,h.rapT-dt);h.crT=Math.max(0,h.crT-dt);
if(h.abMax){if(h.abT>0)h.abT-=dt;else h.ab=Math.min(h.abMax,h.ab+h.abMax*.25*dt)}
if(h.evade&&h.hit>0&&Math.random()<h.evade*dt*2.5){h.evInv=.5;ring(h.x,h.y,40,'#99eeff')}
if(h.fraur)for(const e of E)if(Math.hypot(e.x-h.x,e.y-h.y)<130){e.fz=Math.max(e.fz,.3);e.fs=Math.max(e.fs,.25*h.fraur)}
if(h.meteor){h.metT-=dt;if(h.metT<=0){h.metT=5/(1+.35*h.meteor);meteorAt()}}
for(let i=s.mets.length-1;i>=0;i--){const m=s.mets[i];m.t-=dt;if(m.t<=0){boomAt(m.x,m.y,75,h.dmg*3.5,true);s.mets.splice(i,1);shake=Math.max(shake,.2);sfx(90,.3,'sawtooth',.08,.5)}}
if(h.comp){h.ang2+=dt*2;h.compT-=dt;if(h.compT<=0){h.compT=.9;const a=h.ang2+ri(h.comp)*6.283/h.comp,px=h.x+Math.cos(a)*44,py=h.y+Math.sin(a)*44;let b=null,bd=330;for(const e of E){const d=Math.hypot(e.x-px,e.y-py);if(d<bd){bd=d;b=e}}if(b)shoot(px,py,Math.atan2(b.y-py,b.x-px),h.dmg*.6,false,0,420,1)}}
for(let i=s.eps.length-1;i>=0;i--){const b=s.eps[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let dead=b.life<=0||blockAt(b.x,b.y);if(!dead&&Math.hypot(b.x-h.x,b.y-h.y)<h.r+6){dead=true;if(h.dashT<=0){hurt(b.dm);fxt(h.x,h.y-22,b.dm,'#ff7a7a');shake=Math.max(shake,.1)}}if(dead){s.eps[i]=s.eps[s.eps.length-1];s.eps.pop();EBP.push(b)}}
if(h.orb){h.ang+=dt*3.2;for(let i=0;i<h.orb;i++){const a=h.ang+i*6.283/h.orb,ox=h.x+Math.cos(a)*62,oy=h.y+Math.sin(a)*62;for(const e of E)if(Math.hypot(e.x-ox,e.y-oy)<e.r+10){e.hp-=h.dmg*2*dt;e.fl=.05;if(h.sy.wheel){e.bn=2;e.bd=Math.max(e.bd,6)}}}}
if(h.aura)for(const e of E)if(Math.hypot(e.x-h.x,e.y-h.y)<110+e.r)e.hp-=h.aura*dt;
if(h.bolt){h.bt-=dt;if(h.bt<=0){h.bt=3/(1+h.bolt*.6);strike(1+3*h.over,h.dmg*3*(1+.3*h.over),400);sfx(120,.2,'sawtooth',.06,.4)}}
h.dashW=Math.max(0,h.dashW-dt);h.hvT=Math.max(0,h.hvT-dt);h.spT=Math.max(0,h.spT-dt);h.shT=Math.max(0,h.shT-dt);h.sw=Math.max(0,h.sw-dt);s.hv=h.hp>s.hv?h.hp:s.hv+(h.hp-s.hv)*Math.min(1,dt*2.5);s.xv+=(s.prog/s.need-s.xv)*Math.min(1,dt*8);if(h.dashT>0&&Q)burst(h.x,h.y,h.c1||'#5db0ee',1,30);
if(h.hp<=0){if(h.rev>0){h.rev--;h.hp=h.maxHp*.4;h.evInv=2;ring(h.x,h.y,120,'#fff6a0');s.msg={s:'Second Wind!',t:1.5}}else{h.hp=0;end(false);return}}
if(now-h.last>h.rate*(h.blT>0?1-.1*h.bloodlust:1)*(h.rapT>0?.75:1)){const inr=[];for(const e of E){const d=Math.hypot(e.x-h.x,e.y-h.y);if(d<h.range+e.r)inr.push([d,e])}
if(inr.length){inr.sort((a,b)=>a[0]-b[0]);for(let i=0;i<h.multi;i++){const e=inr[i%inr.length][1];let a=Math.atan2(e.y-h.y,e.x-h.x);if(i>=inr.length)a+=(i%2?1:-1)*.12*Math.ceil((i-inr.length+1)/2);const cr=h.crT>0||Math.random()<h.crit;shoot(h.x,h.y,a,h.dmg,cr,h.pierce,440,1.2);if(Math.random()<h.echo)shoot(h.x,h.y,a+.09,h.dmg,Math.random()<h.crit,h.pierce,440,1.2)}h.last=now;h.sw=.2;sfx(300+ri(60),.07,'square',.025,.6)}}
for(let i=s.shots.length-1;i>=0;i--){const b=s.shots[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let dead=b.life<=0;if(!dead)smashAt(b.x,b.y,6,b.dmg*.5);
if(!dead)for(const e of E){if(e.hp>0&&!b.hit.has(e)&&Math.hypot(e.x-b.x,e.y-b.y)<e.r+(b.big?9:5)){dmgE(e,b.dmg,b.cr,b.vx,b.vy);if(b.xp)boomAt(e.x,e.y,60+25*b.xp,b.dmg*.6);b.hit.add(e);if(b.pi--<=0){dead=true;break}}}
if(dead){s.shots[i]=s.shots[s.shots.length-1];s.shots.pop();SP.push(b)}}
let j=0;for(let i=0;i<E.length;i++){const e=E[i];if(e.hp>0)E[j++]=e;else{onKill(e);if(!e.boss)EP.push(e)}}E.length=j;
if(mode!='play')return;if(s.mi!=null)checkMission(dt);if(mode!='play')return;
let k=0;for(let i=0;i<s.fx.length;i++){const f=s.fx[i];f.life-=dt;if(f.life>0){if(f.t=='p'){f.x+=f.vx*dt;f.y+=f.vy*dt}else if(f.t=='t')f.y-=30*dt;s.fx[k++]=f}else FP.push(f)}s.fx.length=k;
if(s.prog>=s.need&&!(s.boss&&s.boss.fin)){s.prog-=s.need;s.lvl++;s.need+=3;s.xv=0;s.queue.push(0);sfx(880,.3,'triangle',.08,1.6);ring(h.x,h.y,130,'#ffd24a');burst(h.x,h.y,'#ffd24a',16,170);flash=.5;s.msg={s:'LEVEL '+s.lvl+'!',t:1.2};if(s.mi==null){const be=s.mod.bossE||4;if(s.lvl==s.fin)spawnBoss(s.fb,true);else if(s.lvl%be==0&&s.lvl<s.fin-1)spawnBoss(((s.lvl/be-1)|0)%4,false)}}}

// ---------- drawing helpers ----------
function circ(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function shadow(x,y,r){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,y+r*.8,r,r*.45,0,0,7);ctx.fill()}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function panel(x,y,w,h,fill,line){rr(x,y,w,h,10);ctx.fillStyle=fill||'#1d2440';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=line||GOLD;ctx.stroke();rr(x+4,y+4,w-8,h-8,7);ctx.lineWidth=1;ctx.strokeStyle='rgba(255,230,150,.3)';ctx.stroke()}
function txt(s,x,y,sz,col,al,b){ctx.font=(b?'bold ':'')+sz+'px Georgia,serif';ctx.textAlign=al||'center';ctx.textBaseline='middle';ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillText(s,x+1.5,y+1.5);ctx.fillStyle=col||'#fff';ctx.fillText(s,x,y)}
function ribbon(s,x,y,w,c){ctx.fillStyle='rgba(0,0,0,.4)';[-1,1].forEach(k=>{ctx.beginPath();ctx.moveTo(x+k*(w/2-8),y+8);ctx.lineTo(x+k*(w/2+26),y+8);ctx.lineTo(x+k*(w/2+14),y+28);ctx.lineTo(x+k*(w/2+26),y+48);ctx.lineTo(x+k*(w/2-8),y+48);ctx.fill()});panel(x-w/2,y,w,44,c);txt(s,x,y+23,22,'#fff','center',1)}
function star(x,y,r,on){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}ctx.closePath();ctx.fillStyle=on?'#ffd24a':'#3a3f55';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=on?'#8a5d00':'#23273a';ctx.stroke()}
function bar(x,y,w,hh,p,c,label,tr){rr(x-2,y-2,w+4,hh+4,hh/2+2);ctx.fillStyle=DK;ctx.fill();ctx.strokeStyle=GOLD;ctx.lineWidth=2;ctx.stroke();if(tr>p){rr(x,y,Math.max(hh,w*Math.min(1,tr)),hh,hh/2);ctx.fillStyle='#f4d6a0';ctx.fill()}if(p>0){rr(x,y,Math.max(hh,w*Math.min(1,p)),hh,hh/2);ctx.fillStyle=c;ctx.fill()}if(label)txt(label,x+w/2,y+hh/2+1,11,'#fff','center',1)}
function drawHero(h,sc){sc=sc||1;shadow(h.x,h.y,h.r*sc);ctx.save();ctx.translate(h.x,h.y+Math.sin(h.bob||0)*1.5);ctx.scale(sc,sc);const f=h.face,r=h.r,fl=h.hit>0;
ctx.fillStyle='#b32d2d';ctx.beginPath();ctx.moveTo(-f*8,-6);ctx.lineTo(-f*24,14);ctx.lineTo(-f*4,10);ctx.fill();
circ(0,0,r,fl?'#fff':(h.c2||'#2f6fa8'));circ(0,0,r-3,fl?'#fdd':(h.c1||'#5db0ee'));ctx.fillStyle='rgba(255,255,255,.28)';ctx.beginPath();ctx.ellipse(-r*.3,-r*.4,r*.4,r*.2,0,0,7);ctx.fill();
ctx.fillStyle='#c9ced8';ctx.beginPath();ctx.arc(0,-3,r-2,Math.PI,0);ctx.fill();ctx.fillStyle=GOLD;ctx.fillRect(-r+2,-4,2*r-4,3);
ctx.fillStyle='#d83a3a';ctx.beginPath();ctx.ellipse(0,-r-1,3,7,0,0,7);ctx.fill();
circ(-4,3,2,'#1a1a1a');circ(4,3,2,'#1a1a1a');
ctx.save();ctx.translate(f*8,4);ctx.rotate(h.sw>0?f*((1-h.sw/.25)*3.4-1.7):0);ctx.translate(-f*8,-4);ctx.strokeStyle='#eef1f6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(f*13,7);ctx.lineTo(f*26,-11);ctx.stroke();ctx.strokeStyle=GOLD;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(f*10,2);ctx.lineTo(f*18,8);ctx.stroke();ctx.restore();ctx.restore()}
function drawEn(e){shadow(e.x,e.y,e.r);const r=e.r;ctx.save();ctx.translate(e.x,e.y+Math.sin(e.f*8)*1.5);
circ(0,0,r,'#2a1414');circ(0,0,r-2,e.fl>0?'#fff':e.col);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(r*.25,r*.4,r*.7,r*.45,0,0,7);ctx.fill();
ctx.fillStyle='#e9e2c8';[-1,1].forEach(k=>{ctx.beginPath();ctx.moveTo(k*r*.5,-r*.6);ctx.lineTo(k*r*1.05,-r*1.3);ctx.lineTo(k*r*.85,-r*.3);ctx.fill()});
ctx.fillStyle='#4a4f5a';ctx.beginPath();ctx.arc(0,-r*.2,r*.8,Math.PI,0);ctx.fill();
circ(-r*.3,r*.15,r*.12+1,'#ffdf6a');circ(r*.3,r*.15,r*.12+1,'#ffdf6a');
if(e.fin){ctx.fillStyle=GOLD;ctx.beginPath();ctx.moveTo(-r*.6,-r*.75);ctx.lineTo(-r*.6,-r*1.15);ctx.lineTo(-r*.3,-r*.95);ctx.lineTo(0,-r*1.25);ctx.lineTo(r*.3,-r*.95);ctx.lineTo(r*.6,-r*1.15);ctx.lineTo(r*.6,-r*.75);ctx.fill()}
if(e.tl>0){ctx.strokeStyle='rgba(255,60,60,.8)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r+6+Math.sin(TM*30)*2,0,7);ctx.stroke()}
if(e.hp<e.mhp&&!e.boss){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(-r,-r-12,2*r,4);ctx.fillStyle='#e0554a';ctx.fillRect(-r,-r-12,2*r*e.hp/e.mhp,4)}
ctx.restore()}
function drawChest(c){if(c.life<4&&Math.floor(c.life*4)%2)return;const p=.5+.5*Math.sin(performance.now()/180);ctx.globalAlpha=.2+.2*p;circ(c.x,c.y,32,'#ffd24a');ctx.globalAlpha=1;shadow(c.x,c.y,16);
ctx.fillStyle='#8a5a1c';rr(c.x-17,c.y-11,34,24,4);ctx.fill();ctx.fillStyle='#b8782a';rr(c.x-17,c.y-15,34,12,5);ctx.fill();ctx.fillStyle=GOLD;ctx.fillRect(c.x-17,c.y-4,34,4);ctx.fillRect(c.x-3,c.y-8,6,14)}
function cardRect(i){const w=Math.min(W-32,360);return{x:(W-w)/2,y:H/2-120+i*100,w,h:88}}
function cardAt(x,y){for(let i=0;i<3;i++){const c=cardRect(i);if(hit(x,y,c.x,c.y,c.w,c.h))return i}return -1}

function drawHud(){const s=S,h=s.hero;if(flash>0){ctx.fillStyle='rgba(255,230,150,'+(flash*.45).toFixed(2)+')';ctx.fillRect(0,0,W,H)}
circ(34,36,26,'#2a3050');ctx.save();ctx.beginPath();ctx.arc(34,36,24,0,7);ctx.clip();circ(34,42,17,'#5db0ee');ctx.fillStyle='#c9ced8';ctx.beginPath();ctx.arc(34,37,17,Math.PI,0);ctx.fill();ctx.fillStyle='#d83a3a';ctx.fillRect(31,8,6,13);circ(29,40,2,'#111');circ(39,40,2,'#111');ctx.restore();
ctx.lineWidth=4;ctx.strokeStyle=GOLD;ctx.beginPath();ctx.arc(34,36,26,0,7);ctx.stroke();
bar(66,16,150,16,h.hp/h.maxHp,'#d9473f',Math.ceil(h.hp)+'/'+Math.ceil(h.maxHp),s.hv/h.maxHp);bar(66,40,150,10,s.xv,'#5fd38d');if(h.abMax){ctx.fillStyle='#6ac0ff';ctx.fillRect(66,33,150*h.ab/h.abMax,4)}
circ(56,64,13,DK);ctx.strokeStyle=GOLD;ctx.lineWidth=2;ctx.beginPath();ctx.arc(56,64,13,0,7);ctx.stroke();txt(s.lvl,56,64,13,'#fff','center',1);
circ(76,64,7,GOLD);txt(s.gold,87,64,14,'#ffe9a0','left',1);txt('\u2694 '+s.kills,150,64,14,'#fff','left',1);
[[W-98,paused?'\u25B6':'\u275A\u275A'],[W-52,muted?'\uD83D\uDD07':'\uD83D\uDD0A']].forEach(b=>{panel(b[0],8,42,42,'#1d2440');txt(b[1],b[0]+21,30,16,'#fff')});
txt(fmt(s.t),W-31,66,14,'#fff','center',1);
txt(objText(),W/2,86,14,'#ffe9a0','center',1);if(s.stT>0&&s.stk>=5)txt('x'+s.stk+' STREAK',W/2,152,16,'#ffd24a','center',1);if(s.boss){txt(s.boss.name,W/2,108,16,'#ffd24a','center',1);bar(W/2-110,120,220,14,s.boss.hp/s.boss.mhp,'#c0392b')}
drawExtras();if(s.msg&&s.msg.t>0)ribbon(s.msg.s,W/2,H*.25,Math.min(W-110,280),'#7a1d1d')}
function fx2d(s){const V=V3;V.k=V.k||1;
for(const e of s.en)if(e.hp<e.mhp&&!e.boss){const p=V.pr(e.x,e.r*3,e.y),w=e.r*1.7;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(p.x-w/2,p.y,w,4);ctx.fillStyle='#e0554a';ctx.fillRect(p.x-w/2,p.y,w*e.hp/e.mhp,4)}
for(const f of s.fx){ctx.globalAlpha=clamp(f.life*2,0,1);
if(f.t=='t'){const p=V.pr(f.x,30,f.y);txt(f.s,p.x,p.y,f.c?18:14,f.c||'#fff','center',1)}
else if(f.t=='o'){const p=V.pr(f.x,1,f.y),r=f.r*V.k*(1-f.life/(f.s||.35))+8;ctx.strokeStyle=f.c;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.6,0,0,7);ctx.stroke()}
else if(f.t=='b'){const a=V.pr(f.x,0,f.y),ax=a.x,ay=a.y,b=V.pr(f.x,360,f.y);ctx.strokeStyle='#fff7a8';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(b.x+8,b.y);ctx.lineTo(ax-6,(ay+b.y)/2);ctx.lineTo(ax+6,ay-(ay-b.y)*.2);ctx.lineTo(ax,ay);ctx.stroke()}}
ctx.globalAlpha=1}
function drawExtras(){const s=S,h=s.hero,m=clamp(Math.min(W,H)*.22,70,100),x0=W-m-10,y0=H-m-10,k=m/WW;
panel(x0-3,y0-3,m+6,m+6,'rgba(20,45,22,.85)');ctx.save();ctx.beginPath();ctx.rect(x0,y0,m,m);ctx.clip();
ctx.fillStyle='#e0554a';for(const e of s.en){const z=e.boss?6:2;ctx.fillRect(x0+e.x*k-z/2,y0+e.y*k-z/2,z,z)}
ctx.fillStyle='#ffd24a';for(const c of s.chests)ctx.fillRect(x0+c.x*k-2,y0+c.y*k-2,5,5);
ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1;ctx.strokeRect(x0+cam.x*k,y0+cam.y*k,W*k,H*k);circ(x0+h.x*k,y0+h.y*k,3,'#5db0ee');ctx.restore();
for(const b of AB){const rd=h[b.t]<=0;circ(b.x,b.y,b.r,rd?b.c:'#1d2440');ctx.lineWidth=4;ctx.strokeStyle=GOLD;ctx.beginPath();ctx.arc(b.x,b.y,b.r,-1.57,-1.57+6.283*(rd?1:1-h[b.t]/h[b.m]));ctx.stroke();txt(b.n,b.x,b.y,b.n=='ATTACK'?13:11,'#fff','center',1)}
if(TOUCH){const jx=78,jy=H-84;let ox=0,oy=0;if(joy){ox=joy.x-jx;oy=joy.y-jy;const d=Math.hypot(ox,oy);if(d>40){ox*=40/d;oy*=40/d}}circ(jx,jy,54,'rgba(20,30,60,.4)');ctx.lineWidth=3;ctx.strokeStyle='rgba(217,176,74,.7)';ctx.beginPath();ctx.arc(jx,jy,54,0,7);ctx.stroke();circ(jx+ox,jy+oy,24,'rgba(217,176,74,.85)');ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(jx+ox,jy+oy,24,0,7);ctx.stroke()}
const T=s.chests.map(c=>[c.x,c.y,'#ffd24a']);if(s.boss)T.push([s.boss.x,s.boss.y,'#ff4d4d']);if(s.npc)T.push([s.npc.gx,s.npc.gy,'#7fe08a']);
for(const t of T){const sx=t[0]-cam.x,sy=t[1]-cam.y;if(sx<0||sy<0||sx>W||sy>H){const a=Math.atan2(t[1]-h.y,t[0]-h.x);ctx.save();ctx.translate(clamp(sx,22,W-22),clamp(sy,140,H-22));ctx.rotate(a);ctx.fillStyle=t[2];ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-9);ctx.lineTo(-8,9);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}}
const MENU=m=>m=='title'||m=='camp'||m=='hero'||m=='hist'||m=='story'||m=='miss'||m=='events'||m=='lg',BT=[];let pend=0;
function btn(l,x,y,w,h,f,c){panel(x,y,w,h,c||'#2a3566');if(l)txt(l,x+w/2,y+h/2,17,'#fff','center',1);BT.push({x,y,w,h,f})}
function menuTap(x,y){if(performance.now()<lockUntil)return;for(const b of BT)if(hit(x,y,b.x,b.y,b.w,b.h)){sfx(500,.08,'triangle',.05);b.f();return}}
function go(ci,mi,ev){reset(ci,mi,ev);mode='play'}
function wrap(t,x,y,w,lh,sz,col){ctx.font=sz+'px Georgia,serif';let l='',i=0;for(const wd of t.split(' ')){const q=l?l+' '+wd:wd;if(ctx.measureText(q).width>w&&l){txt(l,x,y+i*lh,sz,col);i++;l=wd}else l=q}txt(l,x,y+i*lh,sz,col);return i+1}
function drawMenu(){ctx.fillStyle='rgba(8,10,24,.55)';ctx.fillRect(0,0,W,H);const bw=Math.min(W-50,310),bx=(W-bw)/2,t=performance.now()/1000,hr=HEROES[hsel],sub=H*.05+72;
ribbon('WARRIORS',W/2,H*.05,Math.min(W-110,250),'#7a1d1d');
if(mode=='title'){txt('Rise of the Kingdom',W/2,sub,16,'#ffe9a0');const li=LGI(),lg=LEAGUES[li],y=H*.27,dn=P.dd==DKEY(new Date());
circ(bx+16,sub+34,12,lg.c);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(bx+16,sub+34,12,0,7);ctx.stroke();txt(lg.n+' League',bx+36,sub+28,14,lg.c,'left',1);txt(P.tr+' trophies   '+P.gold+' coins',bx+36,sub+46,12,'#ffe9a0','left');
[['CAMPAIGN',()=>mode='camp'],['QUICK BATTLE',()=>go(null)],['EVENTS'+(dn?'':'  !'),()=>mode='events'],['LEAGUES',()=>mode='lg'],['HEROES ('+hr.n+')',()=>mode='hero'],['HISTORY',()=>mode='hist']].forEach((b,i)=>btn(b[0],bx,y+i*52,bw,44,b[1],i==0?'#2f6a3a':i==2&&!dn?'#7a4a1a':'#2a3566'));
for(let i=0;i<3;i++)star(W/2+(i-1)*40,y+6*52+10,13,i<best.stars);txt('Esc pause   M mute   F fullscreen   WASD / joystick',W/2,H-16,12,'#c9ced8')}
else if(mode=='camp'){txt('CAMPAIGN',W/2,sub,18,'#ffe9a0');CH.forEach((c,i)=>{const y=H*.2+i*60,lk=i>0&&!camp[i-1];btn('',bx,y,bw,50,lk?()=>{}:()=>{pend=i;mode='story'},lk?'#1d2230':'#2a3566');txt((lk?'\uD83D\uDD12 ':(i+1)+'. ')+c.n,bx+14,y+25,15,lk?'#777':'#fff','left',1);for(let k=0;k<3;k++)star(bx+bw-58+k*20,y+25,8,k<(camp[i]||0))});btn('BACK',bx,H*.2+304,bw,40,()=>mode='title','#3a3f55')}
else if(mode=='story'){const c=CH[pend],y=H*.2;txt('CHAPTER '+(pend+1),W/2,sub,16,'#ffe9a0');panel(bx-8,y,bw+16,H*.38);txt(c.n,W/2,y+30,20,GOLD,'center',1);const n=wrap(c.intro,W/2,y+66,bw-20,22,15,'#fff');txt('Boss: '+c.boss,W/2,y+78+n*22,14,'#ff9a8a','center',1);txt('10 missions',W/2,y+100+n*22,13,'#ffe9a0');btn('MISSIONS',bx,H*.62,bw,46,()=>mode='miss','#2f6a3a');btn('BACK',bx,H*.62+56,bw,40,()=>mode='camp','#3a3f55')}
else if(mode=='events'){txt('EVENTS',W/2,sub,18,'#ffe9a0','center',1);const d=new Date(),dm=DMOD[d.getDay()],wm=WMOD[WKEY(d)%4],hm=ms=>{const m=Math.floor(ms/6e4);return Math.floor(m/60)+'h '+m%60+'m'};
const dl=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d,wl=new Date(d.getFullYear(),d.getMonth(),d.getDate()+((8-d.getDay())%7||7))-d;
const card=(y,tag,m,done,left,rw,f)=>{panel(bx-8,y,bw+16,128,'#222a4a');txt(tag,bx+4,y+18,13,'#9fd8ff','left',1);txt(left,bx+bw-4,y+18,12,'#c9ced8','right');txt(m.n,W/2,y+42,19,GOLD,'center',1);txt(m.d,W/2,y+64,12,'#fff');txt(rw,W/2,y+82,12,'#ffe9a0');btn(done?'DONE - play again':'PLAY',bx,y+92,bw,30,f,done?'#3a3f55':'#2f6a3a')};
card(H*.17,'DAILY EVENT',dm,P.dd==DKEY(d),'resets in '+hm(dl),'First win: +25 trophies, 100 coins, streak x'+P.str,()=>go(null,null,'daily'));
card(H*.17+140,'WEEKLY EVENT',wm,P.wk==WKEY(d),'resets in '+hm(wl),'First win: +80 trophies, 400 coins',()=>go(null,null,'weekly'));
btn('BACK',bx,H*.17+290,bw,40,()=>mode='title','#3a3f55')}
else if(mode=='lg'){txt('LEAGUES',W/2,sub,18,'#ffe9a0','center',1);const cur=LGI(),cw=(bw-8)/2,nx=LEAGUES[cur+1];txt(LEAGUES[cur].n+' League   '+P.tr+' trophies',W/2,sub+24,14,LEAGUES[cur].c,'center',1);if(nx)bar(bx+30,sub+40,bw-60,10,(P.tr-LEAGUES[cur].t)/(nx.t-LEAGUES[cur].t),'#ffd24a');
LEAGUES.forEach((l,i)=>{const x=bx+(i%2)*(cw+8),y=H*.27+Math.floor(i/2)*46;panel(x,y,cw,40,i==cur?'#3a3560':i<cur?'#1d2a22':'#1d2230',l.c);txt(l.n,x+10,y+14,13,i<=cur?'#fff':'#777','left',1);txt(l.t+'+ trophies',x+10,y+30,11,'#c9ced8','left');circ(x+cw-16,y+20,8,i<=cur?l.c:'#333')});
wrap('Win battles to earn trophies. Higher leagues mean tougher foes and bigger rewards. Unlock Rogue in Silver, Paladin in Platinum.',W/2,H*.27+6*46+14,bw+10,15,11,'#c9ced8');btn('BACK',bx,H*.27+6*46+62,bw,40,()=>mode='title','#3a3f55')}
else if(mode=='miss'){txt(CH[pend].n,W/2,sub,17,'#ffe9a0','center',1);const cw=(bw-8)/2;for(let m=0;m<10;m++){const x=bx+(m%2)*(cw+8),y=H*.2+Math.floor(m/2)*64,lk=m>0&&!mis[pend*10+m-1],M=MS(pend,m);btn('',x,y,cw,56,lk?()=>{}:()=>go(pend,m),lk?'#1d2230':(m==4||m==9?'#4a2a3a':'#2a3566'));txt((lk?'\uD83D\uDD12 ':(m+1)+'. ')+MN[M.t],x+8,y+20,12,lk?'#777':'#fff','left',1);for(let k=0;k<3;k++)star(x+14+k*17,y+40,6,k<(mis[pend*10+m]||0))}btn('BACK',bx,H*.2+5*64+6,bw,40,()=>mode='story','#3a3f55')}
else if(mode=='hero'){txt('CHOOSE YOUR COMMANDER',W/2,sub,16,'#ffe9a0');HEROES.forEach((o,i)=>{const y=H*.16+i*72,lk=LGI()<(o.lg||0);btn('',bx,y,bw,66,lk?()=>{}:()=>{hsel=i;save()},lk?'#1d2230':'#222a4a');if(i==hsel&&!lk){ctx.lineWidth=3;ctx.strokeStyle='#fff';rr(bx-2,y-2,bw+4,70,11);ctx.stroke();txt('\u2714',bx+bw-20,y+18,16,'#7fe08a','center',1)}drawHero({x:bx+34,y:y+38,r:16,hit:0,face:1,c1:o.c1,c2:o.c2},1.3);txt(o.n,bx+70,y+18,17,lk?'#777':GOLD,'left',1);txt(lk?'Unlocks in '+LEAGUES[o.lg].n+' League':o.d,bx+70,y+38,12,lk?'#9a8':'#fff','left');if(!lk)txt(o.e,bx+70,y+54,12,'#ffe9a0','left')});btn('BACK',bx,H*.16+5*72+6,bw,40,()=>mode='title','#3a3f55')}
else{txt('BATTLE HISTORY',W/2,sub,18,'#ffe9a0');const ph=H*.55;panel(bx-8,H*.18,bw+16,ph);if(!hist.length)txt('No battles yet.',W/2,H*.45,16,'#fff');hist.forEach((r,i)=>txt((r.w?'WIN  ':'LOSS ')+r.m+' '+r.h+' Lv'+r.l+' '+fmt(r.t)+' '+r.k+'\u2694',W/2,H*.18+22+i*(ph-30)/10,13,r.w?'#7fe08a':'#ff9a8a'));txt('Last 10 battles   Wins '+hist.filter(r=>r.w).length,W/2,H*.18+ph+20,14,'#ffe9a0');btn('BACK',bx,H*.8,bw,40,()=>mode='title','#3a3f55')}}
function drawEnd(){const win=mode=='win',c=S.ci==null?null:CH[S.ci];ctx.fillStyle='rgba(8,10,24,.82)';ctx.fillRect(0,0,W,H);const bw=Math.min(W-50,300),bx=(W-bw)/2,y0=H*.1;
ribbon(win?'VICTORY!':'DEFEAT',W/2,y0,240,win?'#2f7a3a':'#7a1d1d');for(let i=0;i<3;i++)star(W/2+(i-1)*58,y0+88,25*clamp((performance.now()-lockUntil+900-i*250)/200,0,1),win&&i<S.stars);
let y=y0+130;if(win&&c&&(S.mi==null||S.mi==9))y+=22*wrap(c.out,W/2,y,bw,20,14,'#ffe9a0')+6;
if(S.promo)txt('PROMOTED to '+S.promo+' League!',W/2,y0+112,15,'#ffd24a','center',1);panel(bx,y,bw,136);[['Level',S.lvl],['Kills',S.kills],['Time',fmt(S.t)],['Trophies',(S.trd>=0?'+':'')+S.trd],['Coins','+'+S.gd]].forEach((r,i)=>{txt(r[0],bx+24,y+24+i*26,15,'#ffe9a0','left');txt(String(r[1]),bx+bw-24,y+24+i*26,15,'#fff','right',1)});y+=146;
if(win&&c&&S.mi!=null&&S.mi<9){btn('NEXT MISSION',bx,y,bw,42,()=>go(S.ci,S.mi+1),'#2f6a3a');y+=50}else if(win&&c&&S.ci<4){btn('NEXT CHAPTER',bx,y,bw,42,()=>go(S.ci+1,0),'#2f6a3a');y+=50}
btn('RETRY',bx,y,bw,42,()=>go(S.ci,S.mi));btn('MENU',bx,y+50,bw,42,()=>mode='title','#3a3f55')}
function draw(){BT.length=0;ctx.save();if(shake>0)ctx.translate(rnd(-1,1)*shake*10,rnd(-1,1)*shake*10);
const s=S,h=s.hero,cx=cam.x,cy=cam.y,play=!MENU(mode),L=LL;if(window.V3&&V3.ok){try{ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.restore();V3.render(s,play,TM,shake,Q);ctx.drawImage(bg,0,0,W,H);if(play)fx2d(s);if(QL==2)ambient(cx,cy)}catch(err){console.error(err);V3.off()}}else{ctx.save();ctx.translate(-cx,-cy);ctx.fillStyle=pat;ctx.fillRect(cx,cy,W,H);
for(const o of deco)if(o.x>cx-80&&o.x<cx+W+80&&o.y>cy-40&&o.y<cy+H+130){if(o.k=='t'||o.k=='p')L.push(o);else if(Q||(o.k!='f'&&o.k!='g'))drawProp(o)}
if(play){ctx.strokeStyle='rgba(255,255,255,.14)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(h.x,h.y,h.range,0,7);ctx.stroke();
if(h.aura){circ(h.x,h.y,110,'rgba(255,200,80,.13)');ctx.strokeStyle='rgba(255,190,60,.5)';ctx.beginPath();ctx.arc(h.x,h.y,110,0,7);ctx.stroke()}
s.chests.forEach(drawChest);s.tel.forEach(drawTel);if(s.npc)drawNpc(s.npc);s.drops.forEach(d=>txt('\u2665',d.x,d.y,22,'#ff4d6a','center',1));
for(const e of s.en)L.push(e);L.push(h)}
L.sort(byY);for(const o of L)o===h?drawHero(h):o.hp!==undefined?drawEn(o):drawTree(o);L.length=0;
if(play&&h.shT>0){circ(h.x,h.y,h.r+10,'rgba(120,200,255,.15)');ctx.strokeStyle='rgba(120,200,255,.8)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(h.x,h.y,h.r+10,0,7);ctx.stroke()}
if(play){for(let i=0;i<h.orb;i++){const a=h.ang+i*6.283/h.orb;ctx.save();ctx.translate(h.x+Math.cos(a)*62,h.y+Math.sin(a)*62);ctx.rotate(a*3);ctx.fillStyle='#dfe6f2';ctx.fillRect(-4,-11,8,22);ctx.fillStyle=GOLD;ctx.fillRect(-4,-4,8,5);ctx.restore()}
for(const b of s.shots){circ(b.x,b.y,b.big?10:b.cr?6:5,'rgba(255,210,74,.35)');circ(b.x,b.y,3.5,b.cr?'#fff3a0':'#ffd24a')}
for(const b of s.eps){circ(b.x,b.y,6,'#4a2a12');circ(b.x-1,b.y-1,3,'#d9a84a')}
for(const f of s.fx){ctx.globalAlpha=clamp(f.life*2,0,1);if(f.t=='p'){ctx.fillStyle=f.c;ctx.fillRect(f.x-2,f.y-2,4,4)}else if(f.t=='b'){ctx.strokeStyle='#fff7a8';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(f.x+8,f.y-420);ctx.lineTo(f.x-6,f.y-200);ctx.lineTo(f.x+6,f.y-90);ctx.lineTo(f.x,f.y);ctx.stroke()}else if(f.t=='o'){ctx.strokeStyle=f.c;ctx.lineWidth=4;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(1-f.life/(f.s||.35))+8,0,7);ctx.stroke()}else txt(f.s,f.x,f.y,f.c?18:14,f.c||'#fff','center',1)}ctx.globalAlpha=1}
if(s.tint){ctx.fillStyle=s.tint;ctx.fillRect(cx,cy,W,H)}ctx.restore();ctx.drawImage(bg,0,0,W,H);if(Q&&play)ambient(cx,cy)}ctx.restore();
if(!play){drawMenu();return}
drawHud();
if(choices){ctx.fillStyle='rgba(8,10,24,.78)';ctx.fillRect(0,0,W,H);ribbon('LEVEL UP!',W/2,cardRect(0).y-72,210,'#2f5d8a');
choices.forEach((c,i)=>{const r=cardRect(i),R=RAR[c.r];panel(r.x,r.y,r.w,r.h,'#222a4a',R.c);ctx.fillStyle=R.c;rr(r.x+9,r.y+10,6,r.h-20,3);ctx.fill();
txt((i+1)+'. '+c.u.n+(S.hero.st[c.u.id]?' Lv'+(S.hero.st[c.u.id]+1):''),r.x+26,r.y+26,17,'#fff','left',1);txt(c.u.d(R.m),r.x+26,r.y+54,15,'#ffe9a0','left');txt(R.n,r.x+r.w-14,r.y+24,12,R.c,'right',1);txt(c.u.t,r.x+r.w-14,r.y+42,11,'#9fd8ff','right');for(let k=0;k<=c.r;k++)star(r.x+r.w-22-k*17,r.y+r.h-20,7,1)})}
else if(paused){ctx.fillStyle='rgba(8,10,24,.75)';ctx.fillRect(0,0,W,H);const bw=Math.min(W-60,260),bx=(W-bw)/2,y=H*.2,si=Math.max(0,SENS.indexOf(opt.sens));ribbon('PAUSED',W/2,y,200,'#2f5d8a');txt('Level '+s.lvl+'   '+fmt(s.t)+'   '+s.kills+' kills',W/2,y+70,15,'#ffe9a0');
btn('RESUME',bx,y+92,bw,42,()=>{paused=false},'#2f6a3a');btn('Joystick: '+['Low','Normal','High'][si],bx,y+142,bw,40,()=>{opt.sens=SENS[(si+1)%3];save()});btn('Graphics: '+['Auto','Low','Medium','High'][opt.q],bx,y+190,bw,40,()=>{opt.q=(opt.q+1)%4;save();resize()});btn('QUIT TO MENU',bx,y+238,bw,40,()=>{mode='title';paused=false},'#3a3f55')}
if(mode=='over'||mode=='win')drawEnd()}

// ---------- input & loop ----------
function audio(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(_){}}if(ac&&ac.state=='suspended')ac.resume()}
function toggleMute(){muted=!muted;try{localStorage.setItem('warriors-mute',muted?'1':'0')}catch(_){}}
function startOrRestart(){if(mode=='title'||(mode!='play'&&performance.now()>lockUntil)){reset();mode='play'}}
function pick(i){if(!choices||performance.now()<choices.t||i<0||i>=choices.length)return;const c=choices[i];c.u.f(S.hero,RAR[c.r].m);S.hero.st[c.u.id]=(S.hero.st[c.u.id]||0)+1;recalcSyn(S.hero);choices=null;S.msg={s:RAR[c.r].n+' '+c.u.n,t:1.8};target=null;sfx(500,.15,'triangle',.07,1.5)}
function togglePause(){if(mode=='play'&&!choices){paused=!paused;target=null}}
cv.addEventListener('pointerdown',e=>{audio();const x=e.clientX/Z,y=e.clientY/Z;
if(hit(x,y,W-52,8,42,42)){toggleMute();return}
if(mode!='play'){menuTap(x,y);return}
if(choices){pick(cardAt(x,y));return}
if(paused){menuTap(x,y);return}
if(hit(x,y,W-98,8,42,42)){togglePause();return}
for(const b of AB)if(Math.hypot(x-b.x,y-b.y)<b.r+8){b.f();return}
if(TOUCH&&Math.hypot(x-78,y-(H-84))<85){joy={id:e.pointerId,x,y};return}
target={x,y}});
addEventListener('keydown',e=>{audio();const c=e.code,k=e.key.toLowerCase();keys[c]=1;if(c=='Space'||c.startsWith('Arrow'))e.preventDefault();if(e.repeat)return;
if(k=='m')toggleMute();
else if(k=='f'){if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen()}
else if(mode!='play'){if(c=='Escape')mode='title';else if((c=='Space'||c=='Enter')&&BT[0])menuTap(BT[0].x+1,BT[0].y+1)}
else if(choices){if(k=='1'||c=='Digit1')pick(0);else if(k=='2'||c=='Digit2')pick(1);else if(k=='3'||c=='Digit3')pick(2)}
else if(c=='KeyJ')heavy();else if(c=='KeyK'||c=='KeyE')special();else if(c=='Escape'||k=='p')togglePause();
else if(c=='Space'||c=='Enter'||c=='ShiftLeft'||c=='ShiftRight'){if(paused)paused=false;else dash()}});
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keyup',e=>{delete keys[e.code]});
addEventListener('blur',()=>{keys={};if(mode=='play'&&!choices)paused=true});
cv.addEventListener('pointermove',e=>{if(joy&&e.pointerId==joy.id){joy.x=e.clientX/Z;joy.y=e.clientY/Z;return}if(target&&mode=='play')target={x:e.clientX/Z,y:e.clientY/Z}});
const pu=e=>{if(joy&&e.pointerId==joy.id)joy=null;else target=null};addEventListener('pointerup',pu);addEventListener('pointercancel',pu);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode=='play')paused=true});
addEventListener('resize',resize);
deco=genDeco();buildObs();if(window.V3&&V3.ok)V3.setDeco(deco,WW,WH);resize();reset();
let last=performance.now();
function loop(now){if(now-last<(QL?14:30)){requestAnimationFrame(loop);return}const dt=Math.min(.05,(now-last)/1000);last=now;TM=now/1000;QL=opt.q==0?autoQ:opt.q-1;Q=QL>=1;if(opt.q==0&&autoQ&&(sa=sa*.97+dt*.03)>.027){autoQ--;sa=.016;resize()}if(flash>0)flash=Math.max(0,flash-dt*1.5);if(mode=='play'&&!paused)update(dt,now);if(shake>0)shake=Math.max(0,shake-dt*2);follow(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
