import {readFileSync as read, writeFileSync as write, mkdirSync, cpSync, existsSync} from 'node:fs';
import {resolve,relative,isAbsolute,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function img(src,alt,cl){
 if(!src)return '';
 const local=String(src).replace(/^\/+/,''), rel=relative(resolve('assets'),resolve(local));
 if(!rel || rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel)||!existsSync(local))throw Error('Проверьте изображение '+src);
 return '<img class="'+cl+'" src="./assets/'+esc(rel.split(sep).map(encodeURIComponent).join('/'))+'" alt="'+esc(alt)+'">';
}
const records=JSON.parse(read('entries.json','utf8')).entries;
const rows=records.map((e,i)=>{
 if(!e.title||!e.category||!e.image)throw Error('Заполните запись '+(i+1));
 return '<article><header><span class="num">'+String(i+1).padStart(2,'0')+'</span><h2>'+esc(e.title)+'</h2><span class="category">'+esc(e.category)+'</span></header><div class="visual"><div class="secondary">'+(e.description?'<p>'+esc(e.description)+'</p>':'')+img(e.frames,'Кадры — '+e.title,'frames')+'</div>'+img(e.image,e.title,'cover')+'</div></article>'
}).join('\n');
mkdirSync('dist',{recursive:true});cpSync('assets','dist/assets',{recursive:true});
write('dist/index.html','<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Избранное</title><style>'+read('style.css','utf8')+'</style><main aria-label="Избранное">'+rows+'</main></html>');
