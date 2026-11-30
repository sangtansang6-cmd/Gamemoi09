import {mkdir, readdir, readFile, writeFile, copyFile, rm, stat} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
const repoRoot=process.cwd(),out=join(repoRoot,'dist');
const releases=(await readdir(join(repoRoot,'releases'),{withFileTypes:true})).filter(e=>e.isDirectory()&&/^v\d+(?:\.\d+)+$/.test(e.name)).map(e=>e.name);
const compare=(a,b)=>{const x=a.slice(1).split('.').map(Number),y=b.slice(1).split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d;}return 0;};
const version=releases.sort(compare).at(-1);
if(!version)throw Error('No versioned release found');
const root=join(repoRoot,'releases',version);
console.log('Deploying release '+version+' from '+root);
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
await copy('assets/branding/tq-city-icon-192.png');
await copy('assets/branding/tq-city-logo-512.png');
 // iOS Home Screen uses apple-touch-icon independently of the manifest.
 const iosIcon=join(out,'assets/branding/tq-city-icon-192.png');
 const png=await readFile(iosIcon);
 if(png.length<24||png.readUInt32BE(16)!==192||png.readUInt32BE(20)!==192)throw Error('Invalid iOS icon dimensions');
 await copyFile(iosIcon,join(out,'apple-touch-icon.png'));
 await copyFile(iosIcon,join(out,'apple-touch-icon-precomposed.png'));
 const indexPath=join(out,'index.html');
 let index=await readFile(indexPath,'utf8');
 index=index.replace(/<link\b[^>]*\brel=["']apple-touch-icon["'][^>]*>\s*/gi,'');
 index=index.replace('</head>','<link rel="apple-touch-icon" sizes="192x192" href="/apple-touch-icon.png">\n<meta name="apple-mobile-web-app-title" content="TQ City">\n</head>');
 if(!index.includes('href="/apple-touch-icon.png"'))throw Error('Missing iOS icon tag');
 await writeFile(indexPath,index);
 // New cache revision for installed clients; preserve localStorage and saved game data.
 const swPath=join(out,'sw.js'),saveUiPath=join(out,'save-center-ui.js');
 const oldSw=await readFile(swPath,'utf8'),cacheMatch=oldSw.match(/const CACHE\s*=\s*'([^']+)'/);
 if(!cacheMatch)throw Error('Missing PWA cache name');
 const oldCache=cacheMatch[1],newCache=oldCache+'-ios-icon1';
 await writeFile(swPath,oldSw.replace(oldCache,newCache).replace('const CORE = [',"const CORE = [ './apple-touch-icon.png', './apple-touch-icon-precomposed.png',"));
 await writeFile(saveUiPath,(await readFile(saveUiPath,'utf8')).replace(oldCache,newCache));
 console.log('Verified iOS Home Screen icon: /apple-touch-icon.png (192x192 PNG)');
const audioCredit='assets/audio/ab160/backfire-source.json';
if(await copy(audioCredit,true))for(let i=1;i<=3;i++)await copy('assets/audio/ab160/backfire-'+i+'.mp3',true);
// Ensure every mandatory PWA path exists; no false successful deployment.
const sw=await readFile(join(out,'sw.js'),'utf8'),core=sw.match(/const CORE = \[([\s\S]*?)\];/);
if(!core)throw Error('Missing service worker CORE');
for(const m of core[1].matchAll(/'\.\/([^']*)'/g)){const path=m[1]||'index.html';await stat(join(out,path));}
const html=await readFile(join(out,'index.html'),'utf8');
if(!html.includes('V'+version.slice(1)))throw Error('Release index version mismatch: '+version);
await writeFile(join(out,'version.json'),JSON.stringify({version:version.toUpperCase()},null,2)+'\n');
console.log('Static game build ready: '+version+'; unverified assets remain local-only.');
