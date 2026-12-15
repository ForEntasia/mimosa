import test from 'node:test';
import assert from 'node:assert/strict';
import {physicsSymbolGroups} from '../dist/mountlibrary.js';
import {mountSymbols,validateMount,mountPort} from '../dist/mounts.js';
import {symbolIndex,foldSymbol} from '../dist/symbolindex.js';
const groups=physicsSymbolGroups('electric');
const entries=groups.flatMap(([,keys])=>keys).filter(key=>mountSymbols.get(key).component);

test('M78.4 · inventaire sans doublon et fiches complètes',()=>{
  assert.ok(entries.length>=300&&entries.length<=500,entries.length+' composants documentés');
  const names=new Set(),families=new Set(),ids=new Set();
  for(const key of entries){
    const {name,component:c,ports}=mountSymbols.get(key);
    assert.ok(!ids.has(key)&&!names.has(foldSymbol(name)),key);
    ids.add(key);names.add(foldSymbol(name));families.add(c.family);
    for(const field of ['alias','parameters','law','limit','origin']) assert.ok(c[field]?.trim(),key+' '+field);
    assert.equal(c.pins.length,ports.length,key);
    assert.ok(ports.length&&ports.every(p=>['electric','signal'].includes(p[2])));
    assert.equal(new Set(ports.map(([x,y])=>x+','+y)).size,ports.length,key);
  }
  assert.ok(families.size>=12);
});
