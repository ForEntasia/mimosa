import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createKeyboard} from '../dist/clavier.js';

function setup() {
  const keys=createKeyboard(),done=[];
  const event=(key,more={})=>({key,target:{closest:()=>null},defaultPrevented:false,preventDefault(){this.defaultPrevented=true;},stopPropagation(){this.stopped=true;},...more});
  const press=(key,more)=>{
    const e=event(key,more);keys.before(e);
    if(!e.stopped) keys.press(e,{project:e=>e.key==='s'?()=>done.push('projet'):undefined,sheet:e=>done.push('feuille '+e.key)});
    return done.splice(0);
  };
  return {keys,press,done};
}
test('M79 · écrire, puis fenêtre, puis atelier',()=>{
  const {keys,press}=setup();let open=false;
  keys.window({project:true,open:()=>open,close:()=>{open=false;}});
  assert.deepEqual(press('r'),['feuille r']);
  assert.deepEqual(press('r',{target:{closest:()=>({})}}),[]);
  open=true;
  assert.deepEqual(press('Delete'),[]);
  assert.deepEqual(press('s',{ctrlKey:true}),['projet']);
  assert.deepEqual(press('d',{ctrlKey:true}),[]);
  assert.deepEqual(press('Escape'),[]);assert.equal(open,false);
  assert.deepEqual(press('Escape'),['feuille Escape']);
});
test('M79 · Échap ferme une seule fenêtre, même depuis un champ',()=>{
  const {keys,press}=setup(),open=[true,true];let tips=0;
  keys.onEscape(()=>tips++);
  for(const i of [0,1]) keys.window({sheet:i===1,open:()=>open[i],close:()=>{open[i]=false;}});
  press('Escape',{target:{closest:()=>({})}});
  assert.deepEqual(open,[false,true]);assert.equal(tips,1);
  assert.deepEqual(press('r'),['feuille r']);
});
test('M79 · une touche déjà traitée, composée ou frappée avec AltGr ne lance rien',()=>{
  const {press}=setup();
  assert.deepEqual(press('r',{defaultPrevented:true}),[]);
  assert.deepEqual(press('r',{isComposing:true}),[]);
  assert.deepEqual(press('s',{ctrlKey:true,altKey:true}),[]);
});
test('M79 · seul app.js écoute le clavier de la page',()=>{
  const folder=new URL('../dist/',import.meta.url),found=[];
  for(const name of fs.readdirSync(folder)) if(name.endsWith('.js')&&name!=='schemaspage.js')
    for(const line of fs.readFileSync(new URL(name,folder),'utf8').split('\n')) if(/document\.addEventListener\('keydown'/.test(line)) found.push(name);
  assert.deepEqual(found,['app.js','app.js']);
});
