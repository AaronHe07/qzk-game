(function(Q){
'use strict';
const KEY=Q.SAVE_KEY||'qzk_save_v1';
Q.storage=backend=>({
 load(){
  try{const s=JSON.parse(backend.getItem(KEY));if(Q.engine.valid(s))return {...Q.engine.fresh(),...s};}catch{}
  return Q.engine.fresh();
 },
 save(s){try{backend.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}},
 clear(){try{backend.removeItem(KEY);return true;}catch{return false;}}
});
})(globalThis.QZK);
