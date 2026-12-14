import {inspectSelection,previewField} from './inspector.js';

// Le brouillon ne remplace jamais le document lu par les exports et la sauvegarde.
export function inspectorPanel(root,{read,selection,scope,preview,restore,apply,status}) {
  let view=null,context=null,draft=null;
  function matches() {
    if(!view||context!==scope()||view.doc!==read()) return false;
    const ids=selection();
    return view.ids.size===ids.size&&[...ids].every(id=>view.ids.has(id));
  }
  function clear() {
    const painted=draft?.painted;
    draft=null;view=null;root.hidden=true;
    root.replaceChildren();
    if(painted) restore();
  }
  function refresh() {
    const ids=selection();
    if(!ids.size||!scope()) {if(view) clear();return;}
    if(matches()&&draft) return;
    if(matches()&&root.contains?.(document.activeElement)) return;
    if(view) clear();
    context=scope();
    view=inspectSelection(read(),ids);
    // Garder les contrôles spécialisés déjà présents pour un seul objet.
    const fields=view.fields.filter(f=>ids.size>1||f.key==='color'||f.key==='scale');
    if(!fields.length) return;
    const owner=view;
    root.hidden=false;
    const title=document.createElement('strong');
    title.textContent=ids.size>1?ids.size+' objets':'Apparence';
    const feedback=document.createElement('span');
    feedback.className='group-feedback';
    feedback.setAttribute('role','status');
    root.append(title);
    for(const field of fields) {
      const row=document.createElement('div'),caption=document.createElement('label');
      row.className='group-field';
      caption.textContent=field.label+(field.unit?' ('+field.unit+')':'');
      const input=document.createElement('input');
      input.type='text';input.dataset.field=field.key;
      input.id=root.id+'-'+field.key;caption.htmlFor=input.id;
      input.autocomplete='off';
      input.placeholder=field.placeholder||(field.type==='color'?'Par défaut':'');
      input.value=field.value==null?'':String(field.value);
      input.title='Entrée pour appliquer · Échap pour abandonner';
      if(field.type==='number') input.inputMode='decimal';
      if(field.type==='text') input.maxLength=100;
      row.append(caption,input);
      const picker=field.type==='color'?document.createElement('input'):null;
      if(picker) {
        picker.type='color';picker.className='group-swatch';
        picker.value=field.value??'#26384d';
        picker.setAttribute('aria-label','Choisir une couleur');
        picker.oninput=()=>{input.value=picker.value;input.oninput();};
        picker.onchange=()=>{
          if(view!==owner) return;
          if(input.value!==picker.value) picker.oninput();
          finish(true);
        };
        picker.onkeydown=e=>{if(e.key==='Escape') input.onkeydown(e);};
        picker.onblur=()=>finish(false);
        row.append(picker);
      }
      function finish(save) {
        if(view!==owner||draft?.input!==input) return;
        const old=draft;
        draft=null;
        const valid=matches();
        view=null;
        if(old.painted) restore();
        if(valid&&save&&old.next&&old.next!==owner.doc) {
          try {apply(old.next);} catch(error) {status(error.message);}
        } else if(save&&old.error) status(old.error);
        root.replaceChildren();root.hidden=true;
        view=null;
        refresh();
      }
      input.oninput=()=>{
        if(view!==owner||!matches()) {if(view===owner) clear();return;}
        const painted=draft?.painted;
        draft={input};
        try {
          const next=previewField(owner,read(),selection(),field.key,input.value);
          if(picker) picker.value=input.value;
          input.setAttribute('aria-invalid','false');feedback.textContent='';
          preview(next);
          draft.next=next;draft.painted=true;
        } catch(error) {
          if(painted) restore();
          draft.error=error.message;
          feedback.textContent=error.message;input.setAttribute('aria-invalid','true');
        }
      };
      input.onkeydown=e=>{
        if(e.isComposing||!['Escape','Enter'].includes(e.key)) return;
        e.preventDefault();e.stopPropagation();
        finish(e.key==='Enter');
      };
      input.onblur=e=>{
        const target=e?.relatedTarget;
        const refocus=target&&draft?.input===input&&root.contains(target);
        finish(true);
        if(refocus) {
          const inputs=[...root.querySelectorAll('input')];
          inputs.find(el=>el.type===target.type&&el.dataset.field===target.dataset.field)?.focus();
        }
      };
      root.append(row);
    }
    root.append(feedback);
  }
  root.hidden=true;
  return {refresh,clear};
}
