(function(){
var D=window.FREQSYS_DATA;if(!D)return;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function td(x){var e=el('td','',x);e.style.direction='rtl';e.style.textAlign='right';return e;}
function f1(v){return (Math.round(v*10)/10).toString();}
function f2(v){return (Math.round(v*100)/100).toString();}
function nearest(sys,f){
 var best=null;
 sys.entries.forEach(function(e){var d=Math.abs(f-e.f);if(!best||d<best.d)best={e:e,d:d};});
 var diff=f-best.e.f;
 return {e:best.e,diff:diff,pct:Math.abs(diff)/best.e.f*100};
}
function within(n,tol){return n.pct<=tol+1e-9;}
function chakraShort(c){return c.split(' (')[0];}
function diffText(n){
 if(n.pct<0.005)return 'مطابق';
 if(n.pct>25)return 'بعيد (أكثر من 25%)';
 return (n.diff>0?'أعلى منه بـ ':'أدنى منه بـ ')+f2(Math.abs(n.diff))+' هرتز ('+f2(n.pct)+'%)';
}
function sysCell(sys,n,tol){
 if(!within(n,tol))return 'لا مدخل قريب';
 var e=n.e;
 var id=isNaN(parseFloat(e.name))?e.name+'، '+e.f:String(e.f);
 if(e.unnamed)return chakraShort(e.chakra)+' (بلا تسمية الشاكرا في المصدر؛ '+id+' هرتز)';
 return e.chakra?chakraShort(e.chakra)+' ('+id+' هرتز)':id+' هرتز (لا شاكرا له في المصدر)';
}
function body(list,tol){
 var box=el('div','');
 if(!list.length){box.appendChild(el('p','src','لا توجد ترددات لعرضها.'));return box;}
 (function(){var q=el('p','');q.appendChild(el('b','','أ. الخلاصة: أي شاكرا يقابل كل تردد، بحسب كل مؤلف'));box.appendChild(q);})();
 var t=el('table'),h=el('tr');['التردد المقاس'].concat(D.systems.map(function(s){return s.short;})).forEach(function(x){h.appendChild(el('th','',x));});t.appendChild(h);
 list.forEach(function(it){
  var r=el('tr');r.appendChild(td(it.label+': '+f1(it.f)+' هرتز'));
  D.systems.forEach(function(s){r.appendChild(td(sysCell(s,nearest(s,it.f),tol)));});
  t.appendChild(r);
 });
 var w=el('div','tblw');w.appendChild(t);box.appendChild(w);
 (function(){var q=el('p','');q.appendChild(el('b','','ب. التفصيل: أقرب مدخل وما ينسبه صاحبه إليه'));box.appendChild(q);})();
 var t2=el('table'),h2=el('tr');['التردد المقاس','المؤلف','أقرب مدخل في جدوله','الفرق','ما ينسبه المؤلف (كلامه لا كلامنا)'].forEach(function(x){h2.appendChild(el('th','',x));});t2.appendChild(h2);
 list.forEach(function(it){
  D.systems.forEach(function(s){
   var n=nearest(s,it.f),ok=within(n,tol),r=el('tr');
   r.appendChild(td(f1(it.f)+' هرتز'));
   r.appendChild(td(s.short));
   r.appendChild(td(String(n.e.f)===n.e.name?n.e.f+' هرتز':n.e.name+' ('+n.e.f+' هرتز)'));
   r.appendChild(td(diffText(n)));
   r.appendChild(td(ok?('بحسب '+s.short+': '+(n.e.chakra?'الشاكرا: '+n.e.chakra+'. ':'')+n.e.claim+'.'):'خارج الهامش المختار، فلا ننقل شيئًا.'));
   t2.appendChild(r);
  });
 });
 var w2=el('div','tblw');w2.appendChild(t2);box.appendChild(w2);
 box.appendChild(el('p','src','المصادر: '+D.systems.map(function(s){return s.short+' ('+s.sources.map(function(x){return x.ar;}).join('، ')+')';}).join('؛ ')+'. التفاصيل والتحفظات في صفحة «أنظمة الترددات والشاكرات».'));
 return box;
}
function section(list,opts){
 opts=opts||{};
 var wrap=el('div','');
 wrap.appendChild(el('p','','نأخذ كل تردد قسناه ونبحث عن أقرب رقم في جدول كل مؤلف، ثم نعرض ما ينسبه ذلك المؤلف إلى ذلك الرقم، بنسبته إليه وباسم مصدره. هذه مطابقة رقمية بين رقمك ورقم في جدول، وليست حكمًا على صوتك ولا على أثره. لا نقول إن لتردد أثرًا في جسد أو نفس. وإن كان أقرب رقم أبعد من الهامش المختار كتبنا «لا مدخل قريب» ولم ننسب له شيئًا.'));
 var lab=el('label','','الهامش المسموح بين رقمك ورقم الجدول: ');lab.setAttribute('for','fsTol');
 var sel=el('select');sel.id='fsTol';
 [[1.5,'±1.5% (نحو 26 سنتًا، الأضيق)'],[3,'±3% (نحو 51 سنتًا)'],[6,'±6% (نحو 101 سنتًا، الأوسع)']].forEach(function(o){var op=el('option','',o[1]);op.value=String(o[0]);if(o[0]===3)op.selected=true;sel.appendChild(op);});
 var p=el('p','');p.appendChild(lab);p.appendChild(sel);wrap.appendChild(p);
 wrap.appendChild(el('p','src','السنت جزء من مئة من نصف الدرجة الموسيقية. كلما اتسع الهامش زادت المطابقات الصدفية: النغمات متصلة وليست أرقامًا منفصلة.'));
 var out=el('div','');out.setAttribute('aria-live','polite');wrap.appendChild(out);
 function draw(){out.textContent='';out.appendChild(body(list,parseFloat(sel.value)));}
 sel.addEventListener('change',draw);draw();
 wrap.setList=function(l){list=l;draw();};
 return wrap;
}
// per-author description of a measured frequency, within a tolerance (percent)
function describe(f,tol){
 return D.systems.map(function(s){
  var n=nearest(s,f),ok=within(n,tol),e=n.e;
  return {id:s.id,short:s.short,ok:ok,near:e.f,nearName:e.name,pct:n.pct,
   chakra:ok?(e.unnamed?'لم يسمِّ المصدر الشاكرا':(e.chakra?chakraShort(e.chakra):'')):'',
   body:ok?(e.body||''):'',claim:ok?e.claim:'',valence:ok?e.valence:'',unnamed:!!e.unnamed};
 });
}
// how many of the measured frequencies fall near entries the author states as positive, none, or negative
function tally(freqs,tol){
 return D.systems.map(function(s){
  var r={id:s.id,short:s.short,total:freqs.length,pos:0,none:0,neg:0,negStated:!!s.negative_stated};
  freqs.forEach(function(f){var n=nearest(s,f);if(!within(n,tol))r.none++;else if(n.e.valence==='negative')r.neg++;else r.pos++;});
  return r;
 });
}
// the line under the tally: generated from the data, so it can never say 'no harm' for a table that states one
function harmLine(){var st=D.systems.filter(function(s){return s.negative_stated});return st.length?'يذكر '+st.map(function(s){return s.short}).join(' و')+' ضررًا لبعض الترددات في جدوله.':'لا يذكر أي من الجداول الثلاثة ضررًا لأي تردد.'}
window.FREQSYS={harmLine:harmLine,data:D,nearest:nearest,within:within,body:body,section:section,describe:describe,tally:tally,diffText:diffText};
})();
