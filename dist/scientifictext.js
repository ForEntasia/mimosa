const superscript=Object.fromEntries(Array.from('0123456789+-=()').map((c,i)=>[c,'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾'[i]]));
const subscript=Object.fromEntries(Array.from('0123456789+-=()').map((c,i)=>[c,'₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎'[i]]));
export function scientificRuns(line) {
  const runs=[];
  let at=0;
  const append=(text,script=0)=>{
    if(!text) return;
    if(runs.at(-1)?.script===script) runs.at(-1).text+=text;
    else runs.push({text,script});
  };
  const unmatched=line.search(/[_^]\{[^}]*$/u);
  const parsed=unmatched<0?line:line.slice(0,unmatched);
  for(const token of parsed.matchAll(/([_^])(?:\{([^{}\n]+)\}|([+-]?\d+|[\p{L}]))/gu)) {
    const [source,mark,group,single]=token,str=group??single,alphabet=mark==='^'?superscript:subscript;
    append(line.slice(at,token.index));
    const mapped=Array.from(str).map(c=>alphabet[c]);
    if(mapped.every(Boolean)) append(mapped.join(''));
    else append(str,mark==='^'?1:-1);
    at=token.index+source.length;
  }
  append(line.slice(at));
  return runs;
}

// Largeur approchée d’un texte en Arial, en fraction du corps : les indices se collent à leur lettre.
export const glyphs=text=>[...text].reduce((w,c)=>w+(/[₀-₎⁰-⁾¹²³]/u.test(c)?.4:/[()[\]\sIijlt.,'’:;|/]/.test(c)?.3:/[mwMW%]/.test(c)?.85:/[A-ZΔΩΨ+=<>−]/.test(c)?.68:.55),0);
// SVG and OpenDocument both consume independent text nodes at explicit baselines.
export function scientificText(create,attrs,text) {
  const runs=scientificRuns(text);
  if(!runs.some(run=>run.script)) return create('text',attrs,runs[0]?.text??'');
  const group=create('g'),size=Number(attrs['font-size']??12),anchor=attrs['text-anchor'];
  const widths=runs.map(run=>glyphs(run.text)*size*(run.script&&!/[₀-₎⁰-⁾]/u.test(run.text)?.75:run.script?.75*1.05:1)+(run.script?1:0));
  let x=attrs.x-widths.reduce((a,b)=>a+b,0)*(anchor==='middle'?.5:anchor==='end'?1:0);
  runs.forEach(({text,script},i)=>{
    group.append(create('text',{...attrs,x,y:attrs.y-script*size/3,'text-anchor':'start',
      'xml:space':'preserve','font-size':script?size*.75:size},text));
    x+=widths[i];
  });
  return group;
}

export function measureLabel(a,b,manual,unit='u.') {
  return manual?.trim()?manual:Math.hypot(b[0]-a[0],b[1]-a[1]).toFixed(1)+' '+unit;
}

export function tipFields(tips) {
  const options={auto:'Selon le type',none:'Aucune',open:'Ouverte',full:'Pleine'};
  return ['Début','Milieu','Fin'].map((title,i)=>
    '<label>'+title+'<select name="tip'+i+'">'+Object.entries(options).map(([key,label])=>
      '<option value="'+key+'" '+(key===(tips?.[i]??'auto')?'selected':'')+'>'+label+'</option>').join('')+'</select></label>').join('');
}
export function readTips(fields,defaults) {
  const choices=defaults.map((_,i)=>fields.get('tip'+i)||'auto');
  return choices.every(k=>k==='auto')?null:choices.map((key,i)=>key==='auto'?defaults[i]:key);
}
