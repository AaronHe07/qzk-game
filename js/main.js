(function(Q){
'use strict';
function localDay(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function createGame({rng=Math.random,now=()=>new Date(),backend}={}){
 if(backend===undefined){try{backend=window.localStorage;}catch{backend=null;}}
 const store=Q.storage(backend),E=Q.engine;
 let state,saved=true;
 function commit(next){state=next;saved=store.save(state);}
 function start(reset=false){
  if(reset)store.clear();
  const before=reset?E.fresh():store.load();
  const loaded=Q.UNLIMITED?{...before,coins:999999999}:before;
  commit(E.login(loaded,localDay(now())));
  return before!==state;
 }
 function pull(n){const pack=E.draw(state,n,rng);if(!pack)return null;commit(pack.state);return pack.results;}
 return {get state(){return state;},get saved(){return saved;},start,commit,pull};
}
Q.createGame=createGame;
Q.mount(createGame());
})(globalThis.QZK);
