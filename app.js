"use strict";

const $ = id => document.getElementById(id);
let statusTimeout;
const say = message => {
 clearTimeout(statusTimeout); $('status').textContent = message;
 if(message) statusTimeout = setTimeout(() => { $('status').textContent = ''; }, 6500);
};
const esc = s => String(s??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const make=()=>({n:1,step:0,topic:'',first:'',words:['','',''],chosen:'',follow:'',learned:'',quote:'',consent:'',fixed:'',records:[]});
let s=make();
const roles=n=>n%2?'면담자 A · 응답자 B':'면담자 B · 응답자 A';
const stepTitles=['대화 열기','낱말 모으기','다시 묻기','인용 확인'];
const marginNotes=['질문을 짧게 건네고,\n상대가 말할 자리를 남겨요.','내가 떠올린 말보다\n방금 들은 말을 적어요.','상대의 표현을 빌리면\n두 질문이 자연스럽게 이어져요.','응답자가 고른 문장만\n기록에 담아요.'];
const subjectPrompts={library:['도서관에서 고른 책','도서관에서 책 한 권을 고르던 장면을 들려줄래?'],team:['함께 해결한 일','함께 무언가를 해결하면서 기억에 남은 순간은 언제였어?']};
document.querySelectorAll('[data-prompt]').forEach(button=>button.onclick=()=>{
 if((s.topic||s.first)&&!confirm('작성한 주제와 첫 질문을 선택한 예시로 바꿀까요?'))return;
 [s.topic,s.first]=subjectPrompts[button.dataset.prompt];render();$('first').focus();
});
document.querySelectorAll('[data-stem]').forEach(button=>button.onclick=()=>{
 if(s.follow&&!confirm('작성한 후속 질문을 선택한 예시로 바꿀까요?'))return;
 s.follow=button.dataset.stem==='scene'?'“'+s.chosen+'”이라고 말했을 때 어떤 장면이 떠올랐어?':'“'+s.chosen+'”이 특히 기억에 남은 이유가 있어?';render();$('follow').focus();
});

function summary(v){return '<article class="entry"><h3>'+v.n+'회 · '+esc(v.topic)+'</h3><p>'+roles(v.n)+'</p><p><strong>첫 질문</strong>　'+esc(v.first)+'</p><p><strong>메모한 낱말</strong>　'+v.words.filter(Boolean).map(esc).join(' · ')+'</p><p><strong>고른 말</strong>　'+esc(v.chosen)+'</p><p><strong>후속 질문</strong>　'+esc(v.follow)+'</p><p><strong>새로 알게 된 점</strong>　'+esc(v.learned)+'</p><p><strong>확인한 인용</strong>　'+(v.finalQuote?'“'+esc(v.finalQuote)+'”':'인용하지 않기로 함')+'</p></article>';}
function render(){const step=s.step;$('stepTitle').textContent=stepTitles[step];$('marginNote').textContent=marginNotes[step];$('pageRole').textContent=roles(s.n);$('pageCount').textContent='면담 수첩  /  '+(step+1)+'쪽';$('roundName').textContent='면담 '+s.n;$('role').textContent=roles(s.n);document.querySelectorAll('.stepnav li').forEach((el,i)=>{if(i===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');$('step'+i).hidden=i!==step;});
for(const field of ['topic','first','follow','learned','quote','consent','fixed'])$(field).value=s[field];s.words.forEach((w,i)=>$('w'+i).value=w);
const words=[...new Set(s.words.map(v=>v.trim()).filter(Boolean))];if(!words.includes(s.chosen))s.chosen=words[0]||'';
$('chosen').innerHTML=words.map(v=>'<option>'+esc(v)+'</option>').join('');$('chosen').value=s.chosen;$('fixwrap').hidden=s.consent!=='edit';
$('context').hidden=!step;$('context').textContent=step===1?'첫 질문　'+s.first:step===2?'첫 질문　'+s.first+'\n들은 말　'+words.join(' · '):'후속 질문　'+s.follow+'\n새로 알게 된 점　'+s.learned;
$('next').textContent=['면담 시작','낱말 골라 되묻기','응답자에게 인용 확인','면담 마치고 역할 바꾸기'][step];$('back').hidden=!step;
$('archive').innerHTML=s.records.length?s.records.map(summary).join(''):'<p class="helper">네 쪽을 마치면 이곳에 짝의 면담 기록이 모입니다.</p>';$('count').textContent=s.records.length+'회';$('printDone').disabled=!s.records.length;}
for(const k of ['topic','first','follow','learned','quote','chosen','fixed','consent'])$(k).oninput=()=>{s[k]=$(k).value;if(k==='consent')$('fixwrap').hidden=s.consent!=='edit';};
for(let i=0;i<3;i++)$('w'+i).oninput=()=>{s.words[i]=$('w'+i).value;};
$('example').onclick=()=>{if((s.topic||s.first)&&!confirm('현재 주제와 첫 질문을 연습 예시로 바꿀까요?'))return;s.topic='축제 준비를 도운 하루';s.first='축제를 준비하면서 예상과 가장 달랐던 순간은 언제였어?';render();};
function error(field,msg){say(msg);$(field).focus();return false;}
function valid(){if(s.step===0){if(!s.topic.trim())return error('topic','면담 주제를 정해 주세요.');if(!s.first.trim())return error('first','첫 질문을 한 문장으로 적어 주세요.');}
if(s.step===1&&!s.words.some(v=>v.trim()))return error('w0','상대가 말한 낱말을 하나 이상 적어 주세요.');
if(s.step===2){if(!s.follow.trim())return error('follow','고른 낱말과 이어지는 질문을 적어 주세요.');if(!s.learned.trim())return error('learned','후속 질문의 답에서 알게 된 점을 남겨 주세요.');}
if(s.step===3){if(!s.consent)return error('consent','응답자에게 인용 여부를 확인해 주세요.');if(s.consent==='yes'&&!s.quote.trim())return error('quote','응답자가 확인한 인용문을 적어 주세요.');if(s.consent==='edit'&&!s.fixed.trim())return error('fixed','응답자가 고쳐 준 최종 문장을 적어 주세요.');}return true;}
$('next').onclick=()=>{if(!valid())return;say('');if(s.step<3)s.step++;else{const finalQuote=s.consent==='yes'?s.quote:s.consent==='edit'?s.fixed:'';const {n,topic,first,words,chosen,follow,learned}=s;s.records.push({n,topic,first,words:[...words],chosen,follow,learned,finalQuote});s={...make(),n:n+1,records:s.records};say('면담을 마쳤습니다. 다음 면담에서 두 사람의 역할이 바뀝니다.');}render();};
$('back').onclick=()=>{s.step=Math.max(0,s.step-1);render();};$('reset').onclick=()=>{if((s.records.length||s.step||s.topic||s.first)&&!confirm('이 탭에서 작성한 모든 면담과 메모를 지울까요?'))return;s=make();printMode='blank';$('paper').replaceChildren();render();say('이번 면담 기록을 지웠습니다.');};
let printMode='blank';
function paper(){if(printMode==='done'&&s.records.length){$('paper').innerHTML='<h1>우리 짝의 면담 기록</h1>'+s.records.map(summary).join('');return;}
const labels=['면담 주제와 첫 질문','들은 말 세 개','고른 낱말과 후속 질문','답에서 새로 알게 된 점','응답자가 확인한 인용문'];$('paper').innerHTML='<h1>면담 수첩</h1><p>'+roles(s.n)+' · 먼저 묻고 상대의 말을 들은 뒤 새 질문을 만드세요.</p>'+labels.map(v=>'<h3>'+v+'</h3><div class="writeline"></div><div class="writeline"></div>').join('')+'<p>응답자의 확인　□ 그대로 인용　□ 고친 문장으로 인용　□ 인용하지 않음</p>'; }
$('blank').onclick=()=>{printMode='blank';paper();window.print();};$('printDone').onclick=()=>{printMode='done';paper();window.print();};window.addEventListener('beforeprint',paper);window.addEventListener('afterprint',()=>{printMode='blank';$('paper').replaceChildren();});
render();