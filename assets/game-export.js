/* Export published multi-file games without third-party ZIP dependencies.
 * Only public, same-origin game resources are fetched; saved games and player data are not included. */
(function(root){
  'use strict';
  const encoder=new TextEncoder(), crcTable=Uint32Array.from({length:256},(_,i)=>{
    let c=i;for(let n=0;n<8;n++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;
  });
  const crc32=bytes=>{let c=0xffffffff;for(const byte of bytes)c=crcTable[(c^byte)&255]^(c>>>8);return (c^0xffffffff)>>>0;};
  function pathAllowed(path){
    return typeof path==='string' && path.length>0 && !path.includes('\\') && !path.includes(':') && !path.includes('?') &&
      !path.includes('#') && !path.includes('%') && path.split('/').every(p=>p&&p!=='.'&&p!=='..');
  }
  // Store entries without recompressing already compressed audio/images. Standard ZIP32 + UTF-8 filenames.
  async function makeZip(entries){
    if(!entries.length||entries.length>65535)throw Error('Invalid ZIP entry count');
    const parts=[],central=[],used=new Set();
    let offset=0,centralSize=0;
    for(const entry of entries){
      if(!pathAllowed(entry.path)||used.has(entry.path))throw Error('Invalid or duplicate ZIP path');
      used.add(entry.path);
      const name=encoder.encode(entry.path),data=new Uint8Array(await entry.blob.arrayBuffer());
      if(name.length>65535||offset+data.length>0xffffffff-65536)throw Error('ZIP too large');
      const crc=crc32(data);
      const local=new Uint8Array(30+name.length),l=new DataView(local.buffer);
      l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(12,33,true);
      l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,name.length,true);
      local.set(name,30);
      const dir=new Uint8Array(46+name.length),d=new DataView(dir.buffer);
      d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(14,33,true);
      d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,name.length,true);d.setUint32(42,offset,true);
      dir.set(name,46);parts.push(local,data);central.push(dir);offset+=local.length+data.length;centralSize+=dir.length;
    }
    const end=new Uint8Array(22),e=new DataView(end.buffer);
    e.setUint32(0,0x06054b50,true);e.setUint16(8,entries.length,true);e.setUint16(10,entries.length,true);
    e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
    return new Blob([...parts,...central,end],{type:'application/zip'});
  }
  async function archiveGame(slug, base, onProgress=()=>{}, fetcher=fetch){
    if(!/^(bistro|gum-splat|lowca-ciemnosci|nocna-warta)$/.test(slug))throw Error('Unknown managed game');
    const baseURL=new URL(base), dir='games/'+slug+'/', request=async path=>{
      const response=await fetcher(new URL(path,baseURL),{cache:'no-store',credentials:'same-origin'});
      if(!response.ok)throw Error('Missing export file: '+path);
      return response;
    };
    const manifest=await (await request('assets/game-export-manifest.json')).json();
    const paths=manifest[slug];
    if(!Array.isArray(paths)||!paths.includes(dir+'index.html')||!paths.includes('config.js')||
      paths.some(p=>!pathAllowed(p)||!(p==='config.js'||p.startsWith(dir)))||new Set(paths).size!==paths.length)throw Error('Invalid export manifest');
    const entries=[];
    let size=0;
    for(let i=0;i<paths.length;i+=6){
      const batch=await Promise.all(paths.slice(i,i+6).map(async path=>{
        const blob=await (await request(path)).blob();
        if(!blob.size||(!path.endsWith('.html')&&blob.type.startsWith('text/html')))throw Error('Invalid export file: '+path);
        return {path,blob};
      }));
      for(const entry of batch){size+=entry.blob.size;if(size>256*1024*1024)throw Error('Export is too large');entries.push(entry);}
      onProgress(entries.length,paths.length);
    }
    const info='JKT Games — '+slug+'\n\nPL: Rozpakuj archiwum, uruchom lokalny serwer HTTP w jego katalogu (np. python -m http.server 8000) i otwórz http://localhost:8000/'+dir+'index.html.\nEN: Extract the archive, serve its root over HTTP and open '+dir+'index.html.\n\nLogowanie, zapisy online i ranking wymagają działającej konfiguracji Supabase oraz autoryzowanej domeny. Archiwum nie zawiera zapisów, kont ani wyników graczy. Zewnętrzne biblioteki CDN wymagają internetu.\nOnline features require the original Supabase configuration and an authorized origin. No player accounts, saves or scores are included. CDN libraries require internet access.\n';
    entries.push({path:'README-export.txt',blob:new Blob([info],{type:'text/plain;charset=utf-8'})});
    return makeZip(entries);
  }
  const api={makeZip,archiveGame};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.JKT_GAME_EXPORT=api;
})(globalThis);
