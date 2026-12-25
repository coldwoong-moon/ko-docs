'use strict';
var KD={data:{},wait:{}};
(function(){
var B=document.body,up=B.dataset.up||'',key=B.dataset.key||'',col=B.dataset.col||'',$=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return Array.from((r||document).querySelectorAll(s))};
function el(t,a,x){var e=document.createElement(t);for(var k in a||{})e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e}
var ext=function(h){return/^https?:/.test(h)};
$('#theme').onclick=function(){var d=document.documentElement,t=d.dataset.theme=='dark'?'light':'dark';d.dataset.theme=t;try{localStorage.kdTheme=t}catch(e){}};
var order=[];
function item(n){var li=el('li'),a,st=n[2],kids=n[3];
 function link(){var a=el('a',{href:ext(n[1])?n[1]:up+n[1]});a.append(n[0]);if(n[1]==key)a.setAttribute('aria-current','page');
  if(st==0)a.append(el('i',{class:'n'},'영어 원문'));else if(st>0&&st<100)a.append(el('i',{},st+'%'));return a}
 if(n[1]&&!ext(n[1]))order.push(n);
 if(!kids||!kids.length){li.append(link());return[li,n[1]==key]}
 var d=el('details'),s=el('summary'),ul=el('ul'),on=n[1]==key;
 s.append(el('span',{},n[0]));d.append(s,ul);
 if(n[1]){var c=el('li'),l=link();l.firstChild.textContent='개요';c.append(l);ul.append(c)}
 kids.forEach(function(k){var r=item(k);ul.append(r[0]);on=on||r[1]});
 d.open=on;li.append(d);return[li,on]}
KD.start=function(){
 var side=$('#side');
 if(side&&KD.nav[col]){var N=KD.nav[col],ul=el('ul');side.append(el('a',{class:'all',href:up+'index.html'},'모든 기술'),el('h2',{},N.name));N.items.forEach(function(n){ul.append(item(n)[0])});side.append(ul);
  var cur=$('[aria-current]',side);if(cur)side.scrollTop=cur.getBoundingClientRect().top-side.getBoundingClientRect().top-160;
  var i=order.findIndex(function(n){return n[1]==key}),pn=$('#pn');
  [[order[i-1],'이전: '],[order[i+1],'다음: ']].forEach(function(p){pn.append(i>=0&&p[0]?el('a',{href:up+p[0][1]},p[1]+p[0][0]):el('span'))});}
 var m=$('#menu');if(m)m.onclick=function(){var o=side.classList.toggle('open');m.setAttribute('aria-expanded',o)};
 $$('article pre').forEach(function(p){var h=p.closest('.highlight')||p;if($('.copy',h))return;if(h==p){h=el('div',{class:'highlight'});p.replaceWith(h);h.append(p)}
  var b=el('button',{class:'copy',type:'button'},'복사');b.onclick=function(){var c=p.cloneNode(true);if($('.gp',c))$$('.gp,.go,.gt,.gr',c).forEach(function(x){x.remove()});$$('.anno,.linenos',c).forEach(function(x){x.remove()});
   var t=c.textContent.replace(/\n{2,}$/,'\n');var ok=function(){b.textContent='복사됨';setTimeout(function(){b.textContent='복사'},1500)};
   var old=function(){var a=el('textarea');a.value=t;B.append(a);a.select();document.execCommand('copy');a.remove();ok()};
   navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t).then(ok,old):old()};h.append(b)});
 if(window.renderMathInElement)renderMathInElement($('article'),{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false});
 else window.addEventListener('load',function(){window.renderMathInElement&&renderMathInElement($('article'),{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false})});
 var links=$$('.toc a');if(links.length&&'IntersectionObserver'in window){var by={};links.forEach(function(a){by[decodeURIComponent(a.hash.slice(1))]=a});
  var ob=new IntersectionObserver(function(es){es.forEach(function(e){var a=by[e.target.dataset.t];if(e.isIntersecting&&a){links.forEach(function(x){x.classList.remove('on')});a.classList.add('on')}})},{rootMargin:'-60px 0px -70% 0px'});
  $$('article h2,article h3').forEach(function(h){var i=h.id||(h.closest('section')||{}).id;if(by[i]){h.dataset.t=i;ob.observe(h)}})}
 if(location.hash){var t=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t){for(var d=t.closest('details');d;d=d.parentElement.closest('details'))d.open=true;t.scrollIntoView()}}
};
/* 검색 */
var dlg,inp,sel,res;
KD.idx=function(c,v){v.forEach(function(p){p[2].forEach(function(s){s[3]=(s[1]+'\n'+s[2]).toLowerCase()});p[3]=p[1].toLowerCase()});KD.data[c]=v;(KD.wait[c]||[]).forEach(function(f){f()});delete KD.wait[c]};
function need(c,f){if(KD.data[c])return f();if(KD.wait[c]){KD.wait[c].push(f);return}KD.wait[c]=[f];B.append(el('script',{src:up+'search/'+c+'.js'}))}
KD.query=function(q,cols,max){var ws=q.toLowerCase().split(/\s+/).filter(Boolean),out=[];if(!ws.length)return out;
 var full=ws.join(' ');
 cols.forEach(function(c){(KD.data[c]||[]).forEach(function(p){p[2].forEach(function(s){for(var i=0;i<ws.length;i++)if(s[3].indexOf(ws[i])<0&&p[3].indexOf(ws[i])<0)return;
  if(!ws.some(function(w){return s[3].indexOf(w)>=0}))return;
  var t=s[1].toLowerCase(),r=0;if(t==full)r+=60;if(t.indexOf(full)>=0)r+=30-Math.min(20,t.length/10);if(p[3].indexOf(full)>=0)r+=20;if(p[3]==full||p[3].split(' ')[0]==full)r+=30;if(t.indexOf('.'+full+'(')>=0||t.indexOf(' '+full+'(')>=0||t.indexOf(full+'(')==0)r+=35;if(s[3].indexOf(full)>=0)r+=10;ws.forEach(function(w){if(t.indexOf(w)>=0)r+=8});
  out.push([r,p,s,c])})})});
 out.sort(function(a,b){return b[0]-a[0]});return max?out.slice(0,max):out};
function hl(t,ws){var f=document.createDocumentFragment(),lo=t.toLowerCase(),i=0;while(i<t.length){var b=-1,l=0;ws.forEach(function(w){var k=lo.indexOf(w,i);if(k>=0&&(b<0||k<b)){b=k;l=w.length}});if(b<0)break;f.append(t.slice(i,b),el('mark',{},t.slice(b,b+l)));i=b+l}f.append(t.slice(i));return f}
function run(){var q=inp.value.trim(),cols=sel.value?[sel.value]:Object.keys(KD.nav);if(!q){res.replaceChildren(el('div',{class:'msg'},'찾을 단어를 입력하세요. 한국어와 영어 모두 찾을 수 있습니다.'));return}
 var left=cols.length;if(cols.some(function(c){return!KD.data[c]}))res.replaceChildren(el('div',{class:'msg'},'색인을 불러오는 중입니다.'));
 var ready=cols.filter(function(c){return KD.data[c]}),tick;left-=ready.length;function step(){tick=0;if(inp.value.trim()!=q||(sel.value?[sel.value]:Object.keys(KD.nav)).length!=cols.length)return;show(q,ready);if(left&&res.firstChild)res.firstChild.append(' (나머지 기술 '+left+'개를 찾는 중)')}
 if(!left||ready.length)step();cols.forEach(function(c){if(KD.data[c])return;need(c,function(){left--;ready.push(c);if(!tick)tick=setTimeout(step,left?400:0);else if(!left){clearTimeout(tick);step()}})})}
function show(q,cols){var r=KD.query(q,cols),ws=q.toLowerCase().split(/\s+/);res.replaceChildren(el('div',{class:'msg'},r.length?'결과 '+r.length.toLocaleString()+'개'+(r.length>60?' 가운데 60개를 표시합니다.':''):'일치하는 문서가 없습니다. 더 짧은 단어로 찾아보세요.'));
 r.slice(0,60).forEach(function(x){var s=x[2],a=el('a',{href:up+x[1][0]+'.html'+(s[0]?'#'+encodeURIComponent(s[0]):'')}),b=el('b');b.append(hl(s[1]||x[1][1],ws));var sm=el('small',{},KD.nav[x[3]].name+' › '+x[1][1]),t=s[2],lo=t.toLowerCase(),k=-1;ws.forEach(function(w){var j=lo.indexOf(w);if(j>=0&&(k<0||j<k))k=j});var st=Math.max(0,k-50),p=el('p');p.append(hl((st?'…':'')+t.slice(st,st+170)+(t.length>st+170?'…':''),ws));a.append(b,sm,p);a.onclick=function(){dlg.close()};res.append(a)})}
function open(){if(!dlg){dlg=el('dialog',{'aria-label':'문서 검색'});var f=el('form',{class:'sf'});inp=el('input',{type:'search',placeholder:'검색어',"aria-label":'검색어'});sel=el('select',{'aria-label':'기술 범위'});sel.append(el('option',{value:''},'전체'));Object.keys(KD.nav).forEach(function(c){sel.append(el('option',{value:c},KD.nav[c].name))});if(KD.nav[col])sel.value=col;var x=el('button',{type:'button'},'닫기');x.onclick=function(){dlg.close()};f.append(inp,sel,x);res=el('div',{id:'res'});dlg.append(f,res);B.append(dlg);
  var tm;inp.oninput=function(){clearTimeout(tm);tm=setTimeout(run,120)};sel.onchange=run;f.onsubmit=function(e){e.preventDefault();var a=$('a.on',res)||$('a',res);if(a)a.click()};
  dlg.onkeydown=function(e){if(e.key!='ArrowDown'&&e.key!='ArrowUp'||e.target==sel)return;e.preventDefault();var l=$$('a',res),i=l.findIndex(function(a){return a.classList.contains('on')});if(i>=0)l[i].classList.remove('on');i=Math.max(0,Math.min(l.length-1,i+(e.key=='ArrowDown'?1:-1)));if(l[i]){l[i].classList.add('on');l[i].scrollIntoView({block:'nearest'})}};
  dlg.onclick=function(e){if(e.target==dlg)dlg.close()}}
 dlg.showModal();inp.focus();inp.select();run()}
KD.open=open;$('#sbtn').onclick=open;
document.addEventListener('keydown',function(e){if((e.key=='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))||(e.key=='k'&&(e.ctrlKey||e.metaKey))){e.preventDefault();open()}});
})();
