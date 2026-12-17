(function(Q){
'use strict';
const {players,byId,formations,pools,hiddenPool,config:C}=Q.data;
const slotsOf=s=>formations[s.squad.formation];
const blank=formation=>({formation,slots:Object.fromEntries(formations[formation].map(x=>[x.id,null]))});
function fresh(){return {version:1,coins:Q.UNLIMITED?999999999:C.coins.initial,collection:{},squad:blank('4-3-3'),pity5:0,lastLoginDate:null,totalPulls:0,history:[],sound:true};}
function login(s,today){return s.lastLoginDate===today?s:{...s,lastLoginDate:today,coins:s.coins+C.coins.dailyLogin};}
const thresholds=[];
let cumulative=0;
for(const {star} of C.starBands){cumulative+=C.rates[star];thresholds.push([star,cumulative]);}
function naturalStar(r){for(const [star,bound] of thresholds) if(r<bound)return star;return 1;}
function sample(star,rng){const pool=pools[star];return pool[Math.floor(rng()*pool.length)];}
// Natural pulls choose from the complete visible pool, so every player has
// exactly the same chance. Star rates therefore follow the number of players
// in each pool; guarantees are the only intentional exception.
const visiblePool=players.filter(p=>!p.hidden);
function samplePlayer(rng,minStar=1){const pool=minStar>1?visiblePool.filter(p=>p.star>=minStar):visiblePool;return pool[Math.floor(rng()*pool.length)];}
function credit(cards,id){const count=(cards[id]||0)+1;return {...cards,[id]:count};}
function debit(cards,id){const next={...cards};if(--next[id]===0)delete next[id];return next;}
function sampleHidden(rng){return hiddenPool[Math.floor(rng()*hiddenPool.length)];}
function result(p,collection,isPity){const n=collection[p.id];return {playerId:p.id,star:p.star,isNew:n===1,ownedAfter:n,isPity,hidden:!!p.hidden};}
// 单张只结算卡册和保底。价格和历史记录由整个包统一结算。
function drawOne(s,rng){
 const roll=rng(),hidden=roll>0&&roll<C.hidden.rate;
 const forced=!hidden&&s.pity5>=C.pity.fiveStarPity-1;
 const p=hidden?sampleHidden(rng):samplePlayer(rng,forced?5:1),collection=credit(s.collection,p.id);
 return {state:{...s,collection,pity5:p.star===5?0:s.pity5+1,totalPulls:s.totalPulls+1},result:result(p,collection,forced)};
}
function draw(s,n,rng){
 const price=Q.UNLIMITED?0:n===1?C.coins.singleCost:n===10?C.coins.tenCost:Infinity;
 if(s.coins<price)return null;
 let state={...s,coins:s.coins-price};const results=[];
 for(let i=0;i<n;i++){const next=drawOne(state,rng);state=next.state;results.push(next.result);}
 const min=C.pity.tenGuaranteeMinStar;
 if(n===10 && results.every(r=>r.star<min)){
  const p=sample(min,rng),collection=credit(debit(state.collection,results[9].playerId),p.id);
  state={...state,collection};results[9]=result(p,collection,true);
 }
 return {state:{...state,history:[...(s.history||[]),...results.map(r=>r.playerId)].slice(-50)},results};
}
function fitFactor(p,pos){
 if(p.pos===pos)return C.fit.primary;
 if(p.pos==='GK'||pos==='GK')return 0;
 return p.alt===pos?C.fit.secondary:C.fit.off;
}
function evaluate(p,pos){const fit=fitFactor(p,pos);return {fit,eff:p.ovr*fit};}
function candidates(s,pos,used=new Set()){
 return players.filter(p=>s.collection[p.id]>0 && !used.has(p.id)).map(p=>({p,...evaluate(p,pos)})).filter(a=>a.fit)
  .sort((a,b)=>b.eff-a.eff||b.fit-a.fit||b.p.ovr-a.p.ovr); // 稳定排序保留原表顺序
}
function without(slots,id){return Object.fromEntries(Object.entries(slots).map(([key,value])=>[key,value===id?null:value]));}
function place(s,key,id){
 const slot=slotsOf(s).find(x=>x.id===key);
 if(!slot || (id!==null && (!s.collection[id] || !byId[id] || !fitFactor(byId[id],slot.pos))))return s;
 const slots=without(s.squad.slots,id);slots[key]=id;
 return {...s,squad:{...s.squad,slots}};
}
function release(s,id){
 if(!s.collection[id]||!byId[id])return s;
 return {...s,coins:s.coins+Math.min(byId[id].ovr,C.release.cap),collection:debit(s.collection,id),squad:{...s.squad,slots:without(s.squad.slots,id)}};
}
function switchFormation(s,formation){
 if(s.squad.formation===formation||!Array.isArray(formations[formation]))return s;
 const squad=blank(formation);
 for(const old of slotsOf(s)){
  const id=s.squad.slots[old.id];if(!id)continue;
  const next=formations[formation].find(x=>x.pos===old.pos && !squad.slots[x.id]);
  if(next)squad.slots[next.id]=id;
 }
 return {...s,squad};
}
function autoPick(s){
 const squad=blank(s.squad.formation),used=new Set();
 for(const x of slotsOf(s)){
  const best=candidates(s,x.pos,used)[0];
  if(best){squad.slots[x.id]=best.p.id;used.add(best.p.id);}
 }
 return {...s,squad};
}
function exportSquadSnapshot(s){
 const slots=slotsOf(s).map(({id:slot,pos})=>{
  const player=s.squad.slots[slot],p=byId[player];
  return {slot,pos,player,ovr:p?p.ovr:0,...(p?evaluate(p,pos):{fit:0,eff:0})};
 });
 return {v:1,formation:s.squad.formation,rating:Math.round(slots.reduce((sum,x)=>sum+x.eff,0)/11),slots};
}
const uint=n=>Number.isSafeInteger(n)&&n>=0;
const object=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const known=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(byId,id);
function valid(s){
 if(!object(s)||s.version!==1||!uint(s.coins)||!uint(s.totalPulls)||!uint(s.pity5)||s.pity5>=C.pity.fiveStarPity)return false;
 if(s.lastLoginDate!==null && (typeof s.lastLoginDate!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s.lastLoginDate)))return false;
 if(!object(s.collection)||!Object.entries(s.collection).every(([id,n])=>known(id)&&uint(n)&&n>0))return false;
 if(!object(s.squad)||typeof s.squad.formation!=='string'||!Array.isArray(slotsOf(s))||!object(s.squad.slots))return false;
 if(s.history!==undefined&&(!Array.isArray(s.history)||s.history.length>50||!s.history.every(known)))return false;
 if(s.sound!==undefined && typeof s.sound!=='boolean')return false;
 const seen=new Set();
 return Object.keys(s.squad.slots).length===11 && slotsOf(s).every(x=>{
  const id=s.squad.slots[x.id];if(id===null)return true;
  if(!known(id)||!s.collection[id]||seen.has(id)||!fitFactor(byId[id],x.pos))return false;
  seen.add(id);return true;
 });
}
Q.engine=Object.freeze({fresh,valid,login,naturalStar,sample,samplePlayer,drawOne,draw,drawTen:(s,rng)=>draw(s,10,rng),fitFactor,evaluate,candidates,place,release,switchFormation,autoPick,exportSquadSnapshot});
})(globalThis.QZK);
