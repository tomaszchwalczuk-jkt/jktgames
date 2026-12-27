const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {makeZip,archiveGame}=require('../assets/game-export.js');
const manifest=require('../assets/game-export-manifest.json');
const root=path.resolve(__dirname,'..');
function entries(buf){
 const end=buf.length-22;
 assert.equal(buf.readUInt32LE(end),0x06054b50);
 const n=buf.readUInt16LE(end+10);let offset=buf.readUInt32LE(end+16);
 const result=new Map();
 for(let i=0;i<n;i++){
   assert.equal(buf.readUInt32LE(offset),0x02014b50);
   const nameLength=buf.readUInt16LE(offset+28),extra=buf.readUInt16LE(offset+30),comment=buf.readUInt16LE(offset+32);
   const name=buf.subarray(offset+46,offset+46+nameLength).toString('utf8');
   const local=buf.readUInt32LE(offset+42),size=buf.readUInt32LE(offset+24);
   assert.equal(buf.readUInt32LE(local),0x04034b50);
   const start=local+30+buf.readUInt16LE(local+26)+buf.readUInt16LE(local+28);
   result.set(name,buf.subarray(start,start+size));
   offset+=46+nameLength+extra+comment;
 }
 assert.equal(offset,end);return result;
}
async function run(){
 const small=await makeZip([{path:'gry/żółć.txt',blob:new Blob(['test'])},{path:'image.bin',blob:new Blob([Uint8Array.of(0,255,42)])}]);
 const parsed=entries(Buffer.from(await small.arrayBuffer()));
 assert.equal(parsed.get('gry/żółć.txt').toString(),'test');assert.deepEqual([...parsed.get('image.bin')],[0,255,42]);
 await assert.rejects(makeZip([{path:'../private.txt',blob:new Blob(['x'])}]),/Invalid/);
 const fetcher=async url=>{
   assert.equal(url.origin,'https://jktgames.pl');const p=url.pathname.slice(1);
   return p==='assets/game-export-manifest.json'?new Response(JSON.stringify(manifest),{headers:{'content-type':'application/json'}}):new Response('fixture:'+p,{headers:{'content-type':'application/octet-stream'}});
 };
 for(const [slug,paths] of Object.entries(manifest)){
   let count=0;const archive=await archiveGame(slug,'https://jktgames.pl/',(done,total)=>{count=done;assert.equal(total,paths.length)},fetcher);
   assert.equal(count,paths.length);const files=entries(Buffer.from(await archive.arrayBuffer()));
   assert.equal(files.size,paths.length+1);
   for(const p of paths)assert.equal(files.get(p).toString(),'fixture:'+p);
   assert(files.get('README-export.txt').toString().includes('games/'+slug+'/index.html'));
 }
 await assert.rejects(archiveGame('bistro','https://jktgames.pl/',()=>{},url=>url.pathname.endsWith('.json')?fetcher(url):Promise.resolve(new Response('missing',{status:404}))),/Missing export file/);
 await assert.rejects(archiveGame('unknown','https://jktgames.pl/',()=>{},fetcher),/Unknown/);
 // Test the actual portal routing and authorization functions with a controlled catalog.
 const source=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');
 const block=source.slice(source.indexOf('function managedExportSlug('),source.indexOf('// Account management uses'));
 let userRole='admin',serverRole='admin',saved=[],messages=[],current=[],marked=new Set(),downloads=0,mode='ok';
 const context={window:{JKT_GAME_EXPORT:{archiveGame:async slug=>{downloads++;if(mode==='revoke')serverRole='member';return new Blob([slug]);}}},
   location:{href:'https://jktgames.pl/'},user:{id:'u1'},admin:()=>userRole==='admin',
   db:{from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{role:serverRole}})})})})},
   loadCatalog:async()=>({rows:current,markers:marked}),
   storedDownload:async x=>{downloads++;return {blob:new Blob([x.file_path]),name:x.file_name}},
   saveDownload:(blob,name)=>saved.push({blob,name}),toast:m=>messages.push(m),
   t:k=>k,console:{error:()=>{}},$:()=>({open:false}),editing:null,busy:false,
   DARK_HUNTER_ID:'dark',BISTRO_ID:'bistro',SPLAT_ID:'splat',builtinById:new Map([['builtin',{path:'games/builtin.html'}]]),
   Blob,fetch:async()=>new Response('builtin')};
 vm.createContext(context);vm.runInContext(block,context);
 const exportGame=context.exportGame;
 await exportGame({id:'dark',darkHunter:true,remote:true});assert.equal(saved.pop().name,'lowca-ciemnosci-export.zip');
 current=[{id:'remote',file_path:'fresh-version',file_name:'fresh.html'}];
 await exportGame({id:'remote',remote:true,file_path:'old-version'});assert.equal(await saved.at(-1).blob.text(),'fresh-version');saved.pop();
 await exportGame({id:'builtin'});assert.equal(saved.pop().name,'builtin.html');
 marked.add('builtin');await exportGame({id:'builtin'});assert.equal(saved.length,0);
 userRole='member';const previousDownloads=downloads;await exportGame({id:'dark',darkHunter:true});assert.equal(downloads,previousDownloads);
 userRole='admin';serverRole='member';await exportGame({id:'dark',darkHunter:true});assert.equal(downloads,previousDownloads);
 serverRole='admin';mode='revoke';await exportGame({id:'dark',darkHunter:true});assert.equal(saved.length,0);
 assert(source.includes("if(!x.sellApp&&admin())actions.append(button(t('edit')"));
 assert(!source.includes('export-button'));assert(source.includes("$('exportItem').onclick=()=>exportGame(editing,$('exportItem'))"));
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert(/id="exportItem" hidden/.test(html));assert(html.indexOf('assets/game-export.js')<html.indexOf('assets/app.js'));
 console.log('Game exports: ZIP structures, all managed manifests, missing files, current version, admin-only routing and role revocation OK');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
