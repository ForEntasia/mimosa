// Réutiliser le DOM simulé du dépôt sans relancer ses tests dans ce processus.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=fs.readFileSync('test/offline.test.js','utf8');
const body=src.slice(src.indexOf('class Element'),src.indexOf("test('standalone page boots"));
export const harness=Function('vm','assert',body+'\nreturn createHarness;')(vm,assert);
