(function(Q){
'use strict';
const {byClub,stats}=Q.data;
const symbols={
 抽卡:'M7 6h12a1 1 0 0 1 1 1v14H7zM4 17 2 4l13-2 .4 2M13.5 9.5l1.3 2.6 2.6 1-2.6 1.4-1.3 2.7-1.4-2.7-2.5-1.4 2.5-1z',
 阵容:'M3 20h18L19 4H5L3 20ZM4 12h16M9 4v3h6V4M9 20v-3h6v3M14.4 12a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0',
 图鉴:'M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1V4ZM12 5v16M6 8h3M15 8h3',
 设置:'M10 2h4l.6 2.6 2.1 1.2 2.5-.7 2 3.5-1.9 1.9v3l1.9 1.9-2 3.5-2.5-.7-2.1 1.2L14 22h-4l-.6-2.6-2.1-1.2-2.5.7-2-3.5 1.9-1.9v-3L2.8 8.6l2-3.5 2.5.7 2.1-1.2L10 2ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 close:'M6 6l12 12M6 18 18 6',next:'m9 5 7 7-7 7',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 8v.2',
 auto:'M4 18h2l9-12h5m-3-3 3 3-3 3M4 6h2l3 4m4 5 2 3h5m-3-3 3 3-3 3',
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM10 15l2-6m1 6 2-6',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2',book:'M4 20V5a2 2 0 0 1 2-2h13v15H6a2 2 0 1 0 0 4h13M8 8h7M8 12h5',
 audio:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
};
function icon(key){return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${symbols[key]}"/></svg>`;}
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const ball=`<g fill="none" stroke="currentColor" stroke-width="1.8"><circle r="25"/>${repeat(5,i=>`<g transform="rotate(${72*i})"><path d="M0-10V-20L-7-24M0-20 7-24"/><path fill="currentColor" d="M0-20-7-24H7Z"/></g>`)}<path d="M0-10 9.5-3 6 8H-6L-9.5-3Z" fill="currentColor"/></g>`;
const medal=`<svg viewBox="0 0 240 92" class="medal" aria-hidden="true"><g stroke="currentColor" fill="none">${repeat(6,i=>`<path opacity="${.18+i*.08}" d="M${10+i*9} ${66-i*8}h${48-i*5}l12 -12M${230-i*9} ${26+i*8}h-${48-i*5}l-12 12"/>`)}<circle cx="120" cy="49" r="37" stroke-width="3"/><circle cx="120" cy="44" r="37" stroke-width="2" fill="var(--panel)"/><circle cx="120" cy="44" r="31" stroke-dasharray="1 3" stroke-width="3"/><g transform="translate(120 44) scale(.84)">${ball}</g></g><path fill="currentColor" d="M75 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3zm93 34 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>`;
function back(){return `<span class="back"><svg aria-hidden="true" viewBox="0 0 200 280"><g stroke="currentColor" fill="none"><path d="M11 31 31 11H169L189 31V249L169 269H31L11 249Z"/>${repeat(13,i=>`<path opacity=".32" d="M11 ${36+i*6}L100 ${94+i*2}L189 ${36+i*6} M11 ${244-i*6}L100 ${186-i*2}L189 ${244-i*6}"/>`)}<path d="M100 66 163 140 100 214 37 140ZM100 75 154 140 100 205 46 140Z" fill="var(--black)"/><g transform="translate(100 130)">${ball}</g></g><text fill="currentColor" text-anchor="middle" x="100" y="176" font-size="16" font-weight="800" letter-spacing="1">球足况实</text></svg></span>`;}
function ink(hex){const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return r*.2126+g*.7152+b*.0722>.179?'var(--black-ink)':'var(--white)';}
function jersey(p,unknown){
 const c=byClub[p.club],a=unknown?'var(--line)':c.c1,b=unknown?'var(--text-2)':c.c2;
 return `<svg class="jersey" viewBox="0 0 180 140" aria-hidden="true">
 <path fill="${a}" stroke="var(--text)" stroke-opacity=".22" d="M65 9Q90 16 115 9L148 21Q155 23 158 30L177 64 149 81 140 66 142 127Q142 134 135 134H45Q38 134 38 127L40 66 31 81 3 64 22 30Q25 23 32 21Z"/>
 <path fill="var(--black-ink)" opacity=".15" d="M40 66 28 30 52 77 46 133 38 132ZM140 66 152 30 128 77 134 133 142 132ZM47 123l28-6-27 10ZM133 106l-30 10 28-5Z"/>
 <path d="M90 32Q67 25 65 9Q90 15 115 9Q113 25 90 32Z" fill="${b}"/><path d="M71 11Q90 18 109 11Q106 21 90 26Q74 21 71 11" fill="var(--black)"/>
 <path stroke="${b}" stroke-width="6" d="M6 60 34 77M174 60 146 77"/><path stroke="${b}" stroke-width="2" d="M25 28 63 14M117 14 155 28M24 33 61 19M119 19 156 33"/>
 <path d="M53 37 61 34 69 37 68 47 61 52 54 47Z" fill="${b}"/><path d="M111 42h15m-12 4h9" stroke="${b}" stroke-width="3"/>
 ${unknown?'':`<text x="90" y="104" fill="${ink(a)}" font-size="50" text-anchor="middle" font-weight="900">${p.name[0]}</text>`}</svg>`;
}
function card(p,size='mini',unknown=false,count=0){
 const c=byClub[p.club],large=size==='big';
 return `<span class="card ${size} s${p.star} ${unknown?'unknown':''} ${p.hidden?'mystery-card':''}" style="--rare:var(--star${p.star})">
 <svg class="facets" viewBox="0 0 200 280" preserveAspectRatio="none" aria-hidden="true"><g fill="currentColor"><path opacity=".09" d="M0 34 100 119 200 34V62L100 145 0 62Z"/><path opacity=".12" d="M0 82 100 167 200 82V142L100 185 0 142Z"/><path opacity=".15" d="M0 105 70 164 0 135ZM200 105 130 164 200 135Z"/></g><g fill="none" stroke="currentColor" opacity=".45"><path d="M7 26V7H26M174 7H193V26M7 254V273H26M174 273H193V254"/><path d="M0 68 100 153 200 68M0 74 100 159 200 74"/></g></svg>
 <b class="ovr">${p.ovr}</b><span class="pos">${p.pos}</span><span class="stars">${'★'.repeat(p.star)}</span>
 ${large?`<svg class="shield" viewBox="0 0 50 56"><path d="M3 6 25 2 47 6V30Q45 43 25 54Q5 43 3 30Z" fill="${c.c1}" stroke="${c.c2}" stroke-width="3"/><text x="25" y="32" text-anchor="middle" font-size="${p.club.length===4?14:17}" font-weight="900" fill="${ink(c.c1)}">${p.club.toUpperCase()}</text></svg>`:''}
 ${jersey(p,unknown)}<strong class="name">${p.name}</strong>
 ${large?`<span class="club">${c.name} · ${p.pos}${p.alt?'/'+p.alt:''}</span><span class="numbers">${Object.entries(stats).map(([k,v])=>`<span>${v} <b>${p[k]}</b></span>`).join('')}</span>`:''}
 ${count?`<b class="owned">×${count}</b>`:''}</span>`;
}
const field=`<svg class="field" viewBox="0 0 320 450" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2"><rect x="7" y="7" width="306" height="436"/><path d="M7 225H313"/><circle cx="160" cy="225" r="49"/><circle cx="160" cy="225" r="2" fill="currentColor"/>${[0,180].map(i=>`<g transform="rotate(${i} 160 225)"><path d="M68 7V81H252V7M117 7V35H203V7M123 81Q160 120 197 81M7 20Q20 20 20 7M300 7Q300 20 313 20"/><circle cx="160" cy="57" r="2" fill="currentColor"/></g>`).join('')}</g></svg>`;
const stadium=`<svg class="stadium" viewBox="0 0 480 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${[1,-1].map(sign=>`<g transform="translate(${sign===1?0:480} 0) scale(${sign} 1)"><path fill="var(--panel-2)" d="M0 97 240 200V363H0Z"/><path fill="var(--pitch)" d="M0 183 240 258V355H0Z"/><path fill="var(--accent)" opacity=".055" d="M0 120 60 141 428 367H75Z"/><g fill="none" stroke="currentColor"><path d="M0 98 240 202M0 111 240 211M0 185 240 260M0 276 240 311" opacity=".3"/>${repeat(22,i=>`<path opacity="${i%3===1?.26:.12}" stroke-dasharray="${2+i%3} ${3+i%5}" stroke-width="2" d="M0 ${194+i*6} 240 ${266+i*3}"/>`)}<path stroke-width="5" stroke-dasharray="1 4" d="M0 128 180 198M0 136 180 206" opacity=".68"/><path stroke="var(--accent)" d="M0 272 240 309M0 333 240 342" stroke-width="3" stroke-dasharray="35 5" opacity=".5"/></g><path fill="var(--pitch)" d="M0 338 240 345V440H0Z"/><path d="M0 368 240 370M29 440 188 344" stroke="currentColor" opacity=".35" fill="none"/><path d="M0 440 164 345H217L115 440Z" fill="var(--accent)" opacity=".04"/></g>`).join('')}</svg>`;
Q.art={icon,medal,back,card,field,stadium};
})(globalThis.QZK);
