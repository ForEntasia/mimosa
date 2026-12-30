import test from 'node:test';
import assert from 'node:assert/strict';
import {createImageStore,imageRefs,missingImage} from '../dist/images.js';
import {newProject,projectStorage} from '../dist/project.js';
import {validateDoc} from '../dist/model.js';

const photo=n=>'data:image/png;base64,'+String.fromCharCode(65+n).repeat(8000);
const month=31*24*3600*1000;
function memory(limit=Infinity) {
  const map=new Map();
  return {map,get length() {return map.size;},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,removeItem:k=>map.delete(k),
    setItem(k,v) {const all=[...map].reduce((n,[key,x])=>n+(key===k?0:x.length),0)+v.length;if(all>limit) throw Object.assign(Error('plein'),{name:'QuotaExceededError'});map.set(k,v);}};
}
function base(broken) {
  const tables={images:new Map(),copies:new Map()};
  return {tables,get:async(t,id)=>tables[t].get(id),put:async(t,id,v)=>{if(broken==='put') throw Error('non');tables[t].set(id,broken==='copy'?{...v,data:'abîmé',text:'abîmé'}:v);},
    remove:async(t,id)=>{tables[t].delete(id);},list:async t=>[...tables[t]].map(([id,v])=>[id,v.used])};
}
const quiet=store=>new Promise(done=>{const wait=()=>store.busy?setTimeout(wait,1):done();wait();});
const withPhotos=count=>{const p=newProject();p.pages[0].document.items=Array.from({length:count},(_,i)=>({id:'i'+i,type:'shape',style:'image',x:0,y:i*100,x2:90,y2:i*100+90,image:photo(i)}));return p;};

test('M57 · dix photos passent dans une petite réserve et reviennent intactes',async()=>{
  const local=memory(60000),db=base(),store=createImageStore({database:db,storages:()=>[local]});
  const project=withPhotos(10),saver=projectStorage(local,'p',store);
  assert.throws(()=>saver.save(project),{name:'QuotaExceededError'});assert.equal(store.busy,true);
  await quiet(store);saver.save(project);
  assert.equal(db.tables.images.size,10);assert.ok(local.getItem('p').length<20000);assert.ok(!local.getItem('p').includes('data:image'));
  const next=createImageStore({database:db,storages:()=>[local]});await next.load(next.wanted());
  const back=projectStorage(local,'p',next).project;
  assert.deepEqual(back.pages[0].document.items.map(i=>i.image),project.pages[0].document.items.map(i=>i.image));
});
test('M57 · une image non vérifiée ou une réserve absente laisse l’image dans la sauvegarde',async()=>{
  for(const broken of ['put','copy']) {
    const local=memory(),store=createImageStore({database:base(broken),storages:()=>[local]}),project=withPhotos(1),saver=projectStorage(local,'p',store);
    saver.save(project);await quiet(store);project.name='x';saver.save(project);
    assert.ok(local.getItem('p').includes(photo(0)),broken);
  }
});
test('M57 · l’ancien travail est copié avant la première référence, sinon rien ne bouge',async()=>{
  const db=base(),store=createImageStore({database:db}),text=JSON.stringify(withPhotos(1));
  await store.keepOld('p',text);await store.keepOld('p','plus récent');
  assert.equal((await store.old('p')).text,text);
  const bad=createImageStore({database:base('copy')});await bad.keepOld('p',text).catch(()=>{});
  bad.pack(withPhotos(1));await quiet(bad);assert.ok(bad.pack(withPhotos(1)).includes(photo(0)));
});
test('M57 · ranger une image ne compte pas comme un changement',async()=>{
  const local=memory(),store=createImageStore({database:base(),storages:()=>[local]}),text=JSON.stringify(withPhotos(1));local.setItem('p',text);
  const saver=projectStorage(local,'p',store);await quiet(store);
  saver.save(saver.project);assert.equal(local.getItem('p'),text);
  saver.project.name='Optique';saver.save(saver.project);assert.equal(imageRefs(local.getItem('p')).size,1);
});
test('M57 · une image introuvable garde sa référence, sans bloquer le projet',()=>{
  const ref='mimosa-image:'+'a'.repeat(32),project=withPhotos(1);project.pages[0].document.items[0].image=ref;
  const store=createImageStore({database:base()});
  assert.equal(missingImage(ref),true);assert.equal(missingImage('mimosa-image:../x'),false);
  assert.equal(validateDoc(store.unpack(JSON.stringify(project)).pages[0].document).items[0].image,ref);
  assert.deepEqual(store.unpack(store.pack({texte:'dit "data:image/x" et "mimosa-image:abcdefgh"'})),{texte:'dit "data:image/x" et "mimosa-image:abcdefgh"'});
});
test('M57 · seule une image sans emploi depuis un mois est retirée',async()=>{
  let time=0;const local=memory(),db=base(),store=createImageStore({database:db,storages:()=>[local],now:()=>time});
  store.pack([photo(0),photo(1)]);await quiet(store);
  local.setItem('p',store.pack([photo(0)]));
  await store.tidy();assert.equal(db.tables.images.size,2);
  time=month;await store.tidy();assert.deepEqual([...db.tables.images.values()].map(v=>v.data),[photo(0)]);
});
