import {readFileSync,writeFileSync} from 'node:fs';
import {mountPort,mountSymbols} from '../dist/mounts.js';

const file=new URL('../data/scientific/manifest.json',import.meta.url);
const manifest=JSON.parse(readFileSync(file,'utf8'));
for(const entry of manifest.entries) {
  entry.objects=entry.symbols.map(key=>{
    const spec=mountSymbols.get(key);
    if(!spec) throw Error('Symbole inconnu dans le manifeste: '+key);
    const node={id:key,key,x:0,y:0,turn:0};
    const anchors=spec.ports.map((_,port)=>{
      const {x,y,dx,dy,kind}=mountPort(node,port);
      return {port,x,y,dx,dy,kind};
    });
    return {key,french:spec.name,discipline:spec.domain,anchors};
  });
}
writeFileSync(file,JSON.stringify(manifest,null,2)+'\n');
