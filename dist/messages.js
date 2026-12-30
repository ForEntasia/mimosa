const needs=/^(Sélectionne|Choisis|Place |Clique|Déplie|Utilise|Copie d’abord|Remonte|Il faut|Ajoute|Saisis|Vise|Rien à faire|Aucune?\b|Ce montage est vide|Ces bornes|Cette borne|Limite|Tous les numéros|Les deux atomes|La copie dépasserait|Le tracé joint|La suppression|Liaison annulée|Valeur hors|Court-circuit)/;
const failed=/impossible|inaccessible/i;
const away=/copiée?|coupée?|télécharg|enregistrée?|favoris|sur la (page|feuille) Dessin|schémas de cours|similaire/i;
export function messageKind(text) {
  if(failed.test(text)) return 'error';
  if(needs.test(text)) return 'hint';
  return away.test(text)?'info':null;
}
export function errorText(error) {
  const internal=/^(TypeError|RangeError|ReferenceError|SyntaxError|InternalError)$/.test(error?.name??'')||!error?.message;
  return internal?'Cette action n’a pas abouti. Ton travail n’a pas changé. Réessaie, ou enregistre puis recharge la page.':error.message;
}
const delays={info:3000,hint:6000};

export function createMessages(area) {
  const box=document.createElement('div'),text=document.createElement('span'),shut=document.createElement('button');
  box.id='sheetMessage';box.hidden=true;shut.type='button';shut.textContent='Fermer';shut.title='Fermer ce message';
  box.append(text,shut);document.body.append(box);
  let timer=0,kind=null;
  function clear() {clearTimeout(timer);kind=null;box.hidden=true;text.textContent='';}
  function place() {
    const free=area();
    if(!free||!box.style) return;
    box.style.left=Math.round(free.x+free.w/2)+'px';box.style.top=Math.round(free.y+free.h-108)+'px';box.style.maxWidth=Math.max(180,Math.min(520,free.w-24))+'px';
  }
  shut.onclick=clear;
  return {
    show(message,next=messageKind(message)) {
      if(kind==='error'&&next!=='error') return;
      if(!next) {if(kind) clear();return;}
      clear();kind=next;box.dataset.kind=next;text.textContent=message;box.hidden=false;
      box.setAttribute('role',next==='error'?'alert':'group');
      if(next!=='error') timer=setTimeout(clear,delays[next]);
      place();
    },
    clear,place,get kind() {return kind;}
  };
}
