    "use strict";
    /* ================= 工具 ================= */
    var $ = function(id){ return document.getElementById(id); };
    function rnd(a,b){ return a + Math.random()*(b-a); }
    function ri(a,b){ return Math.floor(rnd(a,b+1)); }
    function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
    function shuffle(arr){ var a=arr.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
    function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
    function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
    function toast(msg){
      var t=$("toast"); t.textContent=msg; t.classList.add("show");
      clearTimeout(t._h); t._h=setTimeout(function(){ t.classList.remove("show"); t.textContent=""; },2200);
    }

