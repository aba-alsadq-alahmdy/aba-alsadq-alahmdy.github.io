const $=s=>document.querySelector(s);const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const opt=(a,b,s,f)=>{let o='<option value="">-</option>';for(let i=a;i<=b;i++)o+=`<option value="${i}"${i===s?' selected':''}>${f?f(i):i}</option>`;return o};
$('#dd').innerHTML=opt(1,31);$('#mm').innerHTML=opt(1,12,0,i=>i+' - '+MONTHS[i-1]);
$('#yy').innerHTML='<option value="">-</option>'+Array.from({length:231},(_,i)=>2030-i).map(y=>`<option>${y}</option>`).join('');
const ELEM=['نار','تراب','هواء','ماء'],SIGNS=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
const PL=['زحل','المشتري','المريخ','الشمس','الزهرة','عطارد','القمر'];
function block(title,s){const L=letters(s);if(!L.length)return '';const t=total(s);
 return `<div class="card"><b>${esc(title)}: ${esc(s)}</b><div class="big">${t}</div><p>${L.map(([c,v])=>`${c}=${v}`).join(' + ')} = ${t}</p><p>الجذر الرقمي (جمع الخانات حتى رقم واحد): <b>${root(t)}</b></p>
 <details class="tech"><summary>للمتخصصين: التقسيمات المتداولة (غير موثّقة من كتاب بعد)</summary><p>الباقي على 4 (يُنسب إلى العناصر): ${mod(t,4)} ← ${ELEM[mod(t,4)-1]}. الباقي على 12 (البروج): ${mod(t,12)} ← ${SIGNS[mod(t,12)-1]}. الباقي على 7: ${mod(t,7)} ← ${PL[mod(t,7)-1]}.</p><p class="src">تنبيه: هذه القواعد متداولة في كتب الحروف لكننا لم نتحقق منها من كتاب بعينه بعد، فاعتبرها عرضًا للتعلّم لا حكمًا.</p></details></div>`}
$('#go').onclick=()=>{let h='';const n=$('#nm').value.trim(),m=$('#mo').value.trim();
 if(!letters(n).length&&!$('#yy').value){$('#out').innerHTML='<div class="note">اكتب اسمًا بالعربية أو اختر تاريخ ميلاد.</div>';return}
 h+=block('الاسم',n);h+=block('اسم الأم',m);
 if(letters(n).length&&letters(m).length)h+=`<div class="card"><b>مجموع الاسم واسم الأم</b><div class="big">${total(n)+total(m)}</div></div>`;
 const d=+$('#dd').value,mo=+$('#mm').value,y=+$('#yy').value;
 if(d&&mo&&y){const ds=d+mo+y;const digs=String(d)+String(mo)+String(y);const dsum=digs.split('').reduce((a,c)=>a+ +c,0);
  h+=`<div class="card"><b>تاريخ الميلاد: ${d} / ${mo} / ${y} (ميلادي)</b><p>اليوم + الشهر + السنة = ${d} + ${mo} + ${y} = <b>${ds}</b> (جذره ${root(ds)})</p><p>جمع كل الأرقام: ${digs.split('').join(' + ')} = <b>${dsum}</b> (جذره ${root(dsum)})</p>`+(letters(n).length?`<p>مجموع الاسم + مجموع التاريخ = ${total(n)} + ${ds} = <b>${total(n)+ds}</b> (جذره ${root(total(n)+ds)})</p>`:'')+`<p class="src">هذه عمليات حسابية بسيطة. معانيها عند أهل الحروف تحتاج مصدرًا موثّقًا وستُضاف بعد مراجعته.</p></div>`}
 $('#out').innerHTML=h};
$('#tb').innerHTML='<table><tr><th>الحرف</th><th>القيمة</th><th>الحرف</th><th>القيمة</th><th>الحرف</th><th>القيمة</th></tr>'+(()=>{const e=Object.entries(ABJAD),r=Math.ceil(e.length/3);let o='';for(let i=0;i<r;i++){o+='<tr>';for(let k=0;k<3;k++){const x=e[i+k*r];o+=x?`<td>${x[0]}</td><td>${x[1]}</td>`:'<td></td><td></td>'}o+='</tr>'}return o})()+'</table>';

const q=new URLSearchParams(location.search);if(q.get('n')){$('#nm').value=q.get('n');$('#mo').value=q.get('m')||'';if(q.get('d')){const[a,b,c]=q.get('d').split('-');$('#yy').value=a;$('#mm').value=+b;$('#dd').value=+c}$('#go').onclick()}
