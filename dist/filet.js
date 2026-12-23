// Au rechargement, certains navigateurs perdent les dernières données locales d’un fichier ouvert
// depuis le disque. L’onglet en garde une copie en partant et remet seulement ce qui manque.
const copyKey='mimosa-filet',ours=/^(mimosa|orbital)-/;

export function keepTabCopy(local,tab) {
  try {
    tab.removeItem(copyKey);
    const rows=[];
    for(let i=0;i<local.length;i++) {
      const key=local.key(i);
      if(ours.test(key)&&key!==copyKey) rows.push([key,local.getItem(key)]);
    }
    if(!rows.length) return;
    // Le témoin disparaît avec le reste si le navigateur perd ses données.
    local.setItem(copyKey,'1');
    try {tab.setItem(copyKey,JSON.stringify(rows));}
    catch {tab.setItem(copyKey,JSON.stringify(rows.filter(([key])=>!key.endsWith('-backup')&&!key.endsWith('-views'))));}
  } catch {}
}
export function restoreTabCopy(local,tab) {
  let restored=0;
  try {
    const rows=JSON.parse(tab.getItem(copyKey)??'null');
    tab.removeItem(copyKey);
    if(!Array.isArray(rows)||local.getItem(copyKey)!==null) return 0;
    for(const [key,value] of rows) if(ours.test(key)&&typeof value==='string'&&local.getItem(key)===null) {
      try {local.setItem(key,value);restored++;} catch {}
    }
  } catch {}
  return restored;
}
if(typeof window!=='undefined') try {restoreTabCopy(window.localStorage,window.sessionStorage);} catch {}
