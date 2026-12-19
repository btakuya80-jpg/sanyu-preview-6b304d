/* 森社長の確認用：ページごとの修正指示・確認中への回答をまとめて送る */
(function(){
var KEY='sanyu-review-v1';
var NAMES={top:'トップ',company:'会社案内',work:'業務案内',guide:'はじめての方へ',recruit:'採用情報',faq:'よくある質問',contact:'お問い合わせ'};
var ORDER=['top','company','work','guide','recruit','faq','contact'];
var st={pages:{}};
try{st=JSON.parse(localStorage.getItem(KEY))||st}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function pg(id){if(!st.pages[id])st.pages[id]={ok:false,notes:[],ans:{}};return st.pages[id]}
function cur(){var p=document.querySelector('.page.on');return p?p.id.replace('p-',''):'top'}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ctx(el){var box=el.closest('tr,dd,li,p,div')||el.parentNode;var t=(box.textContent||'').replace(el.textContent,'').replace(/\s+/g,' ').trim();
 var th=box.previousElementSibling&&box.tagName==='DD'?box.previousElementSibling.textContent.trim()+'：':'';
 if(box.tagName==='TR'){var h=box.querySelector('th'),d=box.querySelector('td');th=h?h.textContent.trim()+'：':'';t=d?(d.textContent||'').replace(el.textContent,'').replace(/\s+/g,' ').trim():''}
 return (th+t).slice(0,46)}
var css=document.createElement('style');css.textContent=[
'.rvbtn{position:fixed;right:14px;bottom:84px;z-index:9998;background:#c8402a;color:#fff;border:0;border-radius:999px;padding:13px 18px;font-weight:700;font-size:15px;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer}',
'.rvbtn small{display:block;font-size:11px;font-weight:400;opacity:.9}',
'@media(min-width:981px){.rvbtn{bottom:24px;right:24px}}',
'.rvp{position:fixed;inset:auto 0 0 0;z-index:9999;max-height:88vh;overflow:auto;background:#fff;color:#1b2430;border-radius:18px 18px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.3);padding:18px 18px 28px;font-size:15px;line-height:1.7;display:none}',
'@media(min-width:981px){.rvp{inset:auto 24px 24px auto;width:460px;border-radius:16px;max-height:84vh}}',
'.rvp.on{display:block}.rvp h3{margin:0 0 4px;font-size:18px}.rvp .sub{color:#667;font-size:13px;margin:0 0 12px}',
'.rvp .x{position:absolute;right:12px;top:10px;border:0;background:#f1f1f1;border-radius:50%;width:34px;height:34px;font-size:18px;cursor:pointer}',
'.rvp .tabs{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 14px}.rvp .tabs button{border:1px solid #d5d8de;background:#fff;border-radius:999px;padding:5px 10px;font-size:13px;cursor:pointer}',
'.rvp .tabs button.cur{background:#1e2438;color:#fff;border-color:#1e2438}.rvp .tabs button.ok:after{content:" ✓";color:#2a9d5c;font-weight:700}.rvp .tabs button.has:after{content:" ●";color:#c8402a}',
'.rvp .sec{border-top:1px solid #eee;padding-top:12px;margin-top:12px}.rvp .sec b{display:block;margin-bottom:6px}',
'.rvp .q{background:#fffbea;border:1px solid #f1dc8f;border-radius:10px;padding:8px 10px;margin:0 0 8px}.rvp .q span{display:block;font-size:13px;color:#555}',
'.rvp input,.rvp textarea{width:100%;box-sizing:border-box;border:1px solid #cdd2da;border-radius:8px;padding:9px 10px;font:inherit;font-size:15px;margin-top:4px;background:#fff}',
'.rvp textarea{min-height:84px}.rvp .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}',
'.rvp .row button,.rvp .bigb{border:0;border-radius:10px;padding:11px 14px;font-weight:700;font-size:15px;cursor:pointer}',
'.rvp .pri{background:#c8402a;color:#fff}.rvp .sec2{background:#eef0f4;color:#1b2430}.rvp .line{background:#06c755;color:#fff}',
'.rvp .note{background:#f6f7f9;border-radius:8px;padding:8px 10px;margin:6px 0;font-size:14px}.rvp .note em{display:block;font-style:normal;font-size:12px;color:#778}',
'.rvp .note button{float:right;border:0;background:none;color:#c8402a;cursor:pointer;font-size:13px}',
'.rvp .okl{display:flex;align-items:center;gap:8px;font-weight:700;margin-top:12px}.rvp .okl input{width:22px;height:22px;margin:0}',
'.rvp .sum li{margin:2px 0}.rvpick *{cursor:crosshair!important}.rvpick .rvhl{outline:3px solid #c8402a!important;outline-offset:2px}',
'.rvtip{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:10000;background:#1e2438;color:#fff;padding:10px 16px;border-radius:999px;font-size:14px;display:none}.rvtip.on{display:block}'
].join('');document.head.appendChild(css);
var btn=document.createElement('button');btn.className='rvbtn';btn.type='button';btn.innerHTML='✏️ 直してほしい所<small>このページの修正をメモ</small>';document.body.appendChild(btn);
var pnl=document.createElement('div');pnl.className='rvp';pnl.setAttribute('role','dialog');document.body.appendChild(pnl);
var tip=document.createElement('div');tip.className='rvtip';tip.textContent='直したい所をタップしてください（やめる時はもう一度ボタン）';document.body.appendChild(tip);
var view='page',picked='';
function render(){
 var id=cur(),p=pg(id);
 var tabs=ORDER.map(function(k){var q=st.pages[k];var c=(k===id&&view==='page'?'cur ':'')+(q&&q.ok?'ok ':'')+(q&&(q.notes.length||Object.keys(q.ans).some(function(a){return q.ans[a]}))?'has':'');
  return '<button type="button" data-go="'+k+'" class="'+c+'">'+NAMES[k]+'</button>'}).join('')+'<button type="button" data-sum="1" class="'+(view==='sum'?'cur':'')+'">まとめて送る</button>';
 var h='<button class="x" type="button" aria-label="閉じる">×</button><h3>'+(view==='sum'?'まとめて送る':'「'+NAMES[id]+'」の確認')+'</h3><p class="sub">入力した内容はこのスマホ（パソコン）に残ります。最後に「まとめて送る」から本橋へ送ってください。</p><div class="tabs">'+tabs+'</div>';
 if(view==='sum'){h+=summaryHTML()+'<div class="row"><button type="button" class="line" data-act="line">LINEで送る</button><button type="button" class="sec2" data-act="copy">文章をコピー</button><button type="button" class="sec2" data-act="mail">メールで送る</button></div><p class="sub" style="margin-top:10px">送ったあとも内容は残ります。全部消す時は <a href="#" data-act="clear">ここ</a>。</p>';pnl.innerHTML=h;return}
 var chks=[].slice.call(document.querySelectorAll('#p-'+id+' .chk'));
 if(chks.length){h+='<div class="sec"><b>決めてほしいこと（黄色い「確認中」）'+chks.length+'件</b>';
  chks.forEach(function(c,i){var key=ctx(c)+'｜'+c.textContent.trim();h+='<div class="q"><span>'+esc(ctx(c)||'（この部分）')+'<br>→ '+esc(c.textContent.trim())+'</span><input data-ans="'+esc(key)+'" placeholder="答えを入力（例：日給10,000円）" value="'+esc(p.ans[key]||'')+'"></div>'});h+='</div>'}
 h+='<div class="sec"><b>このページで直したい所</b><div class="row"><button type="button" class="sec2" data-act="pick">👆 画面の場所をタップして選ぶ</button></div>'+(picked?'<div class="note">選んだ場所：'+esc(picked)+'</div>':'')+
  '<textarea id="rvtxt" placeholder="例：この写真を別のものに／ここの文を「〇〇」に変えて"></textarea><div class="row"><button type="button" class="pri" data-act="add">メモを追加</button></div>';
 p.notes.forEach(function(n,i){h+='<div class="note"><button type="button" data-del="'+i+'">消す</button>'+esc(n.t)+(n.at?'<em>場所：'+esc(n.at)+'</em>':'')+'</div>'});
 h+='</div><label class="okl"><input type="checkbox" data-act="ok" '+(p.ok?'checked':'')+'>このページは、このまま公開してOK</label>';
 h+='<div class="row"><button type="button" class="sec2" data-act="next">次のページへ →</button><button type="button" class="pri" data-sum="1">まとめて送る</button></div>';
 pnl.innerHTML=h;
}
function summaryText(){var out=['【サンユー ホームページ確認】'];var n=0;
 ORDER.forEach(function(k){var p=st.pages[k];if(!p)return;var a=Object.keys(p.ans).filter(function(x){return p.ans[x]});if(!p.ok&&!p.notes.length&&!a.length)return;
  out.push('');out.push('■'+NAMES[k]+(p.ok&&!p.notes.length?'：このままでOK':''));
  a.forEach(function(x){out.push('・'+x.split('｜')[0]+' → '+p.ans[x]);n++});
  p.notes.forEach(function(m){out.push('・直す：'+m.t+(m.at?'（場所：'+m.at+'）':''));n++})});
 var notyet=ORDER.filter(function(k){return !(st.pages[k]&&st.pages[k].ok)}).map(function(k){return NAMES[k]});
 out.push('');out.push('まだOKにしていないページ：'+(notyet.length?notyet.join('・'):'なし（全ページOK）'));
 return {text:out.join('\n'),n:n}}
function summaryHTML(){var s=summaryText();return '<div class="sec"><b>送る内容（'+s.n+'件）</b><div class="note" style="white-space:pre-wrap">'+esc(s.text)+'</div></div>'}
btn.onclick=function(){if(document.body.classList.contains('rvpick')){stopPick();return}view='page';render();pnl.classList.add('on')};
function stopPick(){document.body.classList.remove('rvpick');tip.classList.remove('on');var h=document.querySelector('.rvhl');if(h)h.classList.remove('rvhl')}
document.addEventListener('mouseover',function(e){if(!document.body.classList.contains('rvpick'))return;var o=document.querySelector('.rvhl');if(o)o.classList.remove('rvhl');var t=e.target.closest('h1,h2,h3,p,li,figure,img,td,dd,b,.btn,section');if(t&&!t.closest('.rvp,.rvbtn'))t.classList.add('rvhl')},true);
document.addEventListener('click',function(e){
 if(document.body.classList.contains('rvpick')&&!e.target.closest('.rvbtn')){e.preventDefault();e.stopPropagation();
  var t=e.target.closest('h1,h2,h3,p,li,figure,img,td,dd,b,.btn,section')||e.target;var sec=t.closest('section');var h=sec&&sec.querySelector('h1,h2,.label');
  var what=t.tagName==='IMG'||t.querySelector&&t.querySelector('img,video')||t.tagName==='FIGURE'?'写真「'+((t.querySelector&&t.querySelector('figcaption')||{}).textContent||(t.alt||'')).trim().slice(0,24)+'」':'「'+(t.textContent||'').replace(/\s+/g,' ').trim().slice(0,30)+'」';
  picked=(h?h.textContent.replace(/\s+/g,' ').trim().slice(0,20)+' の ':'')+what;stopPick();render();pnl.classList.add('on');return}
 var el=e.target;if(!pnl.contains(el))return;
 if(el.classList.contains('x')){pnl.classList.remove('on');return}
 if(el.dataset.go){view='page';location.hash=el.dataset.go;setTimeout(render,80);return}
 if(el.dataset.sum){view='sum';render();return}
 if(el.dataset.del){pg(cur()).notes.splice(+el.dataset.del,1);save();render();return}
 var a=el.dataset.act;if(!a)return;var id=cur();
 if(a==='pick'){pnl.classList.remove('on');document.body.classList.add('rvpick');tip.classList.add('on');return}
 if(a==='add'){var v=document.getElementById('rvtxt').value.trim();if(!v&&!picked)return;pg(id).notes.push({t:v||'（直してほしい）',at:picked});pg(id).ok=false;picked='';save();render();return}
 if(a==='ok'){pg(id).ok=el.checked;save();render();return}
 if(a==='next'){var i=ORDER.indexOf(id);location.hash=ORDER[(i+1)%ORDER.length];setTimeout(function(){render();pnl.scrollTop=0},80);return}
 var s=summaryText().text;
 if(a==='line'){window.open('https://line.me/R/share?text='+encodeURIComponent(s),'_blank');return}
 if(a==='mail'){location.href='mailto:?subject='+encodeURIComponent('サンユー ホームページ確認')+'&body='+encodeURIComponent(s);return}
 if(a==='copy'){(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(function(){el.textContent='コピーしました'},function(){var t=document.createElement('textarea');t.value=s;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();el.textContent='コピーしました'});return}
 if(a==='clear'){e.preventDefault();st={pages:{}};save();render();return}
},true);
pnl.addEventListener('input',function(e){var k=e.target.dataset.ans;if(k){pg(cur()).ans[k]=e.target.value;save()}});
window.addEventListener('hashchange',function(){if(pnl.classList.contains('on')&&view==='page')setTimeout(render,60)});
})();
