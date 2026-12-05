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
 const title = e.title === 'молодая Gillian Anderson' ? '<span class="muted">молодая</span> Gillian Anderson' : esc(e.title);
 return '<article><div class="left"><header><p class="category">'+esc(e.category)+'</p><h2>'+title+'</h2>'+(e.description?'<p class="description">'+esc(e.description)+'</p>':'')+'</header>'+img(e.frames,'Кадры — '+e.title,'frames')+'</div>'+img(e.image,e.title,'cover')+'</article>';
}).join('\n');
mkdirSync('dist',{recursive:true});cpSync('assets','dist/assets',{recursive:true});
write('dist/index.html','<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Избранное</title><style>'+read('style.css','utf8')+'</style><main aria-label="Избранное">'+rows+'</main></html>');
