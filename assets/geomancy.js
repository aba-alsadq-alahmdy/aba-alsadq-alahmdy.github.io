(function(){
var F={ // pattern top->bottom (fire,air,water,earth) : [latin, arabic, zanati]
'2222':['Populus','الجماعة','جماعة'],'1111':['Via','الطريق','طريق'],
'2211':['Fortuna Major','النصرة الداخلة','نصرة داخلة'],'1122':['Fortuna Minor','النصرة الخارجة','نصرة خارجة'],
'2121':['Acquisitio','القبض الداخل','قبض داخل'],'1212':['Amissio','القبض الخارج','قبض خارج'],
'1222':['Laetitia','لحيان','أحيان'],'2221':['Tristitia','أنكيس','أنكيس'],
'2111':['Caput Draconis','العتبة الداخلة','راية الفرح'],'1112':['Cauda Draconis','العتبة الخارجة','عتبة خارجة'],
'1121':['Puer','الجودلة','جودلة'],'1211':['Puella','نقيّ الخدّ','نقي الخد'],
'2122':['Rubeus','الحمرة','حمرة'],'2212':['Albus','البياض','بياض'],
'2112':['Conjunctio','الاجتماع','اجتماع'],'1221':['Carcer','العقلة','عقلة']};
function add(a,b){return a.map(function(x,i){return (x+b[i])%2===1?1:2;});}
function key(f){return f.join('');}
function derive(m){
 var d=[0,1,2,3].map(function(i){return m.map(function(x){return x[i];});});
 var h=m.concat(d);
 var n=[add(h[0],h[1]),add(h[2],h[3]),add(h[4],h[5]),add(h[6],h[7])];
 h=h.concat(n);
 var w=[add(n[0],n[1]),add(n[2],n[3])];
 h=h.concat(w);
 h.push(add(w[0],w[1]));
 h.push(add(h[14],h[0]));
 return h; // 16 figures: 15 houses plus the 16th (15th + 1st, Ibn Khaldun p.127)
}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function fig(f){var r=F[key(f)];var d=el('div','fg');if(r){var img=new Image();img.src='/assets/geomancy/geomancy-'+r[0].toLowerCase().replace(/ /g,'-')+'.svg?v=2';img.alt='شكل '+r[0];img.width=64;img.height=64;d.appendChild(img);}else{f.forEach(function(n){d.appendChild(el('span','',n===1?'●':'●●'));});}return d;}
var M=[[1,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,1]];
function out(){
 var o=document.getElementById('gcOut');o.textContent='';
 var h=derive(M);
 var names=['الأم 1','الأم 2','الأم 3','الأم 4','البنت 1','البنت 2','البنت 3','البنت 4','الحفيدة 1','الحفيدة 2','الحفيدة 3','الحفيدة 4','الشاهد الأول','الشاهد الثاني','القاضي','الشكل 16 (من 15 و1)'];
 var g=el('div','gcOutG');
 h.forEach(function(f,i){
  var r=F[key(f)];var c=el('div','gcF');
  c.appendChild(el('div','n',(i+1)+' · '+names[i]));
  c.appendChild(fig(f));
  c.appendChild(el('div','',r[1]));
  c.appendChild(el('div','lat',r[0]));
  c.appendChild(el('div','zn','عند الزناتي: '+r[2]));
  g.appendChild(c);
 });
 o.appendChild(g);
}
function draw(){
 var box=document.getElementById('gcIn');box.textContent='';
 M.forEach(function(m,mi){
  var c=el('div','gcM');c.appendChild(el('div','n','الأم '+(mi+1)));
  m.forEach(function(v,li){
   var b=el('button','gl',v===1?'●':'●●');b.type='button';
   b.setAttribute('aria-label','الأم '+(mi+1)+' السطر '+(li+1)+(v===1?': نقطة':': نقطتان'));
   b.onclick=function(){M[mi][li]=v===1?2:1;draw();out();};
   c.appendChild(b);
  });
  box.appendChild(c);
 });
}
document.addEventListener('DOMContentLoaded',function(){
 if(!document.getElementById('geocalc'))return;
 document.getElementById('gcRand').onclick=function(){
  var a=new Uint8Array(16);(window.crypto||{getRandomValues:function(x){for(var i=0;i<x.length;i++)x[i]=Math.random()*256;}}).getRandomValues(a);
  M=[0,1,2,3].map(function(i){return [0,1,2,3].map(function(j){return a[i*4+j]%2?1:2;});});draw();out();};
 document.getElementById('gcClr').onclick=function(){M=[[1,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,1]];draw();out();};
 draw();out();
});
window.__geo={F:F,derive:derive,add:add};
})();
