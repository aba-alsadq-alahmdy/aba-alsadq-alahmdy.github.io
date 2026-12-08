// Site policy: visible page text uses Latin digits and no em dashes. Scripts, styles and comments are not checked.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
let fail=0;
const files=fs.readdirSync(root).filter(f=>f.endsWith('.html')).concat(fs.existsSync(root+'/abumashar-book')?fs.readdirSync(root+'/abumashar-book').filter(f=>f.endsWith('.html')).map(f=>'abumashar-book/'+f):[]);
files.forEach(f=>{
 const t=fs.readFileSync(path.join(root,f),'utf8').replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->/g,'');
 const e=t.match(/[\u0660-\u0669\u06f0-\u06f9\u066b\u066c]/g),m=t.match(/\u2014/g);
 const rg=t.replace(/<bdi\b[^>]*>[\s\S]*?<\/bdi>/g,'').match(/\u0635\s?\d+\s?[\u2013\-]\s?\d+/g);
 if(rg){console.error('FAIL unwrapped page range in '+f+': '+rg.join(' | '));fail=1;}
 if(e){console.error('FAIL Eastern digits/separators in '+f+': '+e.length);fail=1;}
 if(m){console.error('FAIL em dash in '+f+': '+m.length);fail=1;}
});
// the search index is built from these pages and must be clean too
const idx=fs.readFileSync(root+'/assets/search-index.json','utf8');
if(/[\u0660-\u0669\u06f0-\u06f9\u066b\u066c]/.test(idx)){console.error('FAIL Eastern digits in assets/search-index.json (run scripts/build_search.py)');fail=1;}
if(/\u2014/.test(idx)){console.error('FAIL em dash in assets/search-index.json');fail=1;}
if(fail)process.exit(1);console.log('text policy ok ('+files.length+' pages)');
