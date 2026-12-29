import test from 'node:test';
import assert from 'node:assert/strict';
import {errorText,messageKind} from '../dist/messages.js';
import {step} from '../dist/parcours.js';
import {createKeyboard} from '../dist/clavier.js';

test('M29 · un clic sans effet s’explique, un résultat visible ne dérange pas',()=>{
  for(const text of ['Sélectionne d’abord les objets à copier.','Ces bornes sont déjà reliées. Choisis une autre borne.','Rien à faire : grouper','Court-circuit aux bornes de R1. Annule avec Ctrl+Z, ou supprime le fil.'])
    assert.equal(messageKind(text),'hint',text);
  for(const text of ['Sélection copiée.','PNG haute résolution téléchargé','Lampe ajouté aux favoris.']) assert.equal(messageKind(text),'info',text);
  for(const text of ['Résistance · insertion effectuée.','Modification appliquée','Zone : Feuille','3 objet(s) sélectionné(s)']) assert.equal(messageKind(text),null,text);
  assert.equal(messageKind('Collage impossible · Format non reconnu'),'error');
});
test('M29 · une erreur interne devient une phrase utile, les autres sont gardées',()=>{
  assert.match(errorText(new TypeError('x is not a function')),/n’a pas abouti.*Réessaie/);
  assert.equal(errorText(Error('Choisis un fil électrique modifiable.')),'Choisis un fil électrique modifiable.');
});
test('M48 · les flèches parcourent la liste en boucle, Début et Fin vont aux bouts',()=>{
  const list=['a','b','c'],go=(key,from)=>step({key},list,from);
  assert.deepEqual([go('ArrowRight','a'),go('ArrowDown','c'),go('ArrowUp','a'),go('End','a'),go('Home','c'),go('Tab','a')],['b','a','c','c','a',undefined]);
});
test('M48 · F6 vaut pendant la saisie, mais pas derrière une fenêtre',()=>{
  const keys=createKeyboard();let open=false,count=0;
  keys.window({open:()=>open});keys.always('F6',()=>count++);
  const press=()=>keys.before({key:'F6',target:{closest:()=>({})},preventDefault(){},stopPropagation(){}});
  press();open=true;press();assert.equal(count,1);
});
