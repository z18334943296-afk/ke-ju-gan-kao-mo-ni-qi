"use strict";
/* ================= 初始化 ================= */
function hasSave(){
try{ return!!localStorage.getItem(SAVE_KEY);}catch(e){ return false;}
}
(function init(){
newGame();
S.phase="start";
render();
})();
