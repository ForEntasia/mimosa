// Les changements, y compris le retour aux valeurs initiales, attendent « Appliquer ».
const groups=[
  ['Général',`
    <label>Thème de l’interface<select name="theme"><option value="light">Clair</option><option value="dark">Sombre</option></select></label>
    <label>Taille du texte de l’interface<select name="textScale"><option value="normal">Normal</option><option value="large">Grand</option><option value="larger">Très grand</option></select></label>
    <label class="toggle"><input type="checkbox" name="compact"> Barre d’outils compacte</label>`],
  ['Chimie',`
    <label>Représentation<select name="representation"><option value="lewis">Lewis</option><option value="topological">Topologique</option><option value="developed">Développée</option><option value="semi">Semi-développée</option></select></label>
    <label>Charges<select name="chargeStyle"><option value="circle">Cerclées</option><option value="superscript">En exposant</option></select></label>
    <label>Taille des points<input type="number" step=".05" min="1" max="3" name="electronSize" required></label>
    <label>Écart entre les points (demi-distance)<input type="number" step=".1" min="1.5" max="5" name="electronGap" required></label>
    <label>Recul additionnel des doublets<input type="number" step="1" min="0" max="14" name="electronDistance" required></label>
    <label class="toggle"><input type="checkbox" name="autoPairs"> Afficher les doublets calculés en Structure</label>
    <label class="toggle"><input type="checkbox" name="stereoLabels"> Afficher les descripteurs stéréo déductibles</label>
    <label class="toggle"><input type="checkbox" name="monochrome"> Dessiner en monochrome</label>`],
  ['Dessin',`
    <label>Couleur du plan<select name="paper"><option value="light">Claire</option><option value="dark">Sombre</option></select></label>
    <label class="toggle"><input type="checkbox" name="grid"> Afficher la grille de Structure et Dessin</label>
    <label class="toggle"><input type="checkbox" name="snap"> Aligner sur la grille (pas de 12 unités)</label>
    <label class="toggle"><input type="checkbox" name="panel"> Afficher l’inspecteur</label>
    <label class="toggle"><input type="checkbox" name="pageGuide"> Afficher la page et ses marges</label>`],
  ['Physique',`
    <p>Ces réglages s’appliquent aussi aux montages de chimie.</p>
    <label class="toggle"><input type="checkbox" name="symbols"> Afficher les symboles</label>
    <label class="toggle"><input type="checkbox" name="models"> Afficher les modèles et les propriétés</label>`]
];

export function preferencesDialog(modal,body,mode,current,defaults,apply) {
  const tabs=groups.map(([name],i)=>`<button role="tab" id="prefTab${i}" aria-controls="prefPanel${i}" type="button">${name}</button>`).join('');
  const panels=groups.map(([,html],i)=>`<section id="prefPanel${i}" role="tabpanel" aria-labelledby="prefTab${i}">${html}</section>`).join('');
  modal('Préférences',`<div class="preference-tabs" role="tablist" aria-label="Préférences">${tabs}</div>${panels}
    <button type="button" class="reset-preferences">Remettre comme au début</button>
    <p role="status" class="preference-message"></p>`,()=>{
    const result={...current};
    for(const input of fields) result[input.name]=input.type==='checkbox'?input.checked:
      input.type==='number'?input.valueAsNumber:input.value;
    apply(result);
  },'Appliquer');
  const fields=body.querySelectorAll('input,select'),buttons=body.querySelectorAll('[role=tab]');
  const sections=body.querySelectorAll('[role=tabpanel]');
  function fill(values) {
    for(const input of fields) {
      if(input.type==='checkbox') input.checked=values[input.name];
      else input.value=values[input.name];
    }
  }
  function show(index) {
    buttons.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(index===i));
      tab.tabIndex=index===i?0:-1;
      sections[i].hidden=index!==i;
    });
  }
  buttons.forEach((tab,i)=>{
    tab.onclick=()=>show(i);
    tab.onkeydown=e=>{
      const next={ArrowLeft:(i+buttons.length-1)%buttons.length,ArrowRight:(i+1)%buttons.length,Home:0,End:buttons.length-1}[e.key];
      if(next===undefined) return;
      e.preventDefault();show(next);buttons[next].focus();
    };
  });
  for(const field of fields) field.oninvalid=()=>show(1);
  body.querySelector('.reset-preferences').onclick=()=>{
    fill(defaults);
    body.querySelector('.preference-message').textContent='Réglages initiaux prêts. Clique sur Appliquer pour les garder ou sur Annuler pour revenir.';
  };
  fill(current);
  show(mode==='draw'?2:mode==='mounts'?3:1);
}
