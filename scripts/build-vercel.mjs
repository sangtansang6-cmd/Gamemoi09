import {mkdir, readdir, readFile, writeFile, copyFile, rm, stat} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
const root=process.cwd(),out=join(root,'dist');
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
async function copy(path,optional=false){
 if(!path||path.includes('..')||path.startsWith('/')||path.includes('\\'))throw Error('Invalid asset path');
 try{const s=await stat(join(root,path));if(!s.isFile())throw Error('Not a file: '+path);await mkdir(dirname(join(out,path)),{recursive:true});await copyFile(join(root,path),join(out,path));}
 catch(e){if(optional&&e.code==='ENOENT')return false;throw e;}return true;
}
for(const e of await readdir(root,{withFileTypes:true})){if(e.isFile()&&/\.(html|js|css|webmanifest|ico|svg|png)$/i.test(e.name))await copy(e.name);}
async function copyAddons(dir){for(const e of await readdir(join(root,dir),{withFileTypes:true})){const path=join(dir,e.name);if(e.isDirectory())await copyAddons(path);else if(e.isFile()&&/\.(js|mjs|txt|wasm)$/i.test(e.name))await copy(path);}}
await copyAddons('addons');
const manifest=JSON.parse(await readFile(join(root,'assets/manifest.json'),'utf8'));
const publicAssets=[];
for(const a of manifest.assets){
 if(!/^(Original project asset|CC-BY-4\.0|CC-BY-NC-SA-4\.0)/.test(a.license||'')){console.log('Excluded: '+a.id+' — unverified license');continue;}
 if(await copy(a.path,!['vehicle-comet-hatch','vehicle-vinh-xanh-suv','vehicle-hoang-hon-sport','character-mui-gio-citizen'].includes(a.id)))publicAssets.push(a);
}
await mkdir(join(out,'assets'),{recursive:true});
await writeFile(join(out,'assets/manifest.json'),JSON.stringify({...manifest,assets:publicAssets},null,2)+'\n');
await copy('assets/PREMIUM-LICENSES.txt',true);
const audioCredit='assets/audio/ab160/backfire-source.json';
if(await copy(audioCredit,true))for(let i=1;i<=3;i++)await copy('assets/audio/ab160/backfire-'+i+'.mp3',true);
// Ensure every mandatory PWA path exists; no false successful deployment.
const sw=await readFile(join(out,'sw.js'),'utf8'),core=sw.match(/const CORE = \[([\s\S]*?)\];/);
if(!core)throw Error('Missing service worker CORE');
for(const m of core[1].matchAll(/'\.\/([^']*)'/g)){const path=m[1]||'index.html';await stat(join(out,path));}
console.log('Static game build ready; unverified assets remain local-only.');
