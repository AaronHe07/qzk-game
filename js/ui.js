(function(Q){
'use strict';
const E=Q.engine,{byId,players,formations,byClub,stats,pools,config:C}=Q.data;
const {icon,card,back,medal,stadium,field}=Q.art;
const ordered=[...players].sort((a,b)=>b.star-a.star||b.ovr-a.ovr);
const groups={全部:null,门将:['GK'],后卫:['LB','CB','RB'],中场:['CDM','CM','CAM'],前锋:['LW','RW','ST']};
const tabs=['抽卡','阵容','图鉴','设置'];
const $=sel=>document.querySelector(sel);
const btn=(action,text,cls='',disabled=false)=>`<button type="button" data-act="${action}" class="${cls}" ${disabled?'disabled':''}>${text}</button>`;
const badge=r=>r.hidden?'<span class="tag mystery-tag">✦ 神秘球员 ✦</span>':`<span class="tag ${r.isNew?'new':''}">${r.isNew?'NEW':'重复 ×'+r.ownedAfter}</span>`;
const fitLabel=f=>`<span class="fit ${f===1?'primary':f===.92?'secondary':'off'}">${f===1?'主':f===.92?'副':'错位'}</span>`;
const signed=n=>(n>0?'+':'−')+Math.abs(n);
const delta=n=>n?`<b class="delta ${n<0?'loss':''}">${signed(n)}</b>`:'';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const rules=`<table><thead><tr><th>星级</th><th>人数</th><th>自然概率</th></tr></thead><tbody>${C.starBands.map(({star})=>`<tr><td style="color:var(--star${star})">${star}★</td><td>${pools[star].length}</td><td>${Math.round(C.rates[star]*100)}%</td></tr>`).join('')}</tbody></table>
<p>普通球员每人等概率。神秘球员独立抽取，单抽概率为 ${C.hidden.rate*100}%。</p><p>十连至少出一张 4★ 及以上。若十张都没出，最后一张替换为 4★。</p><p>连续 49 抽没出 5★，下一抽必出。抽到 5★ 后重新计数。单抽和十连共用这个计数，十连的 4★ 保底不影响它。</p>`;
const gameplay=rules+`<h3>排阵</h3><p>主位置按 1.0 计算，副位置 0.92，错位 0.80。门将只守门，其他球员不能守门。同一球员只能上场一次。</p><p>有效值 = 球员总评 × 契合系数。阵容总评 = 11 个位置的有效值之和 ÷ 11，最后四舍五入。空位计 0。</p><h3>金币</h3><p>每天首次进入游戏领 500 金币，按设备本地日期计算。单抽 100，十连 900。</p><p>重复卡只增加张数。每解约一张，返还与球员总评相同的金币，最多 100。若他正在首发，该位置会空出来。解约最后一张后，图鉴退回未拥有。</p>`;
const dataInfo=`<p>可见球员库约 500 人，包含五大联赛公开数据中的主流球员；另有 5 名隐藏款球员，能力值全满、单抽爆率 ${C.hidden.rate*100}%，不计入图鉴和收集进度，但抽到后可以上场。</p><p>外场球员依次展示速度、身体、控球、传球、射门、防守。门将依次对应速度、站位、手型、开球、反应、扑救。星级按总评划分：88 及以上为 5★，85–87 为 4★，82–84 为 3★，80–81 为 2★，79 及以下为 1★。</p>`;
// 短促的滤波噪声用于交互反馈，不加载音频文件。
function effects(){
 let ctx;
 return kind=>{
  try{
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   if(!ctx)ctx=new AC();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   const [length,hz,level]={tap:[.035,850,.09],flip:[.14,2400,.09],show:[.28,4600,.08],coin:[.105,6100,.12]}[kind];
   const buf=ctx.createBuffer(1,Math.ceil(length*ctx.sampleRate),ctx.sampleRate),data=buf.getChannelData(0);
   let seed=79;for(let i=0;i<data.length;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;data[i]=(seed/2147483648-1)*(1-i/data.length)**2*level;}
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();src.buffer=buf;filter.type='bandpass';filter.frequency.value=hz;src.connect(filter).connect(ctx.destination);src.start();
  }catch{} // 系统不允许音效时不影响操作。
 };
}
Q.mount=function(game){
 const main=$('main'),actions=$('#actions'),nav=$('nav'),dialog=$('dialog'),fx=effects();
 const sound=k=>{if(game.state.sound)fx(k);};
 let page=0,view='',pack=null,frame=0,closeTimer,previousCoins,pendingDiff=0;
 const snapshot=()=>E.exportSquadSnapshot(game.state);
 const visiblePlayers=players.filter(p=>!p.hidden),total=()=>Object.keys(game.state.collection).filter(id=>!byId[id]?.hidden).length;
 const rank=()=>snapshot().rating;
 const animateCoins=()=>{
  const value=game.state.coins,el=$('#coins');$('#unsaved').hidden=game.saved;
  if(previousCoins===value)return;
  const from=previousCoins??value;previousCoins=value;cancelAnimationFrame(frame);
  $('#change').innerHTML=delta(value-from);
  const start=performance.now();function tick(t){const k=reduced()?1:Math.min(1,Math.max(0,(t-start)/300));el.textContent=Math.round(from+(value-from)*k);if(k<1)frame=requestAnimationFrame(tick);}
  tick(start);
 };
 function modal(type,html,cls='sheet'){
  clearTimeout(closeTimer);view=type;dialog.className=cls;dialog.innerHTML=html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;dialog.querySelector('button:not([disabled])')?.focus({preventScroll:true});
 }
 function close(){
  if(!dialog.open||view==='closing')return;
  view='closing';pack=null;dialog.classList.add('closing');
  closeTimer=setTimeout(()=>{dialog.close();dialog.innerHTML='';view='';},reduced()?0:195);
 }
 const heading=title=>`<div class="row sheethead"><h2>${title}</h2><button data-act="close" aria-label="关闭" class="x">${icon('close')}</button></div>`;
 function sheet(title,html){modal('info',heading(title)+`<div class="copy">${html}</div>`);}
 function start(reset=false){
  const daily=game.start(reset);page=0;pack=null;pendingDiff=0;previousCoins=game.state.coins-(daily?C.coins.dailyLogin:0);
  $('#coins').textContent=previousCoins;$('#change').innerHTML='';render();
  if(daily)modal('daily',`<div class="ticket"><h2>今日登录</h2>${medal}<div class="reward">+500 <b>金币</b></div><p>每天首次进入游戏都能领 500。</p></div><div class="tear"></div>${btn('take','收下','cta')}`,'popup daily');
 }
 function render(diff=0,keep=false){
  const y=keep?main.scrollTop:0;animateCoins();
  nav.innerHTML=tabs.map((t,i)=>btn('tab:'+i,icon(t)+t,i===page?'active':'')).join('');
  actions.innerHTML='';main.className=['home','team','album','prefs'][page];
  if(page===0)home();if(page===1){team(diff||pendingDiff);pendingDiff=0;}if(page===2)album();if(page===3)prefs();main.scrollTop=y;
 }
 function home(){
  const {coins,pity5}=game.state,need=C.pity.fiveStarPity-pity5;
  main.innerHTML=`<div class="cover">${stadium}<div class="title"><h1>球足<span>况实</span></h1><p>2026-27 球星卡池 · ${visiblePlayers.length} 人</p></div>
   <div class="pair">${card(players[0],'big')}${card(players[19],'big')}</div></div>
   <div class="pool">${C.starBands.map(({star})=>`<span><b style="color:var(--star${star})">${star}★</b> ${pools[star].length} 人</span>`).join('<i>·</i>')}</div>`;
  actions.innerHTML=`<div class="row pity"><span>距必出 <b>5★</b> 还差 <strong>${need}</strong> 抽</span>${btn('rules',icon('info')+'概率与规则','link')}</div><div class="meter"><i style="width:${pity5*2}%"></i></div>
  <div class="row draws">${btn('pull:1','单抽 <b>100</b>','alt',coins<100)}${btn('pull:10','<span>十连 <b>900</b></span><small>必出 4★ 及以上</small>','cta',coins<900)}</div>${coins<900?'<p class="short">金币不够。解约球员换金币，或明天登录领 500。</p>':''}`;
 }
 function openPack(n){
  const results=game.pull(n);if(!results)return;animateCoins();home();
  pack={results,open:new Set(),running:0,auto:false};
  const single=n===1;
  modal('pack',`<div class="packtop">${single?'':btn('skip','跳过','link')}</div><div class="stage ${single?'single':'ten'}">${results.map((r,i)=>`<div class="cell ${r.hidden?'mystery-cell':''}" style="--rare:var(--star${r.star})"><button class="flip" data-act="flip:${i}" aria-label="翻开第 ${i+1} 张"><span class="rotor">${back()}${card(byId[r.playerId],single?'big':'tiny')}</span></button>${badge(r)}</div>`).join('')}</div><div class="foot"></div>`,'screen');
  packFooter();
 }
 function packFooter(){
  const single=pack.results.length===1,all=pack.open.size===pack.results.length;
  $('.foot').innerHTML=all&&!pack.running?btn(single?'end':'skip',single?'确定':'查看结果','cta'):single?'<p>点击卡背翻开</p>':btn('all','全部翻开','cta',pack.auto||all);
 }
 function flip(i){
  const current=pack;if(!current||current.open.has(i))return 0;
  const r=current.results[i],cell=dialog.querySelectorAll('.cell')[i],ms=reduced()?150:r.hidden?700:450,extra=reduced()?0:r.hidden?1800:r.star===5?1200:r.star===4?800:0;
  current.open.add(i);current.running++;cell.classList.add('revealed');cell.querySelector('button').setAttribute('aria-label',byId[r.playerId].name+' '+r.star+'星');sound('flip');packFooter();
  if(r.hidden)cell.insertAdjacentHTML('beforeend','<b class="mystery-label">✦ 神秘球员 ✦</b>');else if(r.star===5)cell.insertAdjacentHTML('beforeend','<b class="five">5★</b>');
  setTimeout(()=>{
   if(pack!==current)return;
   cell.classList.add('shown');if(extra){cell.classList.add('shine');cell.style.setProperty('--duration',extra+'ms');sound('show');}
   setTimeout(()=>{if(pack!==current)return;current.running--;packFooter();},extra);
  },ms);
  return extra?ms+extra:120;
 }
 function flipAll(){
  const current=pack;current.auto=true;
  function step(){if(pack!==current)return;const i=current.results.findIndex((_,j)=>!current.open.has(j));if(i>=0)setTimeout(step,flip(i));}
  step();
 }
 function resultsPage(){
  const results=pack.results;pack=null;
  modal('results',`<h2>十连结果</h2><div class="stage ten results">${results.map(r=>`<div class="cell">${card(byId[r.playerId],'tiny')}${badge(r)}</div>`).join('')}</div><div class="foot row">${btn('again','再抽一次 900','alt',game.state.coins<900)}${btn('end','完成','cta')}</div>`,'screen');
 }
 function album(){
  const count=total(),collection=game.state.collection;
  main.innerHTML=`<div class="row"><h2>图鉴</h2><span>已拥有 <b>${count}</b> / ${visiblePlayers.length}</span></div><div class="meter"><i style="width:${count/visiblePlayers.length*100}%"></i></div><div class="grid">${ordered.filter(p=>!p.hidden).map(p=>btn('detail:'+p.id,card(p,'mini',!collection[p.id],collection[p.id]))).join('')}</div>`;
 }
 function detail(id){
  const p=byId[id],n=game.state.collection[id]||0;
  modal('detail',`${heading(p.name)}<div class="showcase">${card(p,'big')}</div><div class="row bio"><span>${byClub[p.club].name} · 主 ${p.pos}${p.alt?' / 副 '+p.alt:''}</span><b>${n?'持有 ×'+n:'未拥有'}</b></div>
   <div class="stats">${Object.entries(stats).map(([k,label])=>`<div><span>${label}</span><b>${p[k]}</b><div class="meter"><i style="width:${p[k]}%"></i></div></div>`).join('')}</div>
   <div class="row buttons">${btn('close','关闭','alt')}${n?btn('ask:'+id,`解约（+${p.ovr} 金币）`,'danger'):''}</div>`);
 }
 function confirm(action,text,cancel='close'){
  const label=action==='reset'?'重置':'解约';
  modal('confirm',`<h2>${label==='重置'?'重置存档':'解约球员'}</h2><p>${text}</p><div class="row buttons">${btn(cancel,'取消','alt')}${btn(action,label,'danger')}</div>`,'popup');
 }
 function ask(id){
  const {name,ovr}=byId[id],n=game.state.collection[id];
  let text=n===1?`这是你最后一张 ${name}。解约后图鉴退回未拥有，可得 ${ovr} 金币。`:`解约 ${name} 可得 ${ovr} 金币。你还有 ${n-1} 张。`;
  if(Object.values(game.state.squad.slots).includes(id))text+='<br>他正在首发阵容里，解约后该位置会空出来。';
  confirm('release:'+id,text,'detail:'+id);
 }
 function team(diff){
  const {slots,rating,formation}=snapshot(),left=slots.filter(x=>!x.player).length;
  main.innerHTML=`<div class="row scorehead"><div><small>阵容总评</small><div class="score"><strong>${rating}</strong>${delta(diff)}${left?`<small>还差 ${left} 人</small>`:''}</div></div>${btn('auto',icon('auto')+'一键自动排阵','alt')}</div>
   <div class="segments">${Object.keys(formations).map(f=>btn('formation:'+f,f,f===formation?'active':'')).join('')}</div>
   <div class="pitch">${field}${slots.map(({slot,pos,player,ovr,fit,eff},i)=>{
    const {x,y}=formations[formation][i];
    return `<button class="slot ${player?'filled':''}" style="left:${x}%;top:${y}%" data-act="choose:${slot}" aria-label="${pos} ${player?byId[player].name:'空位'}">${player?`<span class="effective">${ovr}${fit!==1?'→'+Math.round(eff):''}</span><b>${byId[player].name}</b><span>${pos} ${fitLabel(fit)}</span>`:`<span>${pos}</span>`}</button>`;
   }).join('')}</div>`;
 }
 function choose(key,group='全部'){
  const state=game.state,{slots}=snapshot(),current=slots.find(x=>x.slot===key),used=new Set(slots.filter(x=>x.player).map(x=>x.player)),list=E.candidates(state,current.pos,used).filter(({p})=>!groups[group]||groups[group].includes(p.pos));
  const rows=list.map(({p,fit,eff})=>{
   const was=slots.find(x=>x.player===p.id && x.slot!==key);
   return btn(`place:${key}:${p.id}`,`${card(p,'micro')}<span class="who"><b>${p.name}</b><small>${p.ovr} · ${p.pos}${p.alt?'/'+p.alt:''} · 持有 ×${state.collection[p.id]}</small></span>${was?`<small>已在 ${was.pos}</small>`:''}${fitLabel(fit)}<strong>${Math.round(eff)}</strong>`,'candidate');
  }).join('');
  modal('choose',heading('选择 '+current.pos)+(current.player?`<div class="row current">${byId[current.player].name}${btn('remove:'+key,'移除','link red')}</div>`:'')+`<div class="segments filters">${Object.keys(groups).map(g=>btn(`filter:${key}:${g}`,g,g===group?'active':'')).join('')}</div><div class="list">${rows||'<p class="empty">还没有能上场的球员，先去抽卡。</p>'}</div>`,'sheet chooser');
 }
 function update(next){const old=rank();game.commit(next);const diff=rank()-old;if(page!==1)pendingDiff=diff;render(page===1?diff:0,true);}
 function prefs(){
  const item=(act,key,title,tail=icon('next'))=>btn(act,icon(key)+`<span>${title}</span>`+tail,'item');
  main.innerHTML=`<h2>设置</h2><div class="metrics"><div><small>累计抽卡</small><strong>${game.state.totalPulls}</strong> 次</div><div><small>图鉴完成度</small><strong>${total()*2}</strong> %</div></div>${item('guide','book','玩法说明')}${item('data','info','数据说明')}${item('history','history','开包历史')}${item('sound','audio','音效',`<b class="toggle ${game.state.sound?'on':''}">${game.state.sound?'开':'关'}</b>`)}${btn('askReset',icon('reset')+'重置存档','red alt reset')}<small class="version">v0.1 · 第一周期</small>`;
 }
 function run(event){
  const target=event.target.closest('button[data-act]');if(!target||target.disabled||view==='closing'||(dialog.open&&!dialog.contains(target)))return;
  const [a,b,c]=target.dataset.act.split(':'),s=game.state;
  if(!['flip','all','sound','release','take'].includes(a))sound('tap');
  switch(a){
   case 'tab':page=Number(b);render();break;
   case 'close':case 'end':close();break;
   case 'take':sound('coin');close();break;
   case 'pull':if(!view)openPack(+b);break;
   case 'again':if(view==='results')openPack(10);break;
   case 'flip':if(view==='pack'){
    if(pack.open.has(+b)&&pack.results.length===1){pack=null;$('.cell').classList.add('shown','instant');$('.foot').innerHTML=btn('end','确定','cta');view='singleDone';}
    else flip(+b);
   }break;
   case 'all':if(pack&&!pack.auto)flipAll();break;
   case 'skip':if(pack)resultsPage();break;
   case 'rules':sheet('概率与规则',rules);break;
   case 'detail':detail(b);break;
   case 'ask':ask(b);break;
   case 'release':sound('coin');update(E.release(s,b));close();break;
   case 'choose':choose(b);break;
   case 'filter':choose(b,c);break;
   case 'place':case 'remove':update(E.place(s,b,c||null));close();break;
   case 'auto':update(E.autoPick(s));break;
   case 'formation':update(E.switchFormation(s,b));break;
   case 'guide':sheet('玩法说明',gameplay);break;
   case 'data':sheet('数据说明',dataInfo);break;
   case 'history':sheet('开包历史',s.history.length?`<p>最近 ${s.history.length} 抽</p>`+[...s.history].reverse().map((id,i)=>`<div class="row log"><span>第 ${s.totalPulls-i} 抽</span><b>${byId[id].name}</b>${byId[id].star}★</div>`).join(''):'<p>还没抽过卡。</p>');break;
   case 'sound':game.commit({...s,sound:!s.sound});sound('tap');render(0,true);break;
   case 'askReset':confirm('reset','重置后金币、卡册、阵容全部清空，回到开局状态。');break;
   case 'reset':start(true);break;
  }
 }
 $('#bank').innerHTML=icon('coin')+'金币';document.addEventListener('click',run);
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(['choose','info','detail','confirm'].includes(view))close();});
 dialog.addEventListener('click',e=>{if(e.target!==dialog||!['choose','info','detail'].includes(view))return;const r=dialog.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)close();});
 start();
};
})(globalThis.QZK);
