"use strict";
/* ================= BGM ================= */
/* BGM：Guzheng Morning（Antti Luode，CC BY 3.0），本地文件 assets/audio/guzheng-morning.mp3。
   首次用户点按后开始播放；设置单独存 keju_bgm_v1，不与游戏存档同键。 */
var BGM_KEY="keju_bgm_v1";
function bgmSettings(){
  try{
    var s=JSON.parse(localStorage.getItem(BGM_KEY)||"null");
    if(s&&typeof s==="object") return {enabled:s.enabled!==false, volume:(typeof s.volume==="number"?s.volume:0.5)};
  }catch(e){}
  return {enabled:true, volume:0.5};
}
function bgmSaveSettings(s){ try{ localStorage.setItem(BGM_KEY, JSON.stringify(s)); }catch(e){} }
var bgmAudio=null, bgmFadeIv=null;
function bgmAudioEl(){
  if(bgmAudio) return bgmAudio;
  var a=document.createElement("audio");
  a.src="assets/audio/guzheng-morning.mp3";
  a.loop=true; a.preload="none"; a.volume=0;
  a.addEventListener("error", function(){ console.warn("BGM 加载失败，游戏继续无音乐。"); }, {once:true});
  document.body.appendChild(a);
  bgmAudio=a;
  return a;
}
function bgmEnabled(){ return bgmSettings().enabled; }
function bgmFadeIn(a, target){
  if(bgmFadeIv) clearInterval(bgmFadeIv);
  var step=0, total=10;
  bgmFadeIv=setInterval(function(){
    step++;
    try{ a.volume=Math.min(target, target*step/total); }catch(e){}
    if(step>=total){ clearInterval(bgmFadeIv); bgmFadeIv=null; }
  }, 200);
}
function bgmStart(){
  var s=bgmSettings();
  if(!s.enabled) return;
  var a=bgmAudioEl();
  if(!a.paused) return;
  if(a.currentTime>0){ try{ a.volume=s.volume; }catch(e){} }
  var p=a.play();
  if(p&&p.catch) p.catch(function(){ /* 被浏览器拦截时静默，游戏继续 */ });
  if(a.currentTime<=0) bgmFadeIn(a, s.volume);
}
function bgmStop(){
  if(bgmFadeIv){ clearInterval(bgmFadeIv); bgmFadeIv=null; }
  if(!bgmAudio) return;
  try{ bgmAudio.pause(); }catch(e){}
}
function toggleBgm(){
  var s=bgmSettings();
  s.enabled=!s.enabled;
  bgmSaveSettings(s);
  if(s.enabled) bgmStart(); else bgmStop();
  if(typeof render==="function") render();
}
document.addEventListener("pointerdown", function(){ bgmStart(); }, {once:true});
document.addEventListener("visibilitychange", function(){
  if(document.hidden){ bgmStop(); }
  else { bgmStart(); }
});
