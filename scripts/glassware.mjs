import {glassware} from '../dist/glassware.js';
console.log('# Inventaire des deux familles de verrerie et accessoires\n');
console.log('Dimensions locales avant rotation. Les ports P1, P2… suivent l’ordre des indices persistants à partir de zéro. Les coordonnées sont suivies du vecteur sortant. Le contour désigne une section intérieure schématique, sans étalonnage de volume. Un tiret indique une donnée absente ou sans objet.\n');
console.log('| Pièce | Vue L × H | Raccords | Graduation | Contour | Feuille | Ressource externe et licence |');
console.log('|---|---|---|---|---|---|---|');
for(const [key,f] of glassware){
  const art=f.thumbnail;
  const source=art?'['+art.author+' · '+art.license+']('+art.page+') · '+(f.object?'feuille et vignette':'vignette'):'—';
  const ports=f.ports.map(p=>'P'+(p.port+1)+' '+p.kind+' ('+p.x+', '+p.y+') → ('+p.dx+', '+p.dy+')');
  const cells=[f.name+' ('+key+')',f.viewBox.slice(2).map(x=>+x.toFixed(2)).join(' × '),ports.join(' / ')||'—',f.graduation??'—',f.interior?'oui':'—',f.object?'SVG local':f.source,source];
  console.log('| '+cells.map(v=>v.replaceAll('|','&#124;')).join(' | ')+' |');
}
