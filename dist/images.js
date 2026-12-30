// M57 : les images lourdes vont dans la grande réserve du navigateur (IndexedDB).
// La sauvegarde locale n’en garde qu’une référence, écrite seulement après relecture exacte.
const mark='mimosa-image:',heavy=4096,month=30*24*3600*1000;
const reference=/"mimosa-image:([a-z0-9]{8,40})"/g;
export const missingImage=value=>typeof value==='string'&&/^mimosa-image:[a-z0-9]{8,40}$/.test(value);
export function imageRefs(text) {return new Set([...String(text??'').matchAll(reference)].map(m=>m[1]));}

export function createImageStore({database,storages=()=>[],now=Date.now}) {
  const byId=new Map(),byData=new Map(),waiting=new Map(),listeners=new Set();
  let failed=false,ready=Promise.resolve();
  const learn=(id,data)=>{byId.set(id,data);byData.set(data,id);};
  const settle=()=>{if(!waiting.size) for(const f of listeners) f();};
  function put(data) {
    const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    waiting.set(data,id);
    ready.then(()=>database.put('images',id,{data,used:now()})).then(()=>database.get('images',id)).then(copy=>{
      if(copy?.data!==data) throw Error('Relecture différente.');
      learn(id,data);
    }).catch(()=>{failed=true;}).finally(()=>{waiting.delete(data);settle();});
  }
  // Remplace chaque longue image du texte JSON. Une image pas encore vérifiée reste entière.
  const pack=value=>repack(JSON.stringify(value));
  function repack(text) {
    if(typeof text!=='string'||!text.includes('"data:image/')) return text;
    let out='',from=0;
    for(;;) {
      const start=text.indexOf('"data:image/',from);
      if(start<0) return out+text.slice(from);
      const end=text.indexOf('"',start+1),data=text.slice(start+1,end);
      if(end<0) return out+text.slice(from);
      const id=byData.get(data);
      out+=text.slice(from,start);
      if(id) out+='"'+mark+id+'"';
      else {
        out+='"'+data+'"';
        if(data.length>=heavy&&!data.includes('\\')&&!failed&&!waiting.has(data)) put(data);
      }
      from=end+1;
    }
  }
  // Une image introuvable garde sa référence : elle revient si la réserve revient.
  function unpack(text) {
    if(typeof text!=='string'||!text.includes(mark)) return JSON.parse(text);
    return JSON.parse(text.replace(reference,(all,id)=>byId.has(id)?'"'+byId.get(id)+'"':all));
  }
  function wanted() {
    const ids=new Set();
    for(const storage of storages()) try {
      for(let i=0;i<storage.length;i++) for(const id of imageRefs(storage.getItem(storage.key(i)))) ids.add(id);
    } catch {}
    return ids;
  }
  async function load(ids) {
    await Promise.all([...ids].filter(id=>!byId.has(id)).map(async id=>{
      try {const row=await database.get('images',id);if(typeof row?.data==='string') learn(id,row.data);} catch {}
    }));
  }
  return {
    pack,repack,unpack,load,wanted,
    get busy() {return waiting.size>0;},
    onReady(f) {listeners.add(f);},
    // L’ancien travail, copié en entier avant la première référence.
    keepOld(key,text) {
      ready=(async()=>{
        if(await database.get('copies',key)) return;
        await database.put('copies',key,{text,when:now()});
        if((await database.get('copies',key))?.text!==text) throw Error('Copie différente.');
      })();
      ready.catch(()=>{});
      return ready;
    },
    old:key=>database.get('copies',key).catch(()=>null),
    // Rien ne part avant trente jours sans usage dans aucune sauvegarde.
    async tidy() {
      const ids=wanted(),time=now();
      for(const id of ids) if(byId.has(id)) await database.put('images',id,{data:byId.get(id),used:time});
      for(const [id,used] of await database.list('images')) if(!ids.has(id)&&!wanted().has(id)&&time-used>month) await database.remove('images',id);
    },
    usage() {
      let local=0;
      const [main]=storages();
      try {for(let i=0;i<main.length;i++) {const key=main.key(i);local+=key.length+main.getItem(key).length;}} catch {}
      const ids=[...wanted()];
      return {local,images:ids.length,size:ids.reduce((n,id)=>n+(byId.get(id)?.length??0),0),missing:ids.filter(id=>!byId.has(id)).length};
    }
  };
}
export function openImageDatabase(factory,name='mimosa-images') {
  let opened=null;
  const open=()=>opened??=new Promise((done,fail)=>{
    const request=factory.open(name,1);
    request.onupgradeneeded=()=>{for(const table of ['images','copies']) request.result.createObjectStore(table);};
    request.onsuccess=()=>{request.result.onversionchange=()=>request.result.close();done(request.result);};
    request.onerror=request.onblocked=()=>fail(request.error??Error('Réserve occupée.'));
  });
  const run=async(table,mode,action)=>{
    const db=await open();
    return new Promise((done,fail)=>{
      const tx=mode==='readwrite'?db.transaction(table,mode,{durability:'strict'}):db.transaction(table,mode),request=action(tx.objectStore(table));
      tx.oncomplete=()=>done(request.result);tx.onerror=tx.onabort=()=>fail(tx.error??Error('Réserve inaccessible.'));
    });
  };
  return {
    get:(table,id)=>run(table,'readonly',s=>s.get(id)),
    put:(table,id,value)=>run(table,'readwrite',s=>s.put(value,id)),
    remove:(table,id)=>run(table,'readwrite',s=>s.delete(id)),
    async list(table) {
      const keys=await run(table,'readonly',s=>s.getAllKeys()),rows=[];
      for(const id of keys) rows.push([id,(await run(table,'readonly',s=>s.get(id)))?.used??0]);
      return rows;
    }
  };
}
const none={get:async()=>undefined,put:async()=>{throw Error('Pas de réserve.');},remove:async()=>{},list:async()=>[]};
function database() {try {return globalThis.indexedDB?openImageDatabase(globalThis.indexedDB):none;} catch {return none;}}
function browserStorages() {
  const list=[];
  for(const name of ['localStorage','sessionStorage']) try {if(window[name]) list.push(window[name]);} catch {}
  return list;
}
export const images=createImageStore({database:database(),storages:browserStorages});
// Sans référence, Mimosa démarre tout de suite. Sinon, il relit d’abord ses images, quatre secondes au plus.
export function whenImagesReady(start) {
  const ids=images.wanted();
  if(!ids.size) return start();
  return Promise.race([images.load(ids),new Promise(done=>setTimeout(done,4000))]).then(start);
}
// Une autre fenêtre vient d’écrire : garder ses images à portée de main.
if(typeof window!=='undefined') window.addEventListener?.('storage',e=>{if(e.newValue) images.load(imageRefs(e.newValue));});
