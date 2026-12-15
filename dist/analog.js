// Canonical ideal models. Saturation levels are supplied explicitly, in volts.
export function amplifier(mode,{input,low,high,r,f,previous}) {
  if(![low,high].every(Number.isFinite)||low>=high) throw Error('Renseigne deux rails distincts en ordre croissant.');
  if(!Number.isFinite(input)) throw Error('Tension d’entrée manquante.');
  if(['inverse','schmitt','positive'].includes(mode)&&!(r>0&&f>0&&Number.isFinite(r+f)))
    throw Error('Les deux résistances doivent être positives.');
  if(mode==='inverse'||mode==='follower') {
    const gain=mode==='inverse'?-f/r:1;
    const target=input*gain,out=Math.max(low,Math.min(high,target));
    return {gain,out,state:target>low&&target<high?'Régime linéaire idéal · V₊ = V₋':'Limite de saturation atteinte'};
  }
  if(mode==='compare'||mode==='negative') {
    const delta=mode==='compare'?input:-input;
    return {out:delta===0?null:delta>0?high:low,state:'Comparaison à 0 V en boucle ouverte'};
  }
  const inverting=mode==='schmitt';
  const thresholds=inverting?[low*r/(r+f),high*r/(r+f)]:[-high*r/f,-low*r/f];
  const out=input<thresholds[0]?(inverting?high:low):input>thresholds[1]?(inverting?low:high):previous==='high'?high:low;
  return {thresholds,out,state:'Réaction positive · état précédent conservé entre les seuils inclus'};
}

export function amplifierDialog(modal,byId,model) {
  const num=(name,label,value)=>'<label>'+label+'<input name="'+name+'" type="number" step="any" required value="'+value+'"></label>';
  const labels={inverse:'Inverseur',follower:'Suiveur',compare:'Comparateur non-inverseur',negative:'Comparateur inverseur',schmitt:'Schmitt inverseur',positive:'Schmitt non-inverseur'};
  const fmt=x=>x.toLocaleString('fr-FR',{maximumSignificantDigits:6});
  function calculate(form) {
    const options=Object.fromEntries(['input','low','high','r','f'].map(k=>[k,form.get(k)===''?NaN:Number(form.get(k))]));
    const {gain,thresholds,out,state}=amplifier(form.get('mode'),{...options,previous:form.get('previous')});
    byId('ampResult').textContent=[state,gain!=null?'Gain linéaire · '+fmt(gain):'',thresholds?'Seuils · '+thresholds.map(fmt).join(' V et ')+' V':'',
      out==null?'Sortie indéterminée au seuil':'Sortie · '+fmt(out)+' V'].filter(Boolean).join('\n');
    return false;
  }
  modal('Étudier un ALI','<p>Modèle indépendant du câblage · entrées idéales, référence 0 V, saturations prises égales aux rails.</p>'+
    '<label>Montage<select name="mode">'+Object.entries(labels).map(([k,v])=>'<option value="'+k+'" '+((model.split(' · ').at(-1)===v.toLowerCase()||k==='follower'&&model.includes('suiveur'))?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
    '<div class="organic-filters">'+num('input','Entrée (V)',1)+num('low','Rail bas (V)',-15)+num('high','Rail haut (V)',15)+'</div>'+
    '<div class="organic-filters" id="ampRes">'+num('r','R entrée ou masse (kΩ)',10)+num('f','R retour (kΩ)',20)+'</div>'+
    '<label id="ampPrev">État précédent<select name="previous"><option value="high">Haut</option><option value="low">Bas</option></select></label>'+
    '<pre id="ampResult" class="symbolic-result" aria-live="polite"></pre>',calculate,'Calculer');
  const mode=byId('dialogForm').elements.mode;
  function refresh(){
    byId('ampRes').hidden=!['inverse','positive','schmitt'].includes(mode.value);
    for(const input of byId('ampRes').querySelectorAll('input')) input.disabled=byId('ampRes').hidden;
    byId('ampPrev').hidden=!['positive','schmitt'].includes(mode.value);
    byId('ampResult').textContent='';
  }
  mode.onchange=refresh;refresh();calculate(new FormData(byId('dialogForm')));
}
