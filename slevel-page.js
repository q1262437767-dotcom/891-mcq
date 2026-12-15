(function(){
'use strict';
var results=document.getElementById('results'),search=document.getElementById('search'),subject=document.getElementById('subject'),count=document.getElementById('count');
var buttons=Array.prototype.slice.call(document.querySelectorAll('.tabs button'));
var activeKind='all',allOpen=false;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function rich(s){return String(s==null?'':s).split(/\\\(([\s\S]*?)\\\)/g).map(function(part,i){if(i%2===0)return esc(part);try{return '<span class="math">'+katex.renderToString(part,{throwOnError:false,strict:"ignore"})+'</span>';}catch(e){return '<code>'+esc(part)+'</code>';}}).join('');}
function formulaBlock(expr){
 var tex=String(expr&&expr.tex||'');
 try{
  if(!window.katex||!tex)throw new Error('No TeX');
  var out=katex.renderToString(tex,{throwOnError:true,strict:'ignore',displayMode:true,trust:false});
  if(!out||out.indexOf('katex-error')>=0)throw new Error('KaTeX error');
  return '<div class="math formula-block">'+out+'</div>';
 }catch(e){return '<div class="math formula-block formula-raw">'+esc(expr&&expr.raw||tex)+'</div>';}
}
function bodyHtml(x,kind){
 if(kind==='知识点')return '<div class="item-body"><p>'+rich(x.definition)+'</p><p class="hint"><b>关键词：</b>'+esc(x.keywords||'')+'</p><p class="hint"><b>易错点：</b>'+esc(x.pitfalls||'')+'</p></div>';
 var expr=(x.expressions||[]).map(formulaBlock).join('');
 return '<div class="item-body">'+expr+'<p class="hint"><b>符号：</b>'+esc(x.symbols||'')+'</p><p class="hint"><b>适用条件：</b>'+esc(x.conditions||'')+'</p><p class="hint"><b>易错点：</b>'+esc(x.pitfalls||'')+'</p></div>';
}
function itemText(x,kind){return kind==='知识点'?[x.id,x.title,x.definition,x.keywords,x.pitfalls].join(' '):[x.id,x.title,(x.expressions||[]).map(function(e){return (e.raw||'')+' '+(e.tex||'');}).join(' '),x.symbols,x.conditions,x.pitfalls].join(' ');}
function render(data){
 var q=search.value.trim().toLowerCase(),sub=subject.value;
 var all=data.concepts.concat(data.formulas).filter(function(x){return x.level==='S';});
 var groups=[
  {kind:'公式',part:'atmos',label:'大气科学概论 · 公式'},
  {kind:'公式',part:'env',label:'环境科学概论 · 公式'},
  {kind:'知识点',part:'atmos',label:'大气科学概论 · 知识点'},
  {kind:'知识点',part:'env',label:'环境科学概论 · 知识点'}
 ];
 var matches=all.filter(function(x){
  var kind=data.formulas.indexOf(x)>=0?'公式':'知识点';
  return (activeKind==='all'||kind===activeKind)&&(sub==='all'||x.part===sub)&&(!q||itemText(x,kind).toLowerCase().indexOf(q)>=0);
 });
 count.textContent='显示 '+matches.length+' / '+all.length+' 项';
 var statMap={
  'stat-atmos-formula':data.formulas.filter(function(x){return x.level==='S'&&x.part==='atmos';}).length,
  'stat-env-formula':data.formulas.filter(function(x){return x.level==='S'&&x.part==='env';}).length,
  'stat-atmos-concept':data.concepts.filter(function(x){return x.level==='S'&&x.part==='atmos';}).length,
  'stat-env-concept':data.concepts.filter(function(x){return x.level==='S'&&x.part==='env';}).length
 };
 Object.keys(statMap).forEach(function(id){var el=document.getElementById(id);if(el)el.textContent=statMap[id];});
 if(!matches.length){results.innerHTML='<div class="card empty">没有匹配内容，试试更短的关键词。</div>';return;}
 results.innerHTML=groups.map(function(g){
  var kind=g.kind,list=matches.filter(function(x){return x.level==='S'&&x.part===g.part&&(data.formulas.indexOf(x)>=0?'公式':'知识点')===kind;});
  if(!list.length)return '';
  var cards=list.map(function(x){return '<details class="item"'+(allOpen?' open':'')+'><summary><span class="item-title">'+esc(x.id)+' · '+esc(x.title)+'</span><span class="badge S">S · 原A</span></summary>'+bodyHtml(x,kind)+'</details>';}).join('');
  return '<details class="group" open><summary>'+g.label+'（'+list.length+'）</summary><div class="group-list">'+cards+'</div></details>';
 }).join('');
 document.getElementById('toggleAll').textContent=allOpen?'全部收起':'全部展开';
}
function rerender(){if(window.catalogData)render(window.catalogData);}
buttons.forEach(function(b){b.addEventListener('click',function(){activeKind=b.getAttribute('data-kind');buttons.forEach(function(x){x.classList.toggle('on',x===b);});rerender();});});
search.addEventListener('input',rerender);subject.addEventListener('change',rerender);
document.getElementById('toggleAll').addEventListener('click',function(){allOpen=!allOpen;rerender();});
count.textContent='正在加载S级条目…';
fetch('catalog.json?v=20261215-s1').then(function(r){if(!r.ok)throw new Error('catalog '+r.status);return r.json();}).then(function(data){window.catalogData=data;render(data);}).catch(function(){count.textContent='加载失败';results.innerHTML='<div class="card">S级条目加载失败，请稍后刷新。</div>';});
})();