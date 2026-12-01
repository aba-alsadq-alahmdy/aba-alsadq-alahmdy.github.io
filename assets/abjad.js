// Abjad (hisab al-jummal), Mashriqi values. Pure functions, used by the site and testable in node.
const ABJAD={'ا':1,'ب':2,'ج':3,'د':4,'ه':5,'و':6,'ز':7,'ح':8,'ط':9,'ي':10,'ك':20,'ل':30,'م':40,'ن':50,'س':60,'ع':70,'ف':80,'ص':90,'ق':100,'ر':200,'ش':300,'ت':400,'ث':500,'خ':600,'ذ':700,'ض':800,'ظ':900,'غ':1000};
const NORM={'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ئ':'ي','ؤ':'و','ة':'ه','ک':'ك','ی':'ي','گ':'ك','پ':'ب','چ':'ج'};
function letters(s){const out=[];for(const ch of String(s)){const c=NORM[ch]||ch;if(ABJAD[c])out.push([c,ABJAD[c]])}return out}
function total(s){return letters(s).reduce((a,[,v])=>a+v,0)}
function root(n){while(n>9)n=String(n).split('').reduce((a,c)=>a+ +c,0);return n}
function mod(n,m){const r=n%m;return r===0?m:r}
if(typeof module!=='undefined')module.exports={ABJAD,letters,total,root,mod};
