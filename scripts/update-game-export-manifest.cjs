// Regenerate after adding/removing files in managed multi-file games.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const slugs=['bistro','gum-splat','lowca-ciemnosci'];
function walk(dir){
 return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(entry=>{
  const relative=dir+'/'+entry.name;
  return entry.isDirectory()?walk(relative):entry.isFile()?[relative]:[];
 });
}
const manifest=Object.fromEntries(slugs.map(slug=>[slug,['config.js',...walk('games/'+slug).sort()]]));
const output=JSON.stringify(manifest,null,2)+'\n';
const target=path.join(root,'assets','game-export-manifest.json');
if(process.argv.includes('--check')){
 if(fs.readFileSync(target,'utf8')!==output)throw Error('Game export manifest is not current. Run node scripts/update-game-export-manifest.cjs');
 console.log('Game export manifest is current');
}else{fs.writeFileSync(target,output);console.log('Updated game export manifest');}
