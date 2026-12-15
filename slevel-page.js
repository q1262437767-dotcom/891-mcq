(function(){
'use strict';
var data=window.SLEVEL_DATA;
var results=document.getElementById('results'),search=document.getElementById('search'),subject=document.getElementById('subject'),count=document.getElementById('count');
var buttons=Array.prototype.slice.call(document.querySelectorAll('.tabs button'));
var activeKind='all',allOpen=false;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function rich(s){return String(s).split(/\\\(([\s\S]*?)\\\)/g).map(function(part,i){if(i%2===0)return esc(part);try{return '<span class="math">'+katex.renderToString(part,{throwOnError:false,strict:"ignore"})+'</span>';}catch(e){return '<code>'+esc(part)+'</code>';}}).join('');}
function badgeClass(tag){if(tag==='23+26R'||tag==='23')return 'badge repeat';if(tag==='26R')return 'badge recall';return 'badge';}
function render(){
 var q=search.value.trim().toLowerCase(),sub=subject.value;
 var matches=data.items.filter(function(x){return(activeKind==='all'||x.kind===activeKind)&&(sub==='all'||x.subject===sub)&&(!q||(x.title+' '+x.content+' '+x.evidence).toLowerCase().includes(q));});
 count.textContent='显示 '+matches.length+' / '+data.items.length+' 项';
 if(!matches.length){results.innerHTML='<div class="card empty">没有匹配内容，试试更短的关键词。</div>';return;}
 var groups=[{kind:'公式',subject:'大气',label:'大气科学概论 · 公式'},{kind:'公式',subject:'环境',label:'环境科学概论 · 公式'},{kind:'知识点',subject:'大气',label:'大气科学概论 · 知识点'},{kind:'知识点',subject:'环境',label:'环境科学概论 · 知识点'}];
 results.innerHTML=groups.map(function(g){var list=matches.filter(function(x){return x.kind===g.kind&&x.subject===g.subject;});if(!list.length)return '';var cards=list.map(function(x){return '<details class="item"'+(allOpen?' open':'')+'><summary><span class="item-title">'+x.n+'. '+esc(x.title)+'</span><span class="'+badgeClass(x.evidence)+'">'+esc(x.evidence)+'</span></summary><div class="item-body"><p>'+rich(x.content)+'</p></div></details>';}).join('');return '<details class="group" open><summary>'+g.label+'（'+list.length+'）</summary><div class="group-list">'+cards+'</div></details>';}).join('');
 document.getElementById('toggleAll').textContent=allOpen?'全部收起':'全部展开';
}
buttons.forEach(function(b){b.addEventListener('click',function(){activeKind=b.getAttribute('data-kind');buttons.forEach(function(x){x.classList.toggle('on',x===b);});render();});});
search.addEventListener('input',render);subject.addEventListener('change',render);
document.getElementById('toggleAll').addEventListener('click',function(){allOpen=!allOpen;render();});
render();
})();

