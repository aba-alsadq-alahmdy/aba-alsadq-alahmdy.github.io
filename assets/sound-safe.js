(function(){
// Listening-safety descriptors and weekly-dose estimate for sound.html. Descriptors describe the FILE; no verdict on content.
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function r1(v){return (Math.round(v*10)/10).toString();}
function sgn(v){return v<0?'سالب '+r1(-v):r1(v);}
// x: mono samples (-1..1), sr: sample rate. Returns level, crest, loudness range, centroid and 3-6 kHz share.
function descriptors(x,sr,welch){
 var n=x.length,i,pk=0,s2=0;
 for(i=0;i<n;i++){var a=Math.abs(x[i]);if(a>pk)pk=a;s2+=x[i]*x[i];}
 var rms=Math.sqrt(s2/(n||1)),db=function(v){return 20*Math.log10(v+1e-12);};
 var win=Math.max(1,Math.round(0.4*sr)),L=[];
 for(var s=0;s+win<=n;s+=win){var e=0;for(i=s;i<s+win;i++)e+=x[i]*x[i];var d=db(Math.sqrt(e/win));if(d>-70)L.push(d);}
 L.sort(function(a,b){return a-b;});
 var q=function(p){return L.length?L[Math.min(L.length-1,Math.floor(p*(L.length-1)))]:null;};
 var out={rmsDb:db(rms),peakDb:db(pk),crest:db(pk)-db(rms),range:L.length>=5?q(0.95)-q(0.10):null,windows:L.length,centroid:null,share36:null};
 if(welch){
  var sp=welch(x,sr,4096,1),fmax=Math.min(20000,0.98*sr/2),tot=0,wf=0,band=0;
  for(i=1;i<sp.p.length;i++){var f=i*sp.df;if(f<20||f>fmax)continue;tot+=sp.p[i];wf+=f*sp.p[i];if(f>=3000&&f<=6000)band+=sp.p[i];}
  if(tot>0){out.centroid=wf/tot;out.share36=(fmax>=6000)?band/tot:null;}
 }
 return out;
}
// weekly allowance in hours at a level: equal-energy rule, reference 40 h per week at 80 dB (adults) or 75 dB (children)
function allowedHours(level,ref){return 40*Math.pow(10,(ref-level)/10);}
function dose(level,hoursPerWeek){
 var a=allowedHours(level,80),c=allowedHours(level,75);
 return {adultHours:a,childHours:c,adultPct:hoursPerWeek/a*100,childPct:hoursPerWeek/c*100};
}
function hw(h){var v=r1(h);return (h>=3&&h<=10&&Math.abs(h-Math.round(h))<0.05)?v+' ساعات':v+' ساعة';}
function r2(v){return (Math.round(v*100)/100).toString();}
function fmtHours(h){if(h>=100)return 'أكثر من 100 ساعة في الأسبوع';if(h>=1){var q=Math.round(h*100)/100;return r2(h)+(Number.isInteger(q)&&q>=3&&q<=10?' ساعات':' ساعة')+' في الأسبوع';}return Math.round(h*60)+' دقيقة في الأسبوع';}
function render(x,sr,out,welch,after){
 var D=descriptors(x,sr,welch),s=el('div','note sumbox');s.id='snSafe';
 s.appendChild(el('h3','','تقدير جرعة الاستماع'));
 var p=el('p','sl','لا يوجد مقياس معتمد يحكم على مقطع بأنه ضار أو نافع من محتواه. ما يُعرف هو جرعة الصوت: مستواه مضروبًا في مدة الاستماع. لذلك نعرض وصفًا لهذا الملف، ثم تقديرًا للجرعة من مستوى سماعك الذي تكتبه أنت.');s.appendChild(p);
 s.appendChild(el('h4','','وصف هذا الملف (لا يحكم عليه)'));
 var ul=el('ul','sl');
 function li(t){ul.appendChild(el('li','',t));}
 li('المستوى المتوسط للملف: '+r1(-D.rmsDb)+' ديسيبل تحت أعلى مستوى يتسع له الملف، وأعلى لحظة فيه '+r1(-D.peakDb)+' ديسيبل تحته. كلما اقترب المتوسط من الصفر كان المقطع أعلى جهارة بالنسبة لنفسه. هذا نسبي ولا يقول كم ديسيبل يصل إلى أذنك.');
 li('الفرق بين أعلى لحظة والمتوسط: '+r1(D.crest)+' ديسيبل. الفرق الصغير يعني صوتًا مضغوطًا يبقى قريبًا من أعلاه، والكبير يعني قمم حادة فوق مستوى هادئ.');
 if(D.range!==null)li('مدى الجهارة عبر المقطع: '+r1(D.range)+' ديسيبل بين مقاطعه الهادئة والعالية (من القياس كل 0.4 ثانية).');
 if(D.centroid!==null)li('مركز الطيف: '+Math.round(D.centroid)+' هرتز. هو متوسط الترددات موزونًا بقوتها؛ الرقم الأعلى يعني صوتًا أكثر حدة أو لمعانًا. وصف مبسط قريب من «الحدة» في علم الصوتيات النفسي وليس هو.');
 if(D.share36!==null)li('نصيب الطاقة بين 3 و6 آلاف هرتز: '+r1(D.share36*100)+'% من طاقة المقطع.');
 s.appendChild(ul);
 s.appendChild(el('h4','','قدّر الجرعة من مستوى سماعك'));
 s.appendChild(el('p','sl','اكتب المستوى التقريبي لسماعك بالديسيبل ومدة استماعك في الأسبوع. الحد المرجعي بحسب معيار منظمة الصحة العالمية والاتحاد الدولي للاتصالات: 80 ديسيبل لمدة 40 ساعة في الأسبوع للبالغين، و75 ديسيبل للأطفال. كل زيادة 3 ديسيبل تنصّف المدة المسموح بها (مبدأ الطاقة المتساوية).'));
 var row=el('p','sl'),l1=el('label','','المستوى (ديسيبل): '),i1=el('input');i1.type='number';i1.inputMode='decimal';i1.min='30';i1.max='140';i1.id='snLv';i1.setAttribute('dir','ltr');i1.style.cssText='font-size:16px;min-height:44px;width:90px';l1.appendChild(i1);
 var l2=el('label','','  مدة الاستماع (ساعات في الأسبوع): '),i2=el('input');i2.type='number';i2.inputMode='decimal';i2.min='0';i2.max='168';i2.id='snHr';i2.value='7';i2.setAttribute('dir','ltr');i2.style.cssText='font-size:16px;min-height:44px;width:90px';l2.appendChild(i2);
 row.appendChild(l1);row.appendChild(l2);s.appendChild(row);
 var res=el('p','sl','');res.id='snDose';res.setAttribute('aria-live','polite');s.appendChild(res);
 var upd=function(){var lv=parseFloat(i1.value),hr=parseFloat(i2.value);
  if(!(lv>=30&&lv<=140)||!(hr>=0&&hr<=168)){res.textContent='اكتب مستوى بين 30 و140 ديسيبل، ومدة بالساعات بين 0 و168.';return;}
  var d=dose(lv,hr);
  res.textContent='عند '+r1(lv)+' ديسيبل: المدة المرجعية للبالغين '+fmtHours(d.adultHours)+'، وللأطفال '+fmtHours(d.childHours)+'. مدتك '+hw(hr)+' في الأسبوع تساوي '+Math.round(d.adultPct)+'% من حد البالغين و'+Math.round(d.childPct)+'% من حد الأطفال. هذا حساب من رقمك أنت، لا حكم على المقطع.';};
 i1.addEventListener('input',upd);i2.addEventListener('input',upd);
 s.appendChild(el('p','src','حدود هذا التقدير: ديسيبل الملف نسبي، وميكروفون الهاتف والتطبيقات غير معايَرة. بحسب كاردوس وشو (2014) اختار الباحثان 10 تطبيقات فقط من أكثر من 130 على أجهزة آبل و4 من 62 على أندرويد، فاقترب تطبيقان من المرجع بفرق أقل من 0.6 ديسيبل واقترب اثنان آخران بفرق لا يتجاوز 2 ديسيبل. لذلك لا نقيس ديسيبل الواقع، فاستعمل مقياسًا مضبوطًا أو إعدادات الجهاز إن أردت رقمًا.'));
 s.appendChild(el('p','src','بحسب مراجعة منشورة (رايان وآخرون 2016) تكون المناطق العالية في القوقعة أكثر حساسية للضجيج، ويضيف رنين قناة الأذن حساسية عالية عند 4 إلى 6 آلاف هرتز. وتقول مراجعة منهجية (مِغجي وفيليبس 2021) إن التشخيص يعتمد على «نتوء» في فحص السمع قرب 3 إلى 6 آلاف هرتز لكن علاقته بالتعرض للضجيج «ليست بسيطة». فإن كان لمقطعك نصيب كبير في هذا النطاق فالجرعة أهم هناك، أيًّا كان نوع المقطع.'));
 s.appendChild(el('p','src','هذه أوصاف وحساب جرعة فقط. لا نصنّف مقطعًا بأنه سلبي أو إيجابي، ولا نقول إن لأي تردد أثرًا على الجسد أو النفس.'));
 var fc=document.createElement('details');fc.id='snFact';fc.className='tech';
 fc.appendChild(el('summary','','ما يُتداول في مقاطع الفيديو مقابل ما تقوله المصادر (مغلق، اضغط لفتحه)'));
 var rows=[
  ['«هذا التردد يعالج عضوًا أو يؤثر في منطقة من الدماغ»','المقيس: ترددات مقطعك فقط. بحسب غولدمان وسوما وكوستو: الربط بين رقم ومركز أو عضو هو دعواهم، وعند غولدمان وسوما وصف عام لوظيفة الدماغ لا منطقة محددة. لا يوجد مؤلف مسمّى فتحنا مصدره ينسب ترددًا صوتيًا إلى منطقة دماغية بعينها، ولا توجد دراسة تدعم هذا الربط في ما فتحناه (التفصيل في صفحة أنظمة الترددات، الأقسام سادسًا إلى ثامنًا).'],
  ['«هذا التردد ضار»','بحسب ليفنتال (2013) خلط غافرو (1968) بين ضرر مستويات عالية جدًا وأثر الأشعة تحت الصوتية، وبحسب جوشيم وكوك (2007) بولغ في قدرات المولدات الصوتية كسلاح. معيار الاستماع الآمن يحسب الجرعة من المستوى والمدة بمبدأ الطاقة المتساوية، لا من رقم تردد.'],
  ['«الميتال أو هذا النوع سلبي»','بحسب شارمان ودينغل (2015) لم يزد الميتال المتطرف غضب معجبيه الغاضبين وزادت مشاعرهم الإيجابية. وبحسب لابيه وآخرين (2007) خفضت الموسيقى الكلاسيكية والمختارة التوتر بعد مسبّب توتر أكثر من الميتال الثقيل ومن الصمت. وبحسب برناردي وآخرين (2009) تتبع استجابة القلب والتنفس بنية الموسيقى (تصاعدها وإيقاعها) في هذه الدراسة التي استعملت موسيقى كلاسيكية فقط. وبحسب أرنيت (1991) يرتبط حب الميتال بسلوك متهور عند مراهقين، وهو ارتباط لا يثبت سببًا. النتائج تتغير بالمستمع والسياق.'],
  ['«يقيس التطبيق الديسيبل بدقة»','بحسب كاردوس وشو (2014) اختار الباحثان 10 تطبيقات فقط من أكثر من 130 على أجهزة آبل و4 من 62 على أندرويد، فاقترب تطبيقان من المرجع بفرق أقل من 0.6 ديسيبل واقترب اثنان آخران بفرق لا يتجاوز 2 ديسيبل.']
 ];
 var tb=document.createElement('table'),hr1=document.createElement('tr');['ما يُتداول','ما تقوله المصادر المفتوحة'].forEach(function(h){hr1.appendChild(el('th','',h));});tb.appendChild(hr1);
 rows.forEach(function(r){var tr=document.createElement('tr');r.forEach(function(c){var td=el('td','',c);td.style.textAlign='right';tr.appendChild(td);});tb.appendChild(tr);});
 var tw=el('div','tblw');tw.appendChild(tb);fc.appendChild(tw);
 var tech=document.createElement('details');tech.className='tech';tech.appendChild(el('summary','','للمتخصصين: المراجع بأسمائها الأصلية'));
 var tp=el('p','','WHO and ITU, "Safe listening devices and systems: a WHO-ITU standard" (2019), and ITU-T H.870 (2022): 1.6 Pa2h per 7 days (adults, from 80 dBA for 40 h/week), 0.51 Pa2h (sensitive users, from 75 dBA); equal energy principle. C. A. Kardous and P. B. Shaw, "Evaluation of smartphone sound measurement applications", J. Acoust. Soc. Am. 135(4):EL186-92, 2014 (PMC4659422). A. F. Ryan et al., "Temporary and permanent noise-induced threshold shifts: a review of basic and clinical observations", Otol Neurotol 2016 (PMC4988324). S. Meghji and J. Phillips, "The significance of audiometric notching in individuals with a history of noise exposure: a systematic review", 2021 (PubMed 33908409). L. Sharman and G. A. Dingle, "Extreme metal music and anger processing", Front Hum Neurosci 2015 (PMC4439552). E. Labbe et al., "Coping with stress: the effectiveness of different types of music", Appl Psychophysiol Biofeedback 2007 (PubMed 17965934). L. Bernardi et al., "Dynamic interactions between musical, cardiovascular, and cerebral rhythms in humans", Circulation 2009 (PubMed 19569263). J. Arnett, "Heavy metal music and reckless behavior among adolescents", J Youth Adolesc 1991 (PubMed 24263613). Abstracts read; full texts not read for the last four.');
 tp.style.cssText='direction:ltr;text-align:left';tech.appendChild(tp);fc.appendChild(tech);
 s.appendChild(fc);
 if(after&&after.parentNode)after.parentNode.insertBefore(s,after.nextSibling);else out.appendChild(s);
 return D;
}
window.SOUNDSAFE={descriptors:descriptors,allowedHours:allowedHours,dose:dose,render:render};
})();
