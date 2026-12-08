// Site policy: visible page text uses Latin digits and no em dashes. Scripts, styles and comments are not checked.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
let fail=0;
const files=fs.readdirSync(root).filter(f=>f.endsWith('.html')).concat(fs.existsSync(root+'/abumashar-book')?fs.readdirSync(root+'/abumashar-book').filter(f=>f.endsWith('.html')).map(f=>'abumashar-book/'+f):[]);
files.forEach(f=>{
 const t=fs.readFileSync(path.join(root,f),'utf8').replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->/g,'');
 const e=t.match(/[\u0660-\u0669\u06f0-\u06f9\u066b\u066c]/g),m=t.match(/\u2014/g);
 const rg=t.replace(/<bdi\b[^>]*>[\s\S]*?<\/bdi>/g,'').match(/\u0635\s?\d+\s?[\u2013\-]\s?\d+/g);
 const en=t.replace(/<bdi\b[^>]*>[\s\S]*?<\/bdi>/g,'').replace(/<[^>]+>/g,'').match(/\d+\s?\u2013\s?\d+/g);
 if(en){console.error('FAIL unwrapped en-dash number range in '+f+': '+en.join(' | '));fail=1;}
 if(rg){console.error('FAIL unwrapped page range in '+f+': '+rg.join(' | '));fail=1;}
 if(e){console.error('FAIL Eastern digits/separators in '+f+': '+e.length);fail=1;}
 if(m){console.error('FAIL em dash in '+f+': '+m.length);fail=1;}
});
// Strings printed by scripts are shown to the user too. Scan script text and JS assets for Eastern digits.
// The only allowed form is the full 0-9 digit table used to parse typed input (library.html); parsing code is not touched.
const EAST=/[\u0660-\u0669\u06f0-\u06f9]/g,TABLE=/\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669/g;
function scanScript(name,code){const c=code.replace(TABLE,''),m=c.match(EAST);if(m){console.error('FAIL Eastern digits in displayed script strings of '+name+': '+m.length);fail=1;}}
files.forEach(f=>{const h=fs.readFileSync(path.join(root,f),'utf8');(h.match(/<script\b[^>]*>[\s\S]*?<\/script>/g)||[]).forEach(s=>scanScript(f,s));});
fs.readdirSync(root+'/assets').filter(f=>f.endsWith('.js')).forEach(f=>scanScript('assets/'+f,fs.readFileSync(root+'/assets/'+f,'utf8')));
// the search index is built from these pages and must be clean too
const idx=fs.readFileSync(root+'/assets/search-index.json','utf8');
if(/[\u0660-\u0669\u06f0-\u06f9\u066b\u066c]/.test(idx)){console.error('FAIL Eastern digits in assets/search-index.json (run scripts/build_search.py)');fail=1;}
if(/\u2014/.test(idx)){console.error('FAIL em dash in assets/search-index.json');fail=1;}
if(fail)process.exit(1);console.log('text policy ok ('+files.length+' pages)');
